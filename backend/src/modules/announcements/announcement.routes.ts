import { Router } from "express";
import { z } from "zod";
import { AnnouncementModel } from "./announcement.model";
import { requireAuth, requireRole } from "../../middleware/auth";
import { HttpError } from "../../middleware/error";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const { universityId } = req.query;
    const where: Record<string, unknown> = {};
    if (typeof universityId === "string") where.universityId = universityId;
    const items = await AnnouncementModel.find(where)
      .sort({ pinned: -1, createdAt: -1 })
      .limit(50);
    res.json(items);
  } catch (e) {
    next(e);
  }
});

const createSchema = z.object({
  universityId: z.string(),
  title: z.string().min(1),
  body: z.string().min(1),
  pinned: z.boolean().optional(),
});

router.post("/", requireAuth, requireRole("admin", "super_admin"), async (req, res, next) => {
  try {
    const body = createSchema.parse(req.body);
    const created = await AnnouncementModel.create({
      ...body,
      postedBy: req.user!.sub,
    });
    res.status(201).json(created);
  } catch (e) {
    next(e);
  }
});

router.delete("/:id", requireAuth, requireRole("admin", "super_admin"), async (req, res, next) => {
  try {
    const removed = await AnnouncementModel.findByIdAndDelete(req.params.id);
    if (!removed) throw new HttpError(404, "Announcement not found");
    res.status(204).end();
  } catch (e) {
    next(e);
  }
});

export default router;
