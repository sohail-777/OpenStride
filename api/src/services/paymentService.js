import { Payment, Order } from "../models/index.js";
import { ApiError } from "../utils/ApiError.js";
import { paymentsLive, env } from "../config/env.js";
import { createGatewayOrder, verifyPaymentSignature, verifyWebhookSignature } from "../integrations/razorpay.js";
import { markPaid, markPaymentFailed } from "./orderService.js";
import crypto from "crypto";

export async function startPayment(order) {
  if (order.paymentMethod !== "online") throw ApiError.badRequest("This order is cash on delivery");
  if (!["pending_payment", "payment_failed"].includes(order.status)) throw ApiError.conflict("This order is not awaiting payment");
  const g = await createGatewayOrder({ amount: order.amounts.total, receipt: order.orderNumber, notes: { orderId: String(order._id) } });
  await Payment.create({ orderId: order._id, gatewayOrderId: g.id, amount: order.amounts.total, status: "created", simulated: Boolean(g.simulated) });
  return { gatewayOrderId: g.id, amount: order.amounts.total, currency: "INR", keyId: env.razorpay.keyId || "rzp_test_simulated", simulated: !paymentsLive(), orderNumber: order.orderNumber };
}

export async function capture({ gatewayOrderId, paymentId, signature, method = "upi", simulated = false }) {
  const payment = await Payment.findOne({ gatewayOrderId });
  if (!payment) throw ApiError.notFound("Payment not found");
  const order = await Order.findById(payment.orderId);
  if (payment.status === "captured") return order; // idempotent
  if (!simulated && !verifyPaymentSignature(gatewayOrderId, paymentId, signature)) throw ApiError.badRequest("Payment signature mismatch");
  payment.paymentId = paymentId; payment.status = "captured"; payment.method = method; payment.signatureVerified = !simulated;
  await payment.save();
  return markPaid(order, { by: "gateway" });
}

export async function simulate(orderNumber, outcome) {
  if (paymentsLive()) throw ApiError.forbidden("Simulation is disabled when a live gateway is configured");
  const order = await Order.findOne({ orderNumber });
  if (!order) throw ApiError.notFound("Order not found");
  const payment = await Payment.findOne({ orderId: order._id }).sort({ createdAt: -1 });
  if (!payment) throw ApiError.badRequest("Start the payment first");
  if (outcome === "failure") {
    payment.status = "failed"; await payment.save();
    return markPaymentFailed(order);
  }
  return capture({ gatewayOrderId: payment.gatewayOrderId, paymentId: `pay_sim_${crypto.randomBytes(7).toString("hex")}`, simulated: true });
}

export async function handleWebhook(rawBody, signature) {
  if (!verifyWebhookSignature(rawBody, signature)) throw ApiError.badRequest("Invalid webhook signature");
  const event = JSON.parse(rawBody.toString("utf8"));
  const entity = event?.payload?.payment?.entity;
  if (!entity) return { ignored: true };
  if (event.event === "payment.captured") {
    await capture({ gatewayOrderId: entity.order_id, paymentId: entity.id, method: entity.method, simulated: true });
  } else if (event.event === "payment.failed") {
    const p = await Payment.findOne({ gatewayOrderId: entity.order_id });
    if (p) { p.status = "failed"; await p.save(); const o = await Order.findById(p.orderId); if (o) await markPaymentFailed(o); }
  }
  return { handled: event.event };
}
