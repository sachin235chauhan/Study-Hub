// Shared domain types used by backend, mobile, and admin-web.

export type Role = "super_admin" | "admin" | "student";

export interface User {
  id: string;
  email?: string;
  phone?: string;
  name: string;
  role: Role;
  universityId?: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface University {
  id: string;
  name: string;
  shortCode: string;       // e.g. "AKTU"
  country?: string;
  logoUrl?: string;
}

export type PyqStatus = "pending" | "approved" | "rejected";

export interface PYQ {
  id: string;
  title: string;
  universityId: string;
  course: string;          // B.Tech, BBA, ...
  branch: string;          // CSE, ME, ...
  subject: string;
  semester: number;
  year: number;
  tags: string[];
  fileUrl: string;         // canonical PDF in storage
  originalFileUrl?: string;// pre-conversion file (doc/xls/...)
  fileType: "pdf" | "doc" | "docx" | "xls" | "xlsx";
  status: PyqStatus;
  uploadedBy: string;      // userId
  approvedBy?: string;     // super admin userId
  downloads: number;
  averageRating: number;
  ratingsCount: number;
  createdAt: string;
}

export interface ChatRoom {
  id: string;
  name: string;            // e.g. "CSE 3rd Year AKTU"
  scope: "subject" | "university" | "direct" | "public";
  universityId?: string;
  subject?: string;
  memberIds: string[];
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  roomId: string;
  senderId: string;
  text: string;
  replyToId?: string;
  reactions?: Record<string, string[]>; // emoji -> userIds
  deleted?: boolean;
  createdAt: string;
}

export interface Rating {
  id: string;
  pyqId: string;
  userId: string;
  stars: 1 | 2 | 3 | 4 | 5;
  comment?: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: "pyq_uploaded" | "chat_message" | "exam_alert" | "approval";
  title: string;
  body: string;
  data?: Record<string, unknown>;
  read: boolean;
  createdAt: string;
}

export interface Bookmark {
  id: string;
  createdAt: string;
  pyq: PYQ;
}

export interface Note {
  id: string;
  title: string;
  description?: string;
  universityId: string;
  subject: string;
  fileUrl: string;
  fileType: "pdf" | "doc" | "docx" | "image";
  uploadedBy: string;
  hidden: boolean;
  upvotes: number;
  createdAt: string;
}

export interface Announcement {
  id: string;
  universityId: string;
  title: string;
  body: string;
  postedBy: string;
  pinned: boolean;
  createdAt: string;
}

// ---- API DTOs ----

export interface AuthResponse {
  token: string;
  user: User;
}

export interface PyqFilter {
  universityId?: string;
  course?: string;
  branch?: string;
  semester?: number;
  subject?: string;
  year?: number;
  q?: string;
  page?: number;
  limit?: number;
}
