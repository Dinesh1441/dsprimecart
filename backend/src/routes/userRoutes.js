
import express from "express"

import {
  addUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getUserByEmail,
  getUserByPhone,
  getUsersByRole,
  getUsersByfilter,
  login,
  logout,
  getMe
} from "../controllers/userController.js"

import { uploadMedia } from "../utils/uploadMedia.js"
import { requireAuth } from "../middleware/authMiddleware.js"
import { requirePermission } from "../middleware/authorizeMiddleware.js"

const router = express.Router()

// List and filter
router.get("/", getUsersByfilter)
router.get("/all", getAllUsers)
router.post("/login", login)
router.get("/logout", logout)

// Search
router.get("/email/:email", getUserByEmail)
router.get("/phone/:phone", getUserByPhone)
router.get("/role/:role", getUsersByRole)

// CRUD
router.post(
  "/",
  requireAuth,
  requirePermission('users:read'),
  uploadMedia({
    folder: "users",
    type: "image",
    maxCount: 1,
    maxSize: 5,
  }),
  addUser
)

router.get("/me", requireAuth, getMe);

router.get("/:id", requireAuth, getUserById)

router.put(
  "/:id",
  uploadMedia({
    folder: "users",
    type: "image",
    maxCount: 1,
    maxSize: 5,
  }),
  updateUser
)

router.delete("/:id", deleteUser)

export default router
