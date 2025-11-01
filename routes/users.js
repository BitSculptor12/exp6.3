import express from "express"
import User from "../models/User.js"

const router = express.Router()

// Get all users
router.get("/", async (req, res, next) => {
  try {
    const users = await User.find().select("-__v").sort({ createdAt: -1 })
    res.json({
      success: true,
      message: `Found ${users.length} users`,
      data: users,
    })
  } catch (error) {
    next(error)
  }
})

// Get user by ID
router.get("/:id", async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" })
    }
    res.json({ success: true, data: user })
  } catch (error) {
    next(error)
  }
})

// Create new user
router.post("/", async (req, res, next) => {
  try {
    const { name, email, balance } = req.body

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required",
      })
    }

    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      })
    }

    const user = new User({ name, email, balance: balance || 1000 })
    await user.save()

    res.status(201).json({
      success: true,
      message: "User created successfully",
      data: user,
    })
  } catch (error) {
    if (error.code === 11000) {
      error.message = "Email or account number already exists"
      error.status = 409
    }
    next(error)
  }
})

export default router
