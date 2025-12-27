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
    const [searchFilter, setSearchFilter] = React.useState(false);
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
setSearchFilter(true);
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
        <Box sx={{
            p: { xs: 1.5, sm: 2, md: 3, lg: 4 },
            maxWidth: '100%',
            mx: 'auto'
        }}>

            {/* ===== FILTER SECTION ===== */}
            <Box sx={{
                mb: { xs: 3, md: 4 },
                p: { xs: 1.5, sm: 2 },
                borderRadius: 2,
                bgcolor: 'background.paper',
                boxShadow: { xs: 1, md: 2 },
            }}>
                {/* Top row: title + primary actions */}
                <Box sx={{
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    alignItems: { xs: 'stretch', sm: 'center' },
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: { xs: 1.5, sm: 2 },
                    mb: { xs: 2, sm: 2.5 },
                }}>
                    <Typography
                        variant={{ xs: 'h6', sm: 'h5' }}
                        sx={{ fontWeight: 600, mb: { xs: 1, sm: 0 } }}
                    >
                        Filters
                    </Typography>

                    <Box sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: { xs: 0.75, sm: 1 },
                        justifyContent: { xs: 'flex-start', md: 'flex-end' },
                        width: { xs: '100%', sm: 'auto' },
                    }}>
                        <Button
                            variant="contained"
                            color="success"
                            startIcon={<PlayArrowIcon />}
                            onClick={handleClickOpen}
                            size={isMobile ? 'small' : 'medium'}
                            fullWidth={isMobile}
                            sx={{ minWidth: { xs: 100, sm: 120 } }}
                        >
                            Take Test
                        </Button>
                        <Button
                            variant="outlined"
                            color="info"
                            startIcon={<AssessmentIcon />}
                            onClick={() => navigate("/check-scores")}
                            size={isMobile ? 'small' : 'medium'}
                            sx={{ minWidth: { xs: 80, sm: 100 } }}
                        >
                            Scores
                        </Button>
                        <Button
                            variant="outlined"
                            color="primary"
                            startIcon={<MenuBookIcon />}
                            onClick={handleQuestionsListingNavigation}
                            size={isMobile ? 'small' : 'medium'}
                            sx={{ minWidth: { xs: 90, sm: 110 } }}
                        >
                            Questions
                        </Button>
                        <Button
                            variant="outlined"
                            color="secondary"
                            startIcon={<AddCircleOutlineIcon />}
                            onClick={handleAddQuestionsBtn}
                            size={isMobile ? 'small' : 'medium'}
                            sx={{
                                minWidth: { xs: 80, sm: 100 },
                                px: { xs: 1, sm: 1.5 },
                                fontSize: { xs: '0.75rem', sm: 'inherit' }
                            }}
                        >
                            Add Q's
                        </Button>
                    </Box>
                </Box>

                {/* Bottom row: actual filters */}
                <Box sx={{
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    flexWrap: 'wrap',
                    justifyContent: { xs: 'stretch', sm: 'space-between' },
                    alignItems: { xs: 'stretch', sm: 'center' },
                    gap: { xs: 1.5, sm: 2 },
                }}>
                    {/* LEFT SIDE: Subject & Chapter */}
                    <Box sx={{
                        display: 'flex',
                        flexDirection: { xs: 'column', sm: 'row' },
                        flexGrow: 1,
                        gap: { xs: 1.5, sm: 2 },
                        order: { xs: 1, sm: 0 },
                        minWidth: { xs: '100%', sm: 'auto' },
                    }}>
                        <Autocomplete
                            disablePortal
                            options={subjectArr}
                            inputValue={subjectSearchText}
                            onInputChange={(e, value) => setSubjectSearchText(value)}
                            getOptionLabel={(option) => option.name}
                            onChange={handleSubjectChange}
                            sx={{
                                flexGrow: 1,
                                minWidth: { xs: '100%', sm: 200, md: 220 }
                            }}
                            size="small"
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label="Subject"
                                    fullWidth
                                />
                            )}
                        />
                        <Autocomplete
                            disablePortal
                            options={chapterArr}
                            getOptionLabel={(option) => option?.chap_name || ""}
                            inputValue={searchText}
                            onInputChange={(e, value) => setSearchText(value)}
                            onChange={handleChapterChange}
                            sx={{
                                flexGrow: 1,
                                minWidth: { xs: '100%', sm: 200, md: 220 }
                            }}
                            size="small"
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label="Chapter"
                                    fullWidth
                                />
                            )}
                        />
                    </Box>

                    {/* RIGHT SIDE: Search & Clear */}
                    <Box sx={{
                        display: 'flex',
                        gap: { xs: 1, sm: 1.5 },
                        justifyContent: { xs: 'stretch', sm: 'flex-end' },
                        minWidth: { xs: '100%', sm: 200 },
                        order: { xs: 2, sm: 1 },
                    }}>
                        <Button
                            variant="contained"
                            color="primary"
                            startIcon={<SearchIcon />}
                            onClick={() => {
                                setPage(0);
                                handleSearch(1);
                            }}
                            size={isMobile ? 'small' : 'medium'}
                            fullWidth={isMobile}
                            sx={{ flexGrow: 1 }}
                        >
                            Search
                        </Button>
                        <Button
                            variant="outlined"
                            size={isMobile ? 'small' : 'medium'}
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
                            sx={{ flexGrow: 1 }}
                        >
                            Clear
                        </Button>
                    </Box>
                </Box>
            </Box>

            {/* ===== STATS SECTION (Centered Minimal) ===== */}
            {listingArr?.length > 0 && (
                <Box sx={{
                    mb: { xs: 2, md: 3 },
                    display: 'flex',
                    justifyContent: 'center',
                    flexWrap: 'wrap',
                    gap: { xs: 1.5, sm: 2 }
                }}>
                    {/* Tests Taken */}
                    <Box sx={{
                        px: { xs: 1.5, sm: 2 },
                        py: { xs: 1, sm: 1.25 },
                        borderRadius: 1,
                        border: '1px solid',
                        borderColor: 'grey.300',
                        textAlign: 'center',
                        minWidth: { xs: 100, sm: 120 },
                    }}>
                        <Typography
                            sx={{
                                fontSize: { xs: '0.65rem', sm: '0.7rem' },
                                color: 'text.secondary',
                                mb: 0.25
                            }}
                        >
                            Tests Taken
                        </Typography>
                        <Typography
                            sx={{
                                fontSize: { xs: '1rem', sm: '1.1rem' },
                                fontWeight: 600,
                                color: 'primary.main'
                            }}
                        >
                            {ttlCount}
                        </Typography>
                    </Box>

                    {/* Overall Score */}
                    <Box sx={{
                        px: { xs: 1.5, sm: 2 },
                        py: { xs: 1, sm: 1.25 },
                        borderRadius: 1,
                        border: '1px solid',
                        borderColor: 'primary.main',
                        textAlign: 'center',
                        minWidth: { xs: 100, sm: 120 },
                        bgcolor: 'primary.50',
                    }}>
                        <Typography
                            sx={{
                                fontSize: { xs: '0.65rem', sm: '0.7rem' },
                                color: 'primary.dark',
                                mb: 0.25
                            }}
                        >
                            Overall Score
                        </Typography>
                        <Typography
                            sx={{
                                fontSize: { xs: '1rem', sm: '1.1rem' },
                                fontWeight: 600,
                                color: 'primary.dark'
                            }}
                        >
                            {additionalData?.score || 0}%
                        </Typography>
                    </Box>
                </Box>
            )}

            <DeleteConfirmDialog />

            {/* ===== PAGINATION ===== */}
            {listingArr?.length > 0 && (
                <Box sx={{ mb: { xs: 2, md: 3 } }}>
                    <TablePagination
                        component="div"
                        count={ttlCount}
                        page={page}
                        onPageChange={handleChangePage}
                        rowsPerPage={rowsPerPage}
                        rowsPerPageOptions={[10]}
                        showFirstButton
                        showLastButton
                        sx={{
                            '& .MuiTablePagination-actions': {
                                marginLeft: { xs: 0, sm: 2 }
                            }
                        }}
                    />
                </Box>
            )}

            {/* ===== BULK DELETE BUTTON ===== */}
            {selectedTestIds.length > 0 && (
                <Paper elevation={0} sx={{
                    mt: 2,
                    px: { xs: 1.5, sm: 2 },
                    py: { xs: 0.75, sm: 1 },
                    display: 'flex',
                    justifyContent: 'flex-end',
                    ml: 'auto',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 1,
                    bgcolor: 'error.50',
                    border: '1px solid',
                    borderColor: 'error.main',
                    borderRadius: { xs: 1, sm: 1.5 },
                    width: { xs: '100%', sm: 'fit-content' },
                }}>
                    <Typography
                        sx={{
                            mr: { xs: 1, sm: 2 },
                            fontSize: { xs: '0.8rem', sm: '0.85rem' },
                            fontWeight: 500,
                            order: { xs: 2, sm: 1 }
                        }}
                    >
                        {selectedTestIds.length} test{selectedTestIds.length !== 1 ? 's' : ''} selected
                    </Typography>
                    <Button
                        variant="contained"
                        color="error"
                        startIcon={<DeleteIcon />}
                        onClick={() => setOpenDeleteDialog(true)}
                        size="small"
                        sx={{
                            textTransform: 'none',
                            fontSize: { xs: '0.7rem', sm: '0.75rem' },
                            py: 0.25,
                            px: { xs: 1, sm: 1.4 },
                            boxShadow: 'none',
                            '&:hover': { boxShadow: 'none' },
                            order: 1
                        }}
                    >
                        Delete
                    </Button>
                </Paper>
            )}

            {/* ===== LISTING TABLE ===== */}
            {listingArr?.length > 0 ?
                (
                    <Box sx={{ width: '100%', overflowX: 'auto' }}>
                        <TableContainer
                            component={Paper}
                            sx={{
                                borderRadius: { xs: 1.5, md: 2 },
                                overflow: 'hidden',
                                minWidth: { xs: 800, sm: '100%' },  // 👈 FIXED: forces horizontal scroll
                                maxHeight: { xs: '60vh', sm: '75vh', md: '80vh' }
                            }}
                        >
                            <Table stickyHeader>
                                <TableHead sx={{ bgcolor: 'primary.main' }}>
                                    <TableRow>
                                        <TableCell sx={{
                                            color: 'rgba(1, 28, 28, 1)',
                                            fontWeight: 'bold',
                                            fontSize: { xs: '0.7rem', sm: '0.8rem' },
                                            px: { xs: 0.75, sm: 1.5 },
                                            py: 1
                                        }}>
                                            Test Name
                                        </TableCell>
                                        <TableCell sx={{
                                            color: 'rgba(1, 28, 28, 1)',
                                            fontWeight: 'bold',
                                            fontSize: { xs: '0.7rem', sm: '0.8rem' },
                                            px: { xs: 0.75, sm: 1.5 },
                                            py: 1
                                        }}>
                                            Created
                                        </TableCell>
                                        <TableCell sx={{
                                            color: 'rgba(1, 28, 28, 1)',
                                            fontWeight: 'bold',
                                            textAlign: 'center',
                                            fontSize: { xs: '0.7rem', sm: '0.8rem' },
                                            px: 0.5,
                                            py: 1
                                        }}>
                                            Score
                                        </TableCell>
                                        <TableCell sx={{
                                            color: 'rgba(1, 28, 28, 1)',
                                            fontWeight: 'bold',
                                            textAlign: 'center',
                                            fontSize: { xs: '0.7rem', sm: '0.8rem' },
                                            px: 0.5,
                                            py: 1
                                        }}>
                                            Marks
                                        </TableCell>
                                        <TableCell sx={{
                                            color: 'rgba(1, 28, 28, 1)',
                                            fontWeight: 'bold',
                                            textAlign: 'center',
                                            fontSize: { xs: '0.7rem', sm: '0.8rem' },
                                            px: 0.5,
                                            py: 1
                                        }}>
                                            Achvd
                                        </TableCell>
                                        <TableCell sx={{
                                            color: 'rgba(1, 28, 28, 1)',
                                            fontWeight: 'bold',
                                            textAlign: 'center',
                                            fontSize: { xs: '0.65rem', sm: '0.8rem' },
                                            px: 0.5,
                                            py: 1
                                        }}>
                                            Qs
                                        </TableCell>
                                        <TableCell sx={{
                                            color: 'rgba(1, 28, 28, 1)',
                                            fontWeight: 'bold',
                                            textAlign: 'center',
                                            fontSize: { xs: '0.65rem', sm: '0.8rem' },
                                            px: 0.25,
                                            py: 1
                                        }}>
                                            ✓
                                        </TableCell>
                                        <TableCell sx={{
                                            color: 'rgba(1, 28, 28, 1)',
                                            fontWeight: 'bold',
                                            textAlign: 'center',
                                            fontSize: { xs: '0.65rem', sm: '0.8rem' },
                                            px: 0.25,
                                            py: 1
                                        }}>
                                            ✗
                                        </TableCell>
                                        <TableCell sx={{
                                            color: 'rgba(1, 28, 28, 1)',
                                            fontWeight: 'bold',
                                            textAlign: 'center',
                                            fontSize: { xs: '0.65rem', sm: '0.8rem' },
                                            px: 0.25,
                                            py: 1
                                        }}>
                                            --
                                        </TableCell>
                                        <TableCell align="center" sx={{
                                            color: 'rgba(1, 28, 28, 1)',
                                            fontWeight: 'bold',
                                            px: { xs: 0.25, sm: 0.75 },
                                            py: 1,
                                            width: 80  // 👈 fixed width for actions
                                        }}>
                                            <Checkbox
                                                indeterminate={selectedTestIds.length > 0 && selectedTestIds.length < listingArr.length}
                                                checked={selectAll && listingArr.length > 0}
                                                onChange={handleSelectAllChange}
                                                size="small"
                                                sx={{
                                                    color: 'rgba(1, 28, 28, 1)',
                                                    '&.Mui-checked': { color: 'rgba(1, 28, 28, 1)' },
                                                    p: 0.25
                                                }}
                                            />
                                        </TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {listingArr.map((row) => (
                                        <TableRow key={row._id} hover sx={{ '&:last-child td': { border: 0 } }}>
                                            <TableCell sx={{
                                                fontSize: { xs: '0.75rem', sm: '0.85rem' },
                                                px: { xs: 0.75, sm: 1.5 },
                                                py: 1.25
                                            }}>
                                                {row.test_name}
                                            </TableCell>
                                            <TableCell sx={{
                                                fontSize: { xs: '0.7rem', sm: '0.8rem' },
                                                px: { xs: 0.75, sm: 1.5 },
                                                py: 1.25
                                            }}>
                                                {formatDate(row.createdAt)}
                                            </TableCell>
                                            <TableCell align="center" sx={{
                                                fontWeight: 'bold',
                                                color: 'success.main',
                                                fontSize: { xs: '0.8rem', sm: '0.9rem' },
                                                py: 1.25
                                            }}>
                                                {row.score}%
                                            </TableCell>
                                            <TableCell align="center" sx={{
                                                fontSize: { xs: '0.8rem', sm: '0.85rem' },
                                                py: 1.25
                                            }}>
                                                {row.ttl_test_marks}
                                            </TableCell>
                                            <TableCell align="center" sx={{
                                                color: 'primary.main',
                                                fontWeight: 'bold',
                                                fontSize: { xs: '0.8rem', sm: '0.85rem' },
                                                py: 1.25
                                            }}>
                                                {row.ttl_user_achieved_marks}
                                            </TableCell>
                                            <TableCell align="center" sx={{
                                                color: 'success.main',
                                                fontSize: { xs: '0.8rem', sm: '0.85rem' },
                                                py: 1.25
                                            }}>
                                                {row.ques_count}
                                            </TableCell>
                                            <TableCell align="center" sx={{
                                                color: 'success.main',
                                                fontWeight: 'bold',
                                                fontSize: { xs: '0.8rem', sm: '0.85rem' },
                                                py: 1.25
                                            }}>
                                                {row.crct_ques_count}
                                            </TableCell>
                                            <TableCell align="center" sx={{
                                                color: 'error.main',
                                                fontWeight: 'bold',
                                                fontSize: { xs: '0.8rem', sm: '0.85rem' },
                                                py: 1.25
                                            }}>
                                                {row.wrng_ques_count}
                                            </TableCell>
                                            <TableCell align="center" sx={{
                                                color: 'text.secondary',
                                                fontSize: { xs: '0.8rem', sm: '0.85rem' },
                                                py: 1.25
                                            }}>
                                                {row.notAttempted_ques_count}
                                            </TableCell>
                                            <TableCell align="center" sx={{
                                                py: 1.25,
                                                px: 0.25,
                                                minWidth: 80
                                            }}>
                                                <Box sx={{
                                                    display: 'flex',
                                                    gap: 0.25,
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    flexDirection: { xs: 'column', sm: 'row' },
                                                    minWidth: 70
                                                }}>
                                                    {row.submission_sts === 1 && (
                                                        <Button
                                                            size="small"
                                                            variant="contained"
                                                            onClick={() => handleResume(row)}
                                                            sx={{
                                                                fontSize: '0.65rem',
                                                                px: 0.75,
                                                                py: 0.25,
                                                                minWidth: 55,
                                                                lineHeight: 1.1
                                                            }}
                                                        >
                                                            Resume
                                                        </Button>
                                                    )}
                                                    {row.submission_sts === 2 && (
                                                        <Button
                                                            size="small"
                                                            variant="contained"
                                                            color="success"
                                                            onClick={() => navigate(`/result/${row._id}`)}
                                                            sx={{
                                                                fontSize: '0.65rem',
                                                                px: 0.75,
                                                                py: 0.25,
                                                                minWidth: 55,
                                                                lineHeight: 1.1
                                                            }}
                                                        >
                                                            Result
                                                        </Button>
                                                    )}
                                                    <Checkbox
                                                        checked={isSelected(row._id)}
                                                        onChange={() => handleRowSelect(row._id)}
                                                        size="small"
                                                        sx={{ p: 0, m: 0 }}
                                                    />
                                                </Box>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Box>
                ) :
                (
                    <Box sx={{
                        textAlign: "center",
                        p: { xs: 4, sm: 6, md: 8 },
                        color: "text.secondary",
                        fontSize: { xs: '1rem', sm: '1.1rem' },
                        mt: 4
                    }}>
                        {!searchFilter
                            ? "Please select subject/chapter and search."
                            : "No tests match your search criteria."
                        }
                    </Box>
                )}
        </Box>
    );

}
