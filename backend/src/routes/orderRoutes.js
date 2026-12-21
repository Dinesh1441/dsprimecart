import express from "express";
import {
  createCODOrder,
  createRazorpayOrder,
  verifyRazorpayPayment,
  getOrderById,
  listOrders,
  updateOrderStatus,
  triggerCommissionCredit,
  magicShippingInfo,
  magicWebhook,
} from "../controllers/orderController.js";
import { requireCustomerAuth } from "../middleware/customerAuthMiddleware.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { requirePermission } from "../middleware/authorizeMiddleware.js";

const router = express.Router();

// ── PUBLIC (Magic Checkout) ────────────────────────────
router.post("/magic/shipping-info", magicShippingInfo);
router.post("/magic/webhook", magicWebhook);

// ── Customer-protected ─────────────────────────────────
router.post("/razorpay/verify", requireCustomerAuth, verifyRazorpayPayment);
router.post("/razorpay", requireCustomerAuth, createRazorpayOrder);
router.post("/", requireCustomerAuth, createCODOrder);
router.get("/:id", requireCustomerAuth, getOrderById);

// ── Admin-protected ────────────────────────────────────
router.get("/", requireAuth, requirePermission("orders:read"), listOrders);
router.put(
  "/:id/status",
  requireAuth,
  requirePermission("orders:write"),
  updateOrderStatus
);

// Cron / manual trigger for crediting due commissions
router.post("/credit-commissions", triggerCommissionCredit);

export default router;