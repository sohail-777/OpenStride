import { createApp } from "./app.js";
import { connectDB } from "./config/db.js";
import { env, paymentsLive } from "./config/env.js";
import { expireStaleOrders } from "./services/orderService.js";

async function main() {
  await connectDB();
  const app = createApp();
  app.listen(env.port, () => {
    console.log(`[api] listening on http://localhost:${env.port}  (${env.nodeEnv})`);
    console.log(`[api] payments: ${paymentsLive() ? "Razorpay LIVE" : "simulated gateway"}`);
  });
  // Releases stock held by abandoned unpaid orders.
  setInterval(() => expireStaleOrders(30).catch((e) => console.error("[job] expire", e.message)), 5 * 60 * 1000);
}
main().catch((e) => { console.error("Failed to start", e); process.exit(1); });
