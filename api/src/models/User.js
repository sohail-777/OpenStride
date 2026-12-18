import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { ROLES } from "../config/permissions.js";

const addressSchema = new mongoose.Schema(
  {
    label: { type: String, default: "Home" },
    name: String,
    phone: String,
    line1: String,
    line2: String,
    city: String,
    state: String,
    pin: String,
    isDefault: { type: Boolean, default: false },
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    phone: { type: String, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, default: "customer", index: true },
    emailVerified: { type: Boolean, default: false },
    addresses: [addressSchema],
    refreshTokens: { type: [{ hash: String, expiresAt: Date }], select: false, default: [] },
    resetTokenHash: { type: String, select: false },
    resetTokenExpires: { type: Date, select: false },
    failedLogins: { type: Number, default: 0, select: false },
    lockUntil: { type: Date, select: false },
    marketingConsent: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

userSchema.methods.setPassword = async function (plain) {
  this.passwordHash = await bcrypt.hash(plain, 12);
};
userSchema.methods.checkPassword = function (plain) {
  return bcrypt.compare(plain, this.passwordHash);
};
userSchema.methods.toSafe = function () {
  const o = this.toObject();
  delete o.passwordHash; delete o.refreshTokens; delete o.resetTokenHash; delete o.resetTokenExpires; delete o.failedLogins; delete o.lockUntil; delete o.__v;
  return o;
};

export const User = mongoose.model("User", userSchema);
