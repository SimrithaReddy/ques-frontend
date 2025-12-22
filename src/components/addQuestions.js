import * as React from 'react';
import Button from '@mui/material/Button';
import axios from 'axios';
import { useEffect } from 'react';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import { Box, Container, Grid, Stack, Typography } from '@mui/material';
import { commonData } from '../utils/commonData';
import MenuItem from '@mui/material/MenuItem';


export default function AddQuestions() {
    const [questionText, setQuestionText] = React.useState("");
    const [subjectArr, setSubjectArr] = React.useState([]);
    const [chapterArr, setChapterArr] = React.useState([]);
    const [selectedSubjectId, setSelectedSubjectId] = React.useState("");
    const [selectedSubjectName, setSelectedSubjectName] = React.useState("");
    const [selectedChapterName, setSelectedChapterName] = React.useState("");
    const [selectedChapterId, setSelectedChapterId] = React.useState("");
    const [searchText, setSearchText] = React.useState("");
    const [subjectSearchText, setSubjectSearchText] = React.useState("");

    // New state for question type and HTML content
    const [questionType, setQuestionType] = React.useState("text"); // "text" or "html"
    const [htmlContent, setHtmlContent] = React.useState("");

    /* ================= FETCH SUBJECTS ================= */
    useEffect(() => {
        const fetchSubjects = async () => {
            try {
                const res = await axios.post(`${commonData.apiBAseUrl}getSubjects`, {});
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
        if (!value) return;

        setSelectedSubjectId(value._id);
        setSelectedSubjectName(value.name);
        setSelectedChapterName("");
        setSelectedChapterId("");

        try {
            const res = await axios.post(
                `${commonData.apiBAseUrl}getChapterSubject?subject_id=${value._id}`,
                {}
            );
            if (res?.data?.data?.length) {
                setChapterArr(res.data.data);
            }
        } catch (err) {
            console.error("Chapter API error", err);
        }
    };

    /* ================= CHAPTER CHANGE ================= */
    const handleChapterChange = (event, value) => {
        if (!value) return;
        setSelectedChapterId(value._id);
        setSelectedChapterName(value.chap_name);
    };

    const handleQuestionTypeChange = (event) => {
        console.log(event.target.value, "questionType>>>>>>>>>>");

        setQuestionType(event.target.value);
        // Clear content when switching types
        setQuestionText("");
        setHtmlContent("");
    };

    const handleSave = async () => {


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
        };

        let inputText = questionType === "html" ? htmlContent : questionText;

        if (questionType === "api") {

            const parseData = JSON.parse(inputText);
            const quesResult = validateMCQArray(parseData);

            if (quesResult?.length) {

                const res = await axios.post(
                    `${commonData.apiBAseUrl}insertBulkQuestions?subject_id=${selectedSubjectId}&chapter_id=${selectedChapterId}`,
                    quesResult
                );
                if (res?.data?.data) {
                    alert(`${res?.data?.data} question${res?.data?.data > 1 ? 's' : ''} successfully added to "${selectedSubjectName} > ${selectedChapterName}".`);
                };
            };


            console.log(quesResult, "quesResult api>>>>>>>>>>>>>>>");

            return quesResult;
        };


        const payload = {
            questionType,
            selectedSubjectId,
            selectedSubjectName,
            selectedChapterId,
            selectedChapterName
        };
        console.log("Save payload:", payload);
        // Add your save API call here


        const questionBlocks = inputText.trim().split(/\n\s*\n/); // split by blank lines
        const result = [];

        // eslint-disable-next-line
        questionBlocks.forEach(block => {
            const lines = block.split('\n').map(line => line.trim()).filter(line => line !== '');
            if (lines.length === 0) return;

            // Remove numbering from question text
            // eslint-disable-next-line
            let questionText = lines[0].replace(/^(Q\s?\d+[\.\)]\s*|\d+\s*[\.\)]\s*)/, '').trim();

            const options = [];
            let correctOptionLetter = null;

            // Look for correct answer line anywhere (last line or with blank lines in between)
            for (let i = lines.length - 1; i > 0; i--) {
                const line = lines[i];
                // eslint-disable-next-line
                const match = line.match(/['"]?\s*(?:correct\s*option|answer)\s*[:\-]?\s*([A-D])\s*['"]?/i);
                if (match) {
                    correctOptionLetter = match[1].toUpperCase();
                    lines.splice(i, 1); // remove the correct option line
                    break;
                }
            }

            // Parse options A) … D)
            for (let i = 1; i < lines.length; i++) {
                const match = lines[i].match(/^([A-D])\)\s*(.+)$/);
                if (match) {
                    const letter = match[1].toUpperCase();
                    const text = match[2].trim();
                    options.push({
                        text,
                        answerSts: letter === correctOptionLetter
                    });
                }
            }

            result.push({
                question: questionText,
                options
            });
        });




        const quesResult = validateMCQArray(result);

        if (quesResult?.length) {

            const res = await axios.post(
                `${commonData.apiBAseUrl}insertBulkQuestions?subject_id=${selectedSubjectId}&chapter_id=${selectedChapterId}`,
                quesResult
            );
            if (res?.data?.data) {
                alert(`${res?.data?.data} question${res?.data?.data > 1 ? 's' : ''} successfully added to "${selectedSubjectName} > ${selectedChapterName}".`);
            };
        };

        console.log(result, quesResult, "result, quesResult>>>>>>>>>>>>>>>");

    };

    const renderQuestionInput = () => {
        if (questionType === "html") {
            return (
                <Box
                    sx={{
                        border: "2px dashed #1976d2",
                        borderRadius: 2,
                        minHeight: "200px",
                        p: 2,
                        bgcolor: "grey.50",
                        '&:hover': {
                            borderColor: "#1565c0",
                            bgcolor: "grey.100"
                        }
                    }}
                >
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                        HTML Content Preview (Paste your HTML here)
                    </Typography>
                    <div
                        dangerouslySetInnerHTML={{ __html: htmlContent || "<p>Enter HTML content...</p>" }}
                        style={{
                            minHeight: "160px",
                            border: "1px solid #e0e0e0",
                            borderRadius: "4px",
                            padding: "12px",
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
                        placeholder="Paste your HTML code here..."
                    />
                </Box>
            );
        } else {
            return (
                <TextField
                    label="Question Text"
                    multiline
                    rows={6}
                    value={questionText}
                    onChange={(e) => setQuestionText(e.target.value)}
                    fullWidth
                    size="small"
                />
            );
        }
    };

    console.log(selectedChapterName)

    return (
        <Container maxWidth="md" sx={{ py: 4 }}>
            <Box sx={{ bgcolor: 'background.paper', p: 3, borderRadius: 2, boxShadow: 1 }}>
                <Stack spacing={3}>
                    {/* Question Type Selector */}
                    <TextField
                        select
                        label="Question Type"
                        value={questionType}
                        onChange={handleQuestionTypeChange}
                        fullWidth
                        size="small"
                    >
                        <MenuItem value="text">Plain Text</MenuItem>
                        <MenuItem value="html">HTML Content</MenuItem>
                        <MenuItem value="api">API Format</MenuItem>
                    </TextField>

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
                                label="Select Subject"
                                size="small"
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
                        disabled={!selectedSubjectId}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                label="Select Chapter"
                                size="small"
                            />
                        )}
                    />

                    {/* Dynamic Question Input */}
                    {renderQuestionInput()}

                    <Grid container spacing={2} justifyContent="flex-end">
                        <Grid item xs={12} sm={6} md={4}>
                            <Button
                                variant="outlined"
                                fullWidth
                                size="large"
                                onClick={() => {
                                    setQuestionText("");
                                    setHtmlContent("");
                                    setSelectedSubjectId("");
                                    setSelectedChapterId("");
                                    setQuestionType("text");
                                }}
                            >
                                Reset
                            </Button>
                        </Grid>
                        <Grid item xs={12} sm={6} md={4}>
                            <Button
                                variant="contained"
                                fullWidth
                                size="large"
                                onClick={handleSave}
                                disabled={!selectedSubjectId || (!questionText.trim() && !htmlContent.trim())}
                            >
                                Save Question
                            </Button>
                        </Grid>
                    </Grid>
                </Stack>
            </Box>
        </Container>
    );
}
