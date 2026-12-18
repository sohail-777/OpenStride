import "dotenv/config";

const num = (v, d) => (v === undefined || v === "" ? d : Number(v));

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  isProd: process.env.NODE_ENV === "production",
  port: num(process.env.PORT, 4000),
  mongoUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/openstride",
  clientUrl: process.env.CLIENT_URL || "http://localhost:3000",
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || "dev-access-secret",
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || "dev-refresh-secret",
  accessTtl: "15m",
  refreshTtlMs: 7 * 24 * 60 * 60 * 1000,
  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID || "",
    keySecret: process.env.RAZORPAY_KEY_SECRET || "",
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || "",
  },
  shiprocket: { email: process.env.SHIPROCKET_EMAIL || "", password: process.env.SHIPROCKET_PASSWORD || "" },
  smtp: {
    host: process.env.SMTP_HOST || "",
    port: num(process.env.SMTP_PORT, 587),
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
    from: process.env.MAIL_FROM || "OpenStride <no-reply@openstride.in>",
  },
  freeShippingAbove: num(process.env.FREE_SHIPPING_ABOVE, 99900), // paise
  shippingFee: num(process.env.SHIPPING_FEE, 7900),
  codFee: num(process.env.COD_FEE, 4900),
  gstRate: 0.18,
};

export const paymentsLive = () => Boolean(env.razorpay.keyId && env.razorpay.keySecret);
