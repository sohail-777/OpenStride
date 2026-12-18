import mongoose from "mongoose";

const contentSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    type: { type: String, enum: ["announcement", "banner", "faq", "page", "policy", "settings"], default: "page" },
    title: String,
    body: String, // markdown-ish plain text paragraphs separated by blank lines
    data: mongoose.Schema.Types.Mixed, // structured content (faqs, banners)
    status: { type: String, enum: ["draft", "published"], default: "published" },
    version: { type: Number, default: 1 },
    updatedBy: String,
  },
  { timestamps: true }
);

export const Content = mongoose.model("Content", contentSchema);
