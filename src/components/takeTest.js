import * as React from 'react';
import Button from '@mui/material/Button';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useEffect } from 'react';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import { commonData } from '../utils/commonData';
import { encryptData } from '../utils/crypto';
import { Box, Typography } from '@mui/material';

export default function TakeTest() {
  const navigate = useNavigate();

  const [subjectArr, setSubjectArr] = React.useState([]);
  const [chapterArr, setChapterArr] = React.useState([]);
  const [selectedSubjectId, setSelectedSubjectId] = React.useState('');
  const [selectedSubjectName, setSelectedSubjectName] = React.useState('');
  const [selectedChapterName, setSelectedChapterName] = React.useState('');
  const [selectedChapterId, setSelectedChapterId] = React.useState('');
  const [selectedQuestionNumber, setSelectedQuestionNumber] = React.useState(30);
  const [searchText, setSearchText] = React.useState('');
  const [subjectSearchText, setSubjectSearchText] = React.useState('');
  const [difficulty, setDifficulty] = React.useState('all');

  const difficultyOptions = [
    { value: 'all', label: 'All Difficulties' },
    { value: 'easy', label: '🟢 Easy' },
    { value: 'medium', label: '🟡 Medium' },
    { value: 'hard', label: '🔴 Hard' },
  ];

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const userData = JSON.parse(localStorage.getItem('userData'));
        const res = await axios.post(
          `${commonData.apiBAseUrl}getSubjects`,
          { user_id: userData?._id }
        );
        const dataRes = res?.data || [];
        if (dataRes?.data?.length) {
          setSubjectArr(dataRes.data);
        }
      } catch (error) {
        console.error('Failed to fetch subjects:', error);
      }
    };

    fetchSubjects();
  }, []);

  const handleSubjectChange = async (event, value) => {
    if (!value) return;

    const subjectId = value._id;
    const subjectName = value.name;

    setSelectedSubjectId(subjectId);
    setSelectedSubjectName(subjectName);
    setSelectedChapterName('');
    setSelectedChapterId('');
    setChapterArr([]);

    try {
      const userData = JSON.parse(localStorage.getItem('userData'));
      const res = await axios.post(
        `${commonData.apiBAseUrl}getChapterSubject?subject_id=${value._id}`,
        { user_id: userData?._id }
      );
      const dataRes = res?.data || [];
      if (dataRes?.data?.length) {
        setChapterArr(dataRes?.data);
      }
    } catch (err) {
      console.error('Chapter API error', err);
    }
  };

  const handleChapterChange = async (event, value) => {
    if (!value) return;

    const chapterId = value._id;
    const chap_name = value.chap_name;
    setSelectedChapterId(chapterId);
    setSelectedChapterName(chap_name);
  };

  const handleNoOfQuestionChange = (event) => {
    const value = event.target.value;
    if (!value) return;

    if (isNaN(value)) {
      alert('Please enter a number.');
    } else {
      setSelectedQuestionNumber(Number(value));
    }
  };

  const handleClickOpen = () => {
    const toEncryptValue = {
      subject_id: selectedSubjectId,
      chapter_id: selectedChapterId,
      q_no: selectedQuestionNumber,
      chap_name: selectedChapterName,
      subject_name: selectedSubjectName,
      difficulty: difficulty !== 'all' ? difficulty : '',
    };

    const encryptedData = encryptData(toEncryptValue);
    navigate(`/addtest?data=${encodeURIComponent(encryptedData)}`);
  };

  const handleDifficultyChange = (event, newValue) => {
    if (!newValue?.value) return;
    setDifficulty(newValue.value || 'all');
  };

  return (
    <Box
      sx={{
        minHeight: '70vh',
        bgcolor: 'grey.50',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        px: 2,
      }}
    >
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
          width: '100%',
          maxWidth: 900,
          bgcolor: 'white',
          borderRadius: 2,
          p: 2,
          boxShadow: 1,
        }}
      >
        <Typography
          variant="h6"
          sx={{ mb: 1, fontWeight: 600, textAlign: 'center' }}
        >
          Take Test
        </Typography>

        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 1.5,
            justifyContent: 'space-between',
          }}
        >
          <Box sx={{ flex: '1 1 210px', minWidth: 210 }}>
            <Autocomplete
              disablePortal
              options={subjectArr}
              inputValue={subjectSearchText}
              onInputChange={(e, value) => setSubjectSearchText(value)}
              getOptionLabel={(option) => option.name}
              onChange={handleSubjectChange}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Subject"
                  size="small"
                  fullWidth
                />
              )}
            />
          </Box>

          <Box sx={{ flex: '1 1 210px', minWidth: 210 }}>
            <Autocomplete
              disablePortal
              options={chapterArr}
              getOptionLabel={(option) => option.chap_name}
              inputValue={searchText}
              onInputChange={(e, value) => setSearchText(value)}
              onChange={handleChapterChange}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Chapter"
                  size="small"
                  fullWidth
                />
              )}
            />
          </Box>

          <Box sx={{ flex: '0 1 180px', minWidth: 160 }}>
            <Autocomplete
              disablePortal
              options={difficultyOptions}
              getOptionLabel={(option) => option.label}
              value={
                difficultyOptions.find((d) => d.value === difficulty) || null
              }
              onChange={handleDifficultyChange}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Difficulty"
                  size="small"
                  fullWidth
                />
              )}
            />
          </Box>

          <Box sx={{ flex: '0 1 160px', minWidth: 140 }}>
            <TextField
              label="Questions"
              type="number"
              onChange={handleNoOfQuestionChange}
              defaultValue={30}
              variant="outlined"
              size="small"
              fullWidth
            />
          </Box>
        </Box>

        {/* Centered button row */}
        <Box
          sx={{
            mt: 2,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <Button
            component="label"
            variant="contained"
            onClick={handleClickOpen}
            sx={{
              borderRadius: 1.5,
              fontWeight: 600,
              px: 4,
              minWidth: 160,
            }}
          >
            Take Test
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
