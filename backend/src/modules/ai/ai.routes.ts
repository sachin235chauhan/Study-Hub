import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../../middleware/auth";
import { PyqModel } from "../pyqs/pyq.model";
import { HttpError } from "../../middleware/error";
import { env } from "../../config/env";

const router = Router();

const analyzeSchema = z.object({
  pyqIds: z.array(z.string()).min(1),
  task: z.enum(["important_questions", "repeated_analysis", "short_notes"]),
});

// Stub AI endpoint. In production, plug in OpenAI / local LLM and pull
// the actual file text via the storage layer + a PDF-to-text step.
router.post("/analyze", requireAuth, async (req, res, next) => {
  try {
    const body = analyzeSchema.parse(req.body);
    const pyqs = await PyqModel.find({ _id: { $in: body.pyqIds } });
    if (pyqs.length === 0) throw new HttpError(404, "No PYQs found");

    if (!env.openaiKey) {
      // Deterministic placeholder so the UI works in dev.
      const sample = pyqs.map((p) => `${p.subject} (${p.year}): ${p.title}`).join("\n");
      res.json({
        task: body.task,
        result:
          body.task === "important_questions"
            ? `Top likely questions based on:\n${sample}\n\n1. Define ...\n2. Compare ...\n3. Explain ...`
            : body.task === "repeated_analysis"
            ? `Topics repeated across years:\n- Topic A (3 years)\n- Topic B (2 years)`
            : `Short notes (placeholder):\n- Key point 1\n- Key point 2`,
      });
      return;
    }

    // TODO: real OpenAI call
    res.json({ task: body.task, result: "AI integration placeholder" });
  } catch (e) {
    next(e);
  }
});

export default router;
