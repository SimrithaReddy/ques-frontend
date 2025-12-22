import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import { commonData } from "../utils/commonData";
import { useNavigate } from 'react-router-dom';

/* ================= RESPONSIVE SUMMARY CARD ================= */
const SummaryCard = ({ label, value, color }) => (
    <div
        style={{
            flex: "1 1 150px", // grow, shrink, basis 150px - wraps on small screens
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

/* ================= RESPONSIVE EDITABLE EXPLANATION ================= */
function EditableExplanation({ q, onSave }) {
    const [isEditing, setIsEditing] = useState(false);
    const [explanation, setExplanation] = useState(q.explanation || "");

    const handleSave = async () => {
        setIsEditing(false);
        if (onSave) onSave(q._id, explanation); // callback to parent
        q.explanation = explanation; // update local object

        const res = await axios.put(
            `${commonData.apiBAseUrl}updateQuestions`,
            { ques_id: q._id, explanation: explanation }
        );

        console.log(res.data.data, "updateResponseObj>>>>>>>>>>>>>>>");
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

export default function ResultPage() {

    const navigate = useNavigate();

    const { testId } = useParams();

    const [questionsArr, setQuestionsArr] = useState([]);
    const [summary, setSummary] = useState({
        correct: 0,
        wrong: 0,
        notAttempted: 0,
        totalTime: 0,
    });

    console.log(testId, "testId>>>>>>>>>>>");

    /* ================= FETCH RESULT ================= */
    useEffect(() => {
        const fetchResult = async () => {
            try {
                const res = await axios.post(
                    `${commonData.apiBAseUrl}getTestQuestions`,
                    {
                        test_response_id: testId,
                    }
                );

                const quesData = res?.data?.data?.quesData || [];
                setQuestionsArr(quesData);

                /* ===== CALCULATE SUMMARY ===== */
                let crct = 0,
                    wrng = 0,
                    na = 0,
                    time = 0;

                quesData.forEach((q) => {
                    time += q.time_duration || 0;

                    if (q.res_sts === 1) crct++;
                    else if (q.res_sts === 2) wrng++;
                    else na++;
                });

                setSummary({
                    correct: crct,
                    wrong: wrng,
                    notAttempted: na,
                    totalTime: time,
                });
            } catch (err) {
                console.error("Result fetch error", err);
            }
        };

        if (testId) fetchResult();
    }, [testId]);

    if (!questionsArr.length) {
        return (
            <div
                style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    minHeight: "50vh",
                    fontSize: "18px",
                }}
            >
                Loading Result...
            </div>
        );
    }

    const handleNavigation = (path) => {
        navigate(path);
    };

    /* ================= UI ================= */
    return (
        <div
            style={{
                padding: "16px",
                maxWidth: "1400px",
                margin: "0 auto",
                background: "#f5f5f5",
                minHeight: "100vh",
            }}
        >
            {/* ===== TOP SUMMARY - FULL RESPONSIVE ===== */}
            <div
                style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "12px",
                    marginBottom: "24px",
                    justifyContent: "center",
                }}
            >
                <div
                    style={{
                        position: "fixed",
                        top: "16px",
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
                ``


                <SummaryCard label="Correct" value={summary.correct} color="#4CAF50" />
                <SummaryCard label="Wrong" value={summary.wrong} color="#F44336" />
                <SummaryCard label="Not Attempted" value={summary.notAttempted} color="#9E9E9E" />
                <SummaryCard label="Total Time (sec)" value={summary.totalTime} color="#2196F3" />
            </div>


            {/* ===== QUESTIONS LIST - FULL RESPONSIVE ===== */}
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {questionsArr.map((q, qIndex) => (
                    <div
                        key={q._id || qIndex}
                        style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: "16px",
                            border: "1px solid #e0e0e0",
                            borderRadius: "12px",
                            padding: "20px",
                            background: "white",
                            boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                        }}
                    >
                        {/* ===== LEFT SIDE (QUESTION + OPTIONS) ===== */}
                        <div
                            style={{
                                flex: "1 1 400px",
                                minWidth: "300px",
                                paddingRight: "12px",
                            }}
                        >
                            <h4
                                style={{
                                    margin: "0 0 16px 0",
                                    fontSize: "16px",
                                    color: "#333",
                                }}
                            >
                                Q{qIndex + 1}. <span dangerouslySetInnerHTML={{ __html: q.question }} />
                            </h4>

                            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                                {q.options.map((opt) => {
                                    const isCorrect = opt.answerSts === true;
                                    const isChosen = opt.choosen === true;

                                    let color = "#333";
                                    let symbol = "";

                                    if (isCorrect) {
                                        color = "#2e7d32";
                                        symbol = " ✔";
                                    } else if (isChosen && !isCorrect) {
                                        color = "#d32f2f";
                                        symbol = " ✘";
                                    }

                                    return (
                                        <div
                                            key={opt._id}
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                padding: "8px 12px",
                                                background: isCorrect
                                                    ? "#e8f5e8"
                                                    : isChosen && !isCorrect
                                                        ? "#ffebee"
                                                        : "transparent",
                                                borderRadius: "6px",
                                            }}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={isChosen || isCorrect}
                                                readOnly
                                                style={{
                                                    accentColor: color,
                                                    marginRight: "10px",
                                                    width: "16px",
                                                    height: "16px",
                                                }}
                                            />
                                            <span style={{ color, fontSize: "14px" }}>
                                                <span dangerouslySetInnerHTML={{ __html: opt.text }} />
                                                {symbol}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* ===== META INFO ===== */}
                            <div
                                style={{
                                    marginTop: "16px",
                                    padding: "12px",
                                    background: "#f8f9fa",
                                    borderRadius: "6px",
                                    fontSize: "13px",
                                    color: "#666",
                                }}
                            >
                                ⏱ Time: <b>{q.time_duration || 0}s</b> &nbsp; | &nbsp;
                                🎯 Marks: <b>{q.received_marks || 0}/{q.marks || 0}</b>
                            </div>
                        </div>

                        {/* ===== RIGHT SIDE (CORRECT ANSWER + EXPLANATION) ===== */}
                        <div
                            style={{
                                flex: "1 1 300px",
                                minWidth: "280px",
                                display: "flex",
                                flexDirection: "column",
                                gap: "12px",
                            }}
                        >
                            {/* Correct Answer Box */}
                            <div
                                style={{
                                    background: "#f1f8e9",
                                    border: "1px solid #c5e1a5",
                                    borderRadius: "8px",
                                    padding: "16px",
                                    flexShrink: 0,
                                }}
                            >
                                <b style={{ color: "#2e7d32", fontSize: "14px" }}>
                                    Correct Answer
                                </b>
                                <ul
                                    style={{
                                        margin: "10px 0 0 0",
                                        paddingLeft: "20px",
                                        fontSize: "14px",
                                    }}
                                >
                                    {q.options
                                        .filter((opt) => opt.answerSts === true)
                                        .map((opt) => (
                                            <li key={opt._id} style={{ color: "#2e7d32", margin: "4px 0" }}>
                                                {opt.text}
                                            </li>
                                        ))}
                                </ul>
                            </div>

                            {/* Editable Explanation */}
                            <EditableExplanation q={q} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
