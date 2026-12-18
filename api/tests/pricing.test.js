import { test } from "node:test";
import assert from "node:assert/strict";
import { computeCouponDiscount, computeTotals } from "../src/services/pricing.js";

const lines = [
  { category: "headphones", unitPrice: 799900, qty: 1 },
  { category: "accessories", unitPrice: 69900, qty: 2 },
];

test("totals: subtotal, free shipping above threshold, GST inclusive", () => {
  const t = computeTotals({ lines });
  assert.equal(t.subtotal, 799900 + 139800);
  assert.equal(t.shipping, 0);
  assert.equal(t.total, t.subtotal);
  assert.equal(t.taxIncluded, Math.round(t.total - t.total / 1.18));
});

test("totals: shipping fee below free-shipping threshold and COD fee", () => {
  const small = [{ category: "accessories", unitPrice: 29900, qty: 1 }];
  assert.equal(computeTotals({ lines: small }).shipping, 7900);
  const cod = computeTotals({ lines: small, paymentMethod: "cod" });
  assert.equal(cod.codFee, 4900);
  assert.equal(cod.total, 29900 + 7900 + 4900);
});

test("coupon: percent with cap", () => {
  const c = { code: "W10", active: true, type: "percent", value: 10, maxDiscount: 80000, minOrder: 50000, usedCount: 0 };
  assert.equal(computeCouponDiscount(c, lines).discount, 80000); // 10% of 939,700 = 93,970 -> capped
});

test("coupon: fixed amount limited to eligible categories", () => {
  const c = { code: "F200", active: true, type: "fixed", value: 20000, categories: ["accessories"], minOrder: 0, usedCount: 0 };
  assert.equal(computeCouponDiscount(c, lines).discount, 20000);
  const only = [{ category: "headphones", unitPrice: 799900, qty: 1 }];
  assert.ok(computeCouponDiscount(c, only).error);
});

test("coupon: rejects expired, inactive, exhausted and below-minimum", () => {
  const base = { code: "X", active: true, type: "fixed", value: 100, usedCount: 0, minOrder: 0 };
  assert.ok(computeCouponDiscount({ ...base, validTo: new Date(Date.now() - 1000) }, lines).error);
  assert.ok(computeCouponDiscount({ ...base, active: false }, lines).error);
  assert.ok(computeCouponDiscount({ ...base, usageLimit: 5, usedCount: 5 }, lines).error);
  assert.ok(computeCouponDiscount({ ...base, minOrder: 99999999 }, lines).error);
});
