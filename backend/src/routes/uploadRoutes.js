import express from "express"
import multer from "multer"
import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"
import crypto from "crypto"
import { requireAuth } from "../middleware/authMiddleware.js"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const uploadDir = path.join(
  __dirname,
  "..",
  "..",
  process.env.UPLOAD_DIR || "uploads"
)
fs.mkdirSync(uploadDir, { recursive: true })

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase()
    const name = crypto.randomBytes(16).toString("hex")
    cb(null, `${name}${ext}`)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (/^image\/(jpe?g|png|webp|gif|avif)$/.test(file.mimetype)) cb(null, true)
    else cb(new Error("Only image files allowed"))
  },
})

const router = express.Router()

router.post("/", requireAuth, upload.single("file"), (req, res) => {
  if (!req.file) return res.status(400).json({ message: "No file uploaded" })
  const url = `${process.env.PUBLIC_URL || ""}/uploads/${req.file.filename}`
  res.status(201).json({ url, filename: req.file.filename })
})

router.post("/multiple", requireAuth, upload.array("files", 10), (req, res) => {
  const files = (req.files || []).map((f) => ({
    url: `${process.env.PUBLIC_URL || ""}/uploads/${f.filename}`,
    filename: f.filename,
  }))
  res.status(201).json({ files })
})

export default router