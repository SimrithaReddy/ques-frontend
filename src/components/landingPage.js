import * as React from 'react';
import Button from '@mui/material/Button';
import axios from 'axios';
import { useEffect } from 'react';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import { useNavigate } from 'react-router-dom';
import { commonData } from '../utils/commonData';
import { encryptData } from '../utils/crypto';


import {
    Table,
    TableBody,
    TablePagination,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper
} from "@mui/material";

export default function LandingPage() {

    const navigate = useNavigate();
    const [subjectArr, setSubjectArr] = React.useState([]);
    const [chapterArr, setChapterArr] = React.useState([]);
    const [listingArr, setListingArr] = React.useState([]);
    const [selectedSubjectId, setSelectedSubjectId] = React.useState("");
    const [selectedSubjectName, setSelectedSubjectName] = React.useState("");
    const [selectedChapterName, setSelectedChapterName] = React.useState("");
    const [selectedChapterId, setSelectedChapterId] = React.useState("");
    const [ttlCount, setTtlCount] = React.useState(0);
    const [additionalData, setAdditionalData] = React.useState({});
    const [page, setPage] = React.useState(0);
    const [pageMetaObj, setPageMetaObj] = React.useState({});
    const [searchText, setSearchText] = React.useState("");
    const [subjectSearchText, setSubjectSearchText] = React.useState("");

    const rowsPerPage = 10;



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

    /* ================= SEARCH ================= */
    const handleSearch = async (pageNum = 1) => {
        const userData = JSON.parse(localStorage.getItem("userData"));

        const payload = {
            user_id: userData?._id,
            subject_id: selectedSubjectId,
            chapter_id: selectedChapterId,
            page: pageNum
        };

        const strPayload = JSON.stringify(payload);

        // ✅ READ FROM CACHE
        if (pageMetaObj?.[strPayload]?.[pageNum]) {
            setListingArr(pageMetaObj[strPayload][pageNum]);
            return;
        }

        // 🔥 API CALL
        const res = await axios.post(
            `${commonData.apiBAseUrl}getTestListings`,
            payload
        );

        const { data } = res?.data || {};
        const { ttl_count, additionalData, getData } = data || {};

        setListingArr(getData || []);
        setTtlCount(ttl_count || 0);
        setAdditionalData(additionalData || {});

        // ✅ SAVE TO CACHE (IMMUTABLE)
        setPageMetaObj(prev => ({
            ...prev,
            [strPayload]: {
                ...(prev[strPayload] || {}),
                [pageNum]: getData
            }
        }));


    };


    /* ================= NAVIGATION ================= */
    const handleClickOpen = () => {
        navigate("/taketest");
    };

    /* ================= NAVIGATION ================= */
    const handleAddQuestionsBtn = () => {
        navigate("/addQuestions");
    };

    /* ================= RESUME ================= */
    const handleResume = (value) => {
        const toEncryptValue = {
            test_response_id: value._id,
        };


        const encryptedData = encryptData(toEncryptValue);

        console.log(encryptedData, "encryptedData>>>>>>>>>>>>>>");

        navigate(`/addtest?data=${encodeURIComponent(encryptedData)}`);
    };

    const formatDate = (dateStr) => {
        const date = new Date(dateStr);

        const datePart = date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });

        const timePart = date.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false
        });

        return `${datePart} ${timePart}`;
    };

    const handleChangePage = async (event, newPage) => {
        console.log(newPage + 1, "newPage + 1>>>>>>>>>>>>>>");
        setPage(newPage);
        await handleSearch(newPage + 1)
    };



    // console.log(listingArr, ttlCount, "listingArr,ttlCount>>>>>>>>>>>>>>>>>");


    /* ================= UI ================= */
    return (
        <div style={{ padding: "2rem" }}>

            {/* ===== FILTER SECTION ===== */}
            <div style={{ display: "flex", gap: "1rem", marginBottom: "2rem" }}>
                <Autocomplete
                    disablePortal
                    options={subjectArr}
                    inputValue={subjectSearchText}
                    onInputChange={(e, value) => setSubjectSearchText(value)}
                    getOptionLabel={(option) => option.name}
                    onChange={handleSubjectChange}
                    sx={{ width: 250 }}
                    renderInput={(params) =>
                        <TextField {...params} label="Select Subject" />
                    }
                />
                <Autocomplete
                    disablePortal
                    options={chapterArr}
                    getOptionLabel={(option) => option?.chap_name || ""}
                    inputValue={searchText}
                    onInputChange={(e, value) => setSearchText(value)}
                    onChange={handleChapterChange}
                    sx={{ width: 250 }}
                    renderInput={(params) => (
                        <TextField {...params} label="Select Chapter" />
                    )}
                />



                <Button variant="contained" onClick={() => handleSearch(1)}>
                    Search
                </Button>

                <Button variant="contained" color="success" onClick={handleClickOpen}>
                    Take Test
                </Button>

                <Button variant="contained" color="secondary" onClick={handleAddQuestionsBtn}>
                    Add Questions
                </Button>


            </div>

            <div style={{ marginBottom: "12px" }}>
                {/* Subject / Chapter */}
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                        gap: "12px",
                        marginBottom: "10px",
                        fontSize: "14px"
                    }}
                >
                    <div><b>Subject Name:</b> {selectedSubjectName}</div>
                    <div><b>Chapter Name:</b> {selectedChapterName}</div>
                </div>

                {/* Counts */}
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                        gap: "12px",
                        fontSize: "14px"
                    }}
                >
                    <div><b>Total Tests Taken:</b> {ttlCount}</div>
                    <div><b>Total Marks:</b> {additionalData?.ttl_test_marks}</div>
                    <div><b>Total Achieved Marks:</b> {additionalData?.ttl_user_achieved_marks}</div>
                    <div><b>Total Score:</b> {additionalData?.score}</div>
                </div>
            </div>

            <TablePagination
                component="div"
                count={ttlCount}          // total tests from backend
                page={page}
                onPageChange={handleChangePage}
                rowsPerPage={rowsPerPage}
                rowsPerPageOptions={[10]}
            />

            {/* ===== LISTING TABLE ===== */}
            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell><b>Test Name</b></TableCell>
                            <TableCell><b>Created At</b></TableCell>
                            <TableCell align="center"><b>Score</b></TableCell>
                            <TableCell align="center"><b>Total Marks</b></TableCell>
                            <TableCell align="center"><b>Achieved Marks</b></TableCell>
                            <TableCell align="center"><b>No of Questions</b></TableCell>
                            <TableCell align="center"><b>Correct</b></TableCell>
                            <TableCell align="center"><b>Wrong</b></TableCell>
                            <TableCell align="center"><b>Not Attempted</b></TableCell>
                            <TableCell align="center"><b>Action</b></TableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {listingArr.map((row) => (
                            <TableRow key={row._id}>
                                <TableCell>{row.test_name}</TableCell>
                                <TableCell>{formatDate(row.createdAt)}</TableCell>
                                <TableCell align="center">{row.score}</TableCell>
                                <TableCell align="center">{row.ttl_test_marks}</TableCell>
                                <TableCell align="center">{row.ttl_user_achieved_marks}</TableCell>

                                <TableCell align="center" style={{ color: "green" }}>
                                    {row.ques_count}
                                </TableCell>

                                <TableCell align="center" style={{ color: "green" }}>
                                    {row.crct_ques_count}
                                </TableCell>

                                <TableCell align="center" style={{ color: "red" }}>
                                    {row.wrng_ques_count}
                                </TableCell>

                                <TableCell align="center" style={{ color: "gray" }}>
                                    {row.notAttempted_ques_count}
                                </TableCell>

                                <TableCell align="center">
                                    {row.submission_sts === 1 && (
                                        <Button size="small" variant="contained" onClick={() => handleResume(row)}>
                                            Resume
                                        </Button>
                                    )}

                                    {row.submission_sts === 2 && (
                                        <Button
                                            size="small"
                                            variant="outlined"
                                            color="success"
                                            onClick={() => navigate(`/result/${row._id}`)}
                                        >
                                            Result
                                        </Button>
                                    )}
                                </TableCell>
                            </TableRow>
                        ))}

                        {!listingArr.length && (
                            <TableRow>
                                <TableCell colSpan={9} align="center">
                                    No Tests Found
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>

                </Table>
            </TableContainer>

        </div>
    );
}
