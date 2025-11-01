import { MongoClient, type Db } from "mongodb"

let cachedClient: MongoClient | null = null
let cachedDb: Db | null = null

const MONGODB_URI = "mongodb+srv://demo:demo@cluster0.mongodb.net/transfer_system"

export async function connectToDatabase() {
  if (cachedClient && cachedDb) {
    return { client: cachedClient, db: cachedDb }
  }

  try {
    const client = new MongoClient(MONGODB_URI)
    await client.connect()

    const db = client.db("transfer_system")

    // Create collections if they don't exist
    const collections = await db.listCollections().toArray()
    const collectionNames = collections.map((c) => c.name)

    if (!collectionNames.includes("accounts")) {
      await db.createCollection("accounts")
      await db.collection("accounts").createIndex({ userId: 1 }, { unique: true })
    }

    if (!collectionNames.includes("transactions")) {
      await db.createCollection("transactions")
      await db.collection("transactions").createIndex({ timestamp: -1 })
    }

    cachedClient = client
    cachedDb = db

    return { client, db }
  } catch (error) {
    console.error("MongoDB connection error:", error)
    throw error
  }
}

export async function getDb() {
  const { db } = await connectToDatabase()
  return db
}
