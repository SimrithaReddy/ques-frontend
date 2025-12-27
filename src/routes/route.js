import { HashRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from "../components/protectedRoutes"; // <-- add this

// pages...
import SignInSide from '../SignInSide';
import SignUpSide from "../SignUpSide";
import LandingPage from "../components/landingPage";
import Layout from "../components/commonComponent";
import TakeTest from "../components/takeTest";
import AddTest from "../components/addtest";
import ResultPage from "../components/resultPage";
import AddQuestions from "../components/addQuestions";
import QuestionsListingPage from "../components/questionslistingPage";
import CheckScores from "../components/checkScores";

function App() {
    return (
        <div className="App">
            <HashRouter>
                <Routes>

                    {/* Public Routes */}
                    <Route path='/' element={<SignInSide />} />
                    <Route path='/sign-up' element={<SignUpSide />} />

                    {/* Protected Routes */}
                    <Route element={
                        <ProtectedRoute>
                            <Layout />
                        </ProtectedRoute>
                    }>
                        <Route path='/check-scores' element={<CheckScores />} />
                        <Route path='/testlitings' element={<LandingPage />} />
                        <Route path='/taketest' element={<TakeTest />} />
                        <Route path='/addtest' element={<AddTest />} />
                        <Route path='/result' element={<ResultPage />} />
                        <Route path='/result/:testId' element={<ResultPage />} />
                        <Route path='/addQuestions' element={<AddQuestions />} />
                        <Route path='/dashboard' element={<LandingPage />} />
                        <Route path='/questions-listing' element={<QuestionsListingPage />} />
                    </Route>
                </Routes>
            </HashRouter>
        </div>
    );
}

export default App;
