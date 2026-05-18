import http from "http";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";

import { env } from "./config/env";
import { connectDB } from "./config/db";
import { errorHandler, notFound } from "./middleware/error";
import { attachSocketServer } from "./realtime/socket";

import authRoutes from "./modules/auth/auth.routes";
import universityRoutes from "./modules/universities/university.routes";
import pyqRoutes from "./modules/pyqs/pyq.routes";
import chatRoutes from "./modules/chat/chat.routes";
import ratingRoutes from "./modules/ratings/rating.routes";
import notificationRoutes from "./modules/notifications/notification.routes";
import analyticsRoutes from "./modules/analytics/analytics.routes";
import aiRoutes from "./modules/ai/ai.routes";
import bookmarkRoutes from "./modules/bookmarks/bookmark.routes";
import recommendationRoutes from "./modules/recommendations/recommendation.routes";
import noteRoutes from "./modules/notes/note.routes";
import announcementRoutes from "./modules/announcements/announcement.routes";

async function bootstrap(): Promise<void> {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.corsOrigin, credentials: true }));
  app.use(express.json({ limit: "2mb" }));
  app.use(morgan("dev"));
  app.use(rateLimit({ windowMs: 60_000, max: 300 }));

  // Static files for the local-disk storage stub
  app.use("/files", express.static(".uploads"));

  app.get("/health", (_req, res) => res.json({ ok: true, service: "unipyq-backend" }));

  app.use("/api/auth", authRoutes);
  app.use("/api/universities", universityRoutes);
  app.use("/api/pyqs", pyqRoutes);
  app.use("/api/chat", chatRoutes);
  app.use("/api/ratings", ratingRoutes);
  app.use("/api/notifications", notificationRoutes);
  app.use("/api/analytics", analyticsRoutes);
  app.use("/api/ai", aiRoutes);
  app.use("/api/bookmarks", bookmarkRoutes);
  app.use("/api/recommendations", recommendationRoutes);
  app.use("/api/notes", noteRoutes);
  app.use("/api/announcements", announcementRoutes);

  app.use(notFound);
  app.use(errorHandler);

  await connectDB();

  const server = http.createServer(app);
  attachSocketServer(server);

  server.listen(env.port, () => {
    // eslint-disable-next-line no-console
    console.log(`[backend] listening on :${env.port} (${env.nodeEnv})`);
  });
}

bootstrap().catch((e) => {
  // eslint-disable-next-line no-console
  console.error("Failed to start backend", e);
  process.exit(1);
});
