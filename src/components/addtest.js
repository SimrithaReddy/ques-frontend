import * as React from "react";
import Button from "@mui/material/Button";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { commonData } from "../utils/commonData";
import { decryptData } from "../utils/crypto";
import { useEffect } from "react";



export default function AddTest() {
    const navigate = useNavigate();

    /* ================= STATE ================= */
    const [questionsArr, setQuestionsArr] = React.useState([]);
    const [currentIndex, setCurrentIndex] = React.useState(0);
    const [responseObj, setResponseObj] = React.useState({});
    const [questionStatus, setQuestionStatus] = React.useState({});
    // eslint-disable-next-line
    const [timeResponseId, setTimeResponseId] = React.useState({});
    const [subject_name, setSubjectName] = React.useState("");
    const apiCalled = React.useRef(false);



    const questionStartTime = React.useRef(Date.now());

    /* ================= QUERY PARAMS ================= */
    const [searchParams] = useSearchParams();
    const encryptedData = searchParams.get("data");

    const testData = encryptedData
        ? decryptData(decodeURIComponent(encryptedData))
        : null;





    /* ================= FETCH QUESTIONS ================= */
    // eslint-disable-next-line
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => {
        if (!testData) return;
        if (apiCalled.current) return;
        apiCalled.current = true;
        const {
            subject_id: subjectId,
            chap_name,
            subject_name,
            chapter_id: chapterId,
            q_no: questionNo,
            difficulty,
            // test_response_id
        } = testData;

        setSubjectName(subject_name || "");

        const fetchQuestions = async () => {
            try {
                const userData = JSON.parse(localStorage.getItem("userData"));

                const payload = {
                    user_id: userData?._id,
                    test_response_id: testData?.test_response_id,
                    subject_id: subjectId,
                    chapter_id: chapterId,
                    ques_count: Number(questionNo) || 30,
                    chap_name,
                    subject_name,
                    difficulty
                };

                const res = await axios.post(
                    `${commonData.apiBAseUrl}getTestQuestions`,
                    payload
                );

                const response = res?.data;
                const quesData = response?.data?.quesData || [];
                const test_response_id = response?.data?.test_response_id || "";

                if (test_response_id) setTimeResponseId(test_response_id);

                if (quesData?.length) {
                    setQuestionsArr(quesData);

                    const initStatus = {};
                    quesData.forEach((_, i) => {
                        initStatus[i] = "not_visited";
                    });
                    setQuestionStatus(initStatus);
                }
            } catch (err) {
                console.error("Error fetching questions", err);
                alert(err.message);
            }
        };

        fetchQuestions();
    }, [testData]);


    const updateResponseAPI = async (questionIndex, responseSnapshot, submission_sts = null) => {
        try {
            if (!responseSnapshot) return;

            const ques = questionsArr[questionIndex];
            if (!ques) return;

            const choosen_option_ids = responseSnapshot.choosen_option_ids || [];
            const options = ques.options || [];

            let res_sts = choosen_option_ids.length ? 2 : 3;

            const correctIds = options
                .filter(o => o.answerSts)
                .map(o => o._id.toString());

            if (choosen_option_ids.length) {
                const chosen = choosen_option_ids.map(id => id.toString());
                const correct =
                    chosen.every(id => correctIds.includes(id)) &&
                    correctIds.every(id => chosen.includes(id));

                res_sts = correct ? 1 : 2;
            }

            const payload = {
                test_response_id: timeResponseId,
                response_sheet_id: ques.response_sheet_id,
                choosen_option_ids: choosen_option_ids,
                marks: ques.marks,
                res_sts: res_sts,
                time_duration: responseSnapshot.time_duration,
                submission_sts: submission_sts
            };

            await axios.put(`${commonData.apiBAseUrl}updateTestResponse`, payload);
        } catch (err) {
            console.error("Update response failed", err);
        }
    };



    /* ================= TIME TRACKING ================= */
    const saveTimeSpent = () => {
        const now = Date.now();
        const diff = Math.floor((now - questionStartTime.current) / 1000);
        questionStartTime.current = now;

        const ques = questionsArr[currentIndex];
        if (!ques) return null;

        const updatedResponse = {
            question_id: ques._id,
            choosen_option_ids: responseObj[currentIndex]?.choosen_option_ids || [],
            time_duration: diff
        };

        setResponseObj(prev => ({
            ...prev,
            [currentIndex]: updatedResponse
        }));

        return updatedResponse; // 🔥 return snapshot
    };


    /* ================= ANSWER HANDLER ================= */
    const handleAnswerSelect = (optionId) => {
        const ques = questionsArr[currentIndex];

        let newChoices = [];

        setResponseObj(prev => {
            const current = prev[currentIndex]?.choosen_option_ids || [];
            const updated = current.includes(optionId)
                ? current.filter(id => id !== optionId)
                : [...current, optionId];


            newChoices = updated;

            return {
                ...prev,
                [currentIndex]: {
                    question_id: ques._id,
                    choosen_option_ids: updated,
                    time_duration: prev[currentIndex]?.time_duration || 0
                }
            };
        });

        setQuestionStatus(prev => ({
            ...prev,
            [currentIndex]: newChoices?.length ? "attempted" : "visited"
        }));
    };




    /* ================= NAVIGATION ================= */
    const handleNext = async () => {
        const snapshot = saveTimeSpent();
        await updateResponseAPI(currentIndex, snapshot);

        setQuestionStatus(prev => ({
            ...prev,
            [currentIndex]:
                prev[currentIndex] === "not_visited" ? "visited" : prev[currentIndex]
        }));

        setCurrentIndex(i => Math.min(i + 1, questionsArr.length - 1));
    };




    const handlePrev = async () => {
        const snapshot = saveTimeSpent();
        await updateResponseAPI(currentIndex, snapshot);

        setCurrentIndex(i => Math.max(i - 1, 0));
    };




    /* ================= SUBMIT ================= */
    const handleSubmit = async () => {
        const snapshot = saveTimeSpent();

        await updateResponseAPI(questionsArr.length - 1, snapshot, 2);

        alert(`Test Submitted! ${subject_name}.`);

        navigate(`/result/${timeResponseId}`);
    };

    if (!questionsArr.length) return <h3>No Questions Found...</h3>;

    const currentQuestion = questionsArr[currentIndex];

    /* ================= UI ================= */
    return (
        <div style={{ display: "flex", padding: "20px" }}>
            {/* ===== QUESTION AREA ===== */}
            <div style={{ flex: 3 }}>
                <h3>
                    Q.{currentIndex + 1} <span dangerouslySetInnerHTML={{ __html: currentQuestion.question }} />
                </h3>

                {currentQuestion.options.map((opt) => {
                    const userSelected =
                        (responseObj[currentIndex]?.choosen_option_ids || []).includes(opt._id);

                    const isCorrect = opt.choosen === true;

                    return (
                        <div key={opt._id} style={{ marginBottom: "10px", display: "flex", alignItems: "center" }}>
                            <input
                                type="checkbox"
                                checked={userSelected || isCorrect}   // ✅ auto check correct options
                                onChange={() => handleAnswerSelect(opt._id)}
                                style={{
                                    accentColor: "#1976d2",   // 🔵 exam blue
                                    transform: "scale(1.5)",   // ⬆️ Increase size
                                    marginRight: "8px"
                                }}
                            />

                            {/* <span>
                                { }
                            </span> */}

                            <span dangerouslySetInnerHTML={{ __html: opt.text }} />
                        </div>
                    );
                })}




                <div style={{ marginTop: "20px" }}>
                    <Button
                        variant="outlined"
                        onClick={handlePrev}
                        disabled={currentIndex === 0}
                        style={{ marginRight: "10px" }}
                    >
                        Previous
                    </Button>

                    <Button
                        variant="contained"
                        onClick={handleNext}
                        disabled={currentIndex === questionsArr.length - 1}
                    >
                        Next
                    </Button>
                </div>

                {currentIndex === questionsArr.length - 1 && (
                    <div style={{ marginTop: "20px" }}>
                        <Button
                            color="success"
                            variant="contained"
                            onClick={handleSubmit}  // ✅ Works fine with async
                        >
                            Submit Test
                        </Button>
                    </div>
                )}
            </div>

            {/* ===== QUESTION PALETTE ===== */}
            <div style={{ flex: 1, paddingLeft: "20px" }}>
                <h4>Questions</h4>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                    {questionsArr.map((_, index) => {

                        let bg = "#df1414ff";   // 🔴 default not visited
                        let text = "black";

                        const resSts = questionsArr[index]?.res_sts;

                        // ✅ Highest priority: evaluated (correct / wrong)
                        if (resSts === 1 || resSts === 2) {
                            bg = "#4CAF50";     // 🟢 green
                            text = "white";
                        }
                        // Attempted
                        else if (questionStatus[index] === "attempted") {
                            bg = "#4CAF50";     // 🟢 green
                            text = "white";
                        }
                        // Visited but not attempted
                        else if (questionStatus[index] === "visited") {
                            bg = "#2196F3";     // 🔵 blue
                            text = "white";
                        }

                        return (
                            <button
                                key={index}
                                onClick={async () => {
                                    console.log("🔥 Palette click - Saving current:", currentIndex, "to:", index);
                                    saveTimeSpent();
                                    await updateResponseAPI(currentIndex);
                                    setCurrentIndex(index);
                                }}
                                style={{
                                    width: "35px",
                                    height: "35px",
                                    borderRadius: "50%",
                                    backgroundColor: bg,
                                    color: text,
                                    border: "none",
                                    cursor: "pointer",
                                    fontWeight: "bold"
                                }}
                            >
                                {index + 1}
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );


};


