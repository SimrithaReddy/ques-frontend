import * as React from 'react';
import Button from '@mui/material/Button';
import axios from 'axios';
import { useEffect } from 'react';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import { useNavigate } from 'react-router-dom';
import { commonData } from '../utils/commonData';
import { encryptData } from '../utils/crypto';
import SearchIcon from '@mui/icons-material/Search';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import AssessmentIcon from '@mui/icons-material/Assessment';
import DeleteIcon from '@mui/icons-material/Delete';
import Checkbox from '@mui/material/Checkbox';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import {
    Table,
    TableBody,
    TablePagination,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Box,
    Typography,
    useTheme,
    useMediaQuery,
} from "@mui/material";

export default function LandingPage() {
    const navigate = useNavigate();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));

    const [subjectArr, setSubjectArr] = React.useState([]);
    const [chapterArr, setChapterArr] = React.useState([]);
    const [listingArr, setListingArr] = React.useState([]);
    const [selectedSubjectId, setSelectedSubjectId] = React.useState("");
    // eslint-disable-next-line
    const [selectedSubjectName, setSelectedSubjectName] = React.useState("");
    // eslint-disable-next-line
    const [selectedChapterName, setSelectedChapterName] = React.useState("");
    const [selectedChapterId, setSelectedChapterId] = React.useState("");
    const [ttlCount, setTtlCount] = React.useState(0);
    const [additionalData, setAdditionalData] = React.useState({});
    const [page, setPage] = React.useState(0);
    const [pageMetaObj, setPageMetaObj] = React.useState({});
    const [searchText, setSearchText] = React.useState("");
    const [subjectSearchText, setSubjectSearchText] = React.useState("");
    // New states for delete functionality
    const [selectedTestIds, setSelectedTestIds] = React.useState([]);
    // eslint-disable-next-line
    const [selectAll, setSelectAll] = React.useState(false);
    const [openDeleteDialog, setOpenDeleteDialog] = React.useState(false);


    const rowsPerPage = 10;

    /* ================= FETCH SUBJECTS ================= */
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

    /* ================= SUBJECT CHANGE ================= */
    const handleSubjectChange = async (event, value) => {
        if (!value) return;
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
        const userData = JSON.parse(localStorage.getItem("userData") || '{}');
        const payload = {
            user_id: userData?._id,
            subject_id: selectedSubjectId,
            chapter_id: selectedChapterId,
            page: pageNum
        };
        const strPayload = JSON.stringify(payload);

        if (pageMetaObj?.[strPayload]?.[pageNum]) {
            setListingArr(pageMetaObj[strPayload][pageNum]);
            // Reset selection when new data loads
            setSelectedTestIds([]);
            setSelectAll(false);
            return;
        }

        try {
            const res = await axios.post(
                `${commonData.apiBAseUrl}getTestListings`,
                payload
            );
            const { data } = res?.data || {};
            const { ttl_count, additionalData, getData } = data || {};

            setListingArr(getData || []);
            setTtlCount(ttl_count || 0);
            setAdditionalData(additionalData || {});

            setPageMetaObj(prev => ({
                ...prev,
                [strPayload]: {
                    ...(prev[strPayload] || {}),
                    [pageNum]: getData
                }
            }));
            // Reset selection when new data loads
            setSelectedTestIds([]);
            setSelectAll(false);
        } catch (error) {
            console.error('Search failed:', error);
        }
    };

    /* ================= DELETE TESTS ================= */
    const handleDeleteTests = async () => {
        try {
            const userData = JSON.parse(localStorage.getItem("userData") || '{}');

            const payload = {
                user_id: userData?._id,
                test_response_ids: selectedTestIds
            };

            await axios.post(`${commonData.apiBAseUrl}deleteUserTestResponses`, payload);

            // Refresh the current page after deletion
            await handleSearch(page + 1);

            // Reset selection
            setSelectedTestIds([]);
            setSelectAll(false);
            setOpenDeleteDialog(false);
            setPageMetaObj({});
            setListingArr([]);


            alert(`${selectedTestIds.length} test(s) deleted successfully`);
        } catch (error) {
            console.error('Delete failed:', error);
            alert('Failed to delete tests');
        }
    };



    /* ================= SELECTION HANDLERS ================= */
    const handleSelectAllChange = (event) => {
        if (event.target.checked) {
            setSelectedTestIds(listingArr.map(row => row._id));
        } else {
            setSelectedTestIds([]);
        }
        setSelectAll(event.target.checked);
    };



    const handleRowSelect = (rowId) => {
        setSelectedTestIds(prev => {
            const newSelected = prev.includes(rowId)
                ? prev.filter(id => id !== rowId)
                : [...prev, rowId];
            setSelectAll(newSelected.length === listingArr.length);
            return newSelected;
        });
    };

    const isSelected = (rowId) => selectedTestIds.includes(rowId);

    /* ================= NAVIGATION ================= */
    const handleClickOpen = () => navigate("/taketest");
    const handleAddQuestionsBtn = () => navigate("/addQuestions");
    const handleQuestionsListingNavigation = () => navigate("/questions-listing");

    const handleResume = (value) => {
        const toEncryptValue = { test_response_id: value._id };
        const encryptedData = encryptData(toEncryptValue);
        navigate(`/addtest?data=${encodeURIComponent(encryptedData)}`);
    };

    const formatDate = (dateStr) => {
        const date = new Date(dateStr);

        // Extract exact date components
        const day = date.getUTCDate().toString().padStart(2, '0');
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
            "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const month = monthNames[date.getUTCMonth()];
        const year = date.getUTCFullYear();

        // Extract exact time components (24hr format)
        const hours = date.getUTCHours().toString().padStart(2, '0');
        const minutes = date.getUTCMinutes().toString().padStart(2, '0');

        return `${day} ${month} ${year} ${hours}:${minutes}`;
    };

    const handleChangePage = async (event, newPage) => {
        setPage(newPage);
        await handleSearch(newPage + 1);
    };

    /* ================= DELETE CONFIRMATION DIALOG ================= */
    const DeleteConfirmDialog = () => (
        <Dialog
            open={openDeleteDialog}
            onClose={() => setOpenDeleteDialog(false)}
            maxWidth="sm"
            fullWidth
        >
            <DialogTitle>
                Delete {selectedTestIds.length} Test{selectedTestIds.length !== 1 ? 's' : ''}?
            </DialogTitle>
            <DialogContent>
                <Typography>
                    Are you sure you want to delete the selected test(s)? This action cannot be undone.
                </Typography>
            </DialogContent>
            <DialogActions>
                <Button onClick={() => setOpenDeleteDialog(false)}>
                    Cancel
                </Button>
                <Button
                    onClick={handleDeleteTests}
                    variant="contained"
                    color="error"
                    startIcon={<DeleteIcon />}
                    disabled={selectedTestIds.length === 0}
                >
                    Delete
                </Button>
            </DialogActions>
        </Dialog>
    );




    return (
        <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, maxWidth: '100%', mx: 'auto' }}>
            {/* ===== FILTER SECTION ===== */}
            <Box
                sx={{
                    mb: 4,
                    p: 2,
                    borderRadius: 2,
                    bgcolor: 'background.paper',
                    boxShadow: 2,
                }}
            >
                {/* Top row: title + primary actions */}
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: 1.5,
                        mb: 2,
                    }}
                >
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        Filters
                    </Typography>

                    <Box
                        sx={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: 1,
                            justifyContent: { xs: 'flex-start', md: 'flex-end' },
                        }}
                    >
                        <Button
                            variant="contained"
                            color="success"
                            startIcon={<PlayArrowIcon />}
                            onClick={handleClickOpen}
                            size={isMobile ? 'small' : 'medium'}
                        >
                            Take Test
                        </Button>
                        <Button
                            variant="outlined"
                            color="info"
                            startIcon={< AssessmentIcon />}
                            onClick={() => navigate("/check-scores")}
                            size={isMobile ? 'small' : 'medium'}
                        >
                            Scores
                        </Button>

                        <Button
                            variant="outlined"
                            color="primary"  // ← color diff
                            startIcon={<MenuBookIcon />}  // ← icon diff
                            onClick={handleQuestionsListingNavigation}
                            size={isMobile ? 'small' : 'medium'}
                        >
                            Questions
                        </Button>

                        <Button
                            variant="outlined"
                            color="secondary"
                            startIcon={<AddCircleOutlineIcon />}
                            onClick={handleAddQuestionsBtn}
                            size={isMobile ? 'small' : 'medium'}
                        >
                            Add Q's
                        </Button>
                    </Box>
                </Box>

                {/* Bottom row: actual filters */}
                <Box
                    sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 2,
                    }}
                >
                    {/* LEFT SIDE: Subject & Chapter */}
                    <Box
                        sx={{
                            display: 'flex',
                            flexGrow: 1,
                            gap: 2,
                            minWidth: '300px',
                        }}
                    >
                        <Autocomplete
                            disablePortal
                            options={subjectArr}
                            inputValue={subjectSearchText}
                            onInputChange={(e, value) => setSubjectSearchText(value)}
                            getOptionLabel={(option) => option.name}
                            onChange={handleSubjectChange}
                            sx={{ minWidth: 180, flexGrow: 1 }}
                            renderInput={(params) => (
                                <TextField {...params} label="Subject" size="small" fullWidth />
                            )}
                        />

                        <Autocomplete
                            disablePortal
                            options={chapterArr}
                            getOptionLabel={(option) => option?.chap_name || ""}
                            inputValue={searchText}
                            onInputChange={(e, value) => setSearchText(value)}
                            onChange={handleChapterChange}
                            sx={{ minWidth: 180, flexGrow: 1 }}
                            renderInput={(params) => (
                                <TextField {...params} label="Chapter" size="small" fullWidth />
                            )}
                        />
                    </Box>

                    {/* RIGHT SIDE: Search & Clear */}
                    <Box
                        sx={{
                            display: 'flex',
                            gap: 1,
                            justifyContent: 'flex-end',
                            minWidth: '200px',
                        }}
                    >
                        <Button
                            variant="contained"
                            color="primary"
                            startIcon={<SearchIcon />}
                            onClick={() => {
                                setPage(0);
                                handleSearch(1);
                            }}
                            size={isMobile ? 'small' : 'medium'}
                        >
                            Search
                        </Button>

                        <Button
                            variant="text"
                            color="inherit"
                            onClick={() => {
                                setSelectedSubjectId("");
                                setSelectedSubjectName("");
                                setSelectedChapterId("");
                                setSelectedChapterName("");
                                setSubjectSearchText("");
                                setSearchText("");
                                setListingArr([]);
                                setTtlCount(0);
                                setAdditionalData({});
                                setPageMetaObj({});
                                setPage(0);
                            }}
                            size={isMobile ? 'small' : 'medium'}
                        >
                            Clear
                        </Button>
                    </Box>
                </Box>


            </Box>


            {/* ===== STATS SECTION (Centered Minimal) ===== */}
            {listingArr?.length > 0 && (
                <Box sx={{ mb: 2, display: 'flex', justifyContent: 'center' }}>
                    <Box
                        sx={{
                            display: 'flex',
                            gap: 2,
                            justifyContent: 'center',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                        }}
                    >
                        {/* Tests Taken */}
                        <Box
                            sx={{
                                px: 2,
                                py: 1,
                                borderRadius: 1,
                                border: '1px solid',
                                borderColor: 'grey.300',
                                textAlign: 'center',
                                width: 'fit-content',       // <-- no stretching
                            }}
                        >
                            <Typography sx={{ fontSize: '0.7rem', color: 'text.secondary' }}>Tests Taken</Typography>
                            <Typography sx={{ fontSize: '1.1rem', fontWeight: 600, color: 'primary.main' }}>
                                {ttlCount}
                            </Typography>
                        </Box>

                        {/* Overall Score */}
                        <Box
                            sx={{
                                px: 2,
                                py: 1,
                                borderRadius: 1,
                                border: '1px solid',
                                borderColor: 'primary.main',
                                textAlign: 'center',
                                width: 'fit-content',       // <-- no stretching
                                bgcolor: 'primary.light',
                            }}
                        >
                            <Typography sx={{ fontSize: '0.7rem', color: 'primary.dark' }}>Overall Score</Typography>
                            <Typography sx={{ fontSize: '1.1rem', fontWeight: 600, color: 'primary.dark' }}>
                                {additionalData?.score || 0}%
                            </Typography>
                        </Box>
                    </Box>
                </Box>
            )}

            <DeleteConfirmDialog />

            {/* ===== PAGINATION & TABLE ===== */}
            {listingArr?.length > 0 && <Box sx={{ mb: 2 }}>
                <TablePagination
                    component="div"
                    count={ttlCount}
                    page={page}
                    onPageChange={handleChangePage}
                    rowsPerPage={rowsPerPage}
                    rowsPerPageOptions={[10]}
                    showFirstButton
                    showLastButton
                />
            </Box>}

            {/* ===== BULK DELETE BUTTON (shows when items selected) ===== */}
            {selectedTestIds.length > 0 && (
                <Paper
                    elevation={2}
                    sx={{
                        mt: 2,
                        px: 2,
                        py: 1,
                        display: 'flex',
                        justifyContent: 'flex-end', // 👉 moves it to the right side
                        alignItems: 'center',
                        width: 'fit-content',       // 👉 doesn't occupy the entire middle
                        ml: 'auto',                 // 👉 aligns right
                        bgcolor: 'error.light',
                        border: '1px solid',
                        borderColor: 'error.main',
                        color: 'black',
                        borderRadius: 1.5
                    }}
                >
                    <Typography sx={{ mr: 2, fontSize: '0.85rem', fontWeight: 500 }}>
                        {selectedTestIds.length} test{selectedTestIds.length !== 1 ? 's' : ''} selected
                    </Typography>

                    <Button
                        variant="contained"
                        color="error"
                        startIcon={<DeleteIcon />}
                        onClick={() => setOpenDeleteDialog(true)}
                        sx={{
                            textTransform: 'none',
                            fontSize: '0.75rem',
                            py: 0.4,
                            px: 1.4,
                            boxShadow: 'none',
                            '&:hover': { boxShadow: 'none' }
                        }}
                    >
                        Delete
                    </Button>
                </Paper>
            )}

            {/* ===== LISTING TABLE ===== */}
            {listingArr?.length > 0 ?
                (
                    <TableContainer component={Paper} sx={{ borderRadius: 2, overflow: 'hidden' }}>
                        <Table stickyHeader>
                            <TableHead sx={{ bgcolor: 'primary.main' }}>
                                <TableRow>
                                    <TableCell sx={{ color: 'rgba(1, 28, 28, 1)', fontWeight: 'bold' }}>Test Name</TableCell>
                                    <TableCell sx={{ color: 'rgba(1, 28, 28, 1)', fontWeight: 'bold' }}>Created</TableCell>
                                    <TableCell sx={{ color: 'rgba(1, 28, 28, 1)', fontWeight: 'bold', textAlign: 'center' }}>Score</TableCell>
                                    <TableCell sx={{ color: 'rgba(1, 28, 28, 1)', fontWeight: 'bold', textAlign: 'center' }}>Total Marks</TableCell>
                                    <TableCell sx={{ color: 'rgba(1, 28, 28, 1)', fontWeight: 'bold', textAlign: 'center' }}>Achieved</TableCell>
                                    <TableCell sx={{ color: 'rgba(1, 28, 28, 1)', fontWeight: 'bold', textAlign: 'center' }}>Questions</TableCell>
                                    <TableCell sx={{ color: 'rgba(1, 28, 28, 1)', fontWeight: 'bold', textAlign: 'center' }}>✓ Correct</TableCell>
                                    <TableCell sx={{ color: 'rgba(1, 28, 28, 1)', fontWeight: 'bold', textAlign: 'center' }}>✗ Wrong</TableCell>
                                    <TableCell sx={{ color: 'rgba(1, 28, 28, 1)', fontWeight: 'bold', textAlign: 'center' }}>-- Not Attempted</TableCell>
                                    {/* ✅ SELECT ALL CHECKBOX ADDED */}
                                    <TableCell align="center" sx={{ color: 'rgba(1, 28, 28, 1)', fontWeight: 'bold' }}>
                                        <Checkbox
                                            indeterminate={selectedTestIds.length > 0 && selectedTestIds.length < listingArr.length}
                                            checked={selectAll && listingArr.length > 0}
                                            onChange={handleSelectAllChange}
                                            sx={{
                                                color: 'rgba(1, 28, 28, 1)',
                                                '&.Mui-checked': { color: 'rgba(1, 28, 28, 1)' },
                                                p: 0.5
                                            }}
                                        />
                                    </TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {listingArr.map((row) => (
                                    <TableRow key={row._id} hover>
                                        <TableCell>{row.test_name}</TableCell>
                                        <TableCell>{formatDate(row.createdAt)}</TableCell>
                                        <TableCell align="center" sx={{ fontWeight: 'bold', color: 'success.main' }}>
                                            {row.score}%
                                        </TableCell>
                                        <TableCell align="center">{row.ttl_test_marks}</TableCell>
                                        <TableCell align="center" sx={{ color: 'primary.main', fontWeight: 'bold' }}>
                                            {row.ttl_user_achieved_marks}
                                        </TableCell>
                                        <TableCell align="center" sx={{ color: 'success.main' }}>{row.ques_count}</TableCell>
                                        <TableCell align="center" sx={{ color: 'success.main', fontWeight: 'bold' }}>
                                            {row.crct_ques_count}
                                        </TableCell>
                                        <TableCell align="center" sx={{ color: 'error.main', fontWeight: 'bold' }}>
                                            {row.wrng_ques_count}
                                        </TableCell>
                                        <TableCell align="center" sx={{ color: 'text.secondary' }}>
                                            {row.notAttempted_ques_count}
                                        </TableCell>
                                        <TableCell align="center">
                                            <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center', justifyContent: 'center' }}>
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
                                                <Checkbox
                                                    checked={isSelected(row._id)}
                                                    onChange={() => handleRowSelect(row._id)}
                                                    size="small"
                                                    sx={{ p: 0.25 }}
                                                />
                                            </Box>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {!listingArr.length && (
                                    <TableRow>
                                        <TableCell colSpan={10} align="center" sx={{ py: 4 }}>
                                            <Typography variant="h6" color="text.secondary">
                                                No Tests Found
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                ) :
                (
                    <div style={{
                        textAlign: "center",
                        padding: "40px",
                        color: "#666",
                        fontSize: "16px",
                    }}>
                        {!selectedSubjectId
                            ? "Please select subject/chapter and search."
                            : "No tests match your search or difficulty filter."
                        }
                    </div>
                )}



        </Box>
    );
}
