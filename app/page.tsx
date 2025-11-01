"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface Account {
  _id: string
  userId: string
  name: string
  balance: number
}

interface Transaction {
  _id: string
  senderId: string
  senderName: string
  recipientId: string
  recipientName: string
  amount: number
  timestamp: string
  status: string
}

export default function Home() {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [senderId, setSenderId] = useState("user1")
  const [recipientId, setRecipientId] = useState("user2")
  const [amount, setAmount] = useState("100")
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")
  const [initialized, setInitialized] = useState(false)

  useEffect(() => {
    fetchAccounts()
  }, [])

  const fetchAccounts = async () => {
    try {
      const res = await fetch("/api/accounts")
      const data = await res.json()
      setAccounts(data)
    } catch (error) {
      console.error("Error fetching accounts:", error)
    }
  }

  const fetchTransactions = async () => {
    try {
      const res = await fetch("/api/transactions")
      const data = await res.json()
      setTransactions(data)
    } catch (error) {
      console.error("Error fetching transactions:", error)
    }
  }

  const initializeSampleAccounts = async () => {
    try {
      setLoading(true)
      const res = await fetch("/api/accounts", { method: "POST" })
      const data = await res.json()

      if (res.ok) {
        setMessage("Sample accounts initialized successfully!")
        setInitialized(true)
        fetchAccounts()
        setTransactions([])
      } else {
        setMessage("Error: " + data.error)
      }
    } catch (error) {
      setMessage("Error initializing accounts")
    } finally {
      setLoading(false)
    }
  }

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage("")

    try {
      setLoading(true)

      const res = await fetch("/api/transfer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderId,
          recipientId,
          amount: Number.parseFloat(amount),
        }),
      })

      const data = await res.json()

      if (res.ok) {
        setMessage(`✓ ${data.message} (New sender balance: $${data.senderBalance})`)
        setAmount("")
        fetchAccounts()
        fetchTransactions()
      } else {
        setMessage(`✗ ${data.error}`)
      }
    } catch (error) {
      setMessage("Transfer failed. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-white mb-2">Account Transfer System</h1>
        <p className="text-slate-300 mb-8">
          Secure money transfer with application-level balance validation (no database transactions)
        </p>

        {/* Initialize Button */}
        {!initialized && (
          <Card className="mb-8 bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-slate-100">Getting Started</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-300 mb-4">Click below to initialize sample accounts for testing.</p>
              <Button onClick={initializeSampleAccounts} disabled={loading} className="bg-blue-600 hover:bg-blue-700">
                {loading ? "Initializing..." : "Initialize Sample Accounts"}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Accounts Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {accounts.map((account) => (
            <Card key={account._id} className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-100">{account.name}</CardTitle>
                <p className="text-sm text-slate-400">{account.userId}</p>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-green-400">${account.balance.toFixed(2)}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Transfer Form */}
        {initialized && (
          <Card className="mb-8 bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-slate-100">Transfer Money</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleTransfer} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">From</label>
                    <select
                      value={senderId}
                      onChange={(e) => setSenderId(e.target.value)}
                      className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded text-white"
                    >
                      {accounts.map((acc) => (
                        <option key={acc.userId} value={acc.userId}>
                          {acc.name} (${acc.balance})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">To</label>
                    <select
                      value={recipientId}
                      onChange={(e) => setRecipientId(e.target.value)}
                      className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded text-white"
                    >
                      {accounts.map((acc) => (
                        <option key={acc.userId} value={acc.userId}>
                          {acc.name} (${acc.balance})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Amount</label>
                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="100"
                      min="0.01"
                      step="0.01"
                      className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded text-white"
                    />
                  </div>
                </div>

                <Button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700">
                  {loading ? "Processing..." : "Transfer Money"}
                </Button>
              </form>

              {message && (
                <div
                  className={`mt-4 p-4 rounded ${
                    message.startsWith("✓")
                      ? "bg-green-900 text-green-100 border border-green-700"
                      : "bg-red-900 text-red-100 border border-red-700"
                  }`}
                >
                  {message}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Transactions Section */}
        {transactions.length > 0 && (
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-slate-100">Transaction History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {transactions.map((tx) => (
                  <div
                    key={tx._id}
                    className="flex justify-between items-center p-4 bg-slate-700 rounded border border-slate-600"
                  >
                    <div>
                      <p className="text-white font-medium">
                        {tx.senderName} → {tx.recipientName}
                      </p>
                      <p className="text-sm text-slate-400">{new Date(tx.timestamp).toLocaleString()}</p>
                    </div>
                    <p className="text-lg font-bold text-green-400">${tx.amount.toFixed(2)}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  )
}
