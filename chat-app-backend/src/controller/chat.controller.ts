import type { Response, Request, NextFunction } from "express";
import pool from "../config/db.connect.js";
import { AppError } from "../utlis/AppError.js";
import { io } from "../server.js";
import redisClient from "../config/redis.js";

export const sendMessage = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { receiver_id, message } = req.body;

    const sender_id = req.user?.userId;

    console.log("receiver_id", receiver_id);
    console.log("sender_id", sender_id);
    console.log("message", message);

    // Finding conversation data
    const findConversationId = await pool.query(
      `SELECT *
       FROM conversation_id
       WHERE (user_1 = $1 AND user_2 = $2)
          OR (user_1 = $2 AND user_2 = $1)`,
      [sender_id, receiver_id],
    );

    console.log("sender_id:", sender_id);
    console.log("receiver_id:", receiver_id);

    let conversationData;

    if (findConversationId.rows.length < 1) {
      // Creating a new conversation
      conversationData = await pool.query(
        `INSERT INTO conversation_id (user_1, user_2)
         VALUES ($1, $2)
         RETURNING *`,
        [sender_id, receiver_id],
      );
    }

    const conversationId =
      findConversationId.rows[0]?.chat_id || conversationData?.rows[0]?.chat_id;

    if (!conversationId) {
      return next(new AppError("Conversation ID not found", 400));
    }

    // Sending message
    const savedMessage = await pool.query(
      `INSERT INTO conversation_history
   (chat_id, sender_id, receiver_id, message)
   VALUES ($1, $2, $3, $4)
   RETURNING *`,
      [conversationId, sender_id, receiver_id, message],
    );

    const receiverSocketId = await redisClient.sMembers(
      `user_socket_ids:${receiver_id}`,
    );

    console.log("receiverSocketId :", receiverSocketId);

    for (const socketId of receiverSocketId) {
      io.to(socketId).emit("receiveMessage", savedMessage?.rows[0]);
    }

    res.status(200).json({
      success: true,
      message: "Chat sent successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const getConversationList = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { sender_id } = req.params;

    if (!sender_id) {
      return next(new AppError("sender_id is required", 400));
    }

    const conversationList = await pool.query(
      `
      SELECT
        latest.user_id,
        latest.message,
        latest.created_at,
        latest.chat_id,
        u.fullname,
        u.username,
        u.avatar_secure_id,
        COALESCE(unread.unread_count, 0) AS unread_count

      FROM (
        SELECT DISTINCT ON (user_id)
          CASE
            WHEN sender_id = $1 THEN receiver_id
            ELSE sender_id
          END AS user_id,
          message,
          created_at,
          chat_id
        FROM conversation_history
        WHERE sender_id = $1 OR receiver_id = $1
        ORDER BY user_id, created_at DESC
      ) AS latest

      INNER JOIN users u
        ON u.id = latest.user_id

      LEFT JOIN (
        SELECT
          sender_id,
          COUNT(*) AS unread_count
        FROM conversation_history
        WHERE receiver_id = $1
          AND seen = false
        GROUP BY sender_id
      ) AS unread
        ON unread.sender_id = latest.user_id

      ORDER BY latest.created_at DESC;
      `,
      [sender_id],
    );

    console.log(conversationList.rows);

    return res.status(200).json({
      success: true,
      message: "Conversation list fetched successfully",
      conversationList: conversationList.rows,
    });
  } catch (error) {
    next(error);
  }
};

export const getMessage = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { conversation_id, sender_id } = req.query;
    const client = await pool.connect();
    const currentTime = new Date().toISOString();

    if (!conversation_id) {
      return next(new AppError("conversation id not found", 400));
    }

    let allMsg: any;
    try {
      await client.query(`BEGIN`);
      allMsg = await client.query(
        `SELECT sender_id,message,created_at,seen,seen_at FROM conversation_history WHERE chat_id = $1 ORDER BY created_at ASC`,
        [conversation_id],
      );

      await client.query(
        `UPDATE conversation_history 
        SET seen = $1 ,seen_at = $4
        WHERE receiver_id = $2 AND chat_id = $3 AND seen = false AND seen_at IS NULL`,
        [true, sender_id, conversation_id, currentTime],
      );

      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
    } finally {
      client.release();
    }

    if (allMsg?.rows?.length < 1 || !allMsg) {
      return next(new AppError("No Message Found", 401));
    }

    res.status(200).json({
      success: true,
      message: "All Message Found",
      allMsg: allMsg?.rows,
    });
  } catch (error) {
    next(error);
  }
};
