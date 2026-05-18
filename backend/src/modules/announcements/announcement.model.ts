import { Schema, model, Document, Types } from "mongoose";

export interface AnnouncementDoc extends Document {
  _id: Types.ObjectId;
  universityId: Types.ObjectId;
  title: string;
  body: string;
  postedBy: Types.ObjectId;
  pinned: boolean;
  createdAt: Date;
}

const announcementSchema = new Schema<AnnouncementDoc>(
  {
    universityId: { type: Schema.Types.ObjectId, ref: "University", required: true, index: true },
    title: { type: String, required: true },
    body: { type: String, required: true },
    postedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    pinned: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

announcementSchema.index({ universityId: 1, pinned: -1, createdAt: -1 });

export const AnnouncementModel = model<AnnouncementDoc>("Announcement", announcementSchema);
