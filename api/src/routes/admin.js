import { Router } from "express";
import { z } from "zod";
import { User, Product, Order, Coupon, Review, ReturnRequest, Warranty, Serial, Content, AuditLog, Contact, Newsletter } from "../models/index.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ok, created, pageParams, pageMeta } from "../utils/respond.js";
import { validate } from "../middlewares/validate.js";
import { requireStaff, requirePermission as perm } from "../middlewares/auth.js";
import { slugify } from "../utils/slug.js";
import { audit } from "../utils/audit.js";
import { dashboard, recomputeRating } from "../services/reportService.js";
import { updateStatus, refundOrder, TRANSITIONS, restock } from "../services/orderService.js";
import { notify } from "../services/notifications.js";
import { ROLES, STAFF_ROLES, PERMISSIONS } from "../config/permissions.js";
import { password } from "../utils/validators.js";
import { RMA_STATUSES } from "../models/index.js";

const r = Router();
r.use(requireStaff);
const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

r.get("/me/permissions", (req, res) => ok(res, { role: req.user.role, permissions: PERMISSIONS[req.user.role] || [] }));

// ---------------- Dashboard & reports ----------------
r.get("/dashboard", perm("dashboard.view"), asyncHandler(async (req, res) => ok(res, await dashboard(Math.min(90, Math.max(7, Number(req.query.days) || 30))))));

r.get("/reports/orders.csv", perm("reports.view"), asyncHandler(async (_req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 }).limit(5000);
  const rows = [["order", "date", "email", "status", "payment", "method", "subtotal", "discount", "shipping", "total"]];
  for (const o of orders) rows.push([o.orderNumber, o.createdAt.toISOString(), o.email, o.status, o.paymentStatus, o.paymentMethod, o.amounts.subtotal / 100, o.amounts.discount / 100, o.amounts.shipping / 100, o.amounts.total / 100]);
  res.setHeader("Content-Type", "text/csv"); res.setHeader("Content-Disposition", "attachment; filename=orders.csv");
  res.send(rows.map((x) => x.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n"));
}));

// ---------------- Products ----------------
const variantSchema = z.object({ sku: z.string().trim().toUpperCase().min(2), colour: z.string().optional(), colourHex: z.string().optional(), size: z.string().optional(), stock: z.number().int().min(0).default(0), lowStockThreshold: z.number().int().min(0).default(10), priceDelta: z.number().int().default(0) });
const specSchema = z.array(z.object({ group: z.string(), items: z.array(z.object({ label: z.string(), value: z.string(), note: z.string().optional() })) }));
const productSchema = z.object({
  name: z.string().trim().min(3).max(120), sku: z.string().trim().toUpperCase().min(2), category: z.enum(["headphones", "accessories", "bundles", "spares"]),
  activities: z.array(z.enum(["running", "cycling", "gym", "commute"])).default([]), tagline: z.string().max(160).optional(), shortDescription: z.string().max(400).optional(), description: z.string().max(8000).optional(),
  price: z.number().int().min(100), mrp: z.number().int().min(100).optional().nullable(), variants: z.array(variantSchema).min(1), images: z.array(z.string()).max(8).default([]), art: z.string().default("headphones"),
  highlights: z.array(z.string()).default([]), specs: specSchema.default([]), inTheBox: z.array(z.string()).default([]), fitNotes: z.array(z.string()).default([]), compatibility: z.array(z.string()).default([]),
  warrantyMonths: z.number().int().min(0).max(60).default(12), certifications: z.array(z.string()).default([]), tags: z.array(z.string()).default([]),
  status: z.enum(["draft", "active", "archived"]).default("draft"), featured: z.boolean().default(false), claimsApproved: z.boolean().default(false), seoTitle: z.string().max(70).optional(), seoDescription: z.string().max(170).optional(),
}).refine((d) => !d.mrp || d.mrp >= d.price, { message: "MRP cannot be lower than the selling price", path: ["mrp"] });

const withAvailable = (variants) => variants.map((v) => ({ ...v, reserved: 0, available: v.stock }));

r.get("/products", perm("products.view"), asyncHandler(async (req, res) => {
  const { page, limit, skip } = pageParams(req.query, 20, 100);
  const filter = {}; if (req.query.q) filter.name = new RegExp(esc(req.query.q), "i"); if (req.query.status) filter.status = req.query.status;
  const [items, total] = await Promise.all([Product.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(limit), Product.countDocuments(filter)]);
  ok(res, items, pageMeta(page, limit, total));
}));
r.get("/products/:id", perm("products.view"), asyncHandler(async (req, res) => { const p = await Product.findById(req.params.id); if (!p) throw ApiError.notFound(); ok(res, p); }));
r.post("/products", perm("products.manage"), validate(productSchema), asyncHandler(async (req, res) => {
  const b = req.body;
  if (b.status === "active" && b.category === "headphones" && !b.claimsApproved && req.user.role !== "super_admin") throw ApiError.badRequest("Specification claims must be approved before publishing a headphone");
  const p = await Product.create({ ...b, slug: slugify(b.name), variants: withAvailable(b.variants) });
  await audit(req, "product.create", String(p._id), null, { name: p.name });
  created(res, p);
}));
r.put("/products/:id", perm("products.manage"), validate(productSchema), asyncHandler(async (req, res) => {
  const p = await Product.findById(req.params.id); if (!p) throw ApiError.notFound();
  const before = { price: p.price, status: p.status, name: p.name };
  const b = req.body;
  if (b.status === "active" && b.category === "headphones" && !b.claimsApproved && req.user.role !== "super_admin") throw ApiError.badRequest("Specification claims must be approved before publishing a headphone");
  // keep reserved counts, update stock + available together so nothing is oversold
  const variants = b.variants.map((nv) => { const old = p.variants.find((v) => v.sku === nv.sku); const reserved = old?.reserved || 0; return { ...nv, reserved, available: Math.max(0, nv.stock - reserved) }; });
  Object.assign(p, b, { variants });
  await p.save();
  await audit(req, "product.update", String(p._id), before, { price: p.price, status: p.status, name: p.name });
  ok(res, p);
}));
r.delete("/products/:id", perm("products.manage"), asyncHandler(async (req, res) => {
  const p = await Product.findById(req.params.id); if (!p) throw ApiError.notFound();
  p.status = "archived"; await p.save(); // soft delete keeps order history intact
  await audit(req, "product.archive", String(p._id), null, null);
  ok(res, { archived: true });
}));

// Stock adjustment with a reason (audited)
r.patch("/inventory/:id", perm("inventory.manage"), validate(z.object({ sku: z.string(), delta: z.number().int(), reason: z.string().trim().min(3) })), asyncHandler(async (req, res) => {
  const { sku, delta, reason } = req.body;
  const p = await Product.findById(req.params.id); if (!p) throw ApiError.notFound();
  const v = p.variants.find((x) => x.sku === sku); if (!v) throw ApiError.notFound("Variant not found");
  if (v.available + delta < 0) throw ApiError.badRequest("Adjustment would make available stock negative");
  const res1 = await Product.updateOne({ _id: p._id, variants: { $elemMatch: { sku, available: { $gte: Math.max(0, -delta) } } } }, { $inc: { "variants.$.stock": delta, "variants.$.available": delta } });
  if (res1.modifiedCount !== 1) throw ApiError.conflict("Stock changed while adjusting, please retry");
  await audit(req, "inventory.adjust", `${p.name}/${sku}`, { available: v.available }, { delta, reason });
  ok(res, await Product.findById(p._id));
}));
r.get("/inventory", perm("inventory.view"), asyncHandler(async (_req, res) => {
  const products = await Product.find({ status: { $ne: "archived" } }).sort({ name: 1 });
  const rows = [];
  for (const p of products) for (const v of p.variants) rows.push({ productId: p._id, product: p.name, category: p.category, sku: v.sku, variant: [v.colour, v.size].filter(Boolean).join(" · "), stock: v.stock, reserved: v.reserved, available: v.available, threshold: v.lowStockThreshold, low: v.available <= v.lowStockThreshold });
  ok(res, rows);
}));

// ---------------- Orders ----------------
r.get("/orders", perm("orders.view"), asyncHandler(async (req, res) => {
  const { page, limit, skip } = pageParams(req.query, 20, 100);
  const f = {};
  if (req.query.status) f.status = req.query.status;
  if (req.query.method) f.paymentMethod = req.query.method;
  if (req.query.q) { const rx = new RegExp(esc(req.query.q), "i"); f.$or = [{ orderNumber: rx }, { email: rx }, { "shippingAddress.name": rx }, { "shippingAddress.phone": rx }]; }
  const [items, total] = await Promise.all([Order.find(f).sort({ createdAt: -1 }).skip(skip).limit(limit), Order.countDocuments(f)]);
  ok(res, items, pageMeta(page, limit, total));
}));
r.get("/orders/:orderNumber", perm("orders.view"), asyncHandler(async (req, res) => {
  const o = await Order.findOne({ orderNumber: req.params.orderNumber }); if (!o) throw ApiError.notFound();
  ok(res, { order: o, allowed: TRANSITIONS[o.status] || [] });
}));
r.post("/orders/:orderNumber/status", perm("orders.manage"), validate(z.object({ status: z.string(), note: z.string().max(300).optional() })), asyncHandler(async (req, res) => {
  const o = await Order.findOne({ orderNumber: req.params.orderNumber }); if (!o) throw ApiError.notFound();
  const before = o.status;
  await updateStatus(o, req.body.status, { by: req.user.id, note: req.body.note });
  await audit(req, "order.status", o.orderNumber, { status: before }, { status: o.status });
  ok(res, { order: o, allowed: TRANSITIONS[o.status] || [] });
}));
r.post("/orders/:orderNumber/refund", perm("orders.manage"), validate(z.object({ amount: z.number().int().min(100).optional(), reason: z.string().min(3).default("Refund") })), asyncHandler(async (req, res) => {
  const o = await Order.findOne({ orderNumber: req.params.orderNumber }); if (!o) throw ApiError.notFound();
  if (o.paymentStatus !== "paid") throw ApiError.badRequest("Only paid orders can be refunded");
  const amount = Math.min(req.body.amount || o.amounts.total, o.amounts.total);
  await refundOrder(o, amount, req.body.reason);
  await audit(req, "order.refund", o.orderNumber, null, { amount });
  ok(res, { order: o });
}));

// ---------------- Coupons ----------------
const couponSchema = z.object({ code: z.string().trim().toUpperCase().min(3).max(24), description: z.string().max(200).optional(), type: z.enum(["percent", "fixed"]), value: z.number().int().min(1), maxDiscount: z.number().int().min(0).optional(), minOrder: z.number().int().min(0).default(0), categories: z.array(z.string()).default([]), validFrom: z.string().optional().nullable(), validTo: z.string().optional().nullable(), usageLimit: z.number().int().min(0).default(0), active: z.boolean().default(true) }).refine((d) => d.type !== "percent" || d.value <= 100, { message: "Percent discount cannot exceed 100", path: ["value"] });
r.get("/coupons", perm("coupons.view"), asyncHandler(async (_req, res) => ok(res, await Coupon.find().sort({ createdAt: -1 }))));
r.post("/coupons", perm("coupons.manage"), validate(couponSchema), asyncHandler(async (req, res) => { const c = await Coupon.create(req.body); await audit(req, "coupon.create", c.code); created(res, c); }));
r.put("/coupons/:id", perm("coupons.manage"), validate(couponSchema), asyncHandler(async (req, res) => { const c = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true }); if (!c) throw ApiError.notFound(); await audit(req, "coupon.update", c.code); ok(res, c); }));
r.delete("/coupons/:id", perm("coupons.manage"), asyncHandler(async (req, res) => { await Coupon.findByIdAndDelete(req.params.id); await audit(req, "coupon.delete", req.params.id); ok(res, { deleted: true }); }));

// ---------------- Customers, tickets ----------------
r.get("/customers", perm("customers.view"), asyncHandler(async (req, res) => {
  const { page, limit, skip } = pageParams(req.query, 20, 100);
  const f = { role: "customer" }; if (req.query.q) { const rx = new RegExp(esc(req.query.q), "i"); f.$or = [{ name: rx }, { email: rx }, { phone: rx }]; }
  const [users, total] = await Promise.all([User.find(f).sort({ createdAt: -1 }).skip(skip).limit(limit), User.countDocuments(f)]);
  const stats = await Order.aggregate([{ $match: { userId: { $in: users.map((u) => u._id) }, status: { $nin: ["cancelled", "payment_failed", "pending_payment"] } } }, { $group: { _id: "$userId", orders: { $sum: 1 }, spent: { $sum: "$amounts.total" } } }]);
  const map = new Map(stats.map((s) => [String(s._id), s]));
  ok(res, users.map((u) => ({ ...u.toSafe(), orders: map.get(String(u._id))?.orders || 0, spent: map.get(String(u._id))?.spent || 0 })), pageMeta(page, limit, total));
}));
r.get("/customers/:id/orders", perm("customers.view"), asyncHandler(async (req, res) => ok(res, await Order.find({ userId: req.params.id }).sort({ createdAt: -1 }).limit(50))));
r.get("/tickets", perm("tickets.manage"), asyncHandler(async (_req, res) => ok(res, await Contact.find().sort({ createdAt: -1 }).limit(100))));
r.patch("/tickets/:id", perm("tickets.manage"), validate(z.object({ status: z.enum(["open", "in_progress", "closed"]) })), asyncHandler(async (req, res) => ok(res, await Contact.findByIdAndUpdate(req.params.id, req.body, { new: true }))));
r.get("/subscribers", perm("customers.view"), asyncHandler(async (_req, res) => ok(res, await Newsletter.find().sort({ createdAt: -1 }).limit(200))));

// ---------------- Returns, warranties, serials ----------------
r.get("/returns", perm("returns.manage"), asyncHandler(async (req, res) => {
  const f = {}; if (req.query.status) f.status = req.query.status;
  ok(res, await ReturnRequest.find(f).sort({ createdAt: -1 }).limit(200).populate("orderId", "orderNumber amounts paymentStatus"));
}));
r.post("/returns/:id/status", perm("returns.manage"), validate(z.object({ status: z.enum(RMA_STATUSES), resolution: z.enum(["", "refund", "replacement", "repair", "store_credit"]).optional(), note: z.string().max(500).optional() })), asyncHandler(async (req, res) => {
  const rma = await ReturnRequest.findById(req.params.id); if (!rma) throw ApiError.notFound();
  rma.status = req.body.status; if (req.body.resolution !== undefined) rma.resolution = req.body.resolution; if (req.body.note) rma.adminNote = req.body.note;
  rma.timeline.push({ status: rma.status, by: req.user.id, note: req.body.note });
  if (rma.status === "refunded") {
    const order = await Order.findById(rma.orderId);
    if (order?.paymentStatus === "paid") { const amount = rma.items.reduce((a, i) => a + (order.items.find((x) => x.sku === i.sku)?.unitPrice || 0) * i.qty, 0); await refundOrder(order, Math.min(amount, order.amounts.total), `RMA ${rma.rmaNumber}`); }
  }
  if (["received", "inspected"].includes(rma.status) && rma.type !== "warranty") { /* restock decision happens at inspection */ }
  if (rma.status === "inspected" && req.body.resolution === "refund" && rma.type !== "warranty") { const order = await Order.findById(rma.orderId); if (order) await restock(rma.items.map((i) => ({ productId: order.items.find((x) => x.sku === i.sku)?.productId, sku: i.sku, qty: i.qty })).filter((i) => i.productId)); }
  await rma.save();
  await audit(req, "rma.status", rma.rmaNumber, null, { status: rma.status });
  notify.rmaStatus(rma);
  ok(res, rma);
}));
r.get("/warranties", perm("warranties.view"), asyncHandler(async (req, res) => {
  const f = {}; if (req.query.q) f.serialNo = new RegExp(esc(String(req.query.q).toUpperCase())); 
  ok(res, await Warranty.find(f).sort({ createdAt: -1 }).limit(200).populate("userId", "name email"));
}));
r.get("/serials", perm("inventory.view"), asyncHandler(async (req, res) => {
  const f = {}; if (req.query.q) f.serialNo = new RegExp(esc(String(req.query.q).toUpperCase()));
  ok(res, await Serial.find(f).sort({ createdAt: -1 }).limit(200));
}));

// ---------------- Reviews ----------------
r.get("/reviews", perm("reviews.manage"), asyncHandler(async (req, res) => ok(res, await Review.find({ status: req.query.status || "pending" }).sort({ createdAt: -1 }).limit(100).populate("productId", "name slug"))));
r.post("/reviews/:id/moderate", perm("reviews.manage"), validate(z.object({ status: z.enum(["published", "rejected"]) })), asyncHandler(async (req, res) => {
  const rv = await Review.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true }); if (!rv) throw ApiError.notFound();
  await recomputeRating(rv.productId); await audit(req, "review.moderate", String(rv._id), null, { status: rv.status });
  ok(res, rv);
}));

// ---------------- Content (CMS) ----------------
const contentSchema = z.object({ slug: z.string().trim().toLowerCase().min(2).max(60), type: z.enum(["announcement", "banner", "faq", "page", "policy", "settings"]), title: z.string().max(140).optional(), body: z.string().max(20000).optional(), data: z.any().optional(), status: z.enum(["draft", "published"]).default("published") });
r.get("/content", perm("content.manage"), asyncHandler(async (_req, res) => ok(res, await Content.find().sort({ type: 1, slug: 1 }))));
r.put("/content/:slug", perm("content.manage"), validate(contentSchema), asyncHandler(async (req, res) => {
  const ex = await Content.findOne({ slug: req.params.slug });
  const c = await Content.findOneAndUpdate({ slug: req.params.slug }, { ...req.body, slug: req.params.slug, updatedBy: req.user.id, version: (ex?.version || 0) + 1 }, { upsert: true, new: true });
  await audit(req, "content.update", c.slug); ok(res, c);
}));
r.delete("/content/:slug", perm("content.manage"), asyncHandler(async (req, res) => { await Content.deleteOne({ slug: req.params.slug }); await audit(req, "content.delete", req.params.slug); ok(res, { deleted: true }); }));

// ---------------- Staff users & audit (super admin only) ----------------
r.get("/users", perm("users.manage"), asyncHandler(async (_req, res) => ok(res, (await User.find({ role: { $in: STAFF_ROLES } }).sort({ createdAt: -1 })).map((u) => u.toSafe()))));
r.post("/users", perm("users.manage"), validate(z.object({ name: z.string().trim().min(2), email: z.string().trim().toLowerCase().email(), password, role: z.enum(STAFF_ROLES) })), asyncHandler(async (req, res) => {
  if (await User.findOne({ email: req.body.email })) throw ApiError.conflict("A user with this email already exists");
  const u = new User({ name: req.body.name, email: req.body.email, role: req.body.role, emailVerified: true }); await u.setPassword(req.body.password); await u.save();
  await audit(req, "user.create", u.email, null, { role: u.role }); created(res, u.toSafe());
}));
r.patch("/users/:id", perm("users.manage"), validate(z.object({ role: z.enum(ROLES).optional(), active: z.boolean().optional() })), asyncHandler(async (req, res) => {
  if (req.params.id === req.user.id) throw ApiError.badRequest("You cannot change your own role or status");
  const u = await User.findByIdAndUpdate(req.params.id, req.body, { new: true }); if (!u) throw ApiError.notFound();
  await audit(req, "user.update", u.email, null, req.body); ok(res, u.toSafe());
}));
r.get("/audit-logs", perm("users.manage"), asyncHandler(async (req, res) => {
  const { page, limit, skip } = pageParams(req.query, 30, 100);
  const [items, total] = await Promise.all([AuditLog.find().sort({ createdAt: -1 }).skip(skip).limit(limit), AuditLog.countDocuments()]);
  ok(res, items, pageMeta(page, limit, total));
}));

export default r;
