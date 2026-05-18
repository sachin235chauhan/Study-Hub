import { Router } from "express";
import { z } from "zod";
import { ChatRoomModel, ChatMessageModel } from "./chat.model";
import { requireAuth } from "../../middleware/auth";

const router = Router();

router.get("/rooms", requireAuth, async (req, res, next) => {
  try {
    const rooms = await ChatRoomModel.find({
      $or: [{ scope: "public" }, { memberIds: req.user!.sub }],
    }).sort({ createdAt: -1 });
    res.json(rooms);
  } catch (e) {
    next(e);
  }
});

const createRoomSchema = z.object({
  name: z.string().min(1),
  scope: z.enum(["subject", "university", "direct", "public"]),
  universityId: z.string().optional(),
  subject: z.string().optional(),
  memberIds: z.array(z.string()).optional(),
});

router.post("/rooms", requireAuth, async (req, res, next) => {
  try {
    const body = createRoomSchema.parse(req.body);
    const room = await ChatRoomModel.create({
      ...body,
      memberIds: body.memberIds ?? [req.user!.sub],
    });
    res.status(201).json(room);
  } catch (e) {
    next(e);
  }
});

router.get("/rooms/:roomId/messages", requireAuth, async (req, res, next) => {
  try {
    const limit = Math.min(Number(req.query.limit ?? 50), 200);
    const messages = await ChatMessageModel.find({ roomId: req.params.roomId, deleted: false })
      .sort({ createdAt: -1 })
      .limit(limit);
    res.json(messages.reverse());
  } catch (e) {
    next(e);
  }
});

export default router;
