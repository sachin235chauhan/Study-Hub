import { Schema, model, Document, Types } from "mongoose";

export interface BookmarkDoc extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  pyqId: Types.ObjectId;
  createdAt: Date;
}

const bookmarkSchema = new Schema<BookmarkDoc>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    pyqId: { type: Schema.Types.ObjectId, ref: "PYQ", required: true, index: true },
  },
  { timestamps: true }
);

bookmarkSchema.index({ userId: 1, pyqId: 1 }, { unique: true });

export const BookmarkModel = model<BookmarkDoc>("Bookmark", bookmarkSchema);

// View history (recently viewed papers)
export interface ViewHistoryDoc extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  pyqId: Types.ObjectId;
  viewedAt: Date;
}

const viewHistorySchema = new Schema<ViewHistoryDoc>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    pyqId: { type: Schema.Types.ObjectId, ref: "PYQ", required: true },
    viewedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: false }
);

viewHistorySchema.index({ userId: 1, viewedAt: -1 });

export const ViewHistoryModel = model<ViewHistoryDoc>("ViewHistory", viewHistorySchema);
