import { Router } from "express";
import { z } from "zod";
import crypto from "crypto";
import { User } from "../models/index.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ok, created } from "../utils/respond.js";
import { validate } from "../middlewares/validate.js";
import { requireAuth } from "../middlewares/auth.js";
import { authLimiter } from "../middlewares/security.js";
import { password, mobile } from "../utils/validators.js";
import { issueSession, clearSession, verifyRefresh, sha256, signAccess } from "../utils/tokens.js";
import { mergeGuestCart } from "../services/cartService.js";
import { notify } from "../services/notifications.js";

const r = Router();
const registerSchema = z.object({ name: z.string().trim().min(2).max(80), email: z.string().trim().toLowerCase().email(), phone: mobile.optional().or(z.literal("")), password, marketingConsent: z.boolean().optional() });
const loginSchema = z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1) });

r.post("/register", authLimiter, validate(registerSchema), asyncHandler(async (req, res) => {
  const { name, email, phone, password: pw, marketingConsent } = req.body;
  if (await User.findOne({ email })) throw ApiError.conflict("An account with this email already exists");
  const user = new User({ name, email, phone: phone || undefined, marketingConsent: Boolean(marketingConsent) });
  await user.setPassword(pw);
  await user.save();
  await issueSession(res, user);
  await mergeGuestCart(user._id, req.cookies?.guest_id);
  notify.welcome(user);
  created(res, { user: user.toSafe() });
}));

r.post("/login", authLimiter, validate(loginSchema), asyncHandler(async (req, res) => {
  const { email, password: pw } = req.body;
  const user = await User.findOne({ email }).select("+passwordHash +failedLogins +lockUntil");
  if (!user || !user.active) throw ApiError.unauthorized("Incorrect email or password");
  if (user.lockUntil && user.lockUntil > new Date()) throw new ApiError(423, "Too many failed attempts. Try again in a few minutes.", "LOCKED");
  if (!(await user.checkPassword(pw))) {
    user.failedLogins = (user.failedLogins || 0) + 1;
    if (user.failedLogins >= 5) { user.lockUntil = new Date(Date.now() + 15 * 60 * 1000); user.failedLogins = 0; }
    await user.save();
    throw ApiError.unauthorized("Incorrect email or password");
  }
  user.failedLogins = 0; user.lockUntil = undefined; await user.save();
  await issueSession(res, user);
  await mergeGuestCart(user._id, req.cookies?.guest_id);
  ok(res, { user: user.toSafe() });
}));

// Rotates the refresh token. A reused (already rotated) token invalidates the session.
r.post("/refresh", asyncHandler(async (req, res) => {
  const token = req.cookies?.refresh_token;
  if (!token) throw ApiError.unauthorized();
  let payload;
  try { payload = verifyRefresh(token); } catch { clearSession(res); throw ApiError.unauthorized("Session expired"); }
  const user = await User.findById(payload.sub).select("+refreshTokens");
  const hash = sha256(token);
  const idx = user?.refreshTokens?.findIndex((t) => t.hash === hash && t.expiresAt > new Date()) ?? -1;
  if (!user || !user.active || idx < 0) { if (user) { user.refreshTokens = []; await user.save(); } clearSession(res); throw ApiError.unauthorized("Session expired"); }
  user.refreshTokens.splice(idx, 1); await user.save();
  await issueSession(res, user);
  ok(res, { user: user.toSafe() });
}));

r.post("/logout", asyncHandler(async (req, res) => {
  const token = req.cookies?.refresh_token;
  if (token && req.user) {
    const user = await User.findById(req.user.id).select("+refreshTokens");
    if (user) { user.refreshTokens = user.refreshTokens.filter((t) => t.hash !== sha256(token)); await user.save(); }
  }
  clearSession(res);
  ok(res, { loggedOut: true });
}));

r.post("/logout-all", requireAuth, asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).select("+refreshTokens");
  user.refreshTokens = []; await user.save();
  clearSession(res);
  ok(res, { loggedOut: true });
}));

r.get("/me", asyncHandler(async (req, res) => {
  if (!req.user) return ok(res, { user: null });
  const user = await User.findById(req.user.id);
  if (!user || !user.active) return ok(res, { user: null });
  ok(res, { user: user.toSafe() });
}));

r.post("/forgot-password", authLimiter, validate(z.object({ email: z.string().trim().toLowerCase().email() })), asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select("+resetTokenHash +resetTokenExpires");
  if (user) {
    const token = crypto.randomBytes(32).toString("hex");
    user.resetTokenHash = sha256(token); user.resetTokenExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();
    notify.passwordReset(user, token);
  }
  ok(res, { message: "If an account exists for that email, a reset link has been sent." }); // same response either way
}));

r.post("/reset-password", authLimiter, validate(z.object({ token: z.string().min(10), password })), asyncHandler(async (req, res) => {
  const user = await User.findOne({ resetTokenHash: sha256(req.body.token), resetTokenExpires: { $gt: new Date() } }).select("+resetTokenHash +resetTokenExpires +refreshTokens");
  if (!user) throw ApiError.badRequest("This reset link is invalid or has expired");
  await user.setPassword(req.body.password);
  user.resetTokenHash = undefined; user.resetTokenExpires = undefined; user.refreshTokens = [];
  await user.save();
  ok(res, { message: "Password updated. You can sign in now." });
}));

export default r;
