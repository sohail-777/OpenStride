import mongoose from "mongoose";

export const RMA_STATUSES = ["requested", "approved", "rejected", "pickup_scheduled", "received", "inspected", "refunded", "replaced", "repaired", "closed"];

const returnSchema = new mongoose.Schema(
  {
    rmaNumber: { type: String, unique: true, index: true },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    email: String,
    type: { type: String, enum: ["change_of_mind", "wrong_or_damaged", "warranty"], required: true },
    items: [{ sku: String, name: String, qty: Number, serialNo: String }],
    reason: { type: String, maxlength: 1000 },
    photos: [String],
    status: { type: String, enum: RMA_STATUSES, default: "requested", index: true },
    resolution: { type: String, enum: ["", "refund", "replacement", "repair", "store_credit"], default: "" },
    adminNote: String,
    timeline: [{ status: String, at: { type: Date, default: Date.now }, by: String, note: String }],
  },
  { timestamps: true }
);

export const ReturnRequest = mongoose.model("ReturnRequest", returnSchema);
