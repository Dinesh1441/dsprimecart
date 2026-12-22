import crypto from "crypto";
import Reels from "../models/reelsModel.js";
import Product from "../models/productModel.js";
import { verifyReelUrl } from "../utils/validateReelUrl.js";

const generateReelCode = async () => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code;
  let exists = true;
  let attempts = 0;

  while (exists && attempts < 5) {
    const bytes = crypto.randomBytes(6);
    let result = "R-";
    for (let i = 0; i < 6; i++) {
      result += chars[bytes[i] % chars.length];
    }
    code = result;
    exists = await Reels.exists({ reelCode: code });
    attempts++;
  }

  if (exists) throw new Error("Failed to generate unique reel code.");
  return code;
};

/**
 * GET /api/reels?page=1&limit=10
 * Paginated list of reels for the logged-in user
 */
export const getReels = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
    const skip = (page - 1) * limit;

    const query = { userId: req.user._id };

    const [reels, total] = await Promise.all([
      Reels.find(query)
        .populate("productId", "name slug image price")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Reels.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      data: reels,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
        hasMore: page * limit < total,
      },
    });
  } catch (error) {
    console.error("getReels error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * POST /api/reels
 * Body: { reel: "https://...", productId: "..." }
 */
export const addReel = async (req, res) => {
  try {
    const { reel, productId } = req.body;

    console.log("addReel req.body:", req.body);

    if (!reel?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Reel link is required.",
      });
    }

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product is required.",
      });
    }

    // Validate product exists
    const product = await Product.findById(productId).lean();
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    // Verify the reel link is real and reachable
    const check = await verifyReelUrl(reel);
    if (!check.valid) {
      return res.status(400).json({
        success: false,
        message: check.reason || "Invalid reel link.",
      });
    }

    // Prevent the same user from submitting the same reel twice
    const already = await Reels.findOne({
      userId: req.user._id,
      reel: reel.trim(),
    });
    if (already) {
      return res.status(409).json({
        success: false,
        message: "You've already added this reel.",
        data: already,
      });
    }

    // Generate code + save
    const reelCode = await generateReelCode();
    const newReel = await Reels.create({
      reel: reel.trim(),
      userId: req.user._id,
      productId,
      reelCode,
      platform: check.type,
      title: check.meta?.title || "",
    });

    // Populate product for response
    const populated = await Reels.findById(newReel._id)
      .populate("productId", "name slug image price")
      .lean();

    return res.status(201).json({
      success: true,
      data: populated,
      verified: true,
      platform: check.type,
    });
  } catch (error) {
    console.error("addReel error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * DELETE /api/reels/:id
 * Delete a reel owned by the user
 */
export const deleteReel = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Reels.findOneAndDelete({
      _id: id,
      userId: req.user._id,
    });
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Reel not found." });
    }
    return res.status(200).json({ success: true, message: "Reel deleted." });
  } catch (error) {
    console.error("deleteReel error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};