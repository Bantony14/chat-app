import type { Socket } from "socket.io";
import redisClient from "../config/redis.js";

export const manageUserSocket = (socket: Socket) => {
  const user_id = socket.data.user.userId;

  const handleConnection = async () => {
    try {
      await redisClient.sAdd(`user_socket_ids:${user_id}`, socket.id);
    } catch (error) {
      console.error("Redis data not saved:", error);
    }
  };

  const handleDisconnect = async () => {
    try {
      await redisClient.sRem(`user_socket_ids:${user_id}`, socket.id);
    } catch (error) {
      console.error("Redis data not deleted:", error);
    }
  };
  handleConnection();

  socket.on("disconnect", handleDisconnect);
};
