import * as React from 'react';
import Button from '@mui/material/Button';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useEffect } from 'react';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import { commonData } from '../utils/commonData';
// import CryptoJS from "crypto-js";
import { encryptData } from '../utils/crypto';




export default function TakeTest() {

    const navigate = useNavigate();

    const [subjectArr, setSubjectArr] = React.useState([]);
    const [chapterArr, setChapterArr] = React.useState([]);
    const [selectedSubjectId, setSelectedSubjectId] = React.useState("");
    const [selectedSubjectName, setSelectedSubjectName] = React.useState("");
    const [selectedChapterName, setSelectedChapterName] = React.useState("");
    const [selectedChapterId, setSelectedChapterId] = React.useState("");
    const [selectedQuestionNumber, setSelectedQuestionNumber] = React.useState(30);
    const [searchText, setSearchText] = React.useState("");
    const [subjectSearchText, setSubjectSearchText] = React.useState("");
    const [difficulty, setDifficulty] = React.useState("all"); // ✅ Default to "all"

    // Difficulty options
    const difficultyOptions = [
        { value: "all", label: "All Difficulties" },
        { value: "easy", label: "🟢 Easy" },
        { value: "medium", label: "🟡 Medium" },
        { value: "hard", label: "🔴 Hard" }
    ];


    useEffect(() => {
        const fetchSubjects = async () => {
            try {
                const userData = JSON.parse(localStorage.getItem("userData"));
                const res = await axios.post(`${commonData.apiBAseUrl}getSubjects`, { user_id: userData?._id });
                const dataRes = res?.data || [];

                if (dataRes?.data?.length) {
                    setSubjectArr(dataRes.data);
                };
            } catch (error) {
                console.error("Failed to fetch subjects:", error);
            }
        };

        fetchSubjects(); // call the async function
    }, []); // empty dependency array runs only once

    const handleSubjectChange = async (event, value) => {
        if (!value) return;

        const subjectId = value._id; // ✅ selected _id
        const subjectName = value.name; // ✅ selected _id

        setSelectedSubjectId(subjectId);
        setSelectedSubjectName(subjectName);
        setSelectedChapterName("");
        setSelectedChapterId("");
        setChapterArr([]);

        try {
            const userData = JSON.parse(localStorage.getItem("userData"));
            const res = await axios.post(
                `${commonData.apiBAseUrl}getChapterSubject?subject_id=${value._id}`,
                { user_id: userData?._id }
            );
            const dataRes = res?.data || [];

            if (dataRes?.data?.length) {
                setChapterArr(dataRes?.data);
            };

        } catch (err) {
            console.error("Chapter API error", err);
        }
    };
    const handleChapterChange = async (event, value) => {
        if (!value) return;

        const chapterId = value._id; // ✅ selected _id
        const chap_name = value.chap_name; // ✅ selected _id
        setSelectedChapterId(chapterId);
        setSelectedChapterName(chap_name);
    };
    const handleNoOfQuestionChange = (event) => {
        const value = event.target.value;

        console.log(value, "value>>>>>>>>>>>>>>");

        if (!value) return;

        if (isNaN(value)) {
            alert("Please enter a number.");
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
            difficulty: difficulty !== "all" ? difficulty : "", // ✅ Fixed: sends "" for "all"
        };


        const encryptedData = encryptData(toEncryptValue);

        navigate(`/addtest?data=${encodeURIComponent(encryptedData)}`);
    };


    const handleDifficultyChange = async (event, newValue) => {
        if (!newValue.value) return;
        setDifficulty(newValue?.value || "all");
    };


    console.log(subjectArr, "subjectArr>>>>>>>>>>>>>>>");
    console.log(chapterArr, "chapterArr>>>>>>>>>>>>>>>");
    console.log(selectedSubjectId, selectedChapterId, selectedQuestionNumber, "chapterArr>>>>>>>>>>>>>>>");


    return (
        <div
            style={{
                padding: '2rem',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
            }}
        >

            <Autocomplete
                disablePortal
                options={subjectArr}
                inputValue={subjectSearchText}
                onInputChange={(e, value) => setSubjectSearchText(value)}
                getOptionLabel={(option) => option.name} // ✅ display text
                onChange={handleSubjectChange} // ✅ selection handler
                sx={{ width: 300 }}
                renderInput={(params) => (
                    <TextField {...params} label="Select Subject" />
                )}
            />

            <Autocomplete
                disablePortal
                options={chapterArr}
                getOptionLabel={(option) => option.chap_name} // ✅ display text
                inputValue={searchText}
                onInputChange={(e, value) => setSearchText(value)}
                onChange={handleChapterChange} // ✅ selection handler
                sx={{ width: 300 }}
                renderInput={(params) => (
                    <TextField {...params} label="Select Chapter" />
                )}
            />

            <Autocomplete
                disablePortal
                options={difficultyOptions}
                getOptionLabel={(option) => option.label}
                value={difficultyOptions.find(d => d.value === difficulty) || null}
                onChange={handleDifficultyChange} // ✅ Now triggers API call
                sx={{ width: { xs: '100%', sm: 180 } }}
                renderInput={(params) => (
                    <TextField {...params} label="Difficulty" size="small" />
                )}
            />

            <TextField
                id="outlined-basic"
                label="No. Of Questions"
                type="number"
                onChange={handleNoOfQuestionChange}
                defaultValue={30}
                variant="outlined"
            />

            <Button
                component="label"
                variant="contained"
                onClick={handleClickOpen}
            >
                Take Test

            </Button>

        </div>
    );
};









