import { Schema, model, Document, Types } from "mongoose";

export type Role = "super_admin" | "admin" | "student";

export interface UserDoc extends Document {
  _id: Types.ObjectId;
  email?: string;
  phone?: string;
  passwordHash?: string;
  name: string;
  role: Role;
  universityId?: Types.ObjectId;
  avatarUrl?: string;
  googleId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<UserDoc>(
  {
    email: { type: String, lowercase: true, trim: true, unique: true, sparse: true },
    phone: { type: String, unique: true, sparse: true },
    passwordHash: { type: String },
    name: { type: String, required: true },
    role: { type: String, enum: ["super_admin", "admin", "student"], default: "student", index: true },
    universityId: { type: Schema.Types.ObjectId, ref: "University", index: true },
    avatarUrl: String,
    googleId: { type: String, unique: true, sparse: true },
  },
  { timestamps: true }
);

export const UserModel = model<UserDoc>("User", userSchema);
