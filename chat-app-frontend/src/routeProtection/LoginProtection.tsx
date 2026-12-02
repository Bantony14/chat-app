import Login from "../pages/Login";
import { useUser } from "../context/UserContext";
import FullScreenLoader from "../components/FullScreenLoader";
import { Navigate } from "react-router-dom";

function LoginProtection() {
  const { user, loading } = useUser();

  if (loading) {
    return <FullScreenLoader />;
  }

  if (user) {
    return <Navigate to="/chat-dashboard" replace />;
  }

  return <Login />;
}

export default LoginProtection;
