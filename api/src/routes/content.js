import { Router } from "express";
import { z } from "zod";
import { Content, Newsletter, Contact } from "../models/index.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ok, created } from "../utils/respond.js";
import { validate } from "../middlewares/validate.js";
import { formLimiter } from "../middlewares/security.js";
import { notify } from "../services/notifications.js";

const r = Router();

r.get("/content", asyncHandler(async (req, res) => {
  const filter = { status: "published" };
  if (req.query.type) filter.type = req.query.type;
  ok(res, await Content.find(filter).select("slug type title data updatedAt"));
}));
r.get("/content/:slug", asyncHandler(async (req, res) => {
  const c = await Content.findOne({ slug: req.params.slug, status: "published" });
  if (!c) throw ApiError.notFound("Page not found");
  ok(res, c);
}));

r.post("/newsletter", formLimiter, validate(z.object({ email: z.string().trim().toLowerCase().email(), consent: z.literal(true, { errorMap: () => ({ message: "Please tick the consent box to subscribe" }) }), source: z.string().max(40).optional() })), asyncHandler(async (req, res) => {
  const ex = await Newsletter.findOne({ email: req.body.email });
  if (ex) { if (ex.unsubscribed) { ex.unsubscribed = false; await ex.save(); } return ok(res, { message: "You are already subscribed. Thank you!" }); }
  await Newsletter.create({ email: req.body.email, consentText: "I agree to receive product updates and offers from OpenStride.", source: req.body.source });
  notify.newsletter(req.body.email);
  created(res, { message: "Subscribed! Check your inbox." });
}));

r.post("/contact", formLimiter, validate(z.object({ name: z.string().trim().min(2).max(80), email: z.string().trim().toLowerCase().email(), topic: z.enum(["general", "order", "warranty", "returns", "fit", "business"]).default("general"), message: z.string().trim().min(10, "Please write a few more words").max(2000) })), asyncHandler(async (req, res) => {
  const c = await Contact.create(req.body);
  notify.contactAck(c);
  created(res, { message: "Thanks! We will reply within 24 hours." });
}));

export default r;
