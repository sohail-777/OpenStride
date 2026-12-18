import mongoose from "mongoose";

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: String,
    type: { type: String, enum: ["percent", "fixed"], required: true },
    value: { type: Number, required: true, min: 1 }, // percent (1-100) or paise
    maxDiscount: Number, // paise cap for percent coupons
    minOrder: { type: Number, default: 0 },
    categories: [String], // empty = all
    validFrom: Date,
    validTo: Date,
    usageLimit: { type: Number, default: 0 }, // 0 = unlimited
    perCustomerLimit: { type: Number, default: 0 },
    usedCount: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Coupon = mongoose.model("Coupon", couponSchema);
