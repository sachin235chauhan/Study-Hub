import { Schema, model, Document, Types } from "mongoose";

export type RoomScope = "subject" | "university" | "direct" | "public";

export interface ChatRoomDoc extends Document {
  _id: Types.ObjectId;
  name: string;
  scope: RoomScope;
  universityId?: Types.ObjectId;
  subject?: string;
  memberIds: Types.ObjectId[];
  createdAt: Date;
}

const chatRoomSchema = new Schema<ChatRoomDoc>(
  {
    name: { type: String, required: true },
    scope: { type: String, enum: ["subject", "university", "direct", "public"], required: true },
    universityId: { type: Schema.Types.ObjectId, ref: "University", index: true },
    subject: { type: String, index: true },
    memberIds: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

export const ChatRoomModel = model<ChatRoomDoc>("ChatRoom", chatRoomSchema);

export interface ChatMessageDoc extends Document {
  _id: Types.ObjectId;
  roomId: Types.ObjectId;
  senderId: Types.ObjectId;
  text: string;
  replyToId?: Types.ObjectId;
  reactions: Record<string, Types.ObjectId[]>;
  deleted: boolean;
  createdAt: Date;
}

const chatMessageSchema = new Schema<ChatMessageDoc>(
  {
    roomId: { type: Schema.Types.ObjectId, ref: "ChatRoom", required: true, index: true },
    senderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, required: true },
    replyToId: { type: Schema.Types.ObjectId, ref: "ChatMessage" },
    reactions: { type: Schema.Types.Mixed, default: {} },
    deleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const ChatMessageModel = model<ChatMessageDoc>("ChatMessage", chatMessageSchema);
