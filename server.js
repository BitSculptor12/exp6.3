import express from "express"
import mongoose from "mongoose"
import cors from "cors"
import dotenv from "dotenv"

dotenv.config()

const app = express()

// Middleware
app.use(cors())
app.use(express.json())

// MongoDB Connection
const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/bank_transfer"
    await mongoose.connect(mongoUri)
    console.log("✓ MongoDB connected successfully")
  } catch (error) {
    console.error("✗ MongoDB connection failed:", error.message)
    process.exit(1)
  }
}

// Connect to database
connectDB()

// Import routes
import userRoutes from "./routes/users.js"
import transferRoutes from "./routes/transfers.js"

// API Routes
app.use("/api/users", userRoutes)
app.use("/api/transfers", transferRoutes)

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "Server is running", timestamp: new Date().toISOString() })
})

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Error:", err.message)
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal server error",
    error: process.env.NODE_ENV === "development" ? err : {},
  })
})

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Endpoint not found" })
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`)
  console.log(`📚 API Documentation available at http://localhost:${PORT}/api\n`)
})
