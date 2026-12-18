import mongoose from "mongoose";

const serialSchema = new mongoose.Schema(
  {
    serialNo: { type: String, unique: true, required: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", index: true },
    sku: String,
    batch: String,
    status: { type: String, enum: ["in_stock", "sold", "returned", "defective"], default: "in_stock" },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order", index: true },
  },
  { timestamps: true }
);

export const Serial = mongoose.model("Serial", serialSchema);
