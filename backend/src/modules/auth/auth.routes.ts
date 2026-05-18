import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { UserModel } from "../users/user.model";
import { signToken } from "../../middleware/auth";
import { HttpError } from "../../middleware/error";

const router = Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1),
  role: z.enum(["student", "admin"]).optional(),
  universityId: z.string().optional(),
});

router.post("/register", async (req, res, next) => {
  try {
    const body = registerSchema.parse(req.body);
    const exists = await UserModel.findOne({ email: body.email });
    if (exists) throw new HttpError(409, "Email already registered");
    const passwordHash = await bcrypt.hash(body.password, 10);
    const user = await UserModel.create({
      email: body.email,
      passwordHash,
      name: body.name,
      role: body.role ?? "student",
      universityId: body.universityId,
    });
    const token = signToken({
      sub: user._id.toString(),
      role: user.role,
      universityId: user.universityId?.toString(),
    });
    res.status(201).json({ token, user: sanitize(user) });
  } catch (e) {
    next(e);
  }
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

router.post("/login", async (req, res, next) => {
  try {
    const body = loginSchema.parse(req.body);
    const user = await UserModel.findOne({ email: body.email });
    if (!user || !user.passwordHash) throw new HttpError(401, "Invalid credentials");
    const ok = await bcrypt.compare(body.password, user.passwordHash);
    if (!ok) throw new HttpError(401, "Invalid credentials");
    const token = signToken({
      sub: user._id.toString(),
      role: user.role,
      universityId: user.universityId?.toString(),
    });
    res.json({ token, user: sanitize(user) });
  } catch (e) {
    next(e);
  }
});

// Stubs for Google OAuth / Phone OTP - wire real providers in production.
router.post("/google", (_req, res) => {
  res.status(501).json({ error: "Google OAuth not configured. Set GOOGLE_CLIENT_ID/SECRET." });
});

router.post("/otp/request", (_req, res) => {
  res.status(501).json({ error: "Phone OTP not configured. Wire Firebase Auth." });
});

router.post("/otp/verify", (_req, res) => {
  res.status(501).json({ error: "Phone OTP not configured. Wire Firebase Auth." });
});

function sanitize(u: { _id: { toString(): string }; email?: string; name: string; role: string; universityId?: { toString(): string }; avatarUrl?: string; createdAt: Date }) {
  return {
    id: u._id.toString(),
    email: u.email,
    name: u.name,
    role: u.role,
    universityId: u.universityId?.toString(),
    avatarUrl: u.avatarUrl,
    createdAt: u.createdAt,
  };
}

export default router;
