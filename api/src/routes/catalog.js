import { Router } from "express";
import { z } from "zod";
import { Product, Review, Order } from "../models/index.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ok, created, pageParams, pageMeta } from "../utils/respond.js";
import { validate } from "../middlewares/validate.js";
import { requireAuth } from "../middlewares/auth.js";
import { recomputeRating } from "../services/reportService.js";

const r = Router();
const SORTS = { featured: { featured: -1, ratingAvg: -1 }, "price-asc": { price: 1 }, "price-desc": { price: -1 }, new: { createdAt: -1 }, rating: { ratingAvg: -1, ratingCount: -1 } };
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

r.get("/products", asyncHandler(async (req, res) => {
  const { q, category, activity, minPrice, maxPrice, inStock, sort = "featured", featured } = req.query;
  const { page, limit, skip } = pageParams(req.query);
  const filter = { status: "active" };
  if (category) filter.category = { $in: String(category).split(",") };
  if (activity) filter.activities = { $in: String(activity).split(",") };
  if (featured === "true") filter.featured = true;
  if (minPrice || maxPrice) filter.price = { ...(minPrice ? { $gte: Number(minPrice) * 100 } : {}), ...(maxPrice ? { $lte: Number(maxPrice) * 100 } : {}) };
  if (inStock === "true") filter["variants.available"] = { $gt: 0 };
  if (q) {
    const rx = new RegExp(esc(String(q).slice(0, 60)), "i");
    filter.$or = [{ name: rx }, { tagline: rx }, { tags: rx }, { shortDescription: rx }, { activities: rx }, { category: rx }];
  }
  const [items, total] = await Promise.all([Product.find(filter).sort(SORTS[sort] || SORTS.featured).skip(skip).limit(limit).select("-description"), Product.countDocuments(filter)]);
  ok(res, items, pageMeta(page, limit, total));
}));

r.get("/products/compare", asyncHandler(async (req, res) => {
  const slugs = String(req.query.slugs || "").split(",").filter(Boolean).slice(0, 3);
  const items = await Product.find({ slug: { $in: slugs }, status: "active", category: "headphones" });
  ok(res, items);
}));

r.get("/products/:slug", asyncHandler(async (req, res) => {
  const p = await Product.findOne({ slug: req.params.slug, status: "active" });
  if (!p) throw ApiError.notFound("Product not found");
  const related = await Product.find({ status: "active", _id: { $ne: p._id }, category: { $in: p.category === "headphones" ? ["accessories", "bundles"] : ["headphones", "accessories"] } }).limit(4).select("-description");
  ok(res, { product: p, related });
}));

r.get("/products/:slug/reviews", asyncHandler(async (req, res) => {
  const p = await Product.findOne({ slug: req.params.slug }).select("_id");
  if (!p) throw ApiError.notFound("Product not found");
  const { page, limit, skip } = pageParams(req.query, 6, 30);
  const filter = { productId: p._id, status: "published" };
  const [items, total, dist] = await Promise.all([Review.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).select("-userId"), Review.countDocuments(filter), Review.aggregate([{ $match: filter }, { $group: { _id: "$rating", n: { $sum: 1 } } }])]);
  ok(res, { reviews: items, distribution: Object.fromEntries(dist.map((d) => [d._id, d.n])) }, pageMeta(page, limit, total));
}));

const reviewSchema = z.object({ rating: z.number().int().min(1).max(5), title: z.string().trim().max(80).optional(), comment: z.string().trim().min(10, "Tell us a bit more (10+ characters)").max(1500), activity: z.enum(["running", "cycling", "gym", "commute", "other"]).optional(), fit: z.enum(["snug", "perfect", "loose", ""]).optional() });
r.post("/products/:slug/reviews", requireAuth, validate(reviewSchema), asyncHandler(async (req, res) => {
  const p = await Product.findOne({ slug: req.params.slug }).select("_id");
  if (!p) throw ApiError.notFound("Product not found");
  const delivered = await Order.exists({ userId: req.user.id, status: "delivered", "items.productId": p._id });
  if (!delivered) throw ApiError.forbidden("Only customers with a delivered order can review this product");
  if (await Review.exists({ productId: p._id, userId: req.user.id })) throw ApiError.conflict("You have already reviewed this product");
  const { User } = await import("../models/index.js");
  const u = await User.findById(req.user.id).select("name");
  const review = await Review.create({ ...req.body, productId: p._id, userId: req.user.id, name: u.name.split(" ")[0] + " " + (u.name.split(" ")[1]?.[0] || "") , verifiedPurchase: true, status: "pending" });
  created(res, { review, message: "Thanks! Your review will appear after moderation." });
}));

// Fit finder: simple, transparent rules (no personal data stored).
const fitSchema = z.object({ activity: z.enum(["running", "cycling", "gym", "commute"]), headSize: z.enum(["small", "medium", "large"]), helmet: z.boolean().optional(), glasses: z.boolean().optional(), budget: z.enum(["value", "mid", "premium"]).optional() });
r.post("/fit-finder", validate(fitSchema), asyncHandler(async (req, res) => {
  const { activity, headSize, helmet, glasses, budget } = req.body;
  const size = headSize === "small" ? "Compact" : "Regular";
  const reasons = [];
  reasons.push(size === "Compact" ? "A smaller head circumference sits best in the Compact frame, which keeps the transducers on your cheekbones." : "Medium and larger head sizes get a secure, comfortable wrap-around with the Regular frame.");
  if (helmet) reasons.push("The slim temple arms are designed to sit under helmet straps; pick the Ride model if you cycle often.");
  if (glasses) reasons.push("Thin arms leave room for glasses. Wear them in front of the glasses' temples for the best fit.");
  if (activity === "running") reasons.push("A snug, low-bounce fit matters most for running. Try the Run model.");
  const slug = activity === "cycling" || helmet ? "openstride-ride" : budget === "value" ? "openstride-lite" : "openstride-run";
  const product = await Product.findOne({ slug, status: "active" });
  const kit = await Product.findOne({ slug: activity === "cycling" ? "cyclist-kit" : "runner-kit", status: "active" }).select("name slug price mrp art");
  ok(res, { size, reasons, product, kit });
}));

r.get("/categories", (_req, res) => ok(res, [
  { slug: "headphones", name: "Headphones" }, { slug: "accessories", name: "Accessories" }, { slug: "bundles", name: "Bundles & Kits" }, { slug: "spares", name: "Spares" },
]));

export default r;
