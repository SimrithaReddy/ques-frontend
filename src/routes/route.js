import { BrowserRouter, Routes, Route } from "react-router-dom";
// eslint-disable-next-line
import SignInSide from '../SignInSide';
import LandingPage from "../components/landingPage";
import Layout from "../components/commonComponent";
import TakeTest from "../components/takeTest";
import AddTest from "../components/addtest";
import ResultPage from "../components/resultPage";

function App() {
    return (
        <div className="App" >
            <BrowserRouter>
                <Routes>
                    <Route path='/' element={< SignInSide />} />
                    <Route element={<Layout />}>
                        <Route path='/testlitings' element={< LandingPage />} />
                        <Route path='/taketest' element={< TakeTest />} />
                        <Route path='/addtest' element={< AddTest />} />
                        <Route path='/result' element={< ResultPage />} />
                        <Route path='/result/:testId' element={< ResultPage />} />
                        <Route path='/dashboard' element={< LandingPage />} />
                    </Route>
                </Routes>
            </BrowserRouter>
        </div>
    );
}

export default App;