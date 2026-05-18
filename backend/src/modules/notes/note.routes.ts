import { Router } from "express";
import multer from "multer";
import path from "path";
import { z } from "zod";
import { NoteModel } from "./note.model";
import { requireAuth, requireRole } from "../../middleware/auth";
import { storage } from "../../config/storage";
import { HttpError } from "../../middleware/error";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = [".pdf", ".doc", ".docx", ".png", ".jpg", ".jpeg"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowed.includes(ext)) return cb(new Error("Unsupported file type"));
    cb(null, true);
  },
});

const filterSchema = z.object({
  universityId: z.string().optional(),
  subject: z.string().optional(),
  q: z.string().optional(),
  page: z.coerce.number().default(1),
  limit: z.coerce.number().max(100).default(20),
});

router.get("/", async (req, res, next) => {
  try {
    const f = filterSchema.parse(req.query);
    const where: Record<string, unknown> = { hidden: false };
    if (f.universityId) where.universityId = f.universityId;
    if (f.subject) where.subject = f.subject;
    if (f.q) where.$text = { $search: f.q };
    const skip = (f.page - 1) * f.limit;
    const [items, total] = await Promise.all([
      NoteModel.find(where).sort({ upvotes: -1, createdAt: -1 }).skip(skip).limit(f.limit),
      NoteModel.countDocuments(where),
    ]);
    res.json({ items, total, page: f.page, limit: f.limit });
  } catch (e) {
    next(e);
  }
});

const createSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  universityId: z.string(),
  subject: z.string().min(1),
});

router.post("/", requireAuth, upload.single("file"), async (req, res, next) => {
  try {
    const meta = createSchema.parse(req.body);
    if (!req.file) throw new HttpError(400, "Missing file");
    const ext = path.extname(req.file.originalname).toLowerCase().replace(".", "");
    const fileType = ["png", "jpg", "jpeg"].includes(ext) ? "image" : (ext as "pdf" | "doc" | "docx");

    const key = `notes/${Date.now()}-${req.file.originalname.replace(/\s+/g, "_")}`;
    const fileUrl = await storage.putObject(key, req.file.buffer, req.file.mimetype);

    const created = await NoteModel.create({
      ...meta,
      fileUrl,
      fileType,
      uploadedBy: req.user!.sub,
    });
    res.status(201).json(created);
  } catch (e) {
    next(e);
  }
});

router.post("/:id/upvote", requireAuth, async (req, res, next) => {
  try {
    const updated = await NoteModel.findByIdAndUpdate(
      req.params.id,
      { $inc: { upvotes: 1 } },
      { new: true }
    );
    if (!updated) throw new HttpError(404, "Note not found");
    res.json({ upvotes: updated.upvotes });
  } catch (e) {
    next(e);
  }
});

// Soft-moderation by admin/super_admin
router.patch("/:id/visibility", requireAuth, requireRole("admin", "super_admin"), async (req, res, next) => {
  try {
    const hidden = z.boolean().parse(req.body.hidden);
    const updated = await NoteModel.findByIdAndUpdate(req.params.id, { hidden }, { new: true });
    if (!updated) throw new HttpError(404, "Note not found");
    res.json(updated);
  } catch (e) {
    next(e);
  }
});

export default router;
