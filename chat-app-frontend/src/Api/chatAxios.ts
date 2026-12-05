import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5001/api/v2",
  withCredentials: true,
});

export const get_Conversation_List = (sender_id: any) => {
  return API.get(`/get-conversation-list/${sender_id}`);
};

export const get_message = (conversation_id: string, sender_id: any) => {
  return API.get(`/get-message`, { params: { conversation_id, sender_id } });
};

export const send_message = (receiver_id: string, message: string) => {
  return API.post("/send-message", {
    receiver_id,
    message,
  });
};
