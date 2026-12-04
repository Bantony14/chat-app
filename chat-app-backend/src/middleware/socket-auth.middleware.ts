import jwt from "jsonwebtoken";
import type { Socket } from "socket.io";

interface JwtPayload {
  userId: string;
  email: string;
  iat?: number;
  exp?: number;
}

export const authenticateSocket = (
  socket: Socket,
  next: (err?: Error) => void,
) => {
  try {
    const cookieHeader = socket.handshake.headers.cookie;

    if (!cookieHeader) {
      return next(new Error("Authentication required"));
    }

    const token = cookieHeader
      .split(";")
      .find((cookie) => cookie.trim().startsWith("accessToken="))
      ?.split("=")
      .slice(1)
      .join("=");

    if (!token) {
      return next(new Error("Token missing"));
    }

    const decoded = jwt.verify(
      decodeURIComponent(token),
      process.env.JWT_SECRET!,
    ) as JwtPayload;

    socket.data.user = decoded;

    next();
  } catch (error) {
    next(new Error("Invalid or expired token"));
  }
};
