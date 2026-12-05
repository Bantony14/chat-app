import type { Socket } from "socket.io";
import redisClient from "../config/redis.js";

export const manageUserSocket = (socket: Socket) => {
  const user_id = socket.data.user.userId;

  console.log("connection sucessfully");

  const handleConnection = async () => {
    try {
      await redisClient.del(`user_socket_ids:${user_id}`);

      const result = await redisClient.sAdd(
        `user_socket_ids:${user_id}`,
        socket.id,
      );

      console.log(await redisClient.sMembers(`user_socket_ids:${user_id}`));
    } catch (error) {
      console.error("Redis data not saved:", error);
    }
  };

  const handleDisconnect = async () => {
    try {
      console.log("Disconnecting socket:", socket.id);

      const removed = await redisClient.sRem(
        `user_socket_ids:${user_id}`,
        socket.id,
      );

      console.log("Redis removed:", removed);
    } catch (error) {
      console.error("Redis data not deleted:", error);
    }
  };

  handleConnection();

  const data = {};

  socket.on("disconnect", handleDisconnect);
};
