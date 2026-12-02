import FullScreenLoader from "../components/FullScreenLoader";
import { useUser } from "../context/UserContext";
import { Navigate } from "react-router-dom";
import ChatDashboard from "../pages/ChatDashboard";
function ChatDashProtection() {
  const { user, loading } = useUser();
  if (loading) {
    return <FullScreenLoader />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <ChatDashboard />;
}

export default ChatDashProtection;
