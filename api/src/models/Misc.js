import mongoose from "mongoose";

const newsletterSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true },
    consentText: String,
    consentAt: { type: Date, default: Date.now },
    source: String,
    unsubscribed: { type: Boolean, default: false },
  },
  { timestamps: true }
);
export const Newsletter = mongoose.model("Newsletter", newsletterSchema);

const contactSchema = new mongoose.Schema(
  {
    name: String,
    email: String,
    topic: { type: String, default: "general" },
    message: String,
    status: { type: String, enum: ["open", "in_progress", "closed"], default: "open" },
  },
  { timestamps: true }
);
export const Contact = mongoose.model("Contact", contactSchema);

const auditSchema = new mongoose.Schema(
  {
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    actorEmail: String,
    action: String,
    target: String,
    before: mongoose.Schema.Types.Mixed,
    after: mongoose.Schema.Types.Mixed,
    ip: String,
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);
export const AuditLog = mongoose.model("AuditLog", auditSchema);

const counterSchema = new mongoose.Schema({ _id: String, seq: { type: Number, default: 0 } });
export const Counter = mongoose.model("Counter", counterSchema);
