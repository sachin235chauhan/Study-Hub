import { Schema, model, Document, Types } from "mongoose";

export type PyqStatus = "pending" | "approved" | "rejected";
export type FileType = "pdf" | "doc" | "docx" | "xls" | "xlsx";

export interface PyqDoc extends Document {
  _id: Types.ObjectId;
  title: string;
  universityId: Types.ObjectId;
  course: string;
  branch: string;
  subject: string;
  semester: number;
  year: number;
  tags: string[];
  fileUrl: string;
  originalFileUrl?: string;
  fileType: FileType;
  status: PyqStatus;
  uploadedBy: Types.ObjectId;
  approvedBy?: Types.ObjectId;
  downloads: number;
  averageRating: number;
  ratingsCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const pyqSchema = new Schema<PyqDoc>(
  {
    title: { type: String, required: true, index: "text" },
    universityId: { type: Schema.Types.ObjectId, ref: "University", required: true, index: true },
    course: { type: String, required: true, index: true },
    branch: { type: String, required: true, index: true },
    subject: { type: String, required: true, index: true },
    semester: { type: Number, required: true, min: 1, max: 12, index: true },
    year: { type: Number, required: true, index: true },
    tags: { type: [String], default: [], index: true },
    fileUrl: { type: String, required: true },
    originalFileUrl: String,
    fileType: { type: String, enum: ["pdf", "doc", "docx", "xls", "xlsx"], required: true },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending", index: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    approvedBy: { type: Schema.Types.ObjectId, ref: "User" },
    downloads: { type: Number, default: 0 },
    averageRating: { type: Number, default: 0 },
    ratingsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Compound index for filter funnel: university -> branch -> semester -> subject
pyqSchema.index({ universityId: 1, branch: 1, semester: 1, subject: 1 });

export const PyqModel = model<PyqDoc>("PYQ", pyqSchema);
