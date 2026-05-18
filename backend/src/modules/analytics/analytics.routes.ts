import { Router } from "express";
import { requireAuth, requireRole } from "../../middleware/auth";
import { PyqModel } from "../pyqs/pyq.model";
import { UserModel } from "../users/user.model";

const router = Router();

router.get("/overview", requireAuth, requireRole("admin", "super_admin"), async (_req, res, next) => {
  try {
    const [totalPyqs, pendingPyqs, totalUsers, mostDownloaded, popularSubjects] = await Promise.all([
      PyqModel.countDocuments({ status: "approved" }),
      PyqModel.countDocuments({ status: "pending" }),
      UserModel.countDocuments(),
      PyqModel.find({ status: "approved" }).sort({ downloads: -1 }).limit(10),
      PyqModel.aggregate([
        { $match: { status: "approved" } },
        { $group: { _id: "$subject", downloads: { $sum: "$downloads" }, count: { $sum: 1 } } },
        { $sort: { downloads: -1 } },
        { $limit: 10 },
      ]),
    ]);
    res.json({ totalPyqs, pendingPyqs, totalUsers, mostDownloaded, popularSubjects });
  } catch (e) {
    next(e);
  }
});

export default router;
