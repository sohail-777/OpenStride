// Pure pricing helpers. All money is integer paise and GST (18%) is inclusive in listed prices.
import { env } from "../config/env.js";

export const unitPriceOf = (product, variant) => product.price + (variant?.priceDelta || 0);

export function computeCouponDiscount(coupon, lines, now = new Date()) {
  if (!coupon) return { discount: 0 };
  if (!coupon.active) return { discount: 0, error: "This coupon is no longer active" };
  if (coupon.validFrom && now < new Date(coupon.validFrom)) return { discount: 0, error: "This coupon is not valid yet" };
  if (coupon.validTo && now > new Date(coupon.validTo)) return { discount: 0, error: "This coupon has expired" };
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) return { discount: 0, error: "This coupon has reached its usage limit" };

  const eligibleLines = coupon.categories?.length ? lines.filter((l) => coupon.categories.includes(l.category)) : lines;
  const eligible = eligibleLines.reduce((a, l) => a + l.unitPrice * l.qty, 0);
  const subtotal = lines.reduce((a, l) => a + l.unitPrice * l.qty, 0);
  if (subtotal < (coupon.minOrder || 0)) return { discount: 0, error: `Add items worth ₹${Math.ceil(((coupon.minOrder || 0) - subtotal) / 100)} more to use this coupon` };
  if (eligible <= 0) return { discount: 0, error: "This coupon does not apply to the items in your cart" };

  let discount = coupon.type === "percent" ? Math.floor((eligible * coupon.value) / 100) : Math.min(coupon.value, eligible);
  if (coupon.type === "percent" && coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
  return { discount };
}

export function computeTotals({ lines, discount = 0, paymentMethod = "online" }) {
  const subtotal = lines.reduce((a, l) => a + l.unitPrice * l.qty, 0);
  const afterDiscount = Math.max(0, subtotal - discount);
  const shipping = subtotal === 0 || afterDiscount >= env.freeShippingAbove ? 0 : env.shippingFee;
  const codFee = paymentMethod === "cod" ? env.codFee : 0;
  const total = afterDiscount + shipping + codFee;
  const taxIncluded = Math.round(total - total / (1 + env.gstRate));
  return { subtotal, discount, shipping, codFee, total, taxIncluded };
}
