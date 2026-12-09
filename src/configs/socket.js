import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import Session from "../models/session.model.js";

let io;
const userRoom = id => `user:${id}`;
const sessionRoom = id => `session:${id}`;

export const initSocket = server => {
  io = new Server(server, { cors: { origin: process.env.CLIENT_URL || "*" } });
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      const claims = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
      if (!claims.userId || !claims.sessionId || !claims.exp) throw new Error("Invalid token");
      const session = await Session.exists({ _id: claims.sessionId, user_id: claims.userId });
      if (!session) throw new Error("Session expired");
      socket.data.userId = String(claims.userId);
      socket.data.sessionId = String(claims.sessionId);
      socket.data.expiresAt = claims.exp * 1000;
      next();
    } catch (_) { next(new Error("Unauthorized")); }
  });
  io.on("connection", socket => {
    socket.join(userRoom(socket.data.userId));
    socket.join(sessionRoom(socket.data.sessionId));
    let timer;
    const checkExpiry = () => {
      const remaining = socket.data.expiresAt - Date.now();
      if (remaining <= 0) { socket.disconnect(true); return; }
      timer = setTimeout(checkExpiry, Math.min(remaining, 2147483647));
    };
    checkExpiry();
    socket.on("disconnect", () => clearTimeout(timer));
  });
  return io;
};

export const emitNotification = (userId, event, payload) => {
  io?.to(userRoom(userId)).emit(event, payload);
};
export const disconnectSession = sessionId => io?.in(sessionRoom(sessionId)).disconnectSockets(true);
export const disconnectUser = userId => io?.in(userRoom(userId)).disconnectSockets(true);
