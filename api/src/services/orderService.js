import { Order, Product, Serial, Warranty, Coupon, Payment, Cart } from "../models/index.js";
import { ApiError } from "../utils/ApiError.js";
import { hydrateCart } from "./cartService.js";
import { nextOrderNumber, newSerial } from "./numbering.js";
import { notify } from "./notifications.js";
import { createShipment } from "../integrations/shiprocket.js";
import { refundPayment } from "../integrations/razorpay.js";

export const TRANSITIONS = {
  pending_payment: ["paid", "payment_failed", "cancelled"],
  payment_failed: ["paid", "cancelled"],
  cod_pending: ["processing", "cancelled"],
  paid: ["processing", "cancelled"],
  processing: ["packed", "cancelled"],
  packed: ["shipped", "cancelled"],
  shipped: ["out_for_delivery", "delivered", "returned"],
  out_for_delivery: ["delivered", "returned"],
  delivered: ["returned", "refunded"],
  returned: ["refunded"],
  cancelled: [],
  refunded: [],
};

// ---- Stock helpers (atomic, guarded by `available`) ----
async function reserve(items) {
  const done = [];
  try {
    for (const it of items) {
      const r = await Product.updateOne(
        { _id: it.productId, variants: { $elemMatch: { sku: it.sku, available: { $gte: it.qty } } } },
        { $inc: { "variants.$.available": -it.qty, "variants.$.reserved": it.qty } }
      );
      if (r.modifiedCount !== 1) throw ApiError.conflict(`${it.name} just went out of stock. Please review your cart.`);
      done.push(it);
    }
  } catch (e) {
    await release(done); // compensate
    throw e;
  }
}
async function release(items) {
  for (const it of items) {
    await Product.updateOne({ _id: it.productId, "variants.sku": it.sku }, { $inc: { "variants.$.available": it.qty, "variants.$.reserved": -it.qty } });
  }
}
async function commit(items) {
  for (const it of items) {
    await Product.updateOne({ _id: it.productId, "variants.sku": it.sku }, { $inc: { "variants.$.stock": -it.qty, "variants.$.reserved": -it.qty } });
  }
}
export async function restock(items) {
  for (const it of items) await Product.updateOne({ _id: it.productId, "variants.sku": it.sku }, { $inc: { "variants.$.stock": it.qty, "variants.$.available": it.qty } });
}

function pushTimeline(order, status, by = "system", note = "") {
  order.timeline.push({ status, by, note, at: new Date() });
}

export async function createOrder({ req, cart, address, paymentMethod, email, idempotencyKey }) {
  if (idempotencyKey) {
    const dup = await Order.findOne({ idempotencyKey });
    if (dup) return dup;
  }
  const view = await hydrateCart(cart, { paymentMethod });
  if (!view.lines.length) throw ApiError.badRequest("Your cart is empty");
  if (view.issues.length) throw ApiError.conflict(view.issues[0].message);
  if (paymentMethod === "cod" && view.totals.total > 1500000) throw ApiError.badRequest("Cash on delivery is available for orders up to ₹15,000");

  const items = view.lines.map((l) => ({ productId: l.productId, sku: l.sku, name: l.name, variantLabel: l.variantLabel, category: l.category, art: l.art, colourHex: l.colourHex, qty: l.qty, unitPrice: l.unitPrice, warrantyMonths: l.warrantyMonths, serialNos: [] }));
  await reserve(items);
  try {
    const status = paymentMethod === "cod" ? "cod_pending" : "pending_payment";
    const order = await Order.create({
      orderNumber: await nextOrderNumber(),
      userId: req.user?.id, email: email.toLowerCase(), items, shippingAddress: address,
      amounts: view.totals, coupon: view.coupon ? { code: view.coupon.code, value: view.totals.discount } : undefined,
      paymentMethod, paymentStatus: paymentMethod === "cod" ? "cod" : "pending", status,
      timeline: [{ status, by: "customer", note: "Order placed" }], idempotencyKey,
    });
    if (view.coupon) await Coupon.updateOne({ code: view.coupon.code }, { $inc: { usedCount: 1 } });
    await Cart.deleteOne({ _id: cart._id });
    if (paymentMethod === "cod") notify.orderConfirmation(order);
    return order;
  } catch (e) {
    await release(items);
    throw e;
  }
}

export async function markPaid(order, { by = "system" } = {}) {
  if (order.paymentStatus === "paid") return order; // idempotent
  order.paymentStatus = "paid";
  order.status = "paid";
  pushTimeline(order, "paid", by, "Payment confirmed");
  await order.save();
  notify.orderConfirmation(order);
  return order;
}

export async function markPaymentFailed(order) {
  if (order.status !== "pending_payment") return order;
  order.status = "payment_failed";
  order.paymentStatus = "failed";
  pushTimeline(order, "payment_failed", "gateway", "Payment failed or was cancelled");
  await order.save(); // stock stays reserved so the customer can retry; the expiry job releases it
  return order;
}

async function assignSerials(order) {
  for (const it of order.items) {
    if (!it.warrantyMonths || it.serialNos.length) continue;
    for (let i = 0; i < it.qty; i++) {
      const serialNo = newSerial();
      await Serial.create({ serialNo, productId: it.productId, sku: it.sku, status: "sold", orderId: order._id });
      it.serialNos.push(serialNo);
    }
  }
}

async function createWarranties(order) {
  const start = order.deliveredAt || new Date();
  for (const it of order.items) {
    for (const serialNo of it.serialNos) {
      const end = new Date(start); end.setMonth(end.getMonth() + (it.warrantyMonths || 12));
      await Warranty.updateOne({ serialNo }, { $setOnInsert: { serialNo, productId: it.productId, productName: it.name, orderId: order._id, userId: order.userId, startDate: start, endDate: end, status: "active", registered: Boolean(order.userId) } }, { upsert: true });
    }
  }
}

export async function updateStatus(order, next, { by = "admin", note = "" } = {}) {
  const allowed = TRANSITIONS[order.status] || [];
  if (!allowed.includes(next)) throw ApiError.badRequest(`Cannot move an order from ${order.status} to ${next}`);
  const prev = order.status;

  if (next === "packed") await assignSerials(order);
  if (next === "shipped") {
    await commit(order.items);
    order.shipment = await createShipment(order);
  }
  if (next === "cancelled") {
    if (["pending_payment", "payment_failed", "cod_pending", "paid", "processing", "packed"].includes(prev) && !order.stockReleased) {
      await release(order.items);
      order.stockReleased = true;
    }
    if (order.paymentStatus === "paid") await refundOrder(order, order.amounts.total, "Order cancelled", false);
  }
  if (next === "delivered") {
    order.deliveredAt = new Date();
    if (order.paymentMethod === "cod") order.paymentStatus = "paid";
    await createWarranties(order);
  }
  order.status = next;
  pushTimeline(order, next, by, note);
  await order.save();

  if (next === "shipped") notify.shipped(order);
  if (next === "delivered") notify.delivered(order);
  return order;
}

export async function refundOrder(order, amount, reason = "Refund", save = true) {
  if (order.paymentStatus === "refunded") throw ApiError.conflict("This order is already refunded");
  const pay = await Payment.findOne({ orderId: order._id, status: { $in: ["captured", "partially_refunded"] } });
  if (pay) {
    const r = await refundPayment(pay.paymentId, amount);
    pay.refunds.push({ amount, reason, refundId: r.id });
    pay.status = amount >= pay.amount ? "refunded" : "partially_refunded";
    await pay.save();
  }
  if (amount >= order.amounts.total) order.paymentStatus = "refunded";
  pushTimeline(order, "refunded", "admin", `${reason} (₹${amount / 100})`);
  if (save) {
    if (TRANSITIONS[order.status]?.includes("refunded") && amount >= order.amounts.total) order.status = "refunded";
    await order.save();
  }
  notify.refund(order, amount);
  return order;
}

// Releases stock for unpaid online orders older than `minutes`. Run by a background job.
export async function expireStaleOrders(minutes = 30) {
  const cutoff = new Date(Date.now() - minutes * 60 * 1000);
  const stale = await Order.find({ status: { $in: ["pending_payment", "payment_failed"] }, createdAt: { $lt: cutoff }, stockReleased: false });
  for (const o of stale) {
    await release(o.items);
    o.stockReleased = true; o.status = "cancelled";
    pushTimeline(o, "cancelled", "system", "Payment window expired");
    await o.save();
  }
  return stale.length;
}
