
import mongoose from "mongoose"
import bcrypt from "bcryptjs"
import fs from "fs/promises"
import path from "path"

import User from "../models/userModel.js"
import { getUploadedFiles, deleteStoredImage } from "../utils/uploadMedia.js"
import { hash, success } from "zod"
import jwt from "jsonwebtoken";
import { ROLE_PERMISSIONS } from "../config/permissions.js"

// --------------------------------------
// Helpers
// --------------------------------------

const uploadRoot = path.resolve("uploads")

const validRoles = ["super_admin", "admin", "sales_person"]
const validStatuses = ["active", "inactive"]


const normalizeEmail = (email) =>
  email?.trim().toLowerCase()

const normalizePhone = (phone) =>
  phone?.trim() || null

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

const isValidId = (id) => mongoose.isValidObjectId(id)

// Delete newly uploaded files if something goes wrong
const cleanupRequestFiles = async (req) => {
  if (!req.files?.length) return

  await Promise.allSettled(
    req.files.map((file) => fs.unlink(file.path))
  )
}

// Safely delete an existing uploaded image


// Standard user response
const userResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  image: user.image,
  role: user.role,
  status: user.status,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
})

// Validate role and status
const validateRoleStatus = (role, status) => {
  if (role && !validRoles.includes(role)) return false
  if (status && !validStatuses.includes(status)) return false
  return true
}

// --------------------------------------
// ADD USER
// --------------------------------------

export const addUser = async (req, res) => {
  try {
    const {
      email,
      phone,
      password,
      name,
      role,
      status,
    } = req.body

    if (!email?.trim() || !password || !name?.trim()) {
      await cleanupRequestFiles(req)

      return res.status(400).json({
        success: false,
        message: "Name, email and password are required.",
      })
    }

    if (password.length < 8) {
      await cleanupRequestFiles(req)

      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters.",
      })
    }

    if (!validateRoleStatus(role, status)) {
      await cleanupRequestFiles(req)

      return res.status(400).json({
        success: false,
        message: "Invalid role or status.",
      })
    }

    const normalizedEmail = normalizeEmail(email)
    const normalizedPhone = normalizePhone(phone)

    const existingUser = await User.findOne({
      $or: [
        { email: normalizedEmail },
        ...(normalizedPhone ? [{ phone: normalizedPhone }] : []),
      ],
    })

    if (existingUser) {
      await cleanupRequestFiles(req)

      return res.status(409).json({
        success: false,
        message:
          existingUser.email === normalizedEmail
            ? "Email already exists."
            : "Phone number already exists.",
      })
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    const uploadedFiles = getUploadedFiles(req.files)
    const image = uploadedFiles[0]?.path || ""

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: normalizedPhone,
      password: hashedPassword,
      image,
      role: role || "salesperson",
      status: status || "active",
    })

    return res.status(201).json({
      success: true,
      message: "User added successfully",
      data: userResponse(user),
    })

  } catch (error) {
    await cleanupRequestFiles(req)

    console.error("Add user error:", error)

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email or phone number already exists.",
      })
    }

    return res.status(400).json({
      success: false,
      message: error.message,
    })
  }
}

// --------------------------------------
// GET USER BY ID
// --------------------------------------

export const getUserById = async (req, res) => {
  try {
    const { id } = req.params

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      })
    }

    const user = await User.findById(id).select("-password")

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      })
    }

    return res.status(200).json({
      success: true,
      data: userResponse(user),
    })

  } catch (error) {
    console.error("Get user error:", error)

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    })
  }
}

// --------------------------------------
// UPDATE USER
// --------------------------------------

export const updateUser = async (req, res) => {
  let oldImage = ""

  try {
    const { id } = req.params

    const {
      email,
      phone,
      password,
      name,
      role,
      status,
    } = req.body

    if (!isValidId(id)) {
      await cleanupRequestFiles(req)

      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      })
    }

    const user = await User.findById(id)

    if (!user) {
      await cleanupRequestFiles(req)

      return res.status(404).json({
        success: false,
        message: "User not found.",
      })
    }

    if (!validateRoleStatus(role, status)) {
      await cleanupRequestFiles(req)

      return res.status(400).json({
        success: false,
        message: "Invalid role or status.",
      })
    }

    // Normalize fields
    const normalizedEmail = email !== undefined
      ? normalizeEmail(email)
      : undefined

    const normalizedPhone = phone !== undefined
      ? normalizePhone(phone)
      : undefined

    // Check duplicate email
    if (normalizedEmail && normalizedEmail !== user.email) {
      const existingEmail = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: id },
      })

      if (existingEmail) {
        await cleanupRequestFiles(req)

        return res.status(409).json({
          success: false,
          message: "Email already exists.",
        })
      }
    }

    // Check duplicate phone
    if (
      normalizedPhone &&
      normalizedPhone !== user.phone
    ) {
      const existingPhone = await User.findOne({
        phone: normalizedPhone,
        _id: { $ne: id },
      })

      if (existingPhone) {
        await cleanupRequestFiles(req)

        return res.status(409).json({
          success: false,
          message: "Phone number already exists.",
        })
      }
    }

    // Update basic fields
    if (normalizedEmail !== undefined) {
      if (!normalizedEmail) {
        await cleanupRequestFiles(req)

        return res.status(400).json({
          success: false,
          message: "Email cannot be empty.",
        })
      }

      user.email = normalizedEmail
    }

    if (normalizedPhone !== undefined) {
      user.phone = normalizedPhone
    }

    if (name !== undefined) {
      if (!name.trim()) {
        await cleanupRequestFiles(req)

        return res.status(400).json({
          success: false,
          message: "Name cannot be empty.",
        })
      }

      user.name = name.trim()
    }

    if (role !== undefined) user.role = role
    if (status !== undefined) user.status = status

    // Update password only when provided
    if (password) {
      if (password.length < 8) {
        await cleanupRequestFiles(req)

        return res.status(400).json({
          success: false,
          message: "Password must be at least 8 characters.",
        })
      }

      user.password = await bcrypt.hash(password, 12)
    }

    // Update profile image
    const uploadedFiles = getUploadedFiles(req.files)

    if (uploadedFiles.length > 0) {
      oldImage = user.image
      user.image = uploadedFiles[0].path
    }

    await user.save()

    // Delete old image only after successful database update
    if (oldImage) {
      await deleteStoredImage(oldImage)
    }

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: userResponse(user),
    })

  } catch (error) {
    await cleanupRequestFiles(req)

    console.error("Update user error:", error)

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email or phone number already exists.",
      })
    }

    return res.status(400).json({
      success: false,
      message: error.message,
    })
  }
}

// --------------------------------------
// DELETE USER
// --------------------------------------

export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      })
    }

    const user = await User.findById(id)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      })
    }

    const image = user.image

    await User.findByIdAndDelete(id)

    // Remove profile image after successful deletion
    await deleteStoredImage(image)

    return res.status(200).json({
      success: true,
      message: "User deleted successfully.",
    })

  } catch (error) {
    console.error("Delete user error:", error)

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    })
  }
}

// --------------------------------------
// GET ALL USERS
// --------------------------------------

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 })
      .lean()

    return res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    })

  } catch (error) {
    console.error("Get all users error:", error)

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    })
  }
}

// --------------------------------------
// GET USER BY EMAIL
// --------------------------------------

export const getUserByEmail = async (req, res) => {
  try {
    const email = normalizeEmail(req.params.email)

    const user = await User.findOne({ email })
      .select("-password")
      .lean()

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      })
    }

    return res.status(200).json({
      success: true,
      data: user,
    })

  } catch (error) {
    console.error("Get user by email error:", error)

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    })
  }
}

// --------------------------------------
// GET USER BY PHONE
// --------------------------------------

export const getUserByPhone = async (req, res) => {
  try {
    const phone = normalizePhone(req.params.phone)

    const user = await User.findOne({ phone })
      .select("-password")
      .lean()

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      })
    }

    return res.status(200).json({
      success: true,
      data: user,
    })

  } catch (error) {
    console.error("Get user by phone error:", error)

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    })
  }
}

// --------------------------------------
// GET USERS BY ROLE
// --------------------------------------

export const getUsersByRole = async (req, res) => {
  try {
    const { role } = req.params

    if (!validRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user role.",
      })
    }

    const users = await User.find({ role })
      .select("-password")
      .sort({ createdAt: -1 })
      .lean()

    return res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    })

  } catch (error) {
    console.error("Get users by role error:", error)

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    })
  }
}

// --------------------------------------
// FILTER + SEARCH + PAGINATION
// --------------------------------------

export const getUsersByfilter = async (req, res) => {
  try {
    const {
      role,
      status,
      searchTerm,
      limit = 100,
      skip = 0,
    } = req.query

    const filter = {}

    // Role filter
    if (role) {
      if (!validRoles.includes(role)) {
        return res.status(400).json({
          success: false,
          message: "Invalid user role.",
        })
      }

      filter.role = role
    }

    // Status filter
    if (status) {
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid user status.",
        })
      }

      filter.status = status
    }

    // Search by name, email or phone
    if (searchTerm?.trim()) {
      const search = escapeRegex(searchTerm.trim())

      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ]
    }

    // Pagination
    const pageLimit = Math.min(
      Math.max(parseInt(limit, 10) || 10, 1),
      100
    )

    const pageSkip = Math.max(
      parseInt(skip, 10) || 0,
      0
    )

    const [users, total] = await Promise.all([
      User.find(filter)
        .select("-password")
        .sort({ createdAt: -1 })
        .limit(pageLimit)
        .skip(pageSkip)
        .lean(),

      User.countDocuments(filter),
    ])

    return res.status(200).json({
      success: true,
      count: users.length,
      total,
      limit: pageLimit,
      skip: pageSkip,
      data: users,
    })

  } catch (error) {
    console.error("Get users by filter error:", error)

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    })
  }
}

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // 2. Find user
    const user = await User.findOne({ email }).select("+password");

    // 3. Same generic response for "no user" and "wrong password"
    //    to prevent user enumeration
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // console.log(password, user.password, user.email)

    // 4. Compare password with bcrypt (NOT jwt.verify)
    const isMatch = await bcrypt.compare(password, user.password);

    
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const userData = user.toObject();

    // 5. Issue a JWT for authenticated sessions
    const token = jwt.sign(
      { 
        ...userData
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.cookie("token", token, {
      httpOnly: true,                       // not accessible via JS (XSS protection)
      secure: process.env.NODE_ENV === "production", // HTTPS only in prod
      sameSite: "strict",                   // CSRF protection
      maxAge: 7 * 24 * 60 * 60 * 1000,      // 7 days in ms (match JWT expiry)
      path: "/",
    });

    // 6. Return success
    return res.status(200).json({
      success: true,
      data: {
        ...userData,
        permissons : ROLE_PERMISSIONS[user.role]
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


export const logout = () => {

    try{
      res.clearCookie("token");
      return res.status(200).json({
          success: true,
          message: "Logout successful",
        });

    }catch(err){
        // console.error("Logout error:", err);
        return res.status(500).json({
          success: false,
          message: "Internal server error",
        });
    }

}


// controllers/authController.js
export const getMe = async (req, res) => {
  try {
    // console.log(req.user);
    // req.userId set by the `protect` middleware
    const user = await User.findById(req.user._id).select("-password");
    if (!user) {
      return res.status(401).json({ success: false, message: "Not authenticated" });
    }
    const userData = user.toObject();
    return res.status(200).json({
      success: true,
      data: {
        ...userData,
        permissions: ROLE_PERMISSIONS[user.role],
      },
    });
  } catch (err) {
    console.error("getMe error:", err);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};