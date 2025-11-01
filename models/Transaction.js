import mongoose from "mongoose"

const transactionSchema = new mongoose.Schema(
  {
    transactionId: {
      type: String,
      unique: true,
      default: () => `TXN-${Date.now()}-${Math.random().toString(36).substring(7)}`,
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Sender ID is required"],
    },
    senderName: String,
    senderAccountNumber: String,
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Receiver ID is required"],
    },
    receiverName: String,
    receiverAccountNumber: String,
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [0.01, "Amount must be greater than 0"],
    },
    senderBalanceBefore: Number,
    senderBalanceAfter: Number,
    receiverBalanceBefore: Number,
    receiverBalanceAfter: Number,
    status: {
      type: String,
      enum: ["success", "failed"],
      default: "success",
    },
    failureReason: String,
    description: String,
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true },
)

// Index for queries
transactionSchema.index({ senderId: 1 })
transactionSchema.index({ receiverId: 1 })
transactionSchema.index({ timestamp: -1 })

export default mongoose.model("Transaction", transactionSchema)
