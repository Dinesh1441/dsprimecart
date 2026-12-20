// src/controllers/customerController.js
import jwt from "jsonwebtoken";
import Customer from "../models/customerModel.js";
import Order from "../models/orderModel.js";
import crypto from "crypto"
import bcrypt from "bcryptjs"
import Otp from "../models/otpModel.js"
import { sendOtpEmail } from "../utils/mailer.js"

const isValidObjectId = (id) => /^[0-9a-fA-F]{24}$/.test(String(id));

const CUSTOMER_COOKIE = "customer_token";

const COOKIE_OPTIONS = {
  httpOnly: true,
sameSite: process.env.NODE_ENV === "production" ? "none" : "lax", 
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

function signCustomerToken(customer) {
  return jwt.sign(
    { sub: String(customer._id), role: "customer" },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

/* ─────────────────────────────────────────────────────────
   POST /api/customers/register
   ───────────────────────────────────────────────────────── */
export const registerCustomer = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required.",
      });
    }
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters.",
      });
    }

    const exists = await Customer.findOne({ email: email.trim().toLowerCase() });
    if (exists) {
      return res
        .status(409)
        .json({ success: false, message: "Email already registered." });
    }

    const referralCode = await Customer.generateReferralCode(name);

    const customer = new Customer({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone?.trim() || "",
      password,
      referralCode,
    });

    const refCode = req.cookies?.ref_code;
    if (refCode) {
      const referrer = await Customer.findOne({
        referralCode: String(refCode).trim().toUpperCase(),
      });
      if (referrer && String(referrer._id) !== String(customer._id)) {
        customer.referredBy = referrer._id;
      }
    }

    await customer.save();

    const token = signCustomerToken(customer);
    res.cookie(CUSTOMER_COOKIE, token, COOKIE_OPTIONS);

    const customerObj = customer.toObject();
    delete customerObj.password;
    delete customerObj.refreshToken;

    return res.status(201).json({
      success: true,
      message: "Account created.",
      customer: customerObj,
      token,
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res
        .status(409)
        .json({ success: false, message: "Email or referral code already exists." });
    }
    if (error?.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }
    console.error("registerCustomer error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

/* ─────────────────────────────────────────────────────────
   POST /api/customers/login
   ───────────────────────────────────────────────────────── */
export const loginCustomer = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Email and password are required." });
    }

    const customer = await Customer.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!customer) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials." });
    }
    if (customer.isBlocked) {
      return res
        .status(403)
        .json({ success: false, message: "Account is blocked." });
    }

    const ok = await customer.comparePassword(password);
    if (!ok) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials." });
    }

    const refCode = req.cookies?.ref_code;
    if (refCode && !customer.referredBy) {
      const referrer = await Customer.findOne({
        referralCode: String(refCode).trim().toUpperCase(),
      });
      if (referrer && String(referrer._id) !== String(customer._id)) {
        customer.referredBy = referrer._id;
        await customer.save();
      }
    }

    const token = signCustomerToken(customer);
    res.cookie(CUSTOMER_COOKIE, token, COOKIE_OPTIONS);

    const customerObj = customer.toObject();
    delete customerObj.password;
    delete customerObj.refreshToken;

    return res.status(200).json({
      success: true,
      message: "Logged in.",
      customer: customerObj,
      token,
    });
  } catch (error) {
    console.error("loginCustomer error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

/* ─────────────────────────────────────────────────────────
   POST /api/customers/logout   ← NEW
   ───────────────────────────────────────────────────────── */
export const logoutCustomer = async (req, res) => {
  try {
    res.clearCookie(CUSTOMER_COOKIE, { ...COOKIE_OPTIONS, maxAge: 0 });
    return res.status(200).json({ success: true, message: "Logged out." });
  } catch (error) {
    console.error("logoutCustomer error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

/* ─────────────────────────────────────────────────────────
   GET /api/customers/me
   ───────────────────────────────────────────────────────── */
export const getMe = async (req, res) => {
  try {
    const customer = await Customer.findById(req.user._id).select(
      "-password -refreshToken"
    );
    if (!customer) {
      return res
        .status(404)
        .json({ success: false, message: "Customer not found." });
    }
    return res.status(200).json({ success: true, customer });
  } catch (error) {
    console.error("getMe error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

/* ─────────────────────────────────────────────────────────
   PUT /api/customers/me
   ───────────────────────────────────────────────────────── */
export const updateMe = async (req, res) => {
  try {
    const allowed = ["name", "phone", "avatar", "dateOfBirth"];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    const customer = await Customer.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    }).select("-password -refreshToken");

    return res.status(200).json({ success: true, customer });
  } catch (error) {
    if (error?.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }
    console.error("updateMe error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

/* ─────────────────────────────────────────────────────────
   ADDRESSES
   ───────────────────────────────────────────────────────── */

// GET /api/customers/addresses
export const getAddresses = async (req, res) => {
  try {
    const customer = await Customer.findById(req.user._id).select("addresses");
    return res
      .status(200)
      .json({ success: true, addresses: customer?.addresses ?? [] });
  } catch (error) {
    console.error("getAddresses error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

// POST /api/customers/addresses
export const addAddress = async (req, res) => {
  try {
    let {
      fullName,
      phone,
      line1,
      line2,
      city,
      state,
      pincode,
      country,
      label,
      isDefault,
    } = req.body;

    if (
      !fullName?.trim() ||
      !phone?.trim() ||
      !line1?.trim() ||
      !city?.trim() ||
      !state?.trim() ||
      !pincode?.trim()
    ) {
      return res
        .status(400)
        .json({ success: false, message: "Missing required address fields." });
    }

    const customer = await Customer.findById(req.user._id);
    if (!customer)
      return res
        .status(404)
        .json({ success: false, message: "Customer not found." });

    if (isDefault) {
      customer.addresses.forEach((a) => (a.isDefault = false));
    }
    if (customer.addresses.length === 0) isDefault = true;

    customer.addresses.push({
      fullName: fullName.trim(),
      phone: phone.trim(),
      line1: line1.trim(),
      line2: (line2 || "").trim(),
      city: city.trim(),
      state: state.trim(),
      pincode: pincode.trim(),
      country: (country || "India").trim(),
      label: label || "Home",
      isDefault: !!isDefault,
    });

    await customer.save();
    const address = customer.addresses[customer.addresses.length - 1];

    return res.status(201).json({ success: true, address });
  } catch (error) {
    if (error?.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }
    console.error("addAddress error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

// PUT /api/customers/addresses/:addressId
export const updateAddress = async (req, res) => {
  try {
    const { addressId } = req.params;
    if (!isValidObjectId(addressId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid address id." });
    }

    const customer = await Customer.findById(req.user._id);
    if (!customer)
      return res
        .status(404)
        .json({ success: false, message: "Customer not found." });

    const address = customer.addresses.id(addressId);
    if (!address)
      return res
        .status(404)
        .json({ success: false, message: "Address not found." });

    if (req.body.isDefault) {
      customer.addresses.forEach((a) => (a.isDefault = false));
    }

    const fields = [
      "fullName",
      "phone",
      "line1",
      "line2",
      "city",
      "state",
      "pincode",
      "country",
      "label",
      "isDefault",
    ];
    for (const key of fields) {
      if (req.body[key] !== undefined) address[key] = req.body[key];
    }

    await customer.save();
    return res.status(200).json({ success: true, address });
  } catch (error) {
    console.error("updateAddress error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

// DELETE /api/customers/addresses/:addressId
export const deleteAddress = async (req, res) => {
  try {
    const { addressId } = req.params;
    if (!isValidObjectId(addressId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid address id." });
    }

    const customer = await Customer.findById(req.user._id);
    if (!customer)
      return res
        .status(404)
        .json({ success: false, message: "Customer not found." });

    const address = customer.addresses.id(addressId);
    if (!address)
      return res
        .status(404)
        .json({ success: false, message: "Address not found." });

    address.deleteOne();
    await customer.save();

    return res.status(200).json({ success: true, message: "Address deleted." });
  } catch (error) {
    console.error("deleteAddress error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

/* ─────────────────────────────────────────────────────────
   GET /api/customers/orders   (my orders)
   ───────────────────────────────────────────────────────── */
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({ success: true, orders });
  } catch (error) {
    console.error("getMyOrders error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};


/* ─────────────────────────────────────────────────────────
   POST /api/customers/otp/send
   Body: { email, phone, name? }
   - If email exists → login flow
   - If not → signup flow (account created on verify)
   ───────────────────────────────────────────────────────── */
export const sendOtp = async (req, res) => {
  try {
    const { email, phone, name = 'User' } = req.body

    if (!email?.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Email is required." })
    }
    const cleanEmail = email.trim().toLowerCase()

    // Basic email format guard
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res
        .status(400)
        .json({ success: false, message: "Please enter a valid email." })
    }
    if (!phone?.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Phone is required." })

    }

    

    // Rate-limit: reject if a fresh OTP was sent in the last 30s
    const recent = await Otp.findOne({
      email: cleanEmail,
      consumed: false,
      createdAt: { $gt: new Date(Date.now() - 15 * 1000) },
    })
    if (recent) {
      return res.status(429).json({
        success: false,
        message: "Please wait 10 seconds before requesting another code.",
      })
    }

    // Generate 6-digit code
    const code = String(Math.floor(100000 + Math.random() * 900000))
    const codeHash = await bcrypt.hash(code, 10)
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000) // 10 min

    // Invalidate old codes for this email
    await Otp.updateMany(
      { email: cleanEmail, consumed: false },
      { $set: { consumed: true } }
    )

    await Otp.create({
      email: cleanEmail,
      phone: phone?.trim() || "",
      code, // kept only for dev logging; remove in production if you prefer
      codeHash,
      purpose: "checkout",
      expiresAt,
    })

    // Send the email (log the code in dev so you can test without SMTP)
    try {
      await sendOtpEmail({ to: cleanEmail, code, name })
    } catch (mailErr) {
      console.error("sendOtpEmail failed:", mailErr)
    //   if (process.env.NODE_ENV !== "production") {
    //     console.log(`[DEV] OTP for ${cleanEmail}: ${code}`)
    //     return res.status(200).json({
    //       success: true,
    //       message: "Dev mode: email failed, code logged to server console.",
    //       devCode: code,
    //     })
    //   }
      return res
        .status(500)
        .json({ success: false, message: "Failed to send email. Try again." })
    }

    return res.status(200).json({
      success: true,
      message: "Verification code sent to your email.",
    })
  } catch (err) {
    console.error("sendOtp error:", err)
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" })
  }
}

/* ─────────────────────────────────────────────────────────
   POST /api/customers/otp/verify
   Body: { email, code, name?, phone? }
   - Verifies OTP
   - If customer exists → logs them in
   - If not → creates account (name/phone required)
   ───────────────────────────────────────────────────────── */
export const verifyOtp = async (req, res) => {
  try {
    const { email, code, name = "", phone } = req.body

    if (!email?.trim() || !code?.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Email and code are required." })
    }
    const cleanEmail = email.trim().toLowerCase()

    const record = await Otp.findOne({
      email: cleanEmail,
      consumed: false,
    }).sort({ createdAt: -1 })

    if (!record) {
      return res
        .status(400)
        .json({ success: false, message: "No active code. Request a new one." })
    }

    if (record.expiresAt < new Date()) {
      record.consumed = true
      await record.save()
      return res
        .status(400)
        .json({ success: false, message: "Code expired. Request a new one." })
    }

    if (record.attempts >= 5) {
      record.consumed = true
      await record.save()
      return res
        .status(429)
        .json({ success: false, message: "Too many attempts. Request a new code." })
    }

    const ok = await bcrypt.compare(String(code).trim(), record.codeHash)
    if (!ok) {
      record.attempts += 1
      await record.save()
      return res
        .status(400)
        .json({ success: false, message: "Invalid code." })
    }

    record.consumed = true
    await record.save()

    // Find or create the customer
    let customer = await Customer.findOne({ email: cleanEmail }).select(
      "+password"
    )

    let isNew = false
    if (!customer) {
      // New customer → name & phone required
      if (!phone?.trim()) {
        return res.status(400).json({
          success: false,
          message: "Name and phone are required to create your account.",
        })
      }

      const referralCode = await Customer.generateReferralCode(name)

      // Random temporary password (user authenticates via OTP)
      const tempPassword = crypto.randomBytes(16).toString("hex")

      customer = new Customer({
        name: name.trim(),
        email: cleanEmail,
        phone: phone.trim(),
        password: tempPassword,
        referralCode,
        isVerified: true,
      })

      const refCode = req.cookies?.ref_code
      if (refCode) {
        const referrer = await Customer.findOne({
          referralCode: String(refCode).trim().toUpperCase(),
        })
        if (referrer && String(referrer._id) !== String(customer._id)) {
          customer.referredBy = referrer._id
        }
      }

      await customer.save()
      isNew = true
    } else {
      if (customer.isBlocked) {
        return res
          .status(403)
          .json({ success: false, message: "Account is blocked." })
      }
      // Attach phone if the existing customer didn't have one
      if (phone?.trim() && !customer.phone) {
        customer.phone = phone.trim()
      }
      if (!customer.isVerified) customer.isVerified = true
      await customer.save()
    }

    // Issue the customer token
    const token = signCustomerToken(customer)
    res.cookie(CUSTOMER_COOKIE, token, COOKIE_OPTIONS)

    const customerObj = customer.toObject()
    delete customerObj.password
    delete customerObj.refreshToken

    return res.status(200).json({
      success: true,
      message: isNew ? "Account created and verified." : "Logged in.",
      customer: customerObj,
      token,
      isNew,
    })
  } catch (err) {
    console.error("verifyOtp error:", err)
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" })
  }
}

export const getReferralStats = async (req, res) => {
  const referred = await Customer.countDocuments({ referredBy: req.user._id })
  const rewards = await Order.aggregate([
    { $match: { "referral.referrerId": req.user._id } },
    { $group: { _id: null, total: { $sum: "$referral.discountApplied" } } },
  ])
  return res.json({
    success: true,
    stats: { referred, rewardsEarned: rewards[0]?.total ?? 0 },
  })
}


/* ─────────────────────────────────────────────────────────
   GET /api/customers/payout-method
   ───────────────────────────────────────────────────────── */
export const getPayoutMethod = async (req, res) => {
  try {
    const customer = await Customer.findById(req.user._id).select(
      "payoutMethod walletBalance totalEarned pendingEarnings"
    )
    if (!customer) {
      return res.status(404).json({ success: false, message: "Customer not found." })
    }
    return res.status(200).json({
      success: true,
      payoutMethod: customer.payoutMethod || null,
      walletBalance: customer.walletBalance || 0,
      totalEarned: customer.totalEarned || 0,
      pendingEarnings: customer.pendingEarnings || 0,
    })
  } catch (error) {
    console.error("getPayoutMethod error:", error)
    return res.status(500).json({ success: false, message: "Internal server error" })
  }
}

/* ─────────────────────────────────────────────────────────
   PUT /api/customers/payout-method
   ───────────────────────────────────────────────────────── */
export const updatePayoutMethod = async (req, res) => {
  try {
    const { type, accountNumber, ifscCode, accountHolderName, bankName, upiId } = req.body

    if (!["bank", "upi"].includes(type)) {
      return res.status(400).json({ success: false, message: "Invalid payout type." })
    }

    const payout = { type }

    if (type === "bank") {
      if (!accountNumber?.trim() || !ifscCode?.trim() || !accountHolderName?.trim()) {
        return res.status(400).json({
          success: false,
          message: "Account number, IFSC code and account holder name are required.",
        })
      }
      if (!/^[A-Z]{4}0[A-Z0-9]{6}$/i.test(ifscCode.trim())) {
        return res.status(400).json({ success: false, message: "Invalid IFSC code format." })
      }
      payout.accountNumber = accountNumber.trim()
      payout.ifscCode = ifscCode.trim().toUpperCase()
      payout.accountHolderName = accountHolderName.trim()
      payout.bankName = (bankName || "").trim()
    }

    if (type === "upi") {
      if (!upiId?.trim()) {
        return res.status(400).json({ success: false, message: "UPI ID is required." })
      }
      if (!/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(upiId.trim())) {
        return res.status(400).json({ success: false, message: "Invalid UPI ID format." })
      }
      payout.upiId = upiId.trim()
    }

    payout.confirmedAt = new Date()

    const customer = await Customer.findByIdAndUpdate(
      req.user._id,
      { $set: { payoutMethod: payout } },
      { new: true, runValidators: true }
    ).select("payoutMethod walletBalance totalEarned pendingEarnings")

    return res.status(200).json({
      success: true,
      message: "Payout method saved.",
      payoutMethod: customer.payoutMethod,
      walletBalance: customer.walletBalance || 0,
      totalEarned: customer.totalEarned || 0,
    })
  } catch (error) {
    console.error("updatePayoutMethod error:", error)
    return res.status(500).json({ success: false, message: "Internal server error" })
  }
}