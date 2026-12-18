import { Cart, Product, Coupon } from "../models/index.js";
import { ApiError } from "../utils/ApiError.js";
import { computeCouponDiscount, computeTotals, unitPriceOf } from "./pricing.js";

const TTL_USER = 30 * 24 * 60 * 60 * 1000;
const TTL_GUEST = 7 * 24 * 60 * 60 * 1000;

export async function findOrCreateCart(req) {
  const filter = req.user ? { userId: req.user.id } : { guestId: req.guestId, userId: { $exists: false } };
  let cart = await Cart.findOne(filter);
  if (!cart) cart = await Cart.create({ ...(req.user ? { userId: req.user.id } : { guestId: req.guestId }), items: [] });
  cart.expiresAt = new Date(Date.now() + (req.user ? TTL_USER : TTL_GUEST));
  return cart;
}

// When a guest signs in, merge their anonymous cart into the account cart.
export async function mergeGuestCart(userId, guestId) {
  if (!guestId) return;
  const guest = await Cart.findOne({ guestId, userId: { $exists: false } });
  if (!guest || !guest.items.length) return;
  let cart = await Cart.findOne({ userId });
  if (!cart) cart = new Cart({ userId, items: [] });
  for (const it of guest.items) {
    const ex = cart.items.find((x) => String(x.productId) === String(it.productId) && x.sku === it.sku);
    if (ex) ex.qty = Math.min(10, ex.qty + it.qty);
    else cart.items.push({ productId: it.productId, sku: it.sku, qty: it.qty });
  }
  if (!cart.couponCode && guest.couponCode) cart.couponCode = guest.couponCode;
  cart.expiresAt = new Date(Date.now() + TTL_USER);
  await cart.save();
  await guest.deleteOne();
}

export const variantLabel = (v) => [v?.colour, v?.size].filter(Boolean).join(" · ");

// Turns a stored cart into a priced, validated view. Prices are ALWAYS read from the database.
export async function hydrateCart(cart, { paymentMethod = "online", userId } = {}) {
  const ids = cart.items.map((i) => i.productId);
  const products = await Product.find({ _id: { $in: ids }, status: "active" });
  const map = new Map(products.map((p) => [String(p._id), p]));
  const lines = [];
  const issues = [];
  for (const it of cart.items) {
    const p = map.get(String(it.productId));
    const v = p?.variants.find((x) => x.sku === it.sku);
    if (!p || !v) { issues.push({ sku: it.sku, message: "This item is no longer available" }); continue; }
    const available = v.available;
    if (available < it.qty) issues.push({ sku: it.sku, message: available === 0 ? `${p.name} is out of stock` : `Only ${available} left of ${p.name}` });
    lines.push({
      itemId: String(it._id), productId: String(p._id), slug: p.slug, name: p.name, sku: v.sku, category: p.category, art: p.art,
      colour: v.colour, colourHex: v.colourHex, size: v.size, variantLabel: variantLabel(v), unitPrice: unitPriceOf(p, v), mrp: p.mrp ? p.mrp + (v.priceDelta || 0) : null,
      qty: it.qty, available, warrantyMonths: p.warrantyMonths,
    });
  }
  let coupon = null; let couponError = null; let discount = 0;
  if (cart.couponCode) {
    coupon = await Coupon.findOne({ code: cart.couponCode });
    const r = computeCouponDiscount(coupon, lines);
    if (r.error) { couponError = r.error; coupon = null; } else discount = r.discount;
  }
  const totals = computeTotals({ lines, discount, paymentMethod });
  return { lines, issues, coupon: coupon ? { code: coupon.code, description: coupon.description } : null, couponError, totals, count: lines.reduce((a, l) => a + l.qty, 0) };
}

export async function validateCoupon(code, lines, userId) {
  const coupon = await Coupon.findOne({ code: String(code).toUpperCase().trim() });
  if (!coupon) throw ApiError.badRequest("That coupon code is not valid");
  const r = computeCouponDiscount(coupon, lines);
  if (r.error) throw ApiError.badRequest(r.error);
  return coupon;
}
