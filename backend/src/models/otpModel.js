// src/models/otpModel.js
import mongoose from "mongoose"

const otpSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    phone: { type: String, trim: true, default: "" },
    code: { type: String, required: true },
    purpose: {
      type: String,
      enum: ["login", "checkout", "verify"],
      default: "login",
    },
    // We store the bcrypt-hashed OTP for safety
    codeHash: { type: String, required: true },
    attempts: { type: Number, default: 0 },
    consumed: { type: Boolean, default: false },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 }, // TTL — Mongo deletes the doc automatically
    },
  },
  { timestamps: true }
)

const Otp = mongoose.models.Otp || mongoose.model("Otp", otpSchema)
export default Otp