import crypto from "crypto";
import { env } from "../config/env.js";

// Anonymous shoppers get a long lived guest id cookie so their cart survives page reloads.
export function ensureGuest(req, res, next) {
  let id = req.cookies?.guest_id;
  if (!id) {
    id = crypto.randomUUID();
    res.cookie("guest_id", id, { httpOnly: true, secure: env.isProd, sameSite: "lax", maxAge: 30 * 24 * 60 * 60 * 1000, path: "/" });
  }
  req.guestId = id;
  next();
}
