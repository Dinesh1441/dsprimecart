// src/controllers/orderController.js
import Razorpay from "razorpay";
import crypto from "crypto";
import Order from "../models/orderModel.js";
import Product from "../models/productModel.js";
import Customer from "../models/customerModel.js";
import Reels from "../models/reelsModel.js";
import { generateOrderNumber } from "../utils/orderNumber.js";
import { sendOrderConfirmationEmail } from "../utils/mailer.js";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const isValidObjectId = (id) => /^[0-9a-fA-F]{24}$/.test(String(id));

/* ─────────────────────────────────────────────────────────
   1. Build order items from DB (never trust frontend)
   ───────────────────────────────────────────────────────── */
async function buildOrderItems(rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new Error("Cart is empty.");
  }

  const ids = rawItems.map((i) => i.productId);
  const products = await Product.find({ _id: { $in: ids } }).lean();
  const map = new Map(products.map((p) => [String(p._id), p]));

  const items = [];
  let subtotal = 0;

  for (const raw of rawItems) {
    const product = map.get(String(raw.productId));
    if (!product) throw new Error(`Product not found: ${raw.productId}`);

    const qty = Math.max(1, parseInt(raw.quantity, 10) || 1);
    if (product.stock != null && qty > product.stock) {
      throw new Error(`Insufficient stock for "${product.name}".`);
    }

    const lineTotal = product.price * qty;
    subtotal += lineTotal;

    items.push({
      productId: product._id,
      name: product.name,
      image: product.image,
      price: product.price,
      mrp: product.mrp,
      quantity: qty,
    });
  }

  return { items, subtotal };
}

/* ─────────────────────────────────────────────────────────
   2. Resolve referrer (Reel code first, then general code)
   ───────────────────────────────────────────────────────── */
async function resolveReferrer(req, customer) {
  const refCode = req.cookies?.ref_code;
  if (!refCode) return null;

  const cleanCode = String(refCode).trim().toUpperCase();

  const reel = await Reels.findOne({ reelCode: cleanCode }).lean();
  if (reel) {
    if (String(reel.userId) === String(customer._id)) return null;
    return { referrerId: reel.userId, code: cleanCode, reelId: reel._id };
  }

  const referrer = await Customer.findOne({ referralCode: cleanCode }).lean();
  if (referrer) {
    if (String(referrer._id) === String(customer._id)) return null;
    return { referrerId: referrer._id, code: cleanCode, reelId: null };
  }

  return null;
}

/* ─────────────────────────────────────────────────────────
   3. Compute creator commission (10%) — NO customer discount
   ───────────────────────────────────────────────────────── */
async function computeReferralCommission(req, customer, subtotal) {
  const previousOrder = await Order.exists({ user: customer._id });
  if (previousOrder) return null;

  const refData = await resolveReferrer(req, customer);
  if (!refData) return null;

  const commission = Math.round(subtotal * 0.10);

  return {
    referrerId: refData.referrerId,
    code: refData.code,
    reelId: refData.reelId,
    commissionEarned: commission,
    commissionCredited: false,
  };
}

/* ─────────────────────────────────────────────────────────
   4. Address snapshot
   ───────────────────────────────────────────────────────── */
function snapshotAddress(addr) {
  return {
    fullName: addr.fullName || addr.name || "",
    phone: addr.phone || addr.contact || "",
    line1: addr.line1 || "",
    line2: addr.line2 || "",
    city: addr.city || "",
    state: addr.state || "",
    pincode: addr.pincode || addr.zipcode || "",
    country: addr.country || "India",
  };
}

/* ─────────────────────────────────────────────────────────
   5. Finalize order (stats only — commission credited later)
   ───────────────────────────────────────────────────────── */
async function finalizeOrder(order, customer) {
  await Customer.updateOne(
    { _id: customer._id },
    {
      $inc: { totalOrders: 1, totalSpent: order.total },
      $set: { lastOrderAt: new Date() },
    }
  );
}

/* ─────────────────────────────────────────────────────────
   6. Credit commissions for orders delivered 5+ days ago
   ───────────────────────────────────────────────────────── */
export async function creditDueCommissions() {
  const now = new Date();
  const dueOrders = await Order.find({
    status: "delivered",
    "referral.referrerId": { $exists: true },
    "referral.commissionEarned": { $gt: 0 },
    "referral.commissionCredited": { $ne: true },
    commissionCreditDueAt: { $lte: now },
  });

  let credited = 0;

  for (const order of dueOrders) {
    const commission = order.referral.commissionEarned;

    await Customer.updateOne(
      { _id: order.referral.referrerId },
      {
        $inc: {
          walletBalance: commission,
          totalEarned: commission,
        },
      }
    );

    await Order.updateOne(
      { _id: order._id },
      {
        $set: {
          "referral.commissionCredited": true,
          "referral.creditedAt": new Date(),
        },
      }
    );

    credited++;
  }

  return { credited, checked: dueOrders.length };
}

/* ─────────────────────────────────────────────────────────
   7. Trigger commission credit (manual / cron endpoint)
   ───────────────────────────────────────────────────────── */
export const triggerCommissionCredit = async (req, res) => {
  try {
    const result = await creditDueCommissions();
    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    console.error("triggerCommissionCredit error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/* ─────────────────────────────────────────────────────────
   8. Update order status (admin) — set due date on delivered
   ───────────────────────────────────────────────────────── */
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowed = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status." });
    }

    const update = { status };

    if (status === "delivered") {
      const deliveredAt = new Date();
      update.deliveredAt = deliveredAt;
      update.commissionCreditDueAt = new Date(
        deliveredAt.getTime() + 5 * 24 * 60 * 60 * 1000
      );
    }

    const order = await Order.findByIdAndUpdate(id, update, { new: true });
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }

    return res.status(200).json({ success: true, order });
  } catch (error) {
    console.error("updateOrderStatus error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/* ─────────────────────────────────────────────────────────
   POST /api/orders  (COD) — unchanged, still uses addressId
   ───────────────────────────────────────────────────────── */
export const createCODOrder = async (req, res) => {
  try {
    const { items: rawItems, addressId, address } = req.body;

    const customer = await Customer.findById(req.user._id);
    if (!customer) {
      return res.status(404).json({ success: false, message: "Customer not found." });
    }

    let shippingAddress;
    if (addressId) {
      const addr = customer.addresses.id(addressId);
      if (!addr) {
        return res.status(400).json({ success: false, message: "Address not found." });
      }
      shippingAddress = snapshotAddress(addr);
    } else if (address) {
      shippingAddress = snapshotAddress(address);
    } else {
      return res.status(400).json({ success: false, message: "Address is required." });
    }

    const { items, subtotal } = await buildOrderItems(rawItems);
    const total = subtotal;
    const discount = 0;
    const referral = await computeReferralCommission(req, customer, subtotal);

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: req.user._id,
      items,
      address: shippingAddress,
      subtotal,
      discount,
      shipping: 0,
      total,
      paymentMethod: "cod",
      paymentStatus: "pending",
      status: "confirmed",
      referral: referral || undefined,
    });

    await finalizeOrder(order, customer);

    sendOrderConfirmationEmail(order, customer).catch((err) =>
      console.error("Order confirmation email failed:", err)
    );

    return res.status(201).json({ success: true, order });
  } catch (error) {
    if (error?.message?.includes("stock")) {
      return res.status(400).json({ success: false, message: error.message });
    }
    if (error?.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }
    console.error("createCODOrder error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

/* ─────────────────────────────────────────────────────────
   POST /api/orders/razorpay  (Magic Checkout)
   Address is collected by Razorpay and comes via webhook.
   ───────────────────────────────────────────────────────── */
export const createRazorpayOrder = async (req, res) => {
  try {
    const { items: rawItems } = req.body;

    const customer = await Customer.findById(req.user._id);
    if (!customer) {
      return res.status(404).json({ success: false, message: "Customer not found." });
    }

    const { items, subtotal } = await buildOrderItems(rawItems);
    const total = subtotal;

    if (Math.round(total * 100) < 100) {
      return res.status(400).json({ success: false, message: "Amount must be at least 100 paise." });
    }

    const referral = await computeReferralCommission(req, customer, subtotal);

    // Magic Checkout mandatory: line_items_total + line_items
    const lineItems = items.map((item) => ({
      sku: String(item.productId),
      variant_id: String(item.productId),
      name: item.name,
      price: Math.round(item.price * 100),
      offer_price: Math.round(item.price * 100),
      quantity: item.quantity,
      // Only include image_url if it's a valid absolute URL
      ...(item.image && /^https?:\/\//.test(item.image)
        ? { image_url: item.image }
        : {}),
    }));

    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(total * 100),
      currency: "INR",
      receipt: `rcpt_${Date.now()}`,
      line_items_total: Math.round(total * 100),
      line_items: lineItems,
      notes: {
        customerId: String(req.user._id),
        customerName: customer.name || "",
        customerEmail: customer.email || "",
        customerPhone: customer.phone || "",
      },
    });

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: req.user._id,
      items,
      subtotal,
      discount: 0,
      shipping: 0,
      total,
      paymentMethod: "online",
      paymentStatus: "pending",
      status: "pending",
      razorpayOrderId: razorpayOrder.id,
      referral: referral || undefined,
    });

    return res.status(201).json({
      success: true,
      order,
      razorpayOrder: {
        id: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
      },
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    if (error?.message?.includes("stock")) {
      return res.status(400).json({ success: false, message: error.message });
    }
    console.error("createRazorpayOrder error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

/* ─────────────────────────────────────────────────────────
   POST /api/orders/magic/shipping-info  (PUBLIC, no auth)
   ───────────────────────────────────────────────────────── */
export const magicShippingInfo = async (req, res) => {
  try {
    const { addresses } = req.body;

    const shippingMethods = [
      {
        id: "standard",
        name: "Standard Delivery",
        description: "5-7 business days",
        serviceable: true,
        shipping_fee: 0,
        cod: true,
        cod_fee: 0,
      },
    ];

    const result = (addresses || []).map((addr) => ({
      id: addr.id,
      zipcode: addr.zipcode,
      country: "IN",
      shipping_methods: shippingMethods,
    }));

    return res.status(200).json({ addresses: result });
  } catch (error) {
    console.error("magicShippingInfo error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

/* ─────────────────────────────────────────────────────────
   Helper: fetch full Razorpay order (contains shipping_address)
   ───────────────────────────────────────────────────────── */
async function fetchRazorpayOrder(razorpayOrderId) {
  const auth = Buffer.from(
    `${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`
  ).toString("base64");

  const resp = await fetch(
    `https://api.razorpay.com/v1/orders/${razorpayOrderId}`,
    {
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
    }
  );

  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`Razorpay fetch order failed: ${resp.status} ${text}`);
  }
  return resp.json();
}

/* ─────────────────────────────────────────────────────────
   POST /api/orders/magic/webhook  (PUBLIC, no auth)
   Magic Checkout confirms payment & COD via webhooks.
   Address is fetched actively from Razorpay Orders API.
   ──────────────────────────────────────────────��────────── */
export const magicWebhook = async (req, res) => {
  try {
    const signature = req.headers["x-razorpay-signature"];
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!webhookSecret) {
      console.error("RAZORPAY_WEBHOOK_SECRET is not set");
      return res.status(500).json({ success: false, message: "Webhook secret not configured" });
    }

    // req.body may be a Buffer (if express.raw is used) or a parsed object.
    // We must verify signature against the raw body.
    const rawBody = Buffer.isBuffer(req.body)
      ? req.body
      : typeof req.body === "string"
        ? Buffer.from(req.body, "utf8")
        : Buffer.from(req.rawBody || JSON.stringify(req.body), "utf8");

    const expected = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");

    if (signature !== expected) {
      console.error("Webhook signature mismatch");
      return res.status(400).json({ success: false, message: "Invalid signature." });
    }

    // Parse the event payload
    const eventData = JSON.parse(rawBody.toString("utf8"));
    const event = eventData.event;
    const payload = eventData.payload || {};

    console.log("Webhook event:", event);

    // Prepaid payment captured
    if (event === "payment.captured" || event === "order.paid") {
      const payment = payload.payment?.entity;
      const orderEntity = payload.order?.entity;
      const rzpOrderId = payment?.order_id || orderEntity?.id;

      if (!rzpOrderId) {
        console.warn("No razorpay order id in event", event);
        return res.status(200).json({ success: true });
      }

      const order = await Order.findOne({ razorpayOrderId: rzpOrderId });
      if (!order) {
        console.warn("Order not found for razorpayOrderId:", rzpOrderId);
        return res.status(200).json({ success: true });
      }

      // If already processed, skip
      if (order.paymentStatus === "paid") {
        return res.status(200).json({ success: true });
      }

      // Actively fetch the full order to get shipping_address
      let shippingAddress = order.address;
      try {
        const rzpOrder = await fetchRazorpayOrder(rzpOrderId);
        const addr =
          rzpOrder.customer_details?.shipping_address ||
          rzpOrder.shipping_address;
        if (addr) {
          shippingAddress = snapshotAddress(addr);
        }
      } catch (e) {
        console.error("Failed to fetch Razorpay order for address:", e);
      }

      await Order.findByIdAndUpdate(order._id, {
        paymentStatus: "paid",
        status: "confirmed",
        razorpayPaymentId: payment?.id || order.razorpayPaymentId,
        address: shippingAddress,
      });

      // Finalize stats + email
      const customer = await Customer.findById(order.user);
      if (customer) {
        await finalizeOrder(order, customer);
        sendOrderConfirmationEmail(order, customer).catch((err) =>
          console.error("Order confirmation email failed:", err)
        );
      }
    }

    // COD order placed
    if (event === "order.placed") {
      const rzpOrderEntity = payload.order?.entity;
      const rzpOrderId = rzpOrderEntity?.id;

      if (!rzpOrderId) {
        console.warn("No razorpay order id in order.placed");
        return res.status(200).json({ success: true });
      }

      const order = await Order.findOne({ razorpayOrderId: rzpOrderId });
      if (!order) {
        console.warn("Order not found for order.placed:", rzpOrderId);
        return res.status(200).json({ success: true });
      }

      if (order.status === "confirmed" && order.address) {
        return res.status(200).json({ success: true });
      }

      let shippingAddress = order.address;
      try {
        const rzpOrder = await fetchRazorpayOrder(rzpOrderId);
        const addr =
          rzpOrder.customer_details?.shipping_address ||
          rzpOrder.shipping_address ||
          rzpOrderEntity?.shipping_address;
        if (addr) {
          shippingAddress = snapshotAddress(addr);
        }
      } catch (e) {
        console.error("Failed to fetch Razorpay order for COD address:", e);
      }

      await Order.findByIdAndUpdate(order._id, {
        status: "confirmed",
        paymentStatus: "pending", // COD stays pending until delivered
        address: shippingAddress,
      });

      const customer = await Customer.findById(order.user);
      if (customer) {
        await finalizeOrder(order, customer);
        sendOrderConfirmationEmail(order, customer).catch((err) =>
          console.error("Order confirmation email failed:", err)
        );
      }
    }

    // COD payment pending (no action)
    if (event === "payment.pending") {
      // handled by order.placed
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("magicWebhook error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

/* ─────────────────────────────────────────────────────────
   POST /api/orders/razorpay/verify
   ───────────────────────────────────────────────────────── */
export const verifyRazorpayPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !orderId) {
      return res.status(400).json({ success: false, message: "Missing payment fields." });
    }

    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expected = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    if (expected !== razorpay_signature) {
      await Order.findByIdAndUpdate(orderId, {
        paymentStatus: "failed",
        status: "cancelled",
      });
      return res.status(400).json({ success: false, message: "Invalid signature." });
    }

    // Fetch shipping address from Razorpay (Magic Checkout collects it)
    let shippingAddress;
    try {
      const rzpOrder = await fetchRazorpayOrder(razorpay_order_id);
      const addr =
        rzpOrder.customer_details?.shipping_address ||
        rzpOrder.shipping_address;
      if (addr) shippingAddress = snapshotAddress(addr);
    } catch (e) {
      console.error("Failed to fetch Razorpay order for verify:", e);
    }

    const update = {
      paymentStatus: "paid",
      status: "confirmed",
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
    };
    if (shippingAddress) update.address = shippingAddress;

    const order = await Order.findByIdAndUpdate(orderId, update, { new: true });

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }

    const customer = await Customer.findById(order.user);
    if (customer) {
      await finalizeOrder(order, customer);
      // sendOrderConfirmationEmail(order, customer).catch((err) =>
      //   console.error("Order confirmation email failed:", err)
      // );
    }

    return res.status(200).json({ success: true, order });
  } catch (error) {
    console.error("verifyRazorpayPayment error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

/* ─────────────────────────────────────────────────────────
   GET /api/orders/:id
   ───────────────────────────────────────────────────────── */
export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const query = isValidObjectId(id) ? { _id: id } : { orderNumber: id };

    const order = await Order.findOne(query).lean();
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }

    if (req.user.role !== "admin" && String(order.user) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: "Forbidden." });
    }

    return res.status(200).json({ success: true, order });
  } catch (error) {
    console.error("getOrderById error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

/* ─────────────────────────────────────────────────────────
   GET /api/orders  (admin list)
   ───────────────────────────────────────────────────────── */
export const listOrders = async (req, res) => {
  try {
    const { status, paymentStatus, page = "1", limit = "20" } = req.query;

    const p = Math.max(parseInt(page, 10) || 1, 1);
    const l = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);

    const query = {};
    if (status) query.status = status;
    if (paymentStatus) query.paymentStatus = paymentStatus;

    const [orders, total] = await Promise.all([
      Order.find(query)
        .populate("user", "name email phone")
        .populate("referral.referrerId", "name email referralCode")
        .sort({ createdAt: -1 })
        .skip((p - 1) * l)
        .limit(l)
        .lean(),
      Order.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      orders,
      pagination: {
        total,
        page: p,
        limit: l,
        pages: Math.ceil(total / l),
      },
    });
  } catch (error) {
    console.error("listOrders error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};