import express from "express"
import jwt from "jsonwebtoken"
import User from "../models/userModel.js"
import { loginSchema } from "../validators/authSchema.js"
import { requireAuth } from "../middleware/authMiddleware.js"

const router = express.Router()
 
router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = loginSchema.parse(req.body)
    const user = await User.findOne({ email })
    if (!user) return res.status(401).json({ message: "Invalid credentials" })

    const ok = await user.comparePassword(password)
    if (!ok) return res.status(401).json({ message: "Invalid credentials" })

    const token = jwt.sign(
      { sub: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    )

    res.json({
      token,
      user: { id: user._id, email: user.email, name: user.name, role: user.role },
    })
  } catch (err) {
    next(err)
  }
})

router.get("/me", requireAuth, async (req, res) => {
  const user = await User.findById(req.user.sub).select("-password")
  res.json(user)
})

export default router