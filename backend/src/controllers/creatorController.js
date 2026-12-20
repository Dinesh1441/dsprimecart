// src/controllers/creatorController.js
import Customer from "../models/customerModel.js";
import Reels from "../models/reelsModel.js";
import Order from "../models/orderModel.js";

const isValidObjectId = (id) => /^[0-9a-fA-F]{24}$/.test(String(id));

/* ─────────────────────────────────────────────────────────
   GET /api/creators?page=1&limit=10&searchTerm=&status=
   List creators (customers who have at least 1 reel OR wallet activity)
   ───────────────────────────────────────────────────────── */
export const listCreators = async (req, res) => {
  try {
    const {
      page = "1",
      limit = "10",
      searchTerm,
      sortBy = "totalEarned",
      sortDir = "desc",
    } = req.query;

    const p = Math.max(parseInt(page, 10) || 1, 1);
    const l = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
    const skip = (p - 1) * l;

    // Find customers who have at least one reel
    const reelOwnerIds = await Reels.distinct("userId");

    const match = { _id: { $in: reelOwnerIds } };

    if (searchTerm?.trim()) {
      const rx = { $regex: searchTerm.trim(), $options: "i" };
      match.$or = [{ name: rx }, { email: rx }, { phone: rx }];
    }

    const allowedSort = [
      "name",
      "email",
      "walletBalance",
      "totalEarned",
      "totalOrders",
      "createdAt",
    ];
    const sortField = allowedSort.includes(sortBy) ? sortBy : "totalEarned";
    const sortDirection = sortDir === "asc" ? 1 : -1;

    const [creators, total] = await Promise.all([
      Customer.find(match)
        .select(
          "name email phone referralCode walletBalance totalEarned pendingEarnings payoutMethod createdAt"
        )
        .sort({ [sortField]: sortDirection })
        .skip(skip)
        .limit(l)
        .lean(),
      Customer.countDocuments(match),
    ]);

    // Attach reel count per creator in one query
    const ids = creators.map((c) => c._id);
    const reelCounts = await Reels.aggregate([
      { $match: { userId: { $in: ids } } },
      { $group: { _id: "$userId", count: { $sum: 1 } } },
    ]);
    const countMap = new Map(reelCounts.map((r) => [String(r._id), r.count]));

    const enriched = creators.map((c) => ({
      ...c,
      reelCount: countMap.get(String(c._id)) || 0,
    }));

    return res.status(200).json({
      success: true,
      creators: enriched,
      pagination: {
        total,
        page: p,
        limit: l,
        pages: Math.ceil(total / l),
      },
    });
  } catch (error) {
    console.error("listCreators error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

/* ─────────────────────────────────────────────────────────
   GET /api/creators/:id
   Single creator + reels + orders + earnings summary
   ───────────────────────────────────────────────────────── */
export const getCreatorById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid creator id." });
    }

    const creator = await Customer.findById(id)
      .select(
        "name email phone referralCode walletBalance totalEarned pendingEarnings payoutMethod addresses totalOrders totalSpent createdAt"
      )
      .lean();

    if (!creator) {
      return res.status(404).json({ success: false, message: "Creator not found." });
    }

    const [reels, referredOrders] = await Promise.all([
      Reels.find({ userId: id }).sort({ createdAt: -1 }).lean(),
      Order.find({ "referral.referrerId": id })
        .populate("user", "name email phone")
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    // Aggregate earnings from referred orders
    const totalCommission = referredOrders.reduce(
      (sum, o) => sum + (o.referral?.commissionEarned ?? 0),
      0
    );
    const creditedCommission = referredOrders
      .filter((o) => o.referral?.commissionCredited)
      .reduce((sum, o) => sum + (o.referral?.commissionEarned ?? 0), 0);
    const pendingCommission = totalCommission - creditedCommission;

    return res.status(200).json({
      success: true,
      creator: {
        ...creator,
        reelCount: reels.length,
        orderCount: referredOrders.length,
      },
      reels,
      orders: referredOrders,
      summary: {
        totalCommission,
        creditedCommission,
        pendingCommission,
      },
    });
  } catch (error) {
    console.error("getCreatorById error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};