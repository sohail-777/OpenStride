import mongoose from "mongoose";

const variantSchema = new mongoose.Schema(
  {
    sku: { type: String, required: true },
    colour: String,
    colourHex: String,
    size: String,
    stock: { type: Number, default: 0, min: 0 }, // physical units on hand
    reserved: { type: Number, default: 0, min: 0 }, // held by open orders
    available: { type: Number, default: 0, min: 0 }, // stock - reserved (kept in sync, used for atomic guards)
    lowStockThreshold: { type: Number, default: 10 },
    priceDelta: { type: Number, default: 0 }, // paise
  },
  { _id: false }
);

const specGroup = new mongoose.Schema({ group: String, items: [{ label: String, value: String, note: String }] }, { _id: false });

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, index: true },
    sku: { type: String, required: true, unique: true },
    category: { type: String, enum: ["headphones", "accessories", "bundles", "spares"], required: true, index: true },
    activities: [{ type: String, enum: ["running", "cycling", "gym", "commute"] }],
    tagline: String,
    shortDescription: String,
    description: String,
    price: { type: Number, required: true, min: 1 }, // paise, GST inclusive
    mrp: Number,
    variants: { type: [variantSchema], default: [] },
    images: [String],
    art: { type: String, default: "headphones" }, // which illustration the storefront renders
    highlights: [String],
    specs: [specGroup],
    inTheBox: [String],
    fitNotes: [String],
    compatibility: [String],
    warrantyMonths: { type: Number, default: 12 },
    certifications: [String],
    bundleItems: [{ productSlug: String, qty: { type: Number, default: 1 } }],
    tags: [String],
    status: { type: String, enum: ["draft", "active", "archived"], default: "active", index: true },
    featured: { type: Boolean, default: false },
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    claimsApproved: { type: Boolean, default: false },
    seoTitle: String,
    seoDescription: String,
  },
  { timestamps: true }
);

productSchema.index({ name: "text", tagline: "text", shortDescription: "text", tags: "text" });
productSchema.virtual("totalStock").get(function () {
  return (this.variants || []).reduce((a, v) => a + Math.max(0, v.available), 0);
});
productSchema.set("toJSON", { virtuals: true });
productSchema.set("toObject", { virtuals: true });

export const Product = mongoose.model("Product", productSchema);
