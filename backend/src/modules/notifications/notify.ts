// Side-effect helpers for creating notifications.
// Routes call these to fan out events.

import { NotificationModel } from "./notification.model";
import { UserModel } from "../users/user.model";
import type { PyqDoc } from "../pyqs/pyq.model";

export async function notifyPyqApproved(pyq: PyqDoc): Promise<void> {
  await NotificationModel.create({
    userId: pyq.uploadedBy,
    type: "approval",
    title: "Your PYQ was approved",
    body: `"${pyq.title}" is now visible to students.`,
    data: { pyqId: pyq._id.toString() },
  });
}

export async function notifyPyqRejected(pyq: PyqDoc): Promise<void> {
  await NotificationModel.create({
    userId: pyq.uploadedBy,
    type: "approval",
    title: "Your PYQ was rejected",
    body: `"${pyq.title}" was not approved. Please review and re-submit.`,
    data: { pyqId: pyq._id.toString() },
  });
}

/**
 * Fan out "new PYQ" alerts to students whose universityId matches.
 * In production, push to a queue (BullMQ) instead of awaiting inline.
 */
export async function notifyNewPyqInUniversity(pyq: PyqDoc): Promise<void> {
  const students = await UserModel.find({
    role: "student",
    universityId: pyq.universityId,
  }).select("_id");

  if (students.length === 0) return;

  await NotificationModel.insertMany(
    students.map((s) => ({
      userId: s._id,
      type: "pyq_uploaded",
      title: "New PYQ available",
      body: `${pyq.subject} (${pyq.year}) - ${pyq.title}`,
      data: { pyqId: pyq._id.toString() },
      read: false,
    }))
  );
}
