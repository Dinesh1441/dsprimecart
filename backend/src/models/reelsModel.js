import mongoose from "mongoose";

const reelsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Customer",
    required: true,
    index: true,
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
    index: true,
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
  platform: {
    type: String,
    enum: ["youtube", "instagram", "direct", "other"],
    default: "other",
  },
  title: {
    type: String,
    default: "",
  },
  clicks: {
    type: Number,
    default: 0,
  },
}, {
  timestamps: true,
});

reelsSchema.index({ userId: 1, createdAt: -1 });

const Reels = mongoose.models.Reels || mongoose.model("Reels", reelsSchema);
export default Reels;