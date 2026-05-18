import { Router } from "express";
import { NotificationModel } from "./notification.model";
import { requireAuth } from "../../middleware/auth";

const router = Router();

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const items = await NotificationModel.find({ userId: req.user!.sub })
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(items);
  } catch (e) {
    next(e);
  }
});

router.patch("/:id/read", requireAuth, async (req, res, next) => {
  try {
    await NotificationModel.findOneAndUpdate(
      { _id: req.params.id, userId: req.user!.sub },
      { read: true }
    );
    res.status(204).end();
  } catch (e) {
    next(e);
  }
});

export default router;
