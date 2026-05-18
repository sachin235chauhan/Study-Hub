import { Schema, model, Document, Types } from "mongoose";

export interface RatingDoc extends Document {
  _id: Types.ObjectId;
  pyqId: Types.ObjectId;
  userId: Types.ObjectId;
  stars: 1 | 2 | 3 | 4 | 5;
  comment?: string;
  createdAt: Date;
}

const ratingSchema = new Schema<RatingDoc>(
  {
    pyqId: { type: Schema.Types.ObjectId, ref: "PYQ", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    stars: { type: Number, required: true, min: 1, max: 5 },
    comment: String,
  },
  { timestamps: true }
);

ratingSchema.index({ pyqId: 1, userId: 1 }, { unique: true });

export const RatingModel = model<RatingDoc>("Rating", ratingSchema);
