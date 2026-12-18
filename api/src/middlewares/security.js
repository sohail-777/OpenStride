import rateLimit from "express-rate-limit";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

// Strips MongoDB operators ($...) and dotted keys from user input to prevent NoSQL injection.
function clean(obj) {
  if (!obj || typeof obj !== "object") return obj;
  for (const key of Object.keys(obj)) {
    if (key.startsWith("$") || key.includes(".")) delete obj[key];
    else clean(obj[key]);
  }
  return obj;
}
export function sanitize(req, _res, next) {
  clean(req.body); clean(req.query); clean(req.params);
  next();
}

// CSRF defence in depth: cookies are SameSite=Lax; state-changing requests must also come from our own origin.
export function originCheck(req, _res, next) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  if (req.path.startsWith("/webhooks/")) return next();
  const origin = req.headers.origin;
  if (origin && origin !== env.clientUrl && env.isProd) return next(ApiError.forbidden("Origin not allowed"));
  next();
}

const limiter = (windowMs, max, message) =>
  rateLimit({ windowMs, max, standardHeaders: true, legacyHeaders: false, message: { success: false, error: { code: "RATE_LIMITED", message } }, skip: () => env.nodeEnv === "test" });

export const globalLimiter = limiter(60 * 1000, 300, "Too many requests, please slow down.");
export const authLimiter = limiter(15 * 60 * 1000, 40, "Too many attempts, please try again later.");
export const formLimiter = limiter(60 * 60 * 1000, 20, "Too many submissions, please try again later.");
