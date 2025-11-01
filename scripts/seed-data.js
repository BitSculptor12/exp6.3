import mongoose from "mongoose"
import User from "../models/User.js"
import Transaction from "../models/Transaction.js"
import dotenv from "dotenv"

dotenv.config()

const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/bank_transfer"
    await mongoose.connect(mongoUri)
    console.log("✓ Connected to MongoDB")

    // Clear existing data
    await User.deleteMany({})
    await Transaction.deleteMany({})
    console.log("✓ Cleared existing data")

    // Create sample users
    const users = await User.create([
      {
        name: "Alice Johnson",
        email: "alice@example.com",
        balance: 5000,
      },
      {
        name: "Bob Smith",
        email: "bob@example.com",
        balance: 3000,
      },
      {
        name: "Carol White",
        email: "carol@example.com",
        balance: 2000,
      },
      {
        name: "David Brown",
        email: "david@example.com",
        balance: 1500,
      },
    ])

    console.log("✓ Created 4 sample users:")
    users.forEach((user) => {
      console.log(`  - ${user.name} (${user.email}): $${user.balance} | Account: ${user.accountNumber}`)
    })

    console.log("\n✓ Database seeded successfully!")
    console.log("\nSample Users for Testing:")
    console.log("─".repeat(70))
    users.forEach((user) => {
      console.log(`ID: ${user._id}`)
      console.log(`Name: ${user.name}`)
      console.log(`Email: ${user.email}`)
      console.log(`Account Number: ${user.accountNumber}`)
      console.log(`Balance: $${user.balance}\n`)
    })

    await mongoose.connection.close()
    process.exit(0)
  } catch (error) {
    console.error("✗ Seeding failed:", error.message)
    process.exit(1)
  }
}

seedDatabase()
