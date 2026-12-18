import mongoose from "mongoose";

const cartSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    guestId: { type: String, index: true },
    items: [
      {
        productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
        sku: { type: String, required: true }, // variant sku
        qty: { type: Number, required: true, min: 1, max: 10 },
      },
    ],
    couponCode: String,
    expiresAt: { type: Date, index: { expires: 0 } },
  },
  { timestamps: true }
);

export const Cart = mongoose.model("Cart", cartSchema);
