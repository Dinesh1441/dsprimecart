// src/middleware/customerAuthMiddleware.js
import jwt from "jsonwebtoken";
import Customer from "../models/customerModel.js";

export const CUSTOMER_COOKIE = "customer_token";

/* ─────────────────────────────────────────────────────────
   Sign / verify helpers — same JWT_SECRET, role-scoped
   ───────────────────────────────────────────────────────── */
export function signCustomerToken(customer) {
  return jwt.sign(
    { sub: String(customer._id), role: "customer" },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}

/* ─────────────────────────────────────────────────────────
   Cookie options
   ───────────────────────────────────────────────────────── */
export const CUSTOMER_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

/* ─────────────────────────────────────────────────────────
   requireCustomerAuth
   - Accepts Bearer header OR customer_token cookie
   - Rejects if role !== "customer"
   - Loads the Customer doc and attaches to req.customer / req.user
   ───────────────────────────────────────────────────────── */
export async function requireCustomerAuth(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const bearer = header.startsWith("Bearer ") ? header.slice(7).trim() : null;
    const token = bearer || req.cookies?.[CUSTOMER_COOKIE];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authenticated. Please log in.",
      });
    }

    let payload;
    try {
      payload = verifyToken(token);
    } catch (err) {
      const msg =
        err?.name === "TokenExpiredError"
          ? "Session expired. Please log in again."
          : "Invalid token.";
      return res.status(401).json({ success: false, message: msg });
    }

    if (payload.role !== "customer") {
      return res.status(403).json({
        success: false,
        message: "Customer access required.",
      });
    }

    const customer = await Customer.findById(payload.sub).select(
      "-password -refreshToken"
    );

    if (!customer) {
      return res.status(401).json({
        success: false,
        message: "Account no longer exists.",
      });
    }
    if (customer.isBlocked) {
      return res.status(403).json({
        success: false,
        message: "Account is blocked.",
      });
    }

    req.customer = customer;
    req.user = customer; // alias so shared controllers (orders) just work

    
    next();
  } catch (err) {
    console.error("requireCustomerAuth error:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

/* ─────────────────────────────────────────────────────────
   optionalCustomerAuth
   - Never rejects if the token is missing or invalid
   - Attaches req.customer / req.user only when valid
   - Use for endpoints that behave differently for guests vs logged-in
   ───────────────────────────────────────────────────────── */
export async function optionalCustomerAuth(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const bearer = header.startsWith("Bearer ") ? header.slice(7).trim() : null;
    const token = bearer || req.cookies?.[CUSTOMER_COOKIE];
    if (!token) return next();

    try {
      const payload = verifyToken(token);
      if (payload.role === "customer") {
        const customer = await Customer.findById(payload.sub).select(
          "-password -refreshToken"
        );
        if (customer && !customer.isBlocked) {
          req.customer = customer;
          req.user = customer;
        }
      }
    } catch {
      // ignore — treat as guest
    }

    next();
  } catch {
    next();
  }
}

/* ─────────────────────────────────────────────────────────
   Set / clear the customer cookie
   ───────────────────────────────────────────────────────── */
export function setCustomerCookie(res, token) {
  res.cookie(CUSTOMER_COOKIE, token, CUSTOMER_COOKIE_OPTIONS);
}

export function clearCustomerCookie(res) {
  res.clearCookie(CUSTOMER_COOKIE, {
    ...CUSTOMER_COOKIE_OPTIONS,
    maxAge: 0,
  });
}