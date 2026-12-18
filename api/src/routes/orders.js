import { Router } from "express";
import { z } from "zod";
import { Order } from "../models/index.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ok, created, pageParams, pageMeta } from "../utils/respond.js";
import { validate } from "../middlewares/validate.js";
import { requireAuth } from "../middlewares/auth.js";
import { addressSchema } from "../utils/validators.js";
import { findOrCreateCart } from "../services/cartService.js";
import { createOrder, updateStatus } from "../services/orderService.js";
import { checkServiceability } from "../integrations/shiprocket.js";

const r = Router();
const createSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  address: addressSchema,
  paymentMethod: z.enum(["online", "cod"]),
  idempotencyKey: z.string().min(8).max(64).optional(),
  saveAddress: z.boolean().optional(),
});

r.post("/", validate(createSchema), asyncHandler(async (req, res) => {
  const { email, address, paymentMethod, idempotencyKey, saveAddress } = req.body;
  const svc = await checkServiceability(address.pin);
  if (!svc.serviceable) throw ApiError.badRequest("Sorry, we do not deliver to this PIN code yet");
  if (paymentMethod === "cod" && svc.cod === false) throw ApiError.badRequest("Cash on delivery is not available for this PIN code");
  const cart = await findOrCreateCart(req);
  const order = await createOrder({ req, cart, address, paymentMethod, email, idempotencyKey });
  if (req.user && saveAddress) {
    const { User } = await import("../models/index.js");
    const u = await User.findById(req.user.id);
    if (!u.addresses.some((a) => a.line1 === address.line1 && a.pin === address.pin)) { u.addresses.push({ ...address, label: "Home", isDefault: !u.addresses.length }); await u.save(); }
  }
  created(res, { order });
}));

r.get("/", requireAuth, asyncHandler(async (req, res) => {
  const { page, limit, skip } = pageParams(req.query, 10);
  const filter = { userId: req.user.id };
  const [items, total] = await Promise.all([Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit), Order.countDocuments(filter)]);
  ok(res, items, pageMeta(page, limit, total));
}));

// Guests can look an order up with order number + email.
r.post("/track", validate(z.object({ orderNumber: z.string().trim().min(6), email: z.string().trim().toLowerCase().email() })), asyncHandler(async (req, res) => {
  const order = await Order.findOne({ orderNumber: req.body.orderNumber.toUpperCase(), email: req.body.email });
  if (!order) throw ApiError.notFound("We could not find an order with those details");
  ok(res, { order });
}));

r.get("/:orderNumber", asyncHandler(async (req, res) => {
  const order = await Order.findOne({ orderNumber: req.params.orderNumber.toUpperCase() });
  if (!order) throw ApiError.notFound("Order not found");
  const owner = req.user && String(order.userId) === req.user.id;
  const staff = req.user && req.user.role !== "customer";
  // Order numbers are unguessable enough for the confirmation page, but details need ownership or an email match.
  if (!owner && !staff) {
    if (String(req.query.email || "").toLowerCase() !== order.email) throw ApiError.forbidden("Sign in or provide the order email to view this order");
  }
  ok(res, { order });
}));

r.post("/:orderNumber/cancel", asyncHandler(async (req, res) => {
  const order = await Order.findOne({ orderNumber: req.params.orderNumber.toUpperCase() });
  if (!order) throw ApiError.notFound("Order not found");
  const owner = req.user && String(order.userId) === req.user.id;
  if (!owner && String(req.body?.email || "").toLowerCase() !== order.email) throw ApiError.forbidden();
  if (!["pending_payment", "payment_failed", "cod_pending", "paid", "processing"].includes(order.status)) throw ApiError.badRequest("This order can no longer be cancelled online. Please request a return instead.");
  await updateStatus(order, "cancelled", { by: "customer", note: "Cancelled by customer" });
  ok(res, { order });
}));

export default r;
