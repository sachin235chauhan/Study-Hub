import { Router } from "express";
import { z } from "zod";
import { UniversityModel } from "./university.model";
import { requireAuth, requireRole } from "../../middleware/auth";

const router = Router();

router.get("/", async (_req, res, next) => {
  try {
    const list = await UniversityModel.find().sort({ name: 1 });
    res.json(list);
  } catch (e) {
    next(e);
  }
});

const createSchema = z.object({
  name: z.string().min(1),
  shortCode: z.string().min(2).max(16),
  country: z.string().optional(),
  logoUrl: z.string().url().optional(),
});

router.post("/", requireAuth, requireRole("super_admin"), async (req, res, next) => {
  try {
    const body = createSchema.parse(req.body);
    const created = await UniversityModel.create(body);
    res.status(201).json(created);
  } catch (e) {
    next(e);
  }
});

router.delete("/:id", requireAuth, requireRole("super_admin"), async (req, res, next) => {
  try {
    await UniversityModel.findByIdAndDelete(req.params.id);
    res.status(204).end();
  } catch (e) {
    next(e);
  }
});

export default router;
