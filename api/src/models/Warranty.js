import mongoose from "mongoose";

const warrantySchema = new mongoose.Schema(
  {
    serialNo: { type: String, required: true, unique: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    productName: String,
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order", index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    startDate: Date,
    endDate: Date,
    status: { type: String, enum: ["active", "expired", "claimed", "void"], default: "active" },
    registered: { type: Boolean, default: false },
    claims: [{ rmaNumber: String, at: { type: Date, default: Date.now } }],
  },
  { timestamps: true }
);

export const Warranty = mongoose.model("Warranty", warrantySchema);
