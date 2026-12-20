// src/controllers/productVideoController.js
import ProductVideo from "../models/videoModel.js";
import Product from "../models/productModel.js";
import { getUploadedFiles, deleteStoredImage } from "../utils/uploadMedia.js";

const isValidObjectId = (id) => /^[0-9a-fA-F]{24}$/.test(String(id));

function isValidUrl(url) {
  try {
    const u = new URL(url);
    return ["http:", "https:"].includes(u.protocol);
  } catch {
    return false;
  }
}

/* ─────────────────────────────────────────────────────────
   GET /api/product-videos/:productId
   ───────────────────────────────────────────────────────── */
export const getVideoByProduct = async (req, res) => {
  try {
    const { productId } = req.params;
    if (!isValidObjectId(productId)) {
      return res.status(400).json({ success: false, message: "Invalid product id." });
    }
    const video = await ProductVideo.findOne({ productId }).lean();
    return res.status(200).json({ success: true, video: video || null });
  } catch (error) {
    console.error("getVideoByProduct error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

/* ─────────────────────────────────────────────────────────
   GET /api/product-videos
   ───────────────────────────────────────────────────────── */
export const listProductVideos = async (req, res) => {
  try {
    const { searchTerm } = req.query;
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const skip = (page - 1) * limit;

    const query = {};
    if (searchTerm) {
      const re = new RegExp(searchTerm, "i");
      // match by video URL or by populated product name
      const productIds = await Product.find({ name: re }).distinct("_id");
      query.$or = [{ videoUrl: re }, { productId: { $in: productIds } }];
    }

    const [videos, total] = await Promise.all([
      ProductVideo.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("productId", "name image price mrp slug stock")
        .lean(),
      ProductVideo.countDocuments(query),
    ]);


    return res.status(200).json({
      success: true,
      videos,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
        hasMore: page * limit < total,
      },
    });
  } catch (error) {
    console.error("listProductVideos error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

/* ─────────────────────────────────────────────────────────
   POST /api/product-videos
   Accepts EITHER:
     - multipart/form-data with field "video" (file)
     - JSON { productId, videoUrl }
   ───────────────────────────────────────────────────────── */
export const addProductVideo = async (req, res) => {
  let uploadedPath = null;
  try {
    const { productId } = req.body;

    if (!isValidObjectId(productId)) {
      return res.status(400).json({ success: false, message: "Invalid product id." });
    }

    // Resolve video URL: uploaded file takes priority
    const files = req.files ?? (req.file ? [req.file] : []);
    let videoUrl = req.body.videoUrl?.trim();

    if (files.length > 0) {
      const [meta] = getUploadedFiles(files);
      uploadedPath = meta.path; // e.g. /uploads/product-videos/...
      videoUrl = meta.path;
    } else if (!videoUrl) {
      return res.status(400).json({ success: false, message: "Video file or URL is required." });
    } else if (!isValidUrl(videoUrl)) {
      return res.status(400).json({ success: false, message: "Please provide a valid video URL." });
    }

    // Ensure product exists
    const productExists = await Product.exists({ _id: productId });
    if (!productExists) {
      // cleanup uploaded file on failure
      if (uploadedPath) await deleteStoredImage(uploadedPath);
      return res.status(404).json({ success: false, message: "Product not found." });
    }

    // unique: true → reject if one already exists
    const existing = await ProductVideo.findOne({ productId });
    if (existing) {
      if (uploadedPath) await deleteStoredImage(uploadedPath);
      return res.status(409).json({
        success: false,
        message: "This product already has a video. Update it instead.",
        video: existing,
      });
    }

    const video = await ProductVideo.create({ productId, videoUrl });
    return res.status(201).json({ success: true, video });
  } catch (error) {
    if (uploadedPath) await deleteStoredImage(uploadedPath);

    if (error?.code === 11000) {
      return res.status(409).json({ success: false, message: "This product already has a video." });
    }
    if (error?.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }
    console.error("addProductVideo error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

/* ─────────────────────────────────────────────────────────
   PUT /api/product-videos/:productId
   Accepts EITHER uploaded file "video" OR JSON { videoUrl }
   ───────────────────────────────────────────────────────── */
export const updateProductVideo = async (req, res) => {
  let uploadedPath = null;
  try {
    const { productId } = req.params;
    if (!isValidObjectId(productId)) {
      return res.status(400).json({ success: false, message: "Invalid product id." });
    }

    const files = req.files ?? (req.file ? [req.file] : []);
    let videoUrl = req.body.videoUrl?.trim();

    if (files.length > 0) {
      const [meta] = getUploadedFiles(files);
      uploadedPath = meta.path;
      videoUrl = meta.path;
    } else if (!videoUrl) {
      return res.status(400).json({ success: false, message: "Video file or URL is required." });
    } else if (!isValidUrl(videoUrl)) {
      return res.status(400).json({ success: false, message: "Please provide a valid video URL." });
    }

    // Find existing to delete old local file after replace
    const existing = await ProductVideo.findOne({ productId });

    const video = await ProductVideo.findOneAndUpdate(
      { productId },
      { videoUrl },
      { new: true, upsert: true, runValidators: true }
    );

    // Cleanup old file if it was local and different
    if (
      existing?.videoUrl?.startsWith("/uploads/") &&
      existing.videoUrl !== videoUrl
    ) {
      await deleteStoredImage(existing.videoUrl);
    }

    return res.status(200).json({ success: true, message: "Video saved.", video });
  } catch (error) {
    if (uploadedPath) await deleteStoredImage(uploadedPath);
    if (error?.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }
    console.error("updateProductVideo error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

/* ─────────────────────────────────────────────────────────
   DELETE /api/product-videos/:productId
   ───────────────────────────────────────────────────────── */
export const deleteProductVideo = async (req, res) => {
  try {
    const { productId } = req.params;
    if (!isValidObjectId(productId)) {
      return res.status(400).json({ success: false, message: "Invalid product id." });
    }

    const deleted = await ProductVideo.findOneAndDelete({ productId });
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Video not found for this product." });
    }

    // Cleanup local file if any
    if (deleted.videoUrl?.startsWith("/uploads/")) {
      await deleteStoredImage(deleted.videoUrl);
    }

    return res.status(200).json({ success: true, message: "Video deleted." });
  } catch (error) {
    console.error("deleteProductVideo error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};