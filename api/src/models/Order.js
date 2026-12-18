import mongoose from "mongoose";

export const ORDER_STATUSES = ["pending_payment", "paid", "cod_pending", "processing", "packed", "shipped", "out_for_delivery", "delivered", "cancelled", "payment_failed", "returned", "refunded"];

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, unique: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    email: { type: String, lowercase: true, index: true },
    items: [
      {
        productId: mongoose.Schema.Types.ObjectId,
        sku: String,
        name: String,
        variantLabel: String,
        category: String,
        art: String,
        colourHex: String,
        qty: Number,
        unitPrice: Number,
        serialNos: [String],
        warrantyMonths: Number,
      },
    ],
    shippingAddress: { name: String, phone: String, line1: String, line2: String, city: String, state: String, pin: String },
    amounts: { subtotal: Number, discount: Number, shipping: Number, codFee: Number, total: Number, taxIncluded: Number },
    coupon: { code: String, value: Number },
    paymentMethod: { type: String, enum: ["online", "cod"], default: "online" },
    paymentStatus: { type: String, enum: ["pending", "paid", "failed", "refunded", "cod"], default: "pending" },
    status: { type: String, enum: ORDER_STATUSES, default: "pending_payment", index: true },
    timeline: [{ status: String, at: { type: Date, default: Date.now }, by: String, note: String }],
    shipment: { courier: String, awb: String, trackingUrl: String, eta: Date },
    idempotencyKey: { type: String, index: true, sparse: true },
    stockReleased: { type: Boolean, default: false },
    deliveredAt: Date,
    notes: String,
  },
  { timestamps: true }
);

export const Order = mongoose.model("Order", orderSchema);
