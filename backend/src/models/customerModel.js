// src/models/customerModel.js
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

// ── Address sub-schema ────────────────────────────────────
const addressSchema = new mongoose.Schema(
  {
    label: { type: String, default: "Home", trim: true },
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },

    line1: { type: String, required: true, trim: true },
    line2: { type: String, trim: true, default: "" },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, trim: true },
    country: { type: String, default: "India", trim: true },

    isDefault: { type: Boolean, default: false },
  },
  { _id: true, timestamps: true }
);

// ── Payout method sub-schema ──────────────────────────────
const payoutMethodSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["bank", "upi", ""],
      default: "",
    },
    // Bank
    accountNumber: { type: String, default: "" },
    ifscCode: { type: String, default: "" },
    accountHolderName: { type: String, default: "" },
    bankName: { type: String, default: "" },
    // UPI
    upiId: { type: String, default: "" },
    // Confirmation
    confirmedAt: { type: Date },
  },
  { _id: false }
);

// ── Customer schema ───────────────────────────────────────
const customerSchema = new mongoose.Schema(
  {
    // ── Identity ─────────────────────────────────────────
    name: { type: String, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    phone: { type: String, trim: true, default: "" },

    // ── Auth ─────────────────────────────────────────────
    password: { type: String, required: true, minlength: 6, select: false },
    role: {
      type: String,
      enum: ["customer", "admin"],
      default: "customer",
    },
    isVerified: { type: Boolean, default: false },
    isBlocked: { type: Boolean, default: false },

    // ── Addresses ────────────────────────────────────────
    addresses: { type: [addressSchema], default: [] },

    // ── Referral ─────────────────────────────────────────
    referralCode: {
      type: String,
      unique: true,
      sparse: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    referredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      default: null,
      index: true,
    },
    referralRewarded: {
      type: Boolean,
      default: false,
    },

    // ── Creator Earnings ─────────────────────────────────
    walletBalance: { type: Number, default: 0 },
    totalEarned: { type: Number, default: 0 },
    pendingEarnings: { type: Number, default: 0 },

    // ── Payout Method ────────────────────────────────────
    payoutMethod: {
      type: payoutMethodSchema,
      default: () => ({}),
    },

    // ── Optional profile fields ──────────────────────────
    avatar: { type: String, default: "" },
    dateOfBirth: { type: Date },

    // ── Auth tokens ──────────────────────────────────────
    refreshToken: { type: String, select: false },

    // ── Order stats ──────────────────────────────────────
    totalOrders: { type: Number, default: 0 },
    totalSpent: { type: Number, default: 0 },
    lastOrderAt: { type: Date },
  },
  { timestamps: true }
);

// ── Indexes ───────────────────────────────────────────────
customerSchema.index({ referredBy: 1 });

// ── Pre-save: hash password ───────────────────────────────
customerSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ── Method: compare password ──────────────────────────────
customerSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

// ── Static: generate a unique referral code ───────────────
customerSchema.statics.generateReferralCode = async function (name = "USER") {
  const base =
    (name || "USER").replace(/[^A-Za-z]/g, "").slice(0, 4).toUpperCase() ||
    "USER";

  for (let i = 0; i < 20; i++) {
    const suffix = Math.floor(1000 + Math.random() * 9000);
    const code = `${base}${suffix}`;
    const exists = await this.exists({ referralCode: code });
    if (!exists) return code;
  }
  return `U${Date.now().toString().slice(-6)}`;
};

// ── Model (reuse on hot reload) ───────────────────────────
const Customer =
  mongoose.models.Customer || mongoose.model("Customer", customerSchema);

export default Customer;