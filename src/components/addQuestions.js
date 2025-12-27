import * as React from 'react';
import Button from '@mui/material/Button';
import axios from 'axios';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import { Box, Container, Grid, Stack, Typography, Chip } from '@mui/material';
import { commonData } from '../utils/commonData';
import MenuItem from '@mui/material/MenuItem';

export default function AddQuestions() {
    const navigate = useNavigate();
    const [questionText, setQuestionText] = React.useState("");
    const [subjectArr, setSubjectArr] = React.useState([]);
    const [chapterArr, setChapterArr] = React.useState([]);
    const [selectedSubjectId, setSelectedSubjectId] = React.useState("");
    const [selectedSubjectName, setSelectedSubjectName] = React.useState("");
    const [selectedChapterName, setSelectedChapterName] = React.useState("");
    const [selectedChapterId, setSelectedChapterId] = React.useState("");
    const [searchText, setSearchText] = React.useState("");
    const [subjectSearchText, setSubjectSearchText] = React.useState("");
    const [aiData, setAiData] = React.useState([]);

    const [questionType, setQuestionType] = React.useState("ai");
    const [htmlContent, setHtmlContent] = React.useState("");

    // Add these states in your component:
    const [editingIndex, setEditingIndex] = React.useState(null);
    const [editQuestionText, setEditQuestionText] = React.useState("");
    const [editCorrectKey, setEditCorrectKey] = React.useState("A");
    const [editMarks, setEditMarks] = React.useState(1);

    // helpers
    const startEdit = (item, index) => {
        const plainQ = (item.question || "").replace(/<\/?[^>]+(>|$)/g, "");
        const correct = item.options.find(o => o.answerSts) || item.options[0];

        setEditingIndex(index);
        setEditQuestionText(plainQ);
        setEditCorrectKey(correct?.key || "A");
        setEditMarks(item.marks || 1);
    };

    const cancelEdit = () => {
        setEditingIndex(null);
        setEditQuestionText("");
        setEditCorrectKey("A");
        setEditMarks(1);
    };

    const saveEdit = () => {
        if (editingIndex === null) return;

        setAiData(prev => {
            const copy = [...prev];
            const q = { ...copy[editingIndex] };

            q.question = editQuestionText;          // save plain text
            q.marks = Number(editMarks) || 1;
            q.options = q.options.map(opt => ({
                ...opt,
                answerSts: opt.key === editCorrectKey // update correct answer
            }));

            copy[editingIndex] = q;
            return copy;
        });

        cancelEdit();
    };




    /* ================= FETCH SUBJECTS ================= */
    useEffect(() => {
        const fetchSubjects = async () => {
            try {
                const userData = JSON.parse(localStorage.getItem("userData"));
                const res = await axios.post(`${commonData.apiBAseUrl}getSubjects`, {
                    user_id: userData._id
                });
                if (res?.data?.data?.length) {
                    setSubjectArr(res.data.data);
                }
            } catch (error) {
                console.error("Failed to fetch subjects:", error);
            }
        };
        fetchSubjects();
    }, []);

    /* ================= SUBJECT CHANGE ================= */
    const handleSubjectChange = async (event, value) => {
        if (!value) {
            setSelectedSubjectId("");
            setSelectedSubjectName("");
            setChapterArr([]);
            setSelectedChapterId("");
            setSelectedChapterName("");
            return;
        }

        setSelectedSubjectId(value._id);
        setSelectedSubjectName(value.name);
        setSelectedChapterName("");
        setSelectedChapterId("");
        setChapterArr([]);

        try {
            const userData = JSON.parse(localStorage.getItem("userData"));
            const res = await axios.post(
                `${commonData.apiBAseUrl}getChapterSubject?subject_id=${value._id}`,
                { user_id: userData?._id }
            );
            if (res?.data?.data?.length) {
                setChapterArr(res.data.data);
            } else {
                setChapterArr([]);
            }
        } catch (err) {
            console.error("Chapter API error", err);
            setChapterArr([]);
        }
    };

    /* ================= CHAPTER CHANGE ================= */
    const handleChapterChange = (event, value) => {
        if (!value) {
            setSelectedChapterId("");
            setSelectedChapterName("");
            return;
        }
        setSelectedChapterId(value._id);
        setSelectedChapterName(value.chap_name);
    };

    const handleQuestionTypeChange = (event) => {
        setQuestionType(event.target.value);
        setQuestionText("");
        setHtmlContent("");
        setAiData([]);
    };

    const handleGenerateByAI = async () => {
        if (!selectedSubjectName) {
            alert("Please select Subject first");
            return;
        }

        try {
            const res = await axios.post(
                `${commonData.apiBAseUrl}generateQuestionsByAI`,
                {
                    subject_name: selectedSubjectName,
                    chap_name: selectedChapterName || "",   // chapter optional
                }
            );
            if (res?.data?.data) {
                setAiData(res?.data?.data);
            }
        } catch (error) {
            console.error("AI Generation error:", error);
            alert("Failed to generate questions. Please try again.");
        }
    };

    /* ================= VALIDATION ================= */
    function validateMCQArray(questions) {
        return questions.filter(q =>
            typeof q?.question === 'string' && q.question.trim() &&
            Array.isArray(q.options) && q.options.length === 4 &&
            q.options.every(opt =>
                typeof opt?.text === 'string' && opt.text.trim() &&
                typeof opt.answerSts === 'boolean'
            ) &&
            q.options.some(opt => opt.answerSts === true)
        );
    }

    /* ================= SAVE ================= */
    const handleSave = async () => {
        let inputText = questionType === "html" ? htmlContent : questionText;
        let questionsToSave = [];

        if (questionType === "ai") {
            questionsToSave = validateMCQArray(aiData);
        } else if (questionType === "api") {
            try {
                const parseData = JSON.parse(inputText);
                questionsToSave = validateMCQArray(parseData);
            } catch (error) {
                alert("Invalid JSON format in API data");
                return;
            }
        } else {
            const questionBlocks = inputText.trim().split(/\n\s*\n/);
            const result = [];

            questionBlocks.forEach(block => {
                const lines = block.split('\n').map(line => line.trim()).filter(line => line !== '');
                if (lines.length === 0) return;

                // eslint-disable-next-line
                let qText = lines[0].replace(/^(Q\s?\d+[\.\)]\s*|\d+\s*[\.\)]\s*)/, '').trim();
                const options = [];
                let correctOptionLetter = null;

                for (let i = lines.length - 1; i > 0; i--) {
                    const line = lines[i];
                    // eslint-disable-next-line
                    const match = line.match(/['"]?\s*(?:correct\s*option|answer)\s*[:\-]?\s*([A-D])\s*['"]?/i);
                    if (match) {
                        correctOptionLetter = match[1].toUpperCase();
                        lines.splice(i, 1);
                        break;
                    }
                }

                for (let i = 1; i < lines.length; i++) {
                    // eslint-disable-next-line
                    const match = lines[i].match(/^([A-D])\)\s*(.+)$/);
                    if (match) {
                        const letter = match[1].toUpperCase();
                        const text = match[2].trim();
                        options.push({
                            key: letter,
                            text,
                            answerSts: letter === correctOptionLetter
                        });
                    }
                }

                if (options.length === 4) {
                    result.push({
                        question: qText,
                        options,
                        marks: 1
                    });
                }
            });

            questionsToSave = validateMCQArray(result);
        }

        if (!selectedSubjectId) {
            alert("Please select Subject");
            return;
        }

        if (questionsToSave.length === 0) {
            alert("No valid questions found. Please check the format.");
            return;
        }

        try {
            const url = `${commonData.apiBAseUrl}insertBulkQuestions?subject_id=${selectedSubjectId}` +
                (selectedChapterId ? `&chapter_id=${selectedChapterId}` : "");   // chapter optional

            const res = await axios.post(url, questionsToSave);
            if (res?.data?.data) {
                alert(
                    `${res?.data?.data} question${res?.data?.data > 1 ? 's' : ''} successfully added to "${selectedSubjectName}${selectedChapterName ? ` > ${selectedChapterName}` : ""}".`
                );

                if (questionType === "ai") {
                    setAiData([]);
                } else {
                    setQuestionText("");
                    setHtmlContent("");
                }
            }
        } catch (error) {
            console.error("Save error:", error);
            alert("Failed to save questions. Please try again.");
        }
    };

    /* ================= RENDER AI QUESTIONS (LIGHT VERSION) ================= */
    const renderAIQuestions = () => {
        if (!aiData || aiData.length === 0) {
            return (
                <Box
                    sx={{
                        mt: 2,
                        p: 2,
                        textAlign: 'center',
                        bgcolor: 'grey.50',
                        borderRadius: 1,
                        border: '1px dashed',
                        borderColor: 'grey.300'
                    }}
                >
                    <Typography variant="subtitle1" color="text.secondary" gutterBottom>
                        No AI questions generated
                    </Typography>
                    <Button
                        variant="outlined"
                        onClick={handleGenerateByAI}
                        disabled={!selectedSubjectId}
                        size="medium"
                    >
                        Generate by AI
                    </Button>
                </Box>
            );
        }

        return (
            <Box sx={{ mt: 2 }}>
                <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={2}
                    alignItems={{ xs: 'flex-start', sm: 'center' }}
                    mb={2}
                >
                    <Button
                        variant="contained"
                        size="small"
                        onClick={handleGenerateByAI}
                    >
                        Regenerate
                    </Button>
                    <Chip
                        label={`${aiData.length} question${aiData.length !== 1 ? 's' : ''} generated`}
                        color="primary"
                        size="small"
                    />
                </Stack>

                {aiData.map((item, index) => {
                    const plainQuestion = (item.question || "").replace(/<\/?[^>]+(>|$)/g, "");

                    const inEdit = editingIndex === index;

                    return (
                        <Box
                            key={index}
                            sx={{
                                mb: 3,
                                p: 2.5,
                                borderRadius: 2,
                                border: '1px solid',
                                borderColor: 'grey.200',
                                bgcolor: '#fff',
                                boxShadow: 1,
                            }}
                        >
                            {/* DISPLAY MODE */}
                            {!inEdit && (
                                <>
                                    <Typography
                                        variant="subtitle1"
                                        sx={{ fontWeight: 600, mb: 1.5 }}
                                    >
                                        {index + 1}) {plainQuestion}
                                    </Typography>

                                    {item.options.map((option, optIndex) => (
                                        <Box
                                            key={optIndex}
                                            sx={{
                                                mt: 0.75,
                                                px: 1.5,
                                                py: 1,
                                                borderRadius: 1.5,
                                                border: '1px solid',
                                                borderColor: option.answerSts ? 'success.light' : 'grey.200',
                                                bgcolor: option.answerSts ? 'success.50' : 'grey.50',
                                                display: 'flex',
                                                alignItems: 'flex-start',
                                                gap: 1,
                                            }}
                                        >
                                            <Box
                                                sx={{
                                                    width: 28,
                                                    height: 28,
                                                    borderRadius: '50%',
                                                    border: '1px solid',
                                                    borderColor: option.answerSts ? 'success.main' : 'grey.400',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    fontWeight: 600,
                                                    fontSize: 13,
                                                    color: option.answerSts ? 'success.main' : 'text.primary',
                                                    mr: 1,
                                                    bgcolor: '#fff',
                                                }}
                                            >
                                                {option.key}
                                            </Box>
                                            <Box
                                                sx={{ flex: 1, fontSize: 14, lineHeight: 1.5 }}
                                                dangerouslySetInnerHTML={{ __html: option.text }}
                                            />
                                        </Box>
                                    ))}

                                    <Box
                                        sx={{
                                            mt: 1.5,
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            borderTop: '1px dashed',
                                            borderColor: 'grey.300',
                                            pt: 1,
                                        }}
                                    >
                                        <Typography variant="caption" color="text.secondary">
                                            Marks: {item.marks || 1}
                                        </Typography>

                                        <Button
                                            size="small"
                                            variant="text"
                                            onClick={() => startEdit(item, index)}
                                        >
                                            Edit
                                        </Button>
                                    </Box>
                                </>
                            )}

                            {/* EDIT MODE */}
                            {inEdit && (
                                <Box>
                                    <Typography variant="subtitle2" sx={{ mb: 1 }}>
                                        Edit Question {index + 1}
                                    </Typography>

                                    {/* Question text edit */}
                                    <TextField
                                        label="Question"
                                        fullWidth
                                        size="small"
                                        sx={{ mb: 1.5 }}
                                        value={editQuestionText}
                                        onChange={e => setEditQuestionText(e.target.value)}
                                    />

                                    <Stack
                                        direction={{ xs: 'column', sm: 'row' }}
                                        spacing={2}
                                        sx={{ mb: 1.5 }}
                                    >
                                        <TextField
                                            select
                                            label="Correct option"
                                            size="small"
                                            value={editCorrectKey}
                                            onChange={e => setEditCorrectKey(e.target.value)}
                                            sx={{ width: { xs: '100%', sm: 260 } }}  // wider for text
                                        >
                                            {(aiData[editingIndex]?.options || []).map((opt) => (
                                                <MenuItem key={opt.key} value={opt.key}>
                                                    {opt.key}){" "}
                                                    {opt.text.replace(/<\/?[^>]+(>|$)/g, "")}
                                                </MenuItem>
                                            ))}
                                        </TextField>
                                        {/* Marks edit */}
                                        <TextField
                                            label="Marks"
                                            type="number"
                                            size="small"
                                            value={editMarks}
                                            onChange={e => setEditMarks(e.target.value)}
                                            sx={{ width: { xs: '100%', sm: 120 } }}
                                        />
                                    </Stack>

                                    <Stack direction="row" spacing={1}>
                                        <Button
                                            variant="contained"
                                            size="small"
                                            onClick={saveEdit}
                                        >
                                            Save
                                        </Button>
                                        <Button
                                            variant="text"
                                            size="small"
                                            onClick={cancelEdit}
                                        >
                                            Cancel
                                        </Button>
                                    </Stack>
                                </Box>
                            )}
                        </Box>
                    );
                })}



            </Box>
        );
    };

    /* ================= RENDER QUESTION INPUT ================= */
    const renderQuestionInput = () => {
        if (questionType === "html") {
            return (
                <Box
                    sx={{
                        border: "1px dashed #1976d2",
                        borderRadius: 2,
                        minHeight: "200px",
                        p: 2,
                        bgcolor: "grey.50"
                    }}
                >
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                        HTML Content Preview (Paste your HTML here)
                    </Typography>
                    <div
                        dangerouslySetInnerHTML={{ __html: htmlContent || "<p>Enter HTML content...</p>" }}
                        style={{
                            minHeight: "140px",
                            border: "1px solid #e0e0e0",
                            borderRadius: "4px",
                            padding: "10px",
                            backgroundColor: "#fafafa",
                            fontSize: "14px",
                            lineHeight: "1.5"
                        }}
                    />
                    <TextField
                        label="HTML Source"
                        multiline
                        rows={4}
                        value={htmlContent}
                        onChange={(e) => setHtmlContent(e.target.value)}
                        fullWidth
                        size="small"
                        sx={{ mt: 2 }}
                    />
                </Box>
            );
        } else if (questionType === "ai") {
            return renderAIQuestions();
        } else if (questionType === "api") {
            return (
                <TextField
                    label="Question Text"
                    multiline
                    rows={8}
                    value={questionText}
                    onChange={(e) => setQuestionText(e.target.value)}
                    fullWidth
                    size="small"
                    placeholder={`[
  {
    "question": "<b>Soil is considered a three-phase system consisting of</b>",
    "options": [
      { "key": "A", "text": "Solids, water, and air", "answerSts": true },
      { "key": "B", "text": "Solids, water, and gas", "answerSts": false },
      { "key": "C", "text": "Solids, air, and gas", "answerSts": false },
      { "key": "D", "text": "Water, air, and gas", "answerSts": false }
    ],
    "marks": 1
  }
]`}
                />

            );

        } else {
            return (
                <TextField
                    label="Question Text"
                    multiline
                    rows={8}
                    value={questionText}
                    onChange={(e) => setQuestionText(e.target.value)}
                    fullWidth
                    size="small"
                    placeholder={
                        "Paste questions separated by blank lines.\n" +
                        "Example:\nQ1. Question text\nA) Option A\nB) Option B\nC) Option C\nD) Option D\n\nCorrect option: A"
                    }
                />
            );
        };
    };

    /* ================= RENDER ================= */
    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            {/* Dashoard */}
            <div
                style={{
                    position: "fixed",
                    top: "60px",
                    left: "16px",
                    zIndex: 1000,
                }}
            >
                <button
                    onClick={() => navigate("/dashboard")}
                    style={{
                        backgroundColor: "#4c70afff",
                        color: "#fff",
                        padding: "6px 10px",
                        fontSize: "13px",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontWeight: 500,
                        boxShadow: "0 2px 6px rgba(0,0,0,0.2)"
                    }}
                >
                    ⬅ Go to Dashboard
                </button>
            </div>

            <Box
                sx={{
                    bgcolor: 'background.paper',
                    p: { xs: 2, sm: 3, md: 4 },
                    borderRadius: 3,
                    boxShadow: 3,
                    maxWidth: 1200,
                    mx: "auto"
                }}
            >
                <Stack spacing={3}>
                    <Box>
                        <Typography variant="h4" component="h1" gutterBottom fontWeight={700}>
                            Add Questions
                        </Typography>
                        <Typography variant="body1" color="text.secondary">
                            Select question type, subject (chapter optional) and add your questions.
                        </Typography>
                    </Box>

                    <TextField
                        select
                        label="Question Type"
                        value={questionType}
                        onChange={handleQuestionTypeChange}
                        fullWidth
                        size="small"
                    >

                        <MenuItem value="ai">Generate by AI</MenuItem>
                        <MenuItem value="text">Plain Text</MenuItem>
                        {/* <MenuItem value="html">HTML Content</MenuItem> */}
                        <MenuItem value="api">API Format (JSON)</MenuItem>
                    </TextField>

                    <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                        <Autocomplete
                            disablePortal
                            options={subjectArr}
                            inputValue={subjectSearchText}
                            onInputChange={(e, value) => setSubjectSearchText(value)}
                            getOptionLabel={(option) => option.name || ''}
                            onChange={handleSubjectChange}
                            fullWidth
                            renderInput={(params) =>
                                <TextField
                                    {...params}
                                    label="Select Subject *"
                                    size="small"
                                    required
                                />
                            }
                        />

                        <Autocomplete
                            disablePortal
                            options={chapterArr}
                            getOptionLabel={(option) => option?.chap_name || ""}
                            inputValue={searchText}
                            onInputChange={(e, value) => setSearchText(value)}
                            onChange={handleChapterChange}
                            fullWidth
                            disabled={!selectedSubjectId || chapterArr.length === 0}
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label="Select Chapter (optional)"
                                    size="small"
                                />
                            )}
                        />
                    </Stack>

                    {renderQuestionInput()}

                    <Grid container spacing={2} justifyContent="flex-end">
                        {/* <Grid item xs={12} sm={6} md={3}>
                            <Button
                                variant="outlined"
                                fullWidth
                                size="large"
                                onClick={() => {
                                    setQuestionText("");
                                    setHtmlContent("");
                                    setAiData([]);
                                    setSelectedSubjectId("");
                                    setSelectedChapterId("");
                                    setSelectedSubjectName("");
                                    setSelectedChapterName("");
                                    setQuestionType("text");
                                    setSubjectSearchText("");
                                    setSearchText("");
                                }}
                            >
                                Reset All
                            </Button>
                        </Grid> */}
                        <Grid item xs={12} sm={6} md={3}>
                            <Button
                                variant="contained"
                                fullWidth
                                size="large"
                                onClick={handleSave}
                                disabled={
                                    !selectedSubjectId ||
                                    (questionType === "text" && !questionText.trim()) ||
                                    (questionType === "html" && !htmlContent.trim()) ||
                                    (questionType === "ai" && aiData.length === 0)
                                }
                            >
                                Save Questions
                            </Button>
                        </Grid>
                    </Grid>
                </Stack>
            </Box>
        </Container>
    );
}

