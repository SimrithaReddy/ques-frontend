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
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import Checkbox from '@mui/material/Checkbox';
import IconButton from '@mui/material/IconButton';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Chip from '@mui/material/Chip';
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
    useMediaQuery
} from "@mui/material";

export default function LandingPage() {
    const navigate = useNavigate();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));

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
    const [openScoreModal, setOpenScoreModal] = React.useState(false);
    const [scoreData, setScoreData] = React.useState(null);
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

    /* ================= CHECK SCORE ================= */
    const handleCheckScore = async () => {
        try {
            const userData = JSON.parse(localStorage.getItem("userData") || '{}');

            if (!userData?._id) {
                alert('Please login first');
                return;
            }

            const res = await axios.post(`${commonData.apiBAseUrl}getChapterWiseScores`, {
                user_id: userData._id,
                subject_id: selectedSubjectId || '',
                chapter_id: selectedChapterId || '',
            });

            const resultantObj = res.data.data;
            setScoreData(resultantObj);
            setOpenScoreModal(true);
        } catch (error) {
            console.error('Score API failed:', error);
            alert('Failed to fetch score data');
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

    /* ================= SCORE MODAL ================= */
    const ScoreModal = () => {
        if (!scoreData?.arr?.length) return null;

        return (
            <Dialog
                open={openScoreModal}
                onClose={() => setOpenScoreModal(false)}
                maxWidth="lg"
                fullWidth
                PaperProps={{
                    sx: {
                        width: '95%',
                        maxWidth: 1200,
                        height: '90vh',
                        maxHeight: '90vh'
                    }
                }}
            >
                <DialogTitle
                    sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        p: 3
                    }}
                >
                    <Typography variant="h5" fontWeight="bold">
                        {scoreData.type === 'subject'
                            ? '📚 Subject-wise'
                            : '📖 Chapter-wise'}{' '}
                        Score Summary
                    </Typography>
                    <IconButton onClick={() => setOpenScoreModal(false)} size="large">
                        <CloseIcon fontSize="medium" />
                    </IconButton>
                </DialogTitle>

                <DialogContent sx={{ p: 2, overflow: 'hidden' }}>
                    {/* Overall Score Card */}
                    <Paper
                        elevation={3}
                        sx={{
                            px: 3,
                            py: 2,
                            mb: 2,
                            textAlign: 'center',
                            bgcolor: '#f9fff9'
                        }}
                    >
                        <Typography
                            sx={{
                                fontWeight: 800,
                                color: 'success.main',
                                fontSize: { xs: '2.8rem', md: '3.8rem' },
                                lineHeight: 1.1,
                                mb: 1.5
                            }}
                        >
                            {scoreData.overAllScore}%
                        </Typography>

                        <Typography
                            variant="subtitle1"
                            sx={{ color: 'black', mb: 0.8, opacity: 3.20 }}
                        >
                            <b>{scoreData.tests_taken}</b> Tests Completed
                        </Typography>

                        <Typography
                            variant="subtitle2"
                            sx={{ color: 'black', opacity: 3.20 }}
                        >
                            Marks:&nbsp;
                            <b style={{ color: '#146d17ff', fontWeight: 700 }}>
                                {scoreData.ttl_user_achieved_marks?.toLocaleString() || 0}
                            </b>
                            &nbsp;/&nbsp;
                            <b>{scoreData.ttl_test_marks?.toLocaleString() || 0}</b>
                        </Typography>

                        <Typography
                            variant="subtitle2"
                            sx={{ color: 'black', opacity: 3.20 }}
                        >
                            80% Above:&nbsp;
                            <b style={{ color: '#146d17ff', fontWeight: 700 }}>
                                {scoreData.aboveLine?.toLocaleString() || 0}
                            </b>
                            &nbsp;/&nbsp;
                            <b>{scoreData.belowLine?.toLocaleString() || 0}</b>
                        </Typography>
                    </Paper>

                    {/* Score Table */}
                    <Paper sx={{ height: 'calc(100% - 180px)', overflow: 'auto' }}>
                        <TableContainer sx={{ maxHeight: '100%' }}>
                            <Table stickyHeader>
                                <TableHead sx={{ bgcolor: 'grey.50' }}>
                                    <TableRow>
                                        <TableCell
                                            sx={{
                                                fontWeight: 'bold',
                                                fontSize: '1rem',
                                                maxWidth: 400
                                            }}
                                        >
                                            {scoreData.type === 'subject' ? '📚 Subject' : '📖 Chapter'}
                                        </TableCell>
                                        <TableCell
                                            sx={{
                                                fontWeight: 'bold',
                                                textAlign: 'center',
                                                width: 130,
                                                px: 1.5
                                            }}
                                        >
                                            Marks
                                        </TableCell>
                                        <TableCell
                                            sx={{
                                                fontWeight: 'bold',
                                                textAlign: 'center',
                                                width: 130,
                                                px: 1.5
                                            }}
                                        >
                                            Score
                                        </TableCell>
                                        <TableCell
                                            sx={{
                                                fontWeight: 'bold',
                                                textAlign: 'center',
                                                width: 80,
                                                px: 1.5
                                            }}
                                        >
                                            Tests
                                        </TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {scoreData.arr.map((item, index) => {
                                        const scoreNum = parseFloat(item.score || '0');
                                        const color =
                                            scoreNum >= 70 ? 'success' : scoreNum >= 50 ? 'warning' : 'error';

                                        return (
                                            <TableRow
                                                key={index}
                                                hover
                                                sx={{ '&:hover': { bgcolor: 'grey.50' } }}
                                            >
                                                <TableCell sx={{ fontWeight: 500 }}>
                                                    {item.subject_name || item.chap_name}
                                                </TableCell>
                                                <TableCell align="center" sx={{ px: 1.5 }}>
                                                    <Typography
                                                        component="span"
                                                        sx={{ color: 'success.main', fontWeight: 'bold' }}
                                                    >
                                                        {item.ttl_user_achieved_marks?.toLocaleString() || 0}
                                                    </Typography>
                                                    <Typography
                                                        component="span"
                                                        sx={{ color: 'text.secondary', ml: 0.5 }}
                                                    >
                                                        / {item.ttl_test_marks?.toLocaleString() || 0}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell align="center" sx={{ px: 1.5 }}>
                                                    <Chip
                                                        label={item.score ? `${item.score}%` : '0%'}
                                                        color={color}
                                                        variant="filled"
                                                        size="medium"
                                                        sx={{ fontWeight: 'bold' }}
                                                    />
                                                </TableCell>
                                                <TableCell
                                                    align="center"
                                                    sx={{ fontSize: '1.05rem', fontWeight: 'bold', px: 1.5 }}
                                                >
                                                    {item.tests_taken}
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                </DialogContent>
            </Dialog>
        );
    };

    return (
        <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, maxWidth: '100%', mx: 'auto' }}>
            {/* ===== FILTER SECTION ===== */}
            <Box sx={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 2,
                mb: 4,
                alignItems: { xs: 'flex-start', md: 'center' }
            }}>
                <Autocomplete
                    disablePortal
                    options={subjectArr}
                    inputValue={subjectSearchText}
                    onInputChange={(e, value) => setSubjectSearchText(value)}
                    getOptionLabel={(option) => option.name}
                    onChange={handleSubjectChange}
                    sx={{ width: { xs: '100%', sm: 250 } }}
                    renderInput={(params) => <TextField {...params} label="Select Subject" />}
                />
                <Autocomplete
                    disablePortal
                    options={chapterArr}
                    getOptionLabel={(option) => option?.chap_name || ""}
                    inputValue={searchText}
                    onInputChange={(e, value) => setSearchText(value)}
                    onChange={handleChapterChange}
                    sx={{ width: { xs: '100%', sm: 250 } }}
                    renderInput={(params) => <TextField {...params} label="Select Chapter" />}
                />
                <Button
                    variant="contained"
                    startIcon={<SearchIcon />}
                    onClick={() => handleSearch(1)}
                    size={isMobile ? 'medium' : 'large'}
                >
                    Search
                </Button>
                <Button
                    variant="contained"
                    color="success"
                    startIcon={<PlayArrowIcon />}
                    onClick={handleClickOpen}
                    size={isMobile ? 'medium' : 'large'}
                >
                    Take Test
                </Button>
                <Button
                    variant="contained"
                    color="secondary"
                    startIcon={<AddCircleOutlineIcon />}
                    onClick={handleAddQuestionsBtn}
                    size={isMobile ? 'medium' : 'large'}
                >
                    Add Questions
                </Button>
                <Button
                    variant="contained"
                    color="info"
                    startIcon={<MenuBookIcon />}
                    onClick={handleCheckScore}
                    size={isMobile ? 'medium' : 'large'}
                >
                    📊 Chapter-wise Score
                </Button>
                <Button
                    variant="contained"
                    color="info"
                    startIcon={<MenuBookIcon />}
                    onClick={handleQuestionsListingNavigation}
                    size={isMobile ? 'medium' : 'large'}
                >
                    📊 Questions Listing
                </Button>
            </Box>

            {/* ===== STATS SECTION ===== */}
            <Box sx={{ mb: 3 }}>
                <Box sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
                    gap: 2,
                    mb: 2
                }}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                        <Typography variant="h6" color="text.secondary">Subject</Typography>
                        <Typography variant="h5" fontWeight="bold">{selectedSubjectName}</Typography>
                    </Paper>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                        <Typography variant="h6" color="text.secondary">Chapter</Typography>
                        <Typography variant="h5" fontWeight="bold">{selectedChapterName}</Typography>
                    </Paper>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                        <Typography variant="h6" color="text.secondary">Tests Taken</Typography>
                        <Typography variant="h5" fontWeight="bold">{ttlCount}</Typography>
                    </Paper>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                        <Typography variant="h6" color="text.secondary">Overall Score</Typography>
                        <Typography variant="h5" color="primary" fontWeight="bold">
                            {additionalData?.score || 0}%
                        </Typography>
                    </Paper>
                </Box>
            </Box>

            <ScoreModal />
            <DeleteConfirmDialog />

            {/* ===== PAGINATION & TABLE ===== */}
            <Box sx={{ mb: 2 }}>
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
            </Box>

            {/* ===== BULK DELETE BUTTON (shows when items selected) ===== */}
            {selectedTestIds.length > 0 && (
                <Paper sx={{
                    mt: 2,
                    p: 2,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    bgcolor: 'error.main',
                    color: 'white'
                }}>
                    <Typography>
                        {selectedTestIds.length} test{selectedTestIds.length !== 1 ? 's' : ''} selected
                    </Typography>
                    <Button
                        variant="contained"
                        color="error"
                        startIcon={<DeleteIcon />}
                        onClick={() => setOpenDeleteDialog(true)}
                        sx={{ color: 'white' }}
                    >
                        Delete Selected
                    </Button>
                </Paper>
            )}
            {/* ===== LISTING TABLE ===== */}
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


        </Box>
    );
}
