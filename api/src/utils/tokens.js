import jwt from "jsonwebtoken";
import crypto from "crypto";
import { env } from "../config/env.js";
import { User } from "../models/index.js";

export const sha256 = (s) => crypto.createHash("sha256").update(s).digest("hex");
const cookieBase = { httpOnly: true, secure: env.isProd, sameSite: "lax", path: "/" };

export const signAccess = (user) => jwt.sign({ sub: String(user._id), role: user.role }, env.jwtAccessSecret, { expiresIn: env.accessTtl });
export const signRefresh = (user) => jwt.sign({ sub: String(user._id), jti: crypto.randomBytes(8).toString("hex") }, env.jwtRefreshSecret, { expiresIn: Math.floor(env.refreshTtlMs / 1000) });

export async function issueSession(res, user) {
  const access = signAccess(user);
  const refresh = signRefresh(user);
  const doc = await User.findById(user._id).select("+refreshTokens");
  const now = Date.now();
  doc.refreshTokens = (doc.refreshTokens || []).filter((t) => t.expiresAt.getTime() > now).slice(-4);
  doc.refreshTokens.push({ hash: sha256(refresh), expiresAt: new Date(now + env.refreshTtlMs) });
  await doc.save();
  res.cookie("access_token", access, { ...cookieBase, maxAge: 15 * 60 * 1000 });
  res.cookie("refresh_token", refresh, { ...cookieBase, maxAge: env.refreshTtlMs, path: "/api/v1/auth" });
  return access;
}

export function clearSession(res) {
  res.clearCookie("access_token", cookieBase);
  res.clearCookie("refresh_token", { ...cookieBase, path: "/api/v1/auth" });
}

export function verifyAccess(token) {
  return jwt.verify(token, env.jwtAccessSecret);
}
export function verifyRefresh(token) {
  return jwt.verify(token, env.jwtRefreshSecret);
}
