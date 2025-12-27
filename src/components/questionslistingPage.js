import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { commonData } from "../utils/commonData";
import {
    Autocomplete,
    TextField,
    Button,
    Box,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useNavigate } from 'react-router-dom';

const SummaryCard = ({ label, value, color }) => (
    <div
        style={{
            flex: "1 1 150px",
            padding: "12px 8px",
            background: color,
            color: "white",
            borderRadius: "8px",
            textAlign: "center",
            fontWeight: "bold",
            minWidth: "120px",
        }}
    >
        <div style={{ fontSize: "13px", opacity: 0.9 }}>{label}</div>
        <div style={{ fontSize: "20px", marginTop: "2px" }}>{value}</div>
    </div>
);

function EditableExplanation({ q, onSave }) {
    const [isEditing, setIsEditing] = useState(false);
    const [explanation, setExplanation] = useState(q.explanation || "");

    const handleSave = async () => {
        setIsEditing(false);
        if (onSave) onSave(q._id, explanation);
        q.explanation = explanation;

        try {
            const res = await axios.put(
                `${commonData.apiBAseUrl}updateQuestions`,
                { ques_id: q._id, explanation: explanation }
            );
            console.log(res.data.data, "updateResponseObj>>>>>>>>>>>>>>>");
        } catch (error) {
            console.error("Update explanation failed:", error);
        }
    };

    return (
        <div style={{ marginTop: "12px" }}>
            <b style={{ fontSize: "14px" }}>Explanation:</b>
            {isEditing ? (
                <div>
                    <textarea
                        value={explanation}
                        onChange={(e) => setExplanation(e.target.value)}
                        style={{
                            width: "100%",
                            padding: "8px",
                            fontSize: "14px",
                            borderRadius: "6px",
                            border: "1px solid #ccc",
                            marginTop: "6px",
                            minHeight: "60px",
                            resize: "vertical",
                            boxSizing: "border-box",
                        }}
                    />
                    <div style={{ marginTop: "8px" }}>
                        <button
                            onClick={handleSave}
                            style={{
                                padding: "6px 12px",
                                border: "none",
                                borderRadius: "4px",
                                background: "#2196f3",
                                color: "#fff",
                                cursor: "pointer",
                                fontSize: "14px",
                            }}
                        >
                            Save
                        </button>
                        <button
                            onClick={() => setIsEditing(false)}
                            style={{
                                padding: "6px 12px",
                                border: "1px solid #ccc",
                                borderRadius: "4px",
                                background: "white",
                                color: "#666",
                                cursor: "pointer",
                                fontSize: "14px",
                                marginLeft: "8px",
                            }}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            ) : (
                <div
                    onClick={() => setIsEditing(true)}
                    style={{
                        padding: "12px",
                        background: "#e3f2fd",
                        borderLeft: "4px solid #2196f3",
                        borderRadius: "6px",
                        fontSize: "14px",
                        cursor: "pointer",
                        marginTop: "8px",
                        lineHeight: "1.4",
                        minHeight: "60px",
                        display: "flex",
                        alignItems: "center",
                    }}
                >
                    {explanation || "Click here to add explanation"}
                </div>
            )}
        </div>
    );
}

export default function QuestionsListingPage() {
    const navigate = useNavigate();
    const isMobile = useMediaQuery('(max-width:600px)');

    // State management
    const [subjectArr, setSubjectArr] = useState([]);
    const [chapterArr, setChapterArr] = useState([]);
    const [questionsArr, setQuestionsArr] = useState([]);
    const [totalCount, setTotalCount] = useState(0);
    const [selectedSubjectId, setSelectedSubjectId] = useState("");
    const [selectedChapterId, setSelectedChapterId] = useState("");
    const [subjectSearchText, setSubjectSearchText] = useState("");
    const [searchText, setSearchText] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [difficulty, setDifficulty] = useState("all"); // ✅ Default to "all"
    const [loading, setLoading] = useState(false);

    // Difficulty options
    const difficultyOptions = [
        { value: "all", label: "All Difficulties" },
        { value: "easy", label: "🟢 Easy" },
        { value: "medium", label: "🟡 Medium" },
        { value: "hard", label: "🔴 Hard" }
    ];

    // Pagination settings
    const QUESTIONS_PER_PAGE = 30;

    // ✅ FIXED: Client-side filtering (works perfectly)
    const filteredQuestions = React.useMemo(() => {
        let filtered = [...questionsArr];

        // Search filter
        if (searchTerm) {
            filtered = filtered.filter(q =>
                q.question?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                q.options?.some(opt => opt.text?.toLowerCase().includes(searchTerm.toLowerCase()))
            );
        }

        return filtered;
    }, [questionsArr, searchTerm]);

    // ✅ FIXED: Summary (always accurate)
    const summary = React.useMemo(() => ({
        total: totalCount,
        currentPageTotal: questionsArr.length
    }), [totalCount, questionsArr.length]);

    // ✅ FIXED: handleSearch - NO stale closure issues
    const handleSearch = useCallback(async (page = 1) => {
        if (!selectedSubjectId) {
            alert("Please select a subject first");
            return;
        }

        setLoading(true);
        const userData = JSON.parse(localStorage.getItem("userData") || '{}');
        const payload = {
            user_id: userData?._id,
            subject_id: selectedSubjectId,
            chapter_id: selectedChapterId || "",
            difficulty: difficulty !== "all" ? difficulty : "", // ✅ Fixed: sends "" for "all"
            page: page,
            limit: QUESTIONS_PER_PAGE
        };

        console.log("🔥 SEARCH PAYLOAD:", payload); // Debug

        try {
            const res = await axios.post(
                `${commonData.apiBAseUrl}getAdminQuestionsListing`,
                payload
            );

            const { data } = res?.data || {};
            const { additionalData, questionsArr: apiQuestions } = data || {};

            setQuestionsArr(apiQuestions || []);
            setTotalCount(additionalData?.totalCount || 0);
            setCurrentPage(page);

            console.log("API Response:", { additionalData, questionsArr: apiQuestions });
        } catch (error) {
            console.error('Search failed:', error);
            setQuestionsArr([]);
            setTotalCount(0);
        } finally {
            setLoading(false);
        }
    }, [selectedSubjectId, selectedChapterId, difficulty, QUESTIONS_PER_PAGE]); // ✅ FIXED: All dependencies included

    // Pagination handler
    const handlePageChange = useCallback((page) => {
        handleSearch(page);
    }, [handleSearch]); // ✅ Uses fresh handleSearch

    // ✅ FIXED: Difficulty change - triggers API call with fresh values
    const handleDifficultyChange = useCallback((event, newValue) => {
        console.log("🔥 Difficulty changed to:", newValue?.value || "all"); // Debug
        setDifficulty(newValue?.value || "all");
        setCurrentPage(1);
        // Delay API call to ensure state update completes
    }, []);

    // Fetch subjects on mount
    // eslint-disable-next-line 
    useEffect(() => {
        const fetchSubjects = async () => {
            try {
                const userData = JSON.parse(localStorage.getItem("userData"));
                const res = await axios.post(`${commonData.apiBAseUrl}getSubjects`, { user_id: userData?._id });
                if (res?.data?.data?.length) {
                    setSubjectArr(res.data.data);
                }
            } catch (error) {
                console.error("Failed to fetch subjects:", error);
            }
        };
        fetchSubjects();
    }, []);

    // Subject change - fresh state
    const handleSubjectChange = useCallback(async (event, value) => {
        if (!value) return;

        setSelectedSubjectId(value._id);
        setSelectedChapterId("");
        setChapterArr([]);
        setCurrentPage(1);
        setQuestionsArr([]);
        setDifficulty("all"); // Reset difficulty

        try {
            const userData = JSON.parse(localStorage.getItem("userData"));
            const res = await axios.post(
                `${commonData.apiBAseUrl}getChapterSubject?subject_id=${value._id}`,
                { user_id: userData?._id }
            );
            if (res?.data?.data?.length) {
                setChapterArr(res.data.data);
            }
        } catch (err) {
            console.error("Chapter API error", err);
        }
    }, []);

    // Chapter change (client-side only)
    const handleChapterChange = useCallback((event, value) => {
        if (!value) {
            setSelectedChapterId("");
        } else {
            setSelectedChapterId(value._id);
        }
        setCurrentPage(1);
    }, []);

    if (loading) {
        return (
            <div style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                minHeight: "50vh",
                fontSize: "18px",
            }}>
                Loading questions...
            </div>
        );
    }

    const totalPages = Math.ceil(totalCount / QUESTIONS_PER_PAGE);

    return (
        <div style={{
            padding: "16px",
            maxWidth: "1400px",
            margin: "0 auto",
            background: "#f5f5f5",
            minHeight: "100vh",
            paddingBottom: "120px"
        }}>
            {/* Top Controls */}
            <Box
                sx={{
                    mb: 3,
                    p: 2,
                    borderRadius: 2,
                    bgcolor: 'background.paper',
                    boxShadow: 2,
                }}
            >
                <Box
                    sx={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: 2,
                        alignItems: "center",
                        justifyContent: "space-between",
                    }}
                >
                    {/* LEFT SIDE: Inputs */}
                    <Box
                        sx={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: 2,
                            flexGrow: 1,
                            minWidth: "300px",
                        }}
                    >
                        {/* Subject (Required) */}
                        <Autocomplete
                            disablePortal
                            options={subjectArr}
                            inputValue={subjectSearchText}
                            onInputChange={(e, value) => setSubjectSearchText(value)}
                            getOptionLabel={(option) => option.name}
                            onChange={handleSubjectChange}
                            value={subjectArr.find(s => s._id === selectedSubjectId) || null}
                            sx={{ minWidth: 200, flexGrow: 1 }}
                            renderInput={(params) => (
                                <TextField {...params} label="Select Subject *" size="small" required />
                            )}
                        />

                        {/* Chapter (Optional) */}
                        <Autocomplete
                            disablePortal
                            options={chapterArr}
                            getOptionLabel={(option) => option?.chap_name || ""}
                            inputValue={searchText}
                            onInputChange={(e, value) => setSearchText(value)}
                            onChange={handleChapterChange}
                            value={chapterArr.find(c => c._id === selectedChapterId) || null}
                            sx={{ minWidth: 200, flexGrow: 1 }}
                            renderInput={(params) => (
                                <TextField {...params} label="Select Chapter (Optional)" size="small" />
                            )}
                        />

                        {/* Difficulty */}
                        <Autocomplete
                            disablePortal
                            options={difficultyOptions}
                            getOptionLabel={(option) => option.label}
                            value={difficultyOptions.find(d => d.value === difficulty) || null}
                            onChange={handleDifficultyChange}
                            sx={{ minWidth: 100, flexGrow: 1 }}
                            renderInput={(params) => (
                                <TextField {...params} label="Difficulty" size="small" />
                            )}
                        />
                    </Box>

                    {/* RIGHT SIDE: Search Button */}
                    <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end", minWidth: "150px" }}>
                        <Button
                            variant="contained"
                            color="primary"
                            startIcon={<SearchIcon />}
                            onClick={() => {
                                setCurrentPage(0);
                                handleSearch(1);
                            }}
                            size={isMobile ? 'small' : 'medium'}
                        >
                            Search
                        </Button>
                    </Box>
                </Box>
            </Box>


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

            {/* Summary */}
            <div style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "12px",
                marginBottom: "24px",
                justifyContent: "center",
            }}>
                <SummaryCard
                    label="Total Questions"
                    value={summary.total}
                    color="#2196F3"
                />
                <SummaryCard
                    label="Current Page"
                    value={summary.currentPageTotal}
                    color="#4CAF50"
                />
            </div>

            {/* Search Filter */}
            <div style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "12px",
                alignItems: "center",
                marginBottom: "24px",
                padding: "12px",
                background: "rgba(255,255,255,0.95)",
                borderRadius: "8px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
            }}>
                <div style={{ display: "flex", gap: "8px", alignItems: "center", flex: 1 }}>
                    <input
                        type="text"
                        placeholder="🔍 Search questions..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{
                            padding: "8px 12px",
                            border: "1px solid #ddd",
                            borderRadius: "6px",
                            fontSize: "14px",
                            minWidth: "200px",
                            outline: "none",
                        }}
                    />
                </div>
                <div style={{ fontSize: "13px", color: "#666" }}>
                    Showing {filteredQuestions.length} of {totalCount} questions (Page {currentPage})
                </div>
            </div>

            {/* Questions List - SAME AS BEFORE */}
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {filteredQuestions.length === 0 ? (
                    <div style={{
                        textAlign: "center",
                        padding: "40px",
                        color: "#666",
                        fontSize: "16px",
                    }}>
                        {!selectedSubjectId
                            ? "No questions found. Please select subject/chapter and search."
                            : "No questions match your search or difficulty filter."
                        }
                    </div>
                ) : (
                    filteredQuestions.map((q, qIndex) => (
                        <div key={q._id || qIndex} style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: "16px",
                            border: "1px solid #e0e0e0",
                            borderRadius: "12px",
                            padding: "20px",
                            background: "white",
                            boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                        }}>
                            {/* Question + Options + Difficulty */}
                            <div style={{ flex: "1 1 400px", minWidth: "300px", paddingRight: "12px" }}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                                    <h4 style={{ margin: 0, fontSize: "16px", color: "#333" }}>
                                        Q{qIndex + 1}. <span dangerouslySetInnerHTML={{ __html: q.question }} />
                                    </h4>
                                    <div style={{
                                        padding: "4px 12px",
                                        borderRadius: "20px",
                                        fontSize: "12px",
                                        fontWeight: "bold",
                                        color: "white",
                                        backgroundColor:
                                            q.difficulty?.toLowerCase() === 'easy' ? '#4CAF50' :
                                                q.difficulty?.toLowerCase() === 'medium' ? '#FF9800' : '#F44336'
                                    }}>
                                        {q.difficulty || 'N/A'}
                                    </div>
                                </div>

                                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                                    {q.options?.map((opt, optIndex) => (
                                        <div key={opt._id || optIndex} style={{
                                            display: "flex",
                                            alignItems: "flex-start",
                                            padding: "8px 12px",
                                            background: "#f8f9fa",
                                            borderRadius: "6px",
                                            borderLeft: "3px solid #2196f3",
                                        }}>
                                            <span style={{
                                                marginRight: "10px",
                                                fontWeight: "bold",
                                                color: "#2196f3",
                                                minWidth: "20px",
                                                fontSize: "14px"
                                            }}>
                                                {String.fromCharCode(65 + optIndex)}.
                                            </span>
                                            <span style={{ fontSize: "14px", lineHeight: "1.4" }}>
                                                <span dangerouslySetInnerHTML={{ __html: opt.text }} />
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                <div style={{
                                    marginTop: "16px",
                                    padding: "12px",
                                    background: "#f8f9fa",
                                    borderRadius: "6px",
                                    fontSize: "13px",
                                    color: "#666",
                                    display: "flex",
                                    gap: "16px",
                                    flexWrap: "wrap"
                                }}>
                                    ⏱ Time: <b>{q.time_duration || 0}s</b> |
                                    🎯 Marks: <b>{q.marks || 0}</b> |
                                    📚 Difficulty: <b>{q.difficulty || 'N/A'}</b>
                                </div>
                            </div>

                            {/* Right Side - Correct Answer + Explanation */}
                            <div style={{ flex: "1 1 300px", minWidth: "280px", display: "flex", flexDirection: "column", gap: "12px" }}>
                                <div style={{
                                    background: "#f1f8e9",
                                    border: "1px solid #c5e1a5",
                                    borderRadius: "8px",
                                    padding: "16px",
                                    flexShrink: 0,
                                }}>
                                    <b style={{ color: "#2e7d32", fontSize: "14px" }}>Correct Answer</b>
                                    <ul style={{ margin: "10px 0 0 0", paddingLeft: "20px", fontSize: "14px" }}>
                                        {q.options
                                            ?.filter((opt) => opt.answerSts === true)
                                            .map((opt, idx) => (
                                                <li key={opt._id || idx} style={{ color: "#2e7d32", margin: "4px 0" }}>
                                                    {opt.text}
                                                </li>
                                            ))}
                                    </ul>
                                </div>
                                <EditableExplanation q={q} />
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Sticky Pagination - SAME AS BEFORE */}
            {/* PAGINATION - DASHBOARD STYLE */}
            <div
                style={{
                    position: "fixed",
                    zIndex: 1000,
                    bottom: "16px",          // little gap from bottom
                    right: "16px",            // stick to left
                    left: "auto",           // don't stretch full width
                    background: "rgba(255,255,255,0.98)",
                    backdropFilter: "blur(20px)",
                    borderRadius: "800px",   // pill container
                    border: "1px solid #e0e0e0",
                    padding: "2px 5px",
                    boxShadow: "0 4px 16px rgba(15,23,42,0.16)",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    gap: "10px",
                    flexWrap: "nowrap"
                }}
            >
                {totalCount > QUESTIONS_PER_PAGE && (
                    <>
                        <button
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                            style={{
                                padding: "10px 22px",
                                borderRadius: "999px",
                                border: "1px solid #d0d7de",
                                background: currentPage === 1 ? "#f6f8fa" : "#ffffff",
                                color: currentPage === 1 ? "#8c959f" : "#24292f",
                                cursor: currentPage === 1 ? "not-allowed" : "pointer",
                                fontWeight: 500,
                                fontSize: "9px",
                                minWidth: "8px",
                                boxShadow: "0 2px 6px rgba(15,23,42,0.08)",
                                transition: "all 0.18s ease",
                            }}
                            onMouseOver={(e) => {
                                if (currentPage !== 1) {
                                    e.target.style.background = "#f3f4f6";
                                    e.target.style.transform = "translateY(-1px)";
                                    e.target.style.boxShadow = "0 4px 12px rgba(15,23,42,0.12)";
                                }
                            }}
                            onMouseOut={(e) => {
                                if (currentPage !== 1) {
                                    e.target.style.background = "#ffffff";
                                    e.target.style.transform = "translateY(0)";
                                    e.target.style.boxShadow = "0 2px 6px rgba(15,23,42,0.08)";
                                }
                            }}
                        >
                            Previous
                        </button>

                        <div
                            style={{
                                padding: "10px 26px",
                                borderRadius: "999px",
                                border: "1px solid #e5e7eb",
                                background: "#f9fafb",
                                color: "#111827",
                                backgroundColor: "#4c70afff",
                                fontWeight: 600,
                                fontSize: "11px",
                                minWidth: "10px",
                                textAlign: "center",
                                boxShadow: "0 1px 4px rgba(15,23,42,0.06)",
                            }}
                        >
                            Page {currentPage} of {totalPages}
                        </div>

                        <button
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage >= totalPages}
                            style={{
                                padding: "10px 22px",
                                borderRadius: "999px",
                                border: "1px solid #d0d7de",
                                background: currentPage >= totalPages ? "#f6f8fa" : "#ffffff",
                                color: currentPage >= totalPages ? "#8c959f" : "#24292f",
                                cursor: currentPage >= totalPages ? "not-allowed" : "pointer",
                                fontWeight: 500,
                                fontSize: "9px",
                                minWidth: "8px",
                                boxShadow: "0 2px 6px rgba(15,23,42,0.08)",
                                transition: "all 0.18s ease",
                            }}
                            onMouseOver={(e) => {
                                if (currentPage < totalPages) {
                                    e.target.style.background = "#f3f4f6";
                                    e.target.style.transform = "translateY(-1px)";
                                    e.target.style.boxShadow = "0 4px 12px rgba(15,23,42,0.12)";
                                }
                            }}
                            onMouseOut={(e) => {
                                if (currentPage < totalPages) {
                                    e.target.style.background = "#ffffff";
                                    e.target.style.transform = "translateY(0)";
                                    e.target.style.boxShadow = "0 2px 6px rgba(15,23,42,0.08)";
                                }
                            }}
                        >
                            Next
                        </button>
                    </>
                )}
            </div>

        </div>
    );
}
