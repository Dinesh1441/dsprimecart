// src/routes/productRoutes.js
import express from "express";
import {
  addProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getProductBySlug
} from "../controllers/productController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { requirePermission } from "../middleware/authorizeMiddleware.js"
import { uploadMedia } from "../utils/uploadMedia.js";

const router = express.Router();

router.get("/",  getProducts);
router.get("/slug/:slug", getProductBySlug);
router.get("/:id", getProductById);


// ⚠️ maxCount = 6 → 1 cover + up to 5 gallery images
router.post(
  "/",
  requireAuth,
  requirePermission("products:create"),
  uploadMedia({ folder: "products", type: "image", maxCount: 10, maxSize: 5 }),
  addProduct
);

router.put(
  "/:id",
  requireAuth,
  requirePermission("products:update"),
  uploadMedia({ folder: "products", type: "image", maxCount: 10, maxSize: 5 }),
  updateProduct
);

router.delete("/:id", requireAuth, requirePermission("products:delete"), deleteProduct);

export default router;