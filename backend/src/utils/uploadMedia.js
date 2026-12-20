
import multer from "multer"
import path from "path"
import fs from "fs"
import crypto from "crypto"

const uploadRoot = path.resolve("uploads")

// Allowed MIME types
const allowedTypes = {
  image: [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
  ],

  video: [
    "video/mp4",
    "video/webm",
    "video/quicktime",
  ],

  both: [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "video/mp4",
    "video/webm",
    "video/quicktime",
  ],
}

// Allowed extensions
const extensions = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov",
}

// Sanitize original filename
function sanitizeFilename(filename) {
  return path
    .parse(filename)
    .name
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80) || "file"
}

// Reusable upload function
export function uploadMedia({
  folder = "common",
  type = "image",
  maxCount = 10,
  maxSize = 100,
  fieldName = "files",
} = {}) {

  // Validate folder name
  if (!/^[a-zA-Z0-9_-]+$/.test(folder)) {
    throw new Error("Invalid upload folder")
  }

  // Validate media type
  if (!allowedTypes[type]) {
    throw new Error("Invalid media type")
  }

  const uploadPath = path.join(uploadRoot, folder)

  // Create folder automatically
  fs.mkdirSync(uploadPath, { recursive: true })

  // Storage configuration
  const storage = multer.diskStorage({

    destination: (req, file, cb) => {
      cb(null, uploadPath)
    },

    filename: (req, file, cb) => {
      const ext = extensions[file.mimetype]

      if (!ext) {
        return cb(new Error("Unsupported file type"))
      }

      const timestamp = Date.now()
      const originalName = sanitizeFilename(file.originalname)

      // Timestamp + original filename + unique suffix + extension
      const uniqueName = `${timestamp}-${originalName}-${crypto.randomUUID()}${ext}`

      cb(null, uniqueName)
    },
  })

  // File validation
  const fileFilter = (req, file, cb) => {
    if (!allowedTypes[type].includes(file.mimetype)) {
      return cb(
        new Error(`Only ${type} files are allowed`),
        false
      )
    }

    cb(null, true)
  }

  // Multer configuration
  const upload = multer({
    storage,
    fileFilter,

    limits: {
      fileSize: maxSize * 1024 * 1024,
      files: maxCount,
    },
  })

  return upload.array(fieldName, maxCount)
}

// Return uploaded file details
export function getUploadedFiles(files = []) {
  return files.map((file) => ({
    filename: file.filename,
    originalName: file.originalname,

    path: `/uploads/${path.basename(path.dirname(file.path))}/${file.filename}`,

    mimetype: file.mimetype,
    size: file.size,
  }))
}


export const deleteStoredImage = async (imagePath) => {
  if (!imagePath || !imagePath.startsWith("/uploads/")) return

  const relativePath = imagePath.replace(/^\/uploads\//, "")
  const fullPath = path.resolve(uploadRoot, relativePath)

  // Prevent directory traversal
  if (!fullPath.startsWith(uploadRoot + path.sep)) return

  try {
    await fs.unlink(fullPath)
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error("Image deletion error:", error)
    }
  }
}
