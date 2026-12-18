import { Router } from "express";
import { z } from "zod";
import { User, Warranty, ReturnRequest, Order, Serial } from "../models/index.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ok, created } from "../utils/respond.js";
import { validate } from "../middlewares/validate.js";
import { requireAuth } from "../middlewares/auth.js";
import { addressSchema, mobile, password } from "../utils/validators.js";
import { nextRmaNumber } from "../services/numbering.js";
import { notify } from "../services/notifications.js";

const r = Router();
r.use(requireAuth);

r.get("/profile", asyncHandler(async (req, res) => ok(res, { user: (await User.findById(req.user.id)).toSafe() })));
r.patch("/profile", validate(z.object({ name: z.string().trim().min(2).max(80).optional(), phone: mobile.optional().or(z.literal("")), marketingConsent: z.boolean().optional() })), asyncHandler(async (req, res) => {
  const u = await User.findById(req.user.id);
  Object.assign(u, req.body); await u.save();
  ok(res, { user: u.toSafe() });
}));
r.post("/change-password", validate(z.object({ current: z.string().min(1), next: password })), asyncHandler(async (req, res) => {
  const u = await User.findById(req.user.id).select("+passwordHash");
  if (!(await u.checkPassword(req.body.current))) throw ApiError.badRequest("Current password is incorrect");
  await u.setPassword(req.body.next); await u.save();
  ok(res, { message: "Password changed" });
}));

// ---- addresses ----
r.get("/addresses", asyncHandler(async (req, res) => ok(res, (await User.findById(req.user.id)).addresses)));
r.post("/addresses", validate(addressSchema), asyncHandler(async (req, res) => {
  const u = await User.findById(req.user.id);
  if (u.addresses.length >= 8) throw ApiError.badRequest("You can save up to 8 addresses");
  if (req.body.isDefault || !u.addresses.length) u.addresses.forEach((a) => (a.isDefault = false));
  u.addresses.push({ ...req.body, isDefault: req.body.isDefault || !u.addresses.length });
  await u.save();
  created(res, u.addresses);
}));
r.put("/addresses/:id", validate(addressSchema), asyncHandler(async (req, res) => {
  const u = await User.findById(req.user.id);
  const a = u.addresses.id(req.params.id);
  if (!a) throw ApiError.notFound("Address not found");
  if (req.body.isDefault) u.addresses.forEach((x) => (x.isDefault = false));
  Object.assign(a, req.body); await u.save();
  ok(res, u.addresses);
}));
r.delete("/addresses/:id", asyncHandler(async (req, res) => {
  const u = await User.findById(req.user.id);
  u.addresses.pull({ _id: req.params.id });
  if (u.addresses.length && !u.addresses.some((a) => a.isDefault)) u.addresses[0].isDefault = true;
  await u.save();
  ok(res, u.addresses);
}));

// ---- devices & warranty ----
r.get("/devices", asyncHandler(async (req, res) => {
  const items = await Warranty.find({ userId: req.user.id }).sort({ createdAt: -1 });
  const now = new Date();
  for (const w of items) if (w.status === "active" && w.endDate < now) { w.status = "expired"; await w.save(); }
  ok(res, items);
}));

const regSchema = z.object({ serialNo: z.string().trim().toUpperCase().min(6).max(30), orderNumber: z.string().trim().toUpperCase().optional() });
r.post("/warranty/register", validate(regSchema), asyncHandler(async (req, res) => {
  const serial = await Serial.findOne({ serialNo: req.body.serialNo });
  if (!serial) throw ApiError.notFound("We could not find that serial number. Check the label on your device or box.");
  const order = await Order.findById(serial.orderId);
  const mine = String(order?.userId) === req.user.id || (req.body.orderNumber && order?.orderNumber === req.body.orderNumber);
  if (!mine) throw ApiError.forbidden("Enter the order number this device was purchased with to register it");
  if (!order.deliveredAt) throw ApiError.badRequest("Warranty starts on delivery. Please register once your order is delivered.");
  let w = await Warranty.findOne({ serialNo: serial.serialNo });
  if (!w) {
    const item = order.items.find((i) => i.serialNos.includes(serial.serialNo));
    const end = new Date(order.deliveredAt); end.setMonth(end.getMonth() + (item?.warrantyMonths || 12));
    w = await Warranty.create({ serialNo: serial.serialNo, productId: serial.productId, productName: item?.name, orderId: order._id, startDate: order.deliveredAt, endDate: end });
  }
  if (w.userId && String(w.userId) !== req.user.id) throw ApiError.conflict("This device is already registered to another account");
  w.userId = req.user.id; w.registered = true; await w.save();
  created(res, w);
}));

// ---- returns / RMA ----
const returnSchema = z.object({
  orderNumber: z.string().trim().toUpperCase().min(6),
  type: z.enum(["change_of_mind", "wrong_or_damaged", "warranty"]),
  items: z.array(z.object({ sku: z.string(), qty: z.number().int().min(1).max(10), serialNo: z.string().optional() })).min(1),
  reason: z.string().trim().min(10, "Please describe the issue (10+ characters)").max(1000),
  photos: z.array(z.string().url()).max(4).optional(),
});
const RETURN_WINDOW_DAYS = 14;
r.post("/returns", validate(returnSchema), asyncHandler(async (req, res) => {
  const b = req.body;
  const order = await Order.findOne({ orderNumber: b.orderNumber, userId: req.user.id });
  if (!order) throw ApiError.notFound("Order not found in your account");
  if (!order.deliveredAt) throw ApiError.badRequest("Returns can be requested after delivery");
  const ageDays = (Date.now() - order.deliveredAt.getTime()) / 86400000;
  if (b.type === "change_of_mind" && ageDays > RETURN_WINDOW_DAYS) throw ApiError.badRequest(`The ${RETURN_WINDOW_DAYS}-day return window has ended. If something is wrong with the product, choose "Warranty claim".`);
  if (b.type === "wrong_or_damaged" && ageDays > 2) throw ApiError.badRequest("Damaged or wrong item must be reported within 48 hours of delivery");
  const items = b.items.map((i) => {
    const line = order.items.find((x) => x.sku === i.sku);
    if (!line) throw ApiError.badRequest(`Item ${i.sku} is not part of this order`);
    if (i.qty > line.qty) throw ApiError.badRequest("Return quantity is more than ordered");
    return { sku: i.sku, name: line.name, qty: i.qty, serialNo: i.serialNo };
  });
  if (b.type === "warranty") {
    for (const i of items) {
      const w = i.serialNo ? await Warranty.findOne({ serialNo: i.serialNo, orderId: order._id }) : null;
      if (!w) throw ApiError.badRequest("Select the device serial number for a warranty claim");
      if (w.endDate < new Date()) throw ApiError.badRequest("This device is out of warranty");
    }
  }
  const rma = await ReturnRequest.create({ rmaNumber: await nextRmaNumber(), orderId: order._id, userId: req.user.id, email: order.email, type: b.type, items, reason: b.reason, photos: b.photos || [], timeline: [{ status: "requested", by: "customer", note: b.reason }] });
  if (b.type === "warranty") for (const i of items) await Warranty.updateOne({ serialNo: i.serialNo }, { $push: { claims: { rmaNumber: rma.rmaNumber } }, status: "claimed" });
  notify.rmaStatus(rma);
  created(res, rma);
}));
r.get("/returns", asyncHandler(async (req, res) => ok(res, await ReturnRequest.find({ userId: req.user.id }).sort({ createdAt: -1 }).populate("orderId", "orderNumber"))));

export default r;
