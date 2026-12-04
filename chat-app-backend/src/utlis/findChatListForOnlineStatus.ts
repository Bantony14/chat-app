import pool from "../config/db.connect.js";

export default async function findChatListForOnlineStatus(userId: string) {
  try {
    const userList = await pool.query(
      `SELECT DISTINCT
        CASE
          WHEN sender_id = $1 THEN receiver_id
          ELSE sender_id
        END AS user_id
      FROM conversation_history
      WHERE sender_id = $1 OR receiver_id = $1`,
      [userId],
    );

    return userList.rows;
  } catch (error) {
    throw new Error("User list not found");
  }
}
