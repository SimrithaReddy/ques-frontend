import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useEffect } from 'react';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import { commonData } from '../utils/commonData';
import {
    Box, Typography, Container, Grid, Card, CardContent, Button,
    useTheme, useMediaQuery
} from '@mui/material';


export default function CheckScores() {
    const navigate = useNavigate();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("md"));

    const [subjectArr, setSubjectArr] = React.useState([]);
    const [chapterArr, setChapterArr] = React.useState([]);
    const [selectedSubjectId, setSelectedSubjectId] = React.useState('');
    const [selectedChapterId, setSelectedChapterId] = React.useState('');
    const [scoreData, setScoreData] = React.useState({});
    const [loading, setLoading] = React.useState(false);
    const [subjectSearchText, setSubjectSearchText] = React.useState("");
    const [searchText, setSearchText] = React.useState("");

    // 📌 Fetch Subjects
    useEffect(() => {
        const fetchSubjects = async () => {
            try {
                const userData = JSON.parse(localStorage.getItem('userData'));
                const res = await axios.post(`${commonData.apiBAseUrl}getSubjects`, { user_id: userData?._id });
                if (res?.data?.data) setSubjectArr(res.data.data);
            } catch (e) { console.log(e); }
        };
        fetchSubjects();
    }, []);

    // 📌 Subject select
    const handleSubjectChange = async (_, value) => {
        setSelectedSubjectId(value?._id || '');
        setSelectedChapterId('');
        setScoreData({});
        try {
            const userData = JSON.parse(localStorage.getItem('userData'));
            const res = await axios.post(
                `${commonData.apiBAseUrl}getChapterSubject?subject_id=${value?._id}`,
                { user_id: userData?._id }
            );
            setChapterArr(res?.data?.data || []);
        } catch (e) { console.log(e); }
    };

    // 📌 Chapter select
    const handleChapterChange = (_, value) => {
        setSelectedChapterId(value?._id || '');
        setScoreData({});
    };

    // 📌 Fetch Analytics
    const handleCheckScore = async () => {
        setLoading(true);
        try {
            const userData = JSON.parse(localStorage.getItem('userData'));
            const res = await axios.post(`${commonData.apiBAseUrl}getChapterWiseScores`, {
                user_id: userData._id,
                subject_id: selectedSubjectId,
                chapter_id: selectedChapterId || null,
            });

            const d = res?.data?.data || {};

            setScoreData({
                overAllScore: Number(d.overall_score ?? d.overAllScore ?? 0),
                tests_taken: Number(d.tests_completed ?? d.tests_taken ?? 0),
                ttl_user_achieved_marks: Number(d.achieved ?? d.ttl_user_achieved_marks ?? 0),
                ttl_test_marks: Number(d.total ?? d.ttl_test_marks ?? 0),
                aboveLine: Number(d.above_80 ?? d.aboveLine ?? 0),
                arr: Array.isArray(d.arr) ? d.arr : []
            });

        } catch {
            alert("Score fetch failed");
        }
        setLoading(false);
    };

    return (
        <Box sx={{ bgcolor: "#fafafa", minHeight: "100vh", py: 4 }}>
            <Container maxWidth="lg">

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

                {/* 🎯 Filters Row */}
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
                                    <TextField {...params} label="Select Subject (Optional)" size="small" />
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
                        </Box>

                        {/* RIGHT SIDE: Search Button */}
                        <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end", minWidth: "150px" }}>
                            <Button
                                disabled={loading}
                                variant="contained"
                                color="primary"
                                // startIcon={<SearchIcon />}
                                onClick={handleCheckScore}
                                size={isMobile ? 'small' : 'medium'}
                            >
                                ANALYZE
                            </Button>

                        </Box>
                    </Box>
                </Box>

                {/* 🟩 Score Cards */}
                {scoreData.overAllScore !== undefined && (
                    <Grid container spacing={2} mb={4} justifyContent="center" textAlign="center">
                        {[
                            { title: "🏆 Overall Score", value: `${scoreData.overAllScore}%`, color: "#4CAF50" },
                            { title: "🧪 Tests Completed", value: scoreData.tests_taken, color: "#03A9F4" },
                            { title: "📌 Total Marks", value: `${scoreData.ttl_user_achieved_marks} / ${scoreData.ttl_test_marks}`, color: "#1976d2" },
                            { title: "🔥 80%+ Scores", value: scoreData.aboveLine, color: "#FF9800" }
                        ].map((card, i) => (
                            <Grid item xs={5} sm={2} key={i}>
                                <Card sx={{ bgcolor: card.color, color: "white", borderRadius: 2 }}>
                                    <CardContent>
                                        <Typography fontWeight="bold">{card.title}</Typography>
                                        <Typography variant="h10" fontWeight="bold">{card.value}</Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                )}

                {/* 📄 Table Instead of Bar Chart */}
                {scoreData.arr?.length > 0 && (
                    <Box sx={{ mt: 5 }}>
                        <Typography variant="h6" fontWeight="bold" mb={2}>
                            📄 Chapter Wise Results
                        </Typography>

                        <Box sx={{
                            overflowX: "auto",
                            borderRadius: 2,
                            border: "1px solid #ddd",
                            bgcolor: "white"
                        }}>
                            <table style={{
                                width: "100%",
                                borderCollapse: "collapse",
                                textAlign: "center"
                            }}>
                                <thead style={{ background: "#1976d2", color: "white" }}>
                                    <tr>
                                        <th style={{ padding: "12px" }}>Chapter</th>
                                        <th>Tests Taken</th>
                                        <th>Marks (Achieved / Total)</th>
                                        <th>Score %</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {scoreData?.arr?.map((item, index) => {
                                        const percent = item?.score || 0;
                                        return (
                                            <tr key={index} style={{ borderBottom: "1px solid #ddd" }}>
                                                <td style={{ padding: "10px", whiteSpace: "nowrap" }}>
                                                    {item.chap_name ? `${item.chap_name}` : item.subject_name}
                                                </td>
                                                <td>{item.tests_taken || 0}</td>
                                                <td>{item.ttl_user_achieved_marks || 0} / {item.ttl_test_marks || 0}</td>
                                                <td style={{ fontWeight: "bold", color: percent >= 80 ? "green" : percent >= 60 ? "orange" : "red" }}>
                                                    {percent}%
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </Box>
                    </Box>
                )}

            </Container>
        </Box>
    );
}
