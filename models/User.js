import mongoose from "mongoose"

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please provide a name"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Please provide an email"],
      unique: true,
      lowercase: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, "Please provide a valid email"],
    },
    accountNumber: {
      type: String,
      required: true,
      unique: true,
      default: () => Math.random().toString(36).substring(2, 15),
    },
    balance: {
      type: Number,
      required: [true, "Please provide initial balance"],
      min: [0, "Balance cannot be negative"],
      default: 0,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true },
)

// Index for faster queries
userSchema.index({ email: 1 })
userSchema.index({ accountNumber: 1 })

export default mongoose.model("User", userSchema)
