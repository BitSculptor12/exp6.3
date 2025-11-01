import express from "express"
import User from "../models/User.js"
import Transaction from "../models/Transaction.js"

const router = express.Router()

// Transfer money between accounts
router.post("/transfer", async (req, res, next) => {
  try {
    const { senderId, receiverId, amount, description } = req.body

    // Validation
    if (!senderId || !receiverId || !amount) {
      return res.status(400).json({
        success: false,
        message: "Sender ID, Receiver ID, and amount are required",
      })
    }

    if (amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Amount must be greater than 0",
      })
    }

    if (senderId === receiverId) {
      return res.status(400).json({
        success: false,
        message: "Cannot transfer to the same account",
      })
    }

    // STEP 1: Fetch sender account
    const sender = await User.findById(senderId)
    if (!sender) {
      return res.status(404).json({
        success: false,
        message: "Sender account not found",
      })
    }

    // STEP 2: Fetch receiver account
    const receiver = await User.findById(receiverId)
    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: "Receiver account not found",
      })
    }

    // STEP 3: Validate sender has sufficient balance
    if (sender.balance < amount) {
      // Create failed transaction record
      const failedTransaction = new Transaction({
        senderId: sender._id,
        senderName: sender.name,
        senderAccountNumber: sender.accountNumber,
        receiverId: receiver._id,
        receiverName: receiver.name,
        receiverAccountNumber: receiver.accountNumber,
        amount,
        senderBalanceBefore: sender.balance,
        senderBalanceAfter: sender.balance,
        receiverBalanceBefore: receiver.balance,
        receiverBalanceAfter: receiver.balance,
        status: "failed",
        failureReason: "Insufficient balance",
        description,
      })
      await failedTransaction.save()

      return res.status(400).json({
        success: false,
        message: `Insufficient balance. Required: $${amount}, Available: $${sender.balance}`,
        transaction: failedTransaction,
      })
    }

    // STEP 4: Update sender balance
    sender.balance -= amount
    const senderBalanceAfter = sender.balance
    await sender.save()

    // STEP 5: Update receiver balance
    receiver.balance += amount
    const receiverBalanceAfter = receiver.balance
    await receiver.save()

    // STEP 6: Create successful transaction record
    const transaction = new Transaction({
      senderId: sender._id,
      senderName: sender.name,
      senderAccountNumber: sender.accountNumber,
      receiverId: receiver._id,
      receiverName: receiver.name,
      receiverAccountNumber: receiver.accountNumber,
      amount,
      senderBalanceBefore: sender.balance + amount,
      senderBalanceAfter,
      receiverBalanceBefore: receiver.balance - amount,
      receiverBalanceAfter,
      status: "success",
      description,
    })
    await transaction.save()

    res.json({
      success: true,
      message: "Transfer completed successfully",
      transaction: {
        transactionId: transaction.transactionId,
        from: {
          name: sender.name,
          accountNumber: sender.accountNumber,
          balanceBefore: sender.balance + amount,
          balanceAfter: senderBalanceAfter,
        },
        to: {
          name: receiver.name,
          accountNumber: receiver.accountNumber,
          balanceBefore: receiver.balance - amount,
          balanceAfter: receiverBalanceAfter,
        },
        amount,
        timestamp: transaction.timestamp,
      },
    })
  } catch (error) {
    next(error)
  }
})

// Get transaction history
router.get("/history/:userId", async (req, res, next) => {
  try {
    const transactions = await Transaction.find({
      $or: [{ senderId: req.params.userId }, { receiverId: req.params.userId }],
    })
      .sort({ timestamp: -1 })
      .limit(50)

    res.json({
      success: true,
      message: `Found ${transactions.length} transactions`,
      data: transactions,
    })
  } catch (error) {
    next(error)
  }
})

// Get all transactions
router.get("/", async (req, res, next) => {
  try {
    const transactions = await Transaction.find().sort({ timestamp: -1 }).limit(100)
    res.json({
      success: true,
      message: `Found ${transactions.length} transactions`,
      data: transactions,
    })
  } catch (error) {
    next(error)
  }
})

export default router
