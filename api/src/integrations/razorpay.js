import crypto from "crypto";
import { env, paymentsLive } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

const auth = () => "Basic " + Buffer.from(`${env.razorpay.keyId}:${env.razorpay.keySecret}`).toString("base64");

async function call(path, body) {
  const res = await fetch(`https://api.razorpay.com/v1${path}`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: auth() }, body: JSON.stringify(body) });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(502, json?.error?.description || "Payment gateway error", "GATEWAY_ERROR");
  return json;
}

export async function createGatewayOrder({ amount, receipt, notes }) {
  if (!paymentsLive()) return { id: `order_sim_${crypto.randomBytes(7).toString("hex")}`, amount, currency: "INR", simulated: true };
  return call("/orders", { amount, currency: "INR", receipt, notes });
}

export function verifyPaymentSignature(orderId, paymentId, signature) {
  const expected = crypto.createHmac("sha256", env.razorpay.keySecret).update(`${orderId}|${paymentId}`).digest("hex");
  const a = Buffer.from(expected); const b = Buffer.from(String(signature || ""));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function verifyWebhookSignature(rawBody, signature) {
  if (!env.razorpay.webhookSecret) return false;
  const expected = crypto.createHmac("sha256", env.razorpay.webhookSecret).update(rawBody).digest("hex");
  const a = Buffer.from(expected); const b = Buffer.from(String(signature || ""));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function refundPayment(paymentId, amount) {
  if (!paymentsLive() || String(paymentId).startsWith("pay_sim_")) return { id: `rfnd_sim_${crypto.randomBytes(6).toString("hex")}`, simulated: true };
  return call(`/payments/${paymentId}/refund`, { amount });
}
