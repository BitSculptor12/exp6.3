import { type NextRequest, NextResponse } from "next/server"
import { getDb } from "@/lib/mongodb"

// GET all accounts
export async function GET() {
  try {
    const db = await getDb()
    const accounts = await db.collection("accounts").find({}).toArray()
    return NextResponse.json(accounts)
  } catch (error) {
    console.error("Error fetching accounts:", error)
    return NextResponse.json({ error: "Failed to fetch accounts" }, { status: 500 })
  }
}

// POST - Initialize sample accounts
export async function POST(request: NextRequest) {
  try {
    const db = await getDb()
    const accountsCollection = db.collection("accounts")

    // Clear existing accounts
    await accountsCollection.deleteMany({})

    // Create sample accounts
    const sampleAccounts = [
      { userId: "user1", name: "Alice Johnson", balance: 5000 },
      { userId: "user2", name: "Bob Smith", balance: 3000 },
      { userId: "user3", name: "Charlie Brown", balance: 2500 },
    ]

    const result = await accountsCollection.insertMany(sampleAccounts)

    return NextResponse.json({ message: "Sample accounts created", ids: result.insertedIds }, { status: 201 })
  } catch (error) {
    console.error("Error creating accounts:", error)
    return NextResponse.json({ error: "Failed to create accounts" }, { status: 500 })
  }
}
