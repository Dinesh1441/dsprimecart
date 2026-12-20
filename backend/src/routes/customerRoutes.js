// src/routes/customerRoutes.js
import express from "express";
import {
  registerCustomer,
  loginCustomer,
  logoutCustomer,
  getMe,
  updateMe,
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  getMyOrders,
  sendOtp,
  verifyOtp, 
    getPayoutMethod,
  updatePayoutMethod,
} from "../controllers/customerController.js";
import { requireCustomerAuth } from "../middleware/customerAuthMiddleware.js";

const router = express.Router();

// ── Public ─────────────────────────────────────────────
router.post("/register", registerCustomer);
router.post("/login", loginCustomer);

// ── Protected ──────────────────────────────────────────
router.post("/logout", requireCustomerAuth, logoutCustomer);

router.get("/me", requireCustomerAuth, getMe);
router.put("/me", requireCustomerAuth, updateMe);

router.get("/addresses", requireCustomerAuth, getAddresses);
router.post("/addresses", requireCustomerAuth, addAddress);
router.put("/addresses/:addressId", requireCustomerAuth, updateAddress);
router.delete("/addresses/:addressId", requireCustomerAuth, deleteAddress);

router.get("/orders", requireCustomerAuth, getMyOrders);

router.get("/payout-method", requireCustomerAuth, getPayoutMethod);
router.put("/payout-method", requireCustomerAuth, updatePayoutMethod);

router.post("/otp/send", sendOtp)
router.post("/otp/verify", verifyOtp)


export default router;