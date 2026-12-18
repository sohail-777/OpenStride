import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";

// These tests exercise routing, validation, auth guards and error shaping WITHOUT a database.
let server; let base;
before(async () => {
  process.env.NODE_ENV = "test";
  const app = createApp();
  await new Promise((r) => { server = app.listen(0, r); });
  base = `http://127.0.0.1:${server.address().port}/api/v1`;
});
after(() => server.close());

const j = async (path, opts) => { const r = await fetch(base + path, { headers: { "Content-Type": "application/json" }, ...opts }); return { status: r.status, body: await r.json() }; };

test("health endpoint", async () => { const r = await j("/health"); assert.equal(r.status, 200); assert.equal(r.body.data.status, "ok"); });
test("unknown route returns a JSON 404", async () => { const r = await j("/nope"); assert.equal(r.status, 404); assert.equal(r.body.success, false); });
test("register validates input", async () => { const r = await j("/auth/register", { method: "POST", body: JSON.stringify({ name: "A", email: "bad", password: "x" }) }); assert.equal(r.status, 422); assert.ok(r.body.error.details.length > 0); });
test("login requires fields", async () => { const r = await j("/auth/login", { method: "POST", body: JSON.stringify({}) }); assert.equal(r.status, 422); });
test("admin routes reject anonymous users", async () => { const r = await j("/admin/dashboard"); assert.equal(r.status, 401); });
test("account routes reject anonymous users", async () => { const r = await j("/account/profile"); assert.equal(r.status, 401); });
test("PIN code validation", async () => { const r = await j("/shipping/serviceability?pin=12"); assert.equal(r.status, 422); });
test("serviceability mock", async () => { const a = await j("/shipping/serviceability?pin=500033"); assert.equal(a.body.data.serviceable, true); const b = await j("/shipping/serviceability?pin=900001"); assert.equal(b.body.data.serviceable, false); });
test("newsletter requires consent", async () => { const r = await j("/newsletter", { method: "POST", body: JSON.stringify({ email: "a@b.co", consent: false }) }); assert.equal(r.status, 422); });
test("webhook rejects missing signature", async () => { const r = await fetch(base + "/webhooks/razorpay", { method: "POST", body: "{}" }); assert.equal(r.status, 400); });
test("NoSQL operators are stripped from input", async () => { const r = await j("/auth/login", { method: "POST", body: JSON.stringify({ email: { $ne: null }, password: "x" }) }); assert.equal(r.status, 422); });
