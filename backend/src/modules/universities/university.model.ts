import { Schema, model, Document, Types } from "mongoose";

export interface UniversityDoc extends Document {
  _id: Types.ObjectId;
  name: string;
  shortCode: string;
  country?: string;
  logoUrl?: string;
  createdAt: Date;
}

const universitySchema = new Schema<UniversityDoc>(
  {
    name: { type: String, required: true, unique: true },
    shortCode: { type: String, required: true, unique: true, uppercase: true, index: true },
    country: String,
    logoUrl: String,
  },
  { timestamps: true }
);

export const UniversityModel = model<UniversityDoc>("University", universitySchema);
