import { Router } from "express";
import { z } from "zod";
import { Order } from "../models/index.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ok } from "../utils/respond.js";
import { validate } from "../middlewares/validate.js";
import { startPayment, capture, simulate, handleWebhook } from "../services/paymentService.js";
import { paymentsLive } from "../config/env.js";

const r = Router();

r.get("/config", (_req, res) => ok(res, { live: paymentsLive() }));

r.post("/create", validate(z.object({ orderNumber: z.string().min(6) })), asyncHandler(async (req, res) => {
  const order = await Order.findOne({ orderNumber: req.body.orderNumber.toUpperCase() });
  if (!order) throw ApiError.notFound("Order not found");
  ok(res, await startPayment(order));
}));

r.post("/verify", validate(z.object({ razorpay_order_id: z.string(), razorpay_payment_id: z.string(), razorpay_signature: z.string(), method: z.string().optional() })), asyncHandler(async (req, res) => {
  const order = await capture({ gatewayOrderId: req.body.razorpay_order_id, paymentId: req.body.razorpay_payment_id, signature: req.body.razorpay_signature, method: req.body.method });
  ok(res, { order });
}));

// Development only (no live gateway configured): lets the UI demonstrate success / failure outcomes.
r.post("/simulate", validate(z.object({ orderNumber: z.string().min(6), outcome: z.enum(["success", "failure"]) })), asyncHandler(async (req, res) => {
  ok(res, { order: await simulate(req.body.orderNumber.toUpperCase(), req.body.outcome) });
}));

// Mounted with express.raw() in app.js so the signature is computed over the untouched body.
export const webhookHandler = asyncHandler(async (req, res) => {
  const out = await handleWebhook(req.body, req.headers["x-razorpay-signature"]);
  ok(res, out);
});

export default r;
