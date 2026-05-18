import { Router } from "express";
import multer from "multer";
import { z } from "zod";
import path from "path";
import { PyqModel, FileType } from "./pyq.model";
import { requireAuth, requireRole } from "../../middleware/auth";
import { storage } from "../../config/storage";
import { HttpError } from "../../middleware/error";
import {
  notifyNewPyqInUniversity,
  notifyPyqApproved,
  notifyPyqRejected,
} from "../notifications/notify";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 }, // 25 MB
  fileFilter: (_req, file, cb) => {
    const allowed = [".pdf", ".doc", ".docx", ".xls", ".xlsx"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowed.includes(ext)) return cb(new Error("Unsupported file type"));
    cb(null, true);
  },
});

const filterSchema = z.object({
  universityId: z.string().optional(),
  course: z.string().optional(),
  branch: z.string().optional(),
  subject: z.string().optional(),
  semester: z.coerce.number().optional(),
  year: z.coerce.number().optional(),
  q: z.string().optional(),
  page: z.coerce.number().default(1),
  limit: z.coerce.number().max(100).default(20),
  status: z.enum(["pending", "approved", "rejected"]).optional(),
});

// LIST - public users see only approved; admins/super_admins can pass status
router.get("/", async (req, res, next) => {
  try {
    const f = filterSchema.parse(req.query);
    const where: Record<string, unknown> = {};
    if (f.universityId) where.universityId = f.universityId;
    if (f.course) where.course = f.course;
    if (f.branch) where.branch = f.branch;
    if (f.subject) where.subject = f.subject;
    if (f.semester) where.semester = f.semester;
    if (f.year) where.year = f.year;
    if (f.q) where.$text = { $search: f.q };
    where.status = f.status ?? "approved";

    const skip = (f.page - 1) * f.limit;
    const [items, total] = await Promise.all([
      PyqModel.find(where).sort({ createdAt: -1 }).skip(skip).limit(f.limit),
      PyqModel.countDocuments(where),
    ]);
    res.json({ items, total, page: f.page, limit: f.limit });
  } catch (e) {
    next(e);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const item = await PyqModel.findById(req.params.id);
    if (!item) throw new HttpError(404, "PYQ not found");
    res.json(item);
  } catch (e) {
    next(e);
  }
});

const uploadMetaSchema = z.object({
  title: z.string().min(1),
  universityId: z.string(),
  course: z.string(),
  branch: z.string(),
  subject: z.string(),
  semester: z.coerce.number().min(1).max(12),
  year: z.coerce.number(),
  tags: z.string().optional(), // comma-separated in form-data
});

// UPLOAD - admin or super_admin
router.post(
  "/",
  requireAuth,
  requireRole("admin", "super_admin"),
  upload.single("file"),
  async (req, res, next) => {
    try {
      const meta = uploadMetaSchema.parse(req.body);
      if (!req.file) throw new HttpError(400, "Missing file");

      const ext = path.extname(req.file.originalname).toLowerCase().replace(".", "") as FileType;
      const key = `pyqs/${Date.now()}-${req.file.originalname.replace(/\s+/g, "_")}`;
      const fileUrl = await storage.putObject(key, req.file.buffer, req.file.mimetype);

      const created = await PyqModel.create({
        title: meta.title,
        universityId: meta.universityId,
        course: meta.course,
        branch: meta.branch,
        subject: meta.subject,
        semester: meta.semester,
        year: meta.year,
        tags: meta.tags ? meta.tags.split(",").map((t) => t.trim()).filter(Boolean) : [],
        fileUrl,
        originalFileUrl: ext === "pdf" ? undefined : fileUrl,
        fileType: ext,
        status: req.user!.role === "super_admin" ? "approved" : "pending",
        uploadedBy: req.user!.sub,
        approvedBy: req.user!.role === "super_admin" ? req.user!.sub : undefined,
      });

      // If a super_admin uploaded directly, fan out to students immediately.
      if (created.status === "approved") {
        void notifyNewPyqInUniversity(created);
      }

      res.status(201).json(created);
    } catch (e) {
      next(e);
    }
  }
);

// APPROVE / REJECT - super_admin only
router.patch(
  "/:id/status",
  requireAuth,
  requireRole("super_admin"),
  async (req, res, next) => {
    try {
      const status = z.enum(["approved", "rejected"]).parse(req.body.status);
      const updated = await PyqModel.findByIdAndUpdate(
        req.params.id,
        { status, approvedBy: req.user!.sub },
        { new: true }
      );
      if (!updated) throw new HttpError(404, "PYQ not found");

      if (status === "approved") {
        void notifyPyqApproved(updated);
        void notifyNewPyqInUniversity(updated);
      } else {
        void notifyPyqRejected(updated);
      }

      res.json(updated);
    } catch (e) {
      next(e);
    }
  }
);

// DELETE - super_admin only
router.delete("/:id", requireAuth, requireRole("super_admin"), async (req, res, next) => {
  try {
    await PyqModel.findByIdAndDelete(req.params.id);
    res.status(204).end();
  } catch (e) {
    next(e);
  }
});

// DOWNLOAD COUNTER
router.post("/:id/download", requireAuth, async (req, res, next) => {
  try {
    const updated = await PyqModel.findByIdAndUpdate(
      req.params.id,
      { $inc: { downloads: 1 } },
      { new: true }
    );
    if (!updated) throw new HttpError(404, "PYQ not found");
    res.json({ fileUrl: updated.fileUrl, downloads: updated.downloads });
  } catch (e) {
    next(e);
  }
});

export default router;
