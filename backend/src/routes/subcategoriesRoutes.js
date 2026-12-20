// src/routes/subcategoriesRoutes.js
import express from "express";
import {
  addSubcategory,
  getSubcategories,
  getSubcategoryById,
  updateSubcategory,
  deleteSubcategory,
} from "../controllers/subcategriesController.js";
import { requireAuth} from "../middleware/authMiddleware.js";
import { requirePermission } from "../middleware/authorizeMiddleware.js"
import { uploadMedia } from "../utils/uploadMedia.js";

const router = express.Router();

router.get(
  "/",
  getSubcategories
);

router.get(
  "/:id",
  requireAuth,
  requirePermission("subcategories:read"),
  getSubcategoryById
);

router.post(
  "/",
  requireAuth,
  requirePermission("subcategories:create"),
  uploadMedia({ folder: "subcategories", type: "image", maxCount: 1, maxSize: 5 }),
  addSubcategory
);

router.put(
  "/:id",
  requireAuth,
  requirePermission("subcategories:update"),
  uploadMedia({ folder: "subcategories", type: "image", maxCount: 1, maxSize: 5 }),
  updateSubcategory
);

router.delete(
  "/:id",
  requireAuth,
  requirePermission("subcategories:delete"),
  deleteSubcategory
);

export default router;