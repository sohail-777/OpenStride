import express from "express";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import { env } from "./config/env.js";
import { attachUser } from "./middlewares/auth.js";
import { ensureGuest } from "./middlewares/guest.js";
import { sanitize, originCheck, globalLimiter } from "./middlewares/security.js";
import { notFound, errorHandler } from "./middlewares/error.js";
import authRoutes from "./routes/auth.js";
import catalogRoutes from "./routes/catalog.js";
import cartRoutes from "./routes/cart.js";
import checkoutRoutes from "./routes/checkout.js";
import orderRoutes from "./routes/orders.js";
import paymentRoutes, { webhookHandler } from "./routes/payments.js";
import accountRoutes from "./routes/account.js";
import contentRoutes from "./routes/content.js";
import adminRoutes from "./routes/admin.js";

export function createApp() {
  const app = express();
  app.set("trust proxy", 1);
  app.disable("x-powered-by");
  app.use(helmet());
  app.use(cors({ origin: env.clientUrl, credentials: true }));
  if (env.nodeEnv !== "test") app.use(morgan(env.isProd ? "combined" : "dev"));

  // Webhooks need the raw body for signature verification, so they are mounted before express.json().
  app.post("/api/v1/webhooks/razorpay", express.raw({ type: "*/*", limit: "1mb" }), webhookHandler);

  app.use(express.json({ limit: "200kb" }));
  app.use(cookieParser());
  app.use(sanitize);
  app.use(globalLimiter);

  app.get("/api/v1/health", (_req, res) => res.json({ success: true, data: { status: "ok", uptime: process.uptime(), db: mongoose.connection.readyState === 1 ? "connected" : "disconnected" } }));

  const api = express.Router();
  api.use(attachUser, ensureGuest, originCheck);
  api.use("/auth", authRoutes);
  api.use("/", catalogRoutes);
  api.use("/cart", cartRoutes);
  api.use("/", checkoutRoutes);
  api.use("/orders", orderRoutes);
  api.use("/payments", paymentRoutes);
  api.use("/account", accountRoutes);
  api.use("/", contentRoutes);
  api.use("/admin", adminRoutes);
  app.use("/api/v1", api);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
