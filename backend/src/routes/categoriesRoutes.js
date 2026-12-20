// routes/categoryRoutes.js
import express from "express";
import {
  addCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
  getCategoryBySlug
} from "../controllers/categoriesController.js";
import { uploadMedia } from "../utils/uploadMedia.js"
import { requireAuth } from "../middleware/authMiddleware.js"
import { requirePermission } from "../middleware/authorizeMiddleware.js"

const router = express.Router();

router.get("/", getCategories);
router.get("/:id", getCategoryById);
router.get("/:slug", getCategoryBySlug);

router.post(
  "/",
  requireAuth,
  requirePermission("categories:create"),
  uploadMedia({ folder: "categories", type: "image", maxCount: 1, maxSize: 5 }),
  addCategory
);

router.put(
  "/:id",
  requireAuth,
  requirePermission("categories:update"),
  uploadMedia({ folder: "categories", type: "image", maxCount: 1, maxSize: 5 }),
  updateCategory
);

router.delete(
  "/:id",
  requireAuth,
  requirePermission("categories:delete"),
  deleteCategory
);

export default router;