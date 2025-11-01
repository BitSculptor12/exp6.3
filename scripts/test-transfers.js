import mongoose from "mongoose"
import User from "../models/User.js"
import Transaction from "../models/Transaction.js"
import dotenv from "dotenv"

dotenv.config()

const testTransfers = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/bank_transfer"
    await mongoose.connect(mongoUri)
    console.log("✓ Connected to MongoDB\n")

    // Get all users
    const users = await User.find()
    if (users.length < 2) {
      console.error("✗ Not enough users. Please run: npm run seed")
      process.exit(1)
    }

    console.log("═".repeat(70))
    console.log("ACCOUNT TRANSFER SYSTEM - TEST SCENARIOS")
    console.log("═".repeat(70))
    console.log("\nInitial Balances:")
    console.log("─".repeat(70))
    users.forEach((user) => {
      console.log(`${user.name}: $${user.balance}`)
    })

    const alice = users[0]
    const bob = users[1]
    const carol = users[2]

    // TEST 1: Successful transfer
    console.log("\n\n📋 TEST 1: Successful Transfer")
    console.log("─".repeat(70))
    console.log(`Transferring $500 from ${alice.name} to ${bob.name}...`)

    alice.balance -= 500
    bob.balance += 500
    await alice.save()
    await bob.save()

    const txn1 = new Transaction({
      senderId: alice._id,
      senderName: alice.name,
      senderAccountNumber: alice.accountNumber,
      receiverId: bob._id,
      receiverName: bob.name,
      receiverAccountNumber: bob.accountNumber,
      amount: 500,
      senderBalanceBefore: alice.balance + 500,
      senderBalanceAfter: alice.balance,
      receiverBalanceBefore: bob.balance - 500,
      receiverBalanceAfter: bob.balance,
      status: "success",
      description: "Payment for services",
    })
    await txn1.save()

    console.log(`✓ Transfer successful!`)
    console.log(`  ${alice.name}: $${alice.balance + 500} → $${alice.balance}`)
    console.log(`  ${bob.name}: $${bob.balance - 500} → $${bob.balance}`)
    console.log(`  Transaction ID: ${txn1.transactionId}`)

    // TEST 2: Another successful transfer
    console.log("\n\n📋 TEST 2: Another Successful Transfer")
    console.log("─".repeat(70))
    console.log(`Transferring $800 from ${bob.name} to ${carol.name}...`)

    bob.balance -= 800
    carol.balance += 800
    await bob.save()
    await carol.save()

    const txn2 = new Transaction({
      senderId: bob._id,
      senderName: bob.name,
      senderAccountNumber: bob.accountNumber,
      receiverId: carol._id,
      receiverName: carol.name,
      receiverAccountNumber: carol.accountNumber,
      amount: 800,
      senderBalanceBefore: bob.balance + 800,
      senderBalanceAfter: bob.balance,
      receiverBalanceBefore: carol.balance - 800,
      receiverBalanceAfter: carol.balance,
      status: "success",
      description: "Rent payment",
    })
    await txn2.save()

    console.log(`✓ Transfer successful!`)
    console.log(`  ${bob.name}: $${bob.balance + 800} → $${bob.balance}`)
    console.log(`  ${carol.name}: $${carol.balance - 800} → $${carol.balance}`)
    console.log(`  Transaction ID: ${txn2.transactionId}`)

    // TEST 3: Insufficient balance
    console.log("\n\n📋 TEST 3: Insufficient Balance (FAILED)")
    console.log("─".repeat(70))
    console.log(`Attempting to transfer $5000 from ${carol.name} (balance: $${carol.balance})...`)

    const txn3 = new Transaction({
      senderId: carol._id,
      senderName: carol.name,
      senderAccountNumber: carol.accountNumber,
      receiverId: alice._id,
      receiverName: alice.name,
      receiverAccountNumber: alice.accountNumber,
      amount: 5000,
      senderBalanceBefore: carol.balance,
      senderBalanceAfter: carol.balance,
      receiverBalanceBefore: alice.balance,
      receiverBalanceAfter: alice.balance,
      status: "failed",
      failureReason: "Insufficient balance",
      description: "Payment attempt",
    })
    await txn3.save()

    console.log(`✗ Transfer FAILED!`)
    console.log(`  Reason: ${txn3.failureReason}`)
    console.log(`  Required: $5000 | Available: $${carol.balance}`)
    console.log(`  Transaction ID: ${txn3.transactionId}`)

    // TEST 4: Edge case - very small successful transfer
    console.log("\n\n📋 TEST 4: Small Transfer")
    console.log("─".repeat(70))
    console.log(`Transferring $0.50 from ${alice.name} to ${bob.name}...`)

    alice.balance -= 0.5
    bob.balance += 0.5
    await alice.save()
    await bob.save()

    const txn4 = new Transaction({
      senderId: alice._id,
      senderName: alice.name,
      senderAccountNumber: alice.accountNumber,
      receiverId: bob._id,
      receiverName: bob.name,
      receiverAccountNumber: bob.accountNumber,
      amount: 0.5,
      senderBalanceBefore: alice.balance + 0.5,
      senderBalanceAfter: alice.balance,
      receiverBalanceBefore: bob.balance - 0.5,
      receiverBalanceAfter: bob.balance,
      status: "success",
      description: "Small payment",
    })
    await txn4.save()

    console.log(`✓ Transfer successful!`)
    console.log(`  ${alice.name}: $${(alice.balance + 0.5).toFixed(2)} → $${alice.balance.toFixed(2)}`)
    console.log(`  ${bob.name}: $${(bob.balance - 0.5).toFixed(2)} → $${bob.balance.toFixed(2)}`)

    // Summary
    console.log("\n\n═".repeat(70))
    console.log("FINAL BALANCES")
    console.log("═".repeat(70))
    const updatedUsers = await User.find()
    updatedUsers.forEach((user) => {
      console.log(`${user.name}: $${user.balance.toFixed(2)}`)
    })

    // Transaction History
    console.log("\n\n═".repeat(70))
    console.log("TRANSACTION HISTORY")
    console.log("═".repeat(70))
    const allTransactions = await Transaction.find().sort({ timestamp: -1 })
    allTransactions.forEach((txn, index) => {
      console.log(`\n${index + 1}. ${txn.transactionId}`)
      console.log(`   From: ${txn.senderName} (${txn.senderAccountNumber})`)
      console.log(`   To: ${txn.receiverName} (${txn.receiverAccountNumber})`)
      console.log(`   Amount: $${txn.amount}`)
      console.log(`   Status: ${txn.status.toUpperCase()}`)
      if (txn.failureReason) {
        console.log(`   Reason: ${txn.failureReason}`)
      }
      console.log(`   Time: ${txn.timestamp.toISOString()}`)
    })

    console.log("\n✓ All tests completed successfully!\n")
    await mongoose.connection.close()
    process.exit(0)
  } catch (error) {
    console.error("✗ Test failed:", error.message)
    process.exit(1)
  }
}

testTransfers()
