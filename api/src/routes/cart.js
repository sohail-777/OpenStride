import { Router } from "express";
import { z } from "zod";
import { Product } from "../models/index.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ok } from "../utils/respond.js";
import { validate } from "../middlewares/validate.js";
import { findOrCreateCart, hydrateCart, validateCoupon } from "../services/cartService.js";

const r = Router();
const view = async (req, res, cart) => ok(res, await hydrateCart(cart, { userId: req.user?.id }));

r.get("/", asyncHandler(async (req, res) => view(req, res, await findOrCreateCart(req))));

r.post("/items", validate(z.object({ productId: z.string().length(24), sku: z.string().min(1), qty: z.number().int().min(1).max(10).default(1) })), asyncHandler(async (req, res) => {
  const { productId, sku, qty } = req.body;
  const p = await Product.findOne({ _id: productId, status: "active" });
  const v = p?.variants.find((x) => x.sku === sku);
  if (!p || !v) throw ApiError.notFound("That product option is not available");
  const cart = await findOrCreateCart(req);
  const ex = cart.items.find((i) => String(i.productId) === productId && i.sku === sku);
  const nextQty = Math.min(10, (ex?.qty || 0) + qty);
  if (nextQty > v.available) throw ApiError.conflict(v.available === 0 ? "Sorry, this option is out of stock" : `Only ${v.available} left in stock`);
  if (ex) ex.qty = nextQty; else cart.items.push({ productId, sku, qty });
  await cart.save();
  await view(req, res, cart);
}));

r.patch("/items/:itemId", validate(z.object({ qty: z.number().int().min(1).max(10) })), asyncHandler(async (req, res) => {
  const cart = await findOrCreateCart(req);
  const item = cart.items.id(req.params.itemId);
  if (!item) throw ApiError.notFound("Item not in cart");
  const p = await Product.findById(item.productId);
  const v = p?.variants.find((x) => x.sku === item.sku);
  if (v && req.body.qty > v.available) throw ApiError.conflict(`Only ${v.available} left in stock`);
  item.qty = req.body.qty;
  await cart.save();
  await view(req, res, cart);
}));

r.delete("/items/:itemId", asyncHandler(async (req, res) => {
  const cart = await findOrCreateCart(req);
  cart.items.pull({ _id: req.params.itemId });
  if (!cart.items.length) cart.couponCode = undefined;
  await cart.save();
  await view(req, res, cart);
}));

r.post("/coupon", validate(z.object({ code: z.string().trim().min(2).max(30) })), asyncHandler(async (req, res) => {
  const cart = await findOrCreateCart(req);
  const v = await hydrateCart(cart);
  const coupon = await validateCoupon(req.body.code, v.lines, req.user?.id);
  cart.couponCode = coupon.code;
  await cart.save();
  await view(req, res, cart);
}));

r.delete("/coupon", asyncHandler(async (req, res) => {
  const cart = await findOrCreateCart(req);
  cart.couponCode = undefined;
  await cart.save();
  await view(req, res, cart);
}));

export default r;
