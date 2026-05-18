import { Server as HttpServer } from "http";
import { Server as IOServer, Socket } from "socket.io";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { ChatMessageModel } from "../modules/chat/chat.model";
import type { AuthPayload } from "../middleware/auth";

// Anti-spam: very simple per-socket token bucket.
const RATE_LIMIT = 10; // messages
const WINDOW_MS = 10_000;

interface RateState {
  count: number;
  resetAt: number;
}

export function attachSocketServer(httpServer: HttpServer): IOServer {
  const io = new IOServer(httpServer, {
    cors: { origin: env.corsOrigin, credentials: true },
  });

  io.use((socket, next) => {
    const token = (socket.handshake.auth?.token as string) || "";
    try {
      const payload = jwt.verify(token, env.jwtSecret) as AuthPayload;
      (socket.data as { user: AuthPayload }).user = payload;
      next();
    } catch {
      next(new Error("unauthorized"));
    }
  });

  io.on("connection", (socket: Socket) => {
    const user = (socket.data as { user: AuthPayload }).user;
    const rate: RateState = { count: 0, resetAt: Date.now() + WINDOW_MS };

    socket.on("room:join", (roomId: string) => {
      socket.join(`room:${roomId}`);
    });

    socket.on("room:leave", (roomId: string) => {
      socket.leave(`room:${roomId}`);
    });

    socket.on(
      "message:send",
      async (
        payload: { roomId: string; text: string; replyToId?: string },
        ack?: (resp: { ok: boolean; error?: string; messageId?: string }) => void
      ) => {
        // anti-spam
        if (Date.now() > rate.resetAt) {
          rate.count = 0;
          rate.resetAt = Date.now() + WINDOW_MS;
        }
        if (++rate.count > RATE_LIMIT) {
          ack?.({ ok: false, error: "rate_limited" });
          return;
        }
        const text = (payload.text ?? "").trim();
        if (!text || text.length > 2000) {
          ack?.({ ok: false, error: "invalid_text" });
          return;
        }
        const msg = await ChatMessageModel.create({
          roomId: payload.roomId,
          senderId: user.sub,
          text,
          replyToId: payload.replyToId,
          reactions: {},
        });
        io.to(`room:${payload.roomId}`).emit("message:new", msg);
        ack?.({ ok: true, messageId: msg._id.toString() });
      }
    );

    socket.on(
      "message:react",
      async (payload: { messageId: string; emoji: string }) => {
        const msg = await ChatMessageModel.findById(payload.messageId);
        if (!msg) return;
        const arr = msg.reactions[payload.emoji] ?? [];
        const idx = arr.findIndex((id) => id.toString() === user.sub);
        if (idx >= 0) arr.splice(idx, 1);
        else arr.push(user.sub as unknown as never);
        msg.reactions[payload.emoji] = arr;
        msg.markModified("reactions");
        await msg.save();
        io.to(`room:${msg.roomId.toString()}`).emit("message:update", msg);
      }
    );

    socket.on("message:delete", async (messageId: string) => {
      const msg = await ChatMessageModel.findById(messageId);
      if (!msg) return;
      if (msg.senderId.toString() !== user.sub && user.role !== "super_admin") return;
      msg.deleted = true;
      msg.text = "[deleted]";
      await msg.save();
      io.to(`room:${msg.roomId.toString()}`).emit("message:update", msg);
    });
  });

  return io;
}
