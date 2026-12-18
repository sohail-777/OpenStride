import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order", index: true },
    gateway: { type: String, default: "razorpay" },
    gatewayOrderId: { type: String, index: true },
    paymentId: { type: String, sparse: true, unique: true },
    method: String,
    amount: Number,
    currency: { type: String, default: "INR" },
    status: { type: String, enum: ["created", "captured", "failed", "refunded", "partially_refunded"], default: "created" },
    signatureVerified: { type: Boolean, default: false },
    simulated: { type: Boolean, default: false },
    refunds: [{ amount: Number, reason: String, at: { type: Date, default: Date.now }, refundId: String }],
  },
  { timestamps: true }
);

export const Payment = mongoose.model("Payment", paymentSchema);
