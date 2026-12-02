import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5001/api/v1",
  withCredentials: true,
});

export const sighUp = (data: any) => {
  return API.post("/user-create", data);
};
export const sendOtp = (email: string) => {
  return API.post("/send-otp", { email });
};

export const verifyOtp = (email: string, otp: string) => {
  return API.post("/verify-otp", { email, otp });
};

export const loginUser = (email: string, password: string) => {
  return API.post("/login", { email, password });
};

export const getUser = () => {
  return API.get("/get-user");
};

export const get_Conversation_List = (sender_id) => {
  return API.get("/get-conversation-list", { sender_id });
};
