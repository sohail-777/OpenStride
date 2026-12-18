import { AuditLog, User } from "../models/index.js";

export async function audit(req, action, target, before, after) {
  try {
    const u = req.user ? await User.findById(req.user.id).select("email") : null;
    await AuditLog.create({ actorId: req.user?.id, actorEmail: u?.email, action, target, before, after, ip: req.ip });
  } catch (e) {
    console.error("[audit] failed", e.message);
  }
}
