import { Router } from "express";
import { Types } from "mongoose";
import { z } from "zod";
import { RatingModel } from "./rating.model";
import { PyqModel } from "../pyqs/pyq.model";
import { requireAuth } from "../../middleware/auth";

const router = Router();

const rateSchema = z.object({
  pyqId: z.string(),
  stars: z.number().int().min(1).max(5),
  comment: z.string().optional(),
});

router.post("/", requireAuth, async (req, res, next) => {
  try {
    const body = rateSchema.parse(req.body);
    await RatingModel.findOneAndUpdate(
      { pyqId: body.pyqId, userId: req.user!.sub },
      { $set: { stars: body.stars, comment: body.comment } },
      { upsert: true, new: true }
    );

    // Recompute aggregate on the PYQ
    const agg = await RatingModel.aggregate([
      { $match: { pyqId: new Types.ObjectId(body.pyqId) } },
      { $group: { _id: "$pyqId", avg: { $avg: "$stars" }, count: { $sum: 1 } } },
    ]);
    const stat = agg[0] ?? { avg: 0, count: 0 };
    await PyqModel.findByIdAndUpdate(body.pyqId, {
      averageRating: stat.avg,
      ratingsCount: stat.count,
    });

    res.json({ averageRating: stat.avg, ratingsCount: stat.count });
  } catch (e) {
    next(e);
  }
});

router.get("/:pyqId", async (req, res, next) => {
  try {
    const list = await RatingModel.find({ pyqId: req.params.pyqId }).sort({ createdAt: -1 });
    res.json(list);
  } catch (e) {
    next(e);
  }
});

export default router;
