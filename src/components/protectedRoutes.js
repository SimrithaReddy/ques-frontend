import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children }) => {
    const user = localStorage.getItem("userData");

    const userData = JSON.parse(localStorage.getItem("userData"));
    
    // ❌ If no user in localStorage, block the route and go to login
    if (!user || !userData?._id) {
        return <Navigate to="/" replace />;
    }

    // ✅ Otherwise allow access
    return children;
};

export default ProtectedRoute;
