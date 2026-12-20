import mongoose from "mongoose";

const reelsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Customer", // Changed from "User" to match your customer auth
    required: true,
    index: true, // Optimize queries by user
  },
  reel: {
    type: String,
    required: true,
    trim: true,
  },
  reelCode: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  clicks: {
    type: Number,
    default: 0,
  },
}, {
  timestamps: true,
});

// Compound index for fast paginated lookups by user
reelsSchema.index({ userId: 1, createdAt: -1 });

const Reels = mongoose.models.Reels || mongoose.model("Reels", reelsSchema);
export default Reels;