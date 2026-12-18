import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", index: true, required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    name: String,
    rating: { type: Number, min: 1, max: 5, required: true },
    title: String,
    comment: { type: String, maxlength: 1500 },
    activity: { type: String, enum: ["running", "cycling", "gym", "commute", "other"], default: "other" },
    fit: { type: String, enum: ["snug", "perfect", "loose", ""], default: "" },
    verifiedPurchase: { type: Boolean, default: false },
    status: { type: String, enum: ["pending", "published", "rejected"], default: "pending", index: true },
  },
  { timestamps: true }
);

export const Review = mongoose.model("Review", reviewSchema);
