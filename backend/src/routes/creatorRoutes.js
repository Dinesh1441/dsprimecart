import express from "express";
import { listCreators, getCreatorById } from "../controllers/creatorController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { requirePermission } from "../middleware/authorizeMiddleware.js";

const router = express.Router();

router.get("/", requireAuth, requirePermission("creators:read"), listCreators);
router.get("/:id", requireAuth, requirePermission("creators:read"), getCreatorById);

export default router;