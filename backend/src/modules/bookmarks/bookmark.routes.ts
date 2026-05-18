import { Router } from "express";
import { Types } from "mongoose";
import { z } from "zod";
import { BookmarkModel, ViewHistoryModel } from "./bookmark.model";
import { PyqModel } from "../pyqs/pyq.model";
import { requireAuth } from "../../middleware/auth";

const router = Router();

// LIST bookmarks (with the joined PYQ)
router.get("/", requireAuth, async (req, res, next) => {
  try {
    const items = await BookmarkModel.find({ userId: req.user!.sub })
      .sort({ createdAt: -1 })
      .populate("pyqId");
    res.json(items.map((b) => ({ id: b._id.toString(), createdAt: b.createdAt, pyq: b.pyqId })));
  } catch (e) {
    next(e);
  }
});

// TOGGLE bookmark
const toggleSchema = z.object({ pyqId: z.string() });

router.post("/toggle", requireAuth, async (req, res, next) => {
  try {
    const { pyqId } = toggleSchema.parse(req.body);
    const existing = await BookmarkModel.findOne({ userId: req.user!.sub, pyqId });
    if (existing) {
      await existing.deleteOne();
      res.json({ bookmarked: false });
      return;
    }
    await BookmarkModel.create({ userId: req.user!.sub, pyqId });
    res.json({ bookmarked: true });
  } catch (e) {
    next(e);
  }
});

// VIEW HISTORY: record a view
const recordSchema = z.object({ pyqId: z.string() });

router.post("/history", requireAuth, async (req, res, next) => {
  try {
    const { pyqId } = recordSchema.parse(req.body);
    await ViewHistoryModel.create({ userId: req.user!.sub, pyqId });
    res.status(204).end();
  } catch (e) {
    next(e);
  }
});

// VIEW HISTORY: list recent (deduped to most recent per PYQ)
router.get("/history", requireAuth, async (req, res, next) => {
  try {
    const limit = Math.min(Number(req.query.limit ?? 20), 100);
    const rows = await ViewHistoryModel.aggregate([
      { $match: { userId: new Types.ObjectId(req.user!.sub) } },
      { $sort: { viewedAt: -1 } },
      { $group: { _id: "$pyqId", viewedAt: { $first: "$viewedAt" } } },
      { $sort: { viewedAt: -1 } },
      { $limit: limit },
    ]);
    const pyqIds = rows.map((r) => r._id);
    const pyqs = await PyqModel.find({ _id: { $in: pyqIds } });
    const map = new Map(pyqs.map((p) => [p._id.toString(), p]));
    res.json(
      rows
        .map((r) => ({ pyq: map.get(r._id.toString()), viewedAt: r.viewedAt }))
        .filter((x) => x.pyq)
    );
  } catch (e) {
    next(e);
  }
});

export default router;
