// src/routes/productVideoRoutes.js
import express from "express";
import {
  getVideoByProduct,
  listProductVideos,
  addProductVideo,
  updateProductVideo,
  deleteProductVideo,
} from "../controllers/productVideoController.js";
import { uploadMedia } from "../utils/uploadMedia.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { requirePermission } from "../middleware/authorizeMiddleware.js";

const router = express.Router();

// 👇 5 MB max, single video, stored under /uploads/product-videos
const uploadProductVideo = uploadMedia({
  folder: "product-videos",
  type: "video",
  maxCount: 1,
  maxSize: 5,
  fieldName: "video",
});

/* ── Public ───────────────────────────────────────────── */
router.get("/", listProductVideos);
router.get("/:productId", getVideoByProduct);

/* ── Admin-protected ──────────────────────────────────── */
router.post(
  "/",
  requireAuth,
  requirePermission("products:write"),
  uploadProductVideo, // 👈 runs multer before controller
  addProductVideo
);

router.put(
  "/:productId",
  requireAuth,
  requirePermission("products:write"),
  uploadProductVideo,
  updateProductVideo
);

router.delete(
  "/:productId",
  requireAuth,
  requirePermission("products:write"),
  deleteProductVideo
);

export default router;