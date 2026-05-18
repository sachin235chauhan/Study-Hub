// Student-shared notes - lighter than PYQs (no formal approval queue,
// but soft-moderated: can be hidden by admin).

import { Schema, model, Document, Types } from "mongoose";

export interface NoteDoc extends Document {
  _id: Types.ObjectId;
  title: string;
  description?: string;
  universityId: Types.ObjectId;
  subject: string;
  fileUrl: string;
  fileType: "pdf" | "doc" | "docx" | "image";
  uploadedBy: Types.ObjectId;
  hidden: boolean;
  upvotes: number;
  createdAt: Date;
}

const noteSchema = new Schema<NoteDoc>(
  {
    title: { type: String, required: true, index: "text" },
    description: String,
    universityId: { type: Schema.Types.ObjectId, ref: "University", required: true, index: true },
    subject: { type: String, required: true, index: true },
    fileUrl: { type: String, required: true },
    fileType: { type: String, enum: ["pdf", "doc", "docx", "image"], required: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    hidden: { type: Boolean, default: false, index: true },
    upvotes: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const NoteModel = model<NoteDoc>("Note", noteSchema);
