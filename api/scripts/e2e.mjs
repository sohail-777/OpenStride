// End-to-end API smoke test. Requires a running API + seeded MongoDB:  npm run seed -- --reset && npm start  (then)  node scripts/e2e.mjs
const BASE = process.env.API || "http://localhost:4000/api/v1";
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log("  ✓", m); } else { fail++; console.log("  ✗ FAIL:", m); } };

class Client {
  jar = {};
  async req(method, path, body) {
    const r = await fetch(BASE + path, { method, headers: { "Content-Type": "application/json", Cookie: Object.entries(this.jar).map(([k, v]) => `${k}=${v}`).join("; ") }, body: body ? JSON.stringify(body) : undefined });
    for (const c of r.headers.getSetCookie?.() || []) { const [kv] = c.split(";"); const [k, v] = kv.split("="); if (c.includes("Max-Age=0") || c.includes("Expires=Thu, 01 Jan 1970")) delete this.jar[k]; else this.jar[k] = v; }
    const j = await r.json().catch(() => ({}));
    return { status: r.status, body: j, data: j.data };
  }
  get = (p) => this.req("GET", p); post = (p, b) => this.req("POST", p, b ?? {}); patch = (p, b) => this.req("PATCH", p, b); put = (p, b) => this.req("PUT", p, b); del = (p) => this.req("DELETE", p);
}

const addr = { name: "Test Buyer", phone: "9876543210", line1: "1 Test Street", line2: "Area", city: "Hyderabad", state: "Telangana", pin: "500033" };

const guest = new Client(), admin = new Client(), cust = new Client();

console.log("Catalogue");
let r = await guest.get("/products"); ok(r.status === 200 && r.data.length >= 5, "list products");
r = await guest.get("/products?category=headphones&sort=price-asc"); ok(r.data.every((p) => p.category === "headphones"), "filter by category");
r = await guest.get("/products?q=cyclist"); ok(r.data.length >= 1, "search");
r = await guest.get("/products/openstride-run"); ok(r.status === 200 && r.data.product.variants.length === 6, "product detail w/ variants");
const run = r.data.product; const v = run.variants[0];
r = await guest.get("/products/nope"); ok(r.status === 404, "404 for unknown product");
r = await guest.post("/fit-finder", { activity: "cycling", headSize: "small", helmet: true }); ok(r.data.size === "Compact" && r.data.product?.slug === "openstride-ride", "fit finder");

console.log("Cart & coupons (guest)");
r = await guest.post("/cart/items", { productId: run._id, sku: v.sku, qty: 1 }); ok(r.status === 200 && r.data.count === 1, "add to cart");
ok(r.data.totals.subtotal === 799900 && r.data.totals.shipping === 0, "free shipping above ₹999");
r = await guest.post("/cart/items", { productId: run._id, sku: v.sku, qty: 99 }); ok(r.status === 422 || r.status === 400, "qty above max rejected");
const itemId = (await guest.get("/cart")).data.lines[0].itemId;
r = await guest.patch(`/cart/items/${itemId}`, { qty: 2 }); ok(r.data.totals.subtotal === 1599800, "update quantity");
r = await guest.post("/cart/coupon", { code: "BADCODE" }); ok(r.status === 400, "invalid coupon rejected");
r = await guest.post("/cart/coupon", { code: "welcome10" }); ok(r.data.totals.discount === 80000, "coupon applied with cap (₹800)");
r = await guest.del("/cart/coupon"); ok(r.data.totals.discount === 0, "coupon removed");
await guest.patch(`/cart/items/${itemId}`, { qty: 1 });

console.log("Auth");
r = await cust.post("/auth/register", { name: "E2E Buyer", email: `e2e${Date.now()}@test.in`, phone: "9876543210", password: "Passw0rdX" }); ok(r.status === 201 && r.data.user.role === "customer", "register");
const email = r.data.user.email;
r = await cust.get("/auth/me"); ok(r.data.user?.email === email, "session via cookie");
r = await new Client().post("/auth/login", { email, password: "wrong" }); ok(r.status === 401, "wrong password rejected");
r = await cust.post("/auth/refresh"); ok(r.status === 200, "refresh token rotation");
r = await cust.post("/auth/register", { name: "Dup", email, password: "Passw0rdX" }); ok(r.status === 409, "duplicate email rejected");
r = await cust.get("/admin/dashboard"); ok(r.status === 403, "customer blocked from admin (403)");

console.log("Checkout — online payment (simulated gateway)");
r = await cust.post("/cart/items", { productId: run._id, sku: v.sku, qty: 1 });
r = await cust.post("/cart/items", { productId: (await guest.get("/products/carry-case")).data.product._id, sku: "OS-CASE-BLK", qty: 1 });
r = await cust.post("/orders", { email, address: { ...addr, pin: "900001" }, paymentMethod: "online" }); ok(r.status === 400, "unserviceable PIN rejected");
const key = "idem-" + Date.now();
r = await cust.post("/orders", { email, address: addr, paymentMethod: "online", idempotencyKey: key }); ok(r.status === 201 && r.data.order.status === "pending_payment", "order created (pending payment)");
const o1 = r.data.order; ok(o1.amounts.total === 799900 + 69900, "server-side total");
r = await cust.post("/orders", { email, address: addr, paymentMethod: "online", idempotencyKey: key }); ok(r.data?.order?.orderNumber === o1.orderNumber || r.status === 400, "idempotency key prevents duplicate order");
r = await cust.post("/payments/create", { orderNumber: o1.orderNumber }); ok(r.data.simulated === true, "payment started (simulated)");
r = await cust.post("/payments/simulate", { orderNumber: o1.orderNumber, outcome: "failure" }); ok(r.data.order.status === "payment_failed", "payment failure handled");
r = await cust.post("/payments/create", { orderNumber: o1.orderNumber }); ok(r.status === 200, "retry payment");
r = await cust.post("/payments/simulate", { orderNumber: o1.orderNumber, outcome: "success" }); ok(r.data.order.status === "paid", "payment success → paid");
r = await cust.post("/payments/verify", { razorpay_order_id: "x", razorpay_payment_id: "y", razorpay_signature: "z" }); ok(r.status === 404 || r.status === 400, "bad signature rejected");

console.log("Stock reservation");
r = await guest.get("/products/openstride-run"); const after = r.data.product.variants[0]; ok(after.reserved === 1 && after.available === v.available - 1, "stock reserved for order");

console.log("Checkout — COD");
await cust.post("/cart/items", { productId: run._id, sku: run.variants[1].sku, qty: 1 });
r = await cust.post("/orders", { email, address: addr, paymentMethod: "cod" }); ok(r.status === 201 && r.data.order.status === "cod_pending" && r.data.order.amounts.codFee === 4900, "COD order with fee");
const o2 = r.data.order;

console.log("Guest tracking & access control");
r = await new Client().post("/orders/track", { orderNumber: o1.orderNumber, email }); ok(r.status === 200, "guest can track with order number + email");
r = await new Client().get(`/orders/${o1.orderNumber}`); ok(r.status === 403, "order details need ownership or email");
r = await new Client().get(`/orders/${o1.orderNumber}?email=${encodeURIComponent(email)}`); ok(r.status === 200, "order details with matching email");

console.log("Admin fulfilment");
r = await admin.post("/auth/login", { email: "admin@openstride.in", password: "Admin@12345" }); ok(r.status === 200, "admin login");
r = await admin.get("/admin/dashboard"); ok(r.status === 200 && typeof r.data.revenue === "number", "dashboard aggregates");
r = await admin.post(`/admin/orders/${o1.orderNumber}/status`, { status: "delivered" }); ok(r.status === 400, "invalid transition blocked");
for (const s of ["processing", "packed", "shipped", "out_for_delivery", "delivered"]) { r = await admin.post(`/admin/orders/${o1.orderNumber}/status`, { status: s }); ok(r.status === 200 && r.data.order.status === s, `order → ${s}`); }
const delivered = r.data.order; const serial = delivered.items.find((i) => i.name.includes("Run")).serialNos[0]; ok(!!serial, "serial number assigned at packing");
ok(!!delivered.shipment?.awb, "shipment created with AWB");
r = await guest.get("/products/openstride-run"); const aft2 = r.data.product.variants[0]; ok(aft2.stock === v.stock - 1 && aft2.reserved === 0, "stock committed on shipment");

console.log("Warranty & returns");
r = await cust.get("/account/devices"); ok(r.data.length === 1 && r.data[0].status === "active", "warranty created on delivery");
r = await cust.post("/account/warranty/register", { serialNo: serial }); ok(r.status === 201 || r.status === 200, "register serial");
r = await cust.post("/account/returns", { orderNumber: o1.orderNumber, type: "warranty", reason: "Left side stopped working after a week", items: [{ sku: v.sku, qty: 1, serialNo: serial }] }); ok(r.status === 201, "warranty claim (RMA) created");
const rma = r.data;
r = await cust.post("/account/returns", { orderNumber: o1.orderNumber, type: "change_of_mind", reason: "Changed my mind about it", items: [{ sku: "OS-CASE-BLK", qty: 1 }] }); ok(r.status === 201, "change-of-mind return created");
r = await admin.get("/admin/returns"); ok(r.data.some((x) => x.rmaNumber === rma.rmaNumber), "admin sees RMA");
r = await admin.post(`/admin/returns/${rma._id}/status`, { status: "approved", note: "Pickup scheduled" }); ok(r.data.status === "approved", "admin approves RMA");

console.log("Cancel & refund");
r = await admin.post(`/admin/orders/${o2.orderNumber}/status`, { status: "cancelled", note: "test" }); ok(r.status === 200 && r.data.order.status === "cancelled", "COD order cancelled");
r = await guest.get("/products/openstride-run"); ok(r.data.product.variants[1].reserved === 0, "reserved stock released on cancel");

console.log("Reviews");
r = await cust.post("/products/openstride-run/reviews", { rating: 5, title: "Great", comment: "Fits well and sounds great on runs" }); ok(r.status === 201, "verified buyer posts review");
r = await cust.post("/products/openstride-run/reviews", { rating: 4, comment: "Second review should be blocked" }); ok(r.status === 409, "duplicate review blocked");
r = await admin.get("/admin/reviews?status=pending"); const rv = r.data.find((x) => x.comment.startsWith("Fits well")); ok(!!rv, "review pending moderation");
r = await admin.post(`/admin/reviews/${rv._id}/moderate`, { status: "published" }); ok(r.status === 200, "admin publishes review");

console.log("Refund");
r = await admin.post(`/admin/orders/${o1.orderNumber}/refund`, { reason: "Test refund" }); ok(r.status === 200, "refund processed");

console.log("Admin catalogue, inventory, coupons, CMS, RBAC");
const pm = new Client(); await pm.post("/auth/login", { email: "products@openstride.in", password: "Products@12345" });
r = await pm.get("/admin/dashboard"); ok(r.status === 200, "product manager can view dashboard");
r = await pm.get("/admin/users"); ok(r.status === 403, "product manager blocked from staff admin");
r = await pm.get("/admin/orders/" + o1.orderNumber); ok(r.status === 200, "product manager can view orders");
r = await pm.post(`/admin/orders/${o1.orderNumber}/status`, { status: "returned" }); ok(r.status === 403, "product manager cannot change order status");
const np = { name: "E2E Test Case", sku: "E2E-CASE", category: "accessories", price: 49900, mrp: 59900, variants: [{ sku: "E2E-CASE-1", stock: 5 }], status: "active", warrantyMonths: 0 };
r = await admin.post("/admin/products", np); ok(r.status === 201 && r.data.slug === "e2e-test-case", "create product");
const pid = r.data._id;
r = await admin.patch(`/admin/inventory/${pid}`, { sku: "E2E-CASE-1", delta: 10, reason: "Stock received" }); ok(r.status === 200 && r.data.variants[0].available === 15, "inventory adjustment");
r = await admin.patch(`/admin/inventory/${pid}`, { sku: "E2E-CASE-1", delta: -50, reason: "Too many" }); ok(r.status === 400, "negative stock blocked");
r = await admin.del(`/admin/products/${pid}`); ok(r.data.archived, "archive product");
r = await admin.post("/admin/coupons", { code: "E2E5", type: "percent", value: 5, minOrder: 0 }); ok(r.status === 201, "create coupon");
r = await admin.put("/admin/content/announcement", { slug: "announcement", type: "announcement", title: "E2E announcement", status: "published" }); ok(r.status === 200, "update CMS content");
r = await guest.get("/content/announcement"); ok(r.data.title === "E2E announcement", "CMS content served publicly");
r = await admin.put("/admin/content/announcement", { slug: "announcement", type: "announcement", title: "Free shipping above ₹999 · 12-month warranty · 14-day easy returns", status: "published" });
r = await admin.get("/admin/audit-logs"); ok(r.data.length > 5, "audit log records admin actions");
r = await admin.get("/admin/inventory"); ok(r.data.length > 10, "inventory report");

console.log("Newsletter, contact");
r = await guest.post("/newsletter", { email: `n${Date.now()}@test.in`, consent: true }); ok(r.status === 201, "newsletter subscribe");
r = await guest.post("/contact", { name: "Tester", email: "t@test.in", message: "Hello, this is a test message", topic: "fit" }); ok(r.status === 201, "contact form");

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
