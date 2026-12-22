import "dotenv/config"
import express from "express"
import cors from "cors"
import helmet from "helmet"
import morgan from "morgan"
import path from "path"
import { fileURLToPath } from "url"
import rateLimit from "express-rate-limit"
import cron from "node-cron";
import cookieParser from "cookie-parser";

import { connectDB } from "./config/db.js"
import authRoutes from "./routes/authRoutes.js"
import userRoutes from "./routes/userRoutes.js"
import productRoutes from "./routes/productRoutes.js"
import categoryRoutes from "./routes/categoriesRoutes.js"
import uploadRoutes from "./routes/uploadRoutes.js"
import subcategoryRoutes from "./routes/subcategoriesRoutes.js"
import { errorHandler, notFound } from "./middleware/errorHandler.js"
import customerRoutes from "./routes/customerRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import reelRoutes from "./routes/reelRoutes.js";
import productVideoRoutes from "./routes/productVideoRoutes.js";
import { creditDueCommissions } from "./controllers/orderController.js";
import creatorRoutes from "./routes/creatorRoutes.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()

// ✅ Trust Railway's proxy so secure cookies work
app.set("trust proxy", 1);

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }))

// ✅ Correct CORS origin array
const allowedOrigins = [
  ...(process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(",").map((o) => o.trim())
    : []),
  "http://localhost:3000",
  "http://localhost:5173",
  "https://dsprimecart.vercel.app",
].filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
)

// ✅ Single express.json with rawBody capture (needed for Razorpay webhook)
app.use(
  express.json({
    limit: "10mb",
    verify: (req, res, buf) => {
      req.rawBody = buf;
    },
  })
)

app.use(morgan("dev"))
app.use(cookieParser());

app.use(
  "/api/auth",
  rateLimit({ windowMs: 15 * 60 * 1000, max: 50 }),
  authRoutes
)

app.use("/api/users", userRoutes)
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes)
app.use("/api/upload", uploadRoutes)
app.use("/api/subcategories", subcategoryRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/reels", reelRoutes);
app.use("/api/product-videos", productVideoRoutes);
app.use("/api/creators", creatorRoutes);

cron.schedule("0 * * * *", async () => {
  try {
    const result = await creditDueCommissions();
    console.log("[cron] Commission credit:", result);
  } catch (err) {
    console.error("[cron] Commission credit failed:", err);
  }
});

app.use(
  "/uploads",
  express.static(path.join(__dirname, "..", process.env.UPLOAD_DIR || "uploads"))
)

app.get("/api/health", (_req, res) =>
  res.json({ ok: true, uptime: process.uptime() })
)

app.use(notFound)
app.use(errorHandler)

const PORT = process.env.PORT || 5000
connectDB().then(() => {
  app.listen(PORT, () =>
    console.log(`🚀 API listening on http://localhost:${PORT}`)
  )
})