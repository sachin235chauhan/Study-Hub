import { Router } from "express";
import { Types } from "mongoose";
import { requireAuth } from "../../middleware/auth";
import { ViewHistoryModel } from "../bookmarks/bookmark.model";
import { PyqModel } from "../pyqs/pyq.model";
import { RatingModel } from "../ratings/rating.model";

const router = Router();

/**
 * Suggest PYQs for the current user.
 * Strategy:
 *   1. Look at the user's last 50 viewed PYQs.
 *   2. Tally the most frequent (universityId, branch, semester) tuples.
 *   3. Return top-rated approved PYQs from those tuples that the user hasn't seen.
 *   4. Fallback: globally most-downloaded approved PYQs.
 */
router.get("/", requireAuth, async (req, res, next) => {
  try {
    const userObjId = new Types.ObjectId(req.user!.sub);
    const limit = Math.min(Number(req.query.limit ?? 10), 50);

    const recent = await ViewHistoryModel.find({ userId: userObjId })
      .sort({ viewedAt: -1 })
      .limit(50);
    const seenIds = recent.map((r) => r.pyqId);
    const seenSet = new Set(seenIds.map((id) => id.toString()));

    let recommendations: Awaited<ReturnType<typeof PyqModel.find>> = [];

    if (seenIds.length > 0) {
      const seenPyqs = await PyqModel.find({ _id: { $in: seenIds } }).select(
        "universityId branch semester subject"
      );

      // Score (university, branch, semester) tuples
      const tupleScore = new Map<string, number>();
      for (const p of seenPyqs) {
        const key = `${p.universityId}|${p.branch}|${p.semester}`;
        tupleScore.set(key, (tupleScore.get(key) ?? 0) + 1);
      }
      const sorted = Array.from(tupleScore.entries()).sort((a, b) => b[1] - a[1]).slice(0, 3);

      const ors = sorted.map(([key]) => {
        const [universityId, branch, semester] = key.split("|");
        return {
          universityId: new Types.ObjectId(universityId),
          branch,
          semester: Number(semester),
        };
      });

      if (ors.length > 0) {
        recommendations = await PyqModel.find({
          status: "approved",
          _id: { $nin: seenIds },
          $or: ors,
        })
          .sort({ averageRating: -1, downloads: -1 })
          .limit(limit);
      }
    }

    if (recommendations.length < limit) {
      const fallback = await PyqModel.find({
        status: "approved",
        _id: { $nin: [...seenIds, ...recommendations.map((r) => r._id)] },
      })
        .sort({ downloads: -1, averageRating: -1 })
        .limit(limit - recommendations.length);
      recommendations = [...recommendations, ...fallback];
    }

    // Lightly mark the reason for transparency
    const out = recommendations.map((p) => ({
      ...p.toObject(),
      _reason: seenSet.size > 0 ? "based_on_your_history" : "trending",
    }));
    res.json(out);
  } catch (e) {
    next(e);
  }
});

// Top-rated paper per subject (for "Most important papers" ranking).
router.get("/top-by-subject", async (_req, res, next) => {
  try {
    const rows = await RatingModel.aggregate([
      { $group: { _id: "$pyqId", avg: { $avg: "$stars" }, count: { $sum: 1 } } },
      { $match: { count: { $gte: 3 } } },
      { $sort: { avg: -1 } },
      { $limit: 50 },
    ]);
    const ids = rows.map((r) => r._id);
    const pyqs = await PyqModel.find({ _id: { $in: ids }, status: "approved" });
    res.json(pyqs);
  } catch (e) {
    next(e);
  }
});

export default router;
