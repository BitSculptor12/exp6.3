import { type NextRequest, NextResponse } from "next/server"
import { getDb } from "@/lib/mongodb"

interface TransferRequest {
  senderId: string
  recipientId: string
  amount: number
}

export async function POST(request: NextRequest) {
  try {
    const body: TransferRequest = await request.json()
    const { senderId, recipientId, amount } = body

    if (!senderId || !recipientId || !amount) {
      return NextResponse.json({ error: "Missing required fields: senderId, recipientId, amount" }, { status: 400 })
    }

    if (amount <= 0) {
      return NextResponse.json({ error: "Amount must be greater than 0" }, { status: 400 })
    }

    if (senderId === recipientId) {
      return NextResponse.json({ error: "Cannot transfer to the same account" }, { status: 400 })
    }

    const db = await getDb()
    const accountsCollection = db.collection("accounts")
    const transactionsCollection = db.collection("transactions")

    const senderAccount = await accountsCollection.findOne({ userId: senderId })

    if (!senderAccount) {
      return NextResponse.json({ error: `Sender account '${senderId}' not found` }, { status: 404 })
    }

    if (senderAccount.balance < amount) {
      return NextResponse.json(
        {
          error: `Insufficient balance. Current balance: $${senderAccount.balance}, Required: $${amount}`,
          currentBalance: senderAccount.balance,
          requiredAmount: amount,
        },
        { status: 400 },
      )
    }

    const recipientAccount = await accountsCollection.findOne({
      userId: recipientId,
    })

    if (!recipientAccount) {
      return NextResponse.json({ error: `Recipient account '${recipientId}' not found` }, { status: 404 })
    }

    const senderUpdateResult = await accountsCollection.updateOne({ userId: senderId }, { $inc: { balance: -amount } })

    if (senderUpdateResult.matchedCount === 0) {
      return NextResponse.json({ error: "Failed to update sender account" }, { status: 500 })
    }

    const recipientUpdateResult = await accountsCollection.updateOne(
      { userId: recipientId },
      { $inc: { balance: amount } },
    )

    if (recipientUpdateResult.matchedCount === 0) {
      await accountsCollection.updateOne({ userId: senderId }, { $inc: { balance: amount } })

      return NextResponse.json({ error: "Failed to update recipient account. Transfer rolled back." }, { status: 500 })
    }

    const transaction = {
      senderId,
      senderName: senderAccount.name,
      recipientId,
      recipientName: recipientAccount.name,
      amount,
      timestamp: new Date(),
      status: "completed",
    }

    await transactionsCollection.insertOne(transaction)

    const updatedSender = await accountsCollection.findOne({ userId: senderId })
    const updatedRecipient = await accountsCollection.findOne({
      userId: recipientId,
    })

    return NextResponse.json(
      {
        success: true,
        message: `Transfer of $${amount} completed successfully`,
        transaction: {
          ...transaction,
          _id: transaction._id,
        },
        senderBalance: updatedSender?.balance,
        recipientBalance: updatedRecipient?.balance,
      },
      { status: 200 },
    )
  } catch (error) {
    console.error("Transfer error:", error)
    return NextResponse.json({ error: "Transfer failed. Please try again." }, { status: 500 })
  }
}
