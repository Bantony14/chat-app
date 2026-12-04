import app from "./app.js";
import pool from "./config/db.connect.js";
import type { QueryResult } from "pg";
import redisClient from "./config/redis.js";
import http from "http";
import { Server } from "socket.io";
import { authenticateSocket } from "./middleware/socket-auth.middleware.js";
import { manageUserSocket } from "./services/socket.service.js";

const PORT = process.env.PORT || 5001;

const httpserver = http.createServer(app);

export const io = new Server(httpserver, {
  cors: {
    origin: "http://localhost:5173",
    credentials: true,
  },
});

io.use(authenticateSocket);

io.on("connection", async (socket) => {
  manageUserSocket(socket);
});

const startServer = async () => {
  try {
    const result: QueryResult = await pool.query("SELECT NOW()");

    console.log("☑️  Database Connected Successfully");
    console.log("Database Time:", result.rows[0]);
    await redisClient.connect();

    httpserver.listen(PORT, () => {
      console.log("✅ SERVER RUNNING ON PORT", PORT);
    });
  } catch (error) {
    console.error("Database Connection Failed:", error);
  }
};

startServer();
