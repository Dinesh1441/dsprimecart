import express from "express";
import {
  getReels,
  addReel,
  deleteReel,
} from "../controllers/reelsController.js";
import { requireCustomerAuth } from "../middleware/customerAuthMiddleware.js";

const router = express.Router();

// All routes are customer-protected
router.get("/", requireCustomerAuth, getReels);
router.post("/", requireCustomerAuth, addReel);
router.delete("/:id", requireCustomerAuth, deleteReel);

export default router;