import "./App.css";

import ForgotPassword from "./pages/ForgotPassword";

import Registration from "./pages/Registration";
import { Routes, Route } from "react-router-dom";
import { Navigate } from "react-router-dom";
import { useUser } from "./context/UserContext";
import FullScreenLoader from "./components/FullScreenLoader";
import LoginProtection from "./routeProtection/LoginProtection";
import ChatDashProtection from "./routeProtection/ChatDashProtection";
import socket from "./socket/socket.config";
import SocketProvider from "./Api/SocketProvider";

function App() {
  const { user, loading } = useUser();

  if (loading) {
    return <FullScreenLoader />;
  }

  return (
    <>
      <SocketProvider>
        <Routes>
          <Route
            path="/"
            element={
              user ? (
                <Navigate to="/chat-dashboard" replace />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route path="/login" element={<LoginProtection />} />
          <Route path="/signup" element={<Registration />} />
          <Route path="/forgot-Password" element={<ForgotPassword />} />
          <Route path="/chat-dashboard" element={<ChatDashProtection />} />
        </Routes>
      </SocketProvider>
    </>
  );
}

export default App;
