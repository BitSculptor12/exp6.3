# Account Transfer System with Balance Validation

A secure Node.js and Express.js application demonstrating a bank account transfer system with MongoDB. This project showcases how to implement dependent multi-document updates with proper validation, error handling, and transaction logging without using database-level transactions.

## 🎯 Key Concepts

- **Balance Validation**: Checks if sender has sufficient funds before processing transfers
- **Sequential Updates**: First updates sender, then receiver to maintain consistency
- **Transaction Logging**: Records both successful and failed transfers
- **Error Handling**: Comprehensive error messages and validation
- **Application-Level Logic**: Demonstrates business logic validation instead of database transactions

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- MongoDB (local or Atlas)

### Installation

\`\`\`bash
npm install
\`\`\`

### Setup

1. **Create .env file** (copy from .env.example):
\`\`\`bash
cp .env.example .env
\`\`\`

2. **Update MONGODB_URI** if using a remote database

3. **Seed sample data**:
\`\`\`bash
npm run seed
\`\`\`

4. **Start the server**:
\`\`\`bash
npm start
\`\`\`

The server runs on `http://localhost:3000`

## 📚 API Endpoints

### Users

#### Get all users
\`\`\`
GET /api/users
\`\`\`

#### Get specific user
\`\`\`
GET /api/users/:id
\`\`\`

#### Create new user
\`\`\`
POST /api/users
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "balance": 5000
}
\`\`\`

### Transfers

#### Transfer money
\`\`\`
POST /api/transfers/transfer
Content-Type: application/json

{
  "senderId": "user_id_1",
  "receiverId": "user_id_2",
  "amount": 500,
  "description": "Payment for services"
}
\`\`\`

**Response (Success):**
\`\`\`json
{
  "success": true,
  "message": "Transfer completed successfully",
  "transaction": {
    "transactionId": "TXN-1699564800000-abc123",
    "from": {
      "name": "Alice Johnson",
      "accountNumber": "0.123456789",
      "balanceBefore": 5000,
      "balanceAfter": 4500
    },
    "to": {
      "name": "Bob Smith",
      "accountNumber": "0.987654321",
      "balanceBefore": 3000,
      "balanceAfter": 3500
    },
    "amount": 500,
    "timestamp": "2024-11-10T12:34:56.789Z"
  }
}
\`\`\`

**Response (Insufficient Balance):**
\`\`\`json
{
  "success": false,
  "message": "Insufficient balance. Required: $5000, Available: $2000",
  "transaction": {
    "status": "failed",
    "failureReason": "Insufficient balance"
  }
}
\`\`\`

#### Get user transaction history
\`\`\`
GET /api/transfers/history/:userId
\`\`\`

#### Get all transactions
\`\`\`
GET /api/transfers
\`\`\`

## 🧪 Testing

Run the test suite with various scenarios:

\`\`\`bash
npm test
\`\`\`

### Test Scenarios

1. **Successful Transfer**: Alice sends $500 to Bob
2. **Another Transfer**: Bob sends $800 to Carol
3. **Insufficient Balance**: Carol attempts to send $5000 (fails - insufficient balance)
4. **Small Transfer**: Alice sends $0.50 to Bob

## 📊 Database Schema

### Users Collection
\`\`\`javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  accountNumber: String (unique),
  balance: Number,
  createdAt: Date,
  updatedAt: Date
}
\`\`\`

### Transactions Collection
\`\`\`javascript
{
  _id: ObjectId,
  transactionId: String (unique),
  senderId: ObjectId (ref: User),
  senderName: String,
  senderAccountNumber: String,
  receiverId: ObjectId (ref: User),
  receiverName: String,
  receiverAccountNumber: String,
  amount: Number,
  senderBalanceBefore: Number,
  senderBalanceAfter: Number,
  receiverBalanceBefore: Number,
  receiverBalanceAfter: Number,
  status: String (success | failed),
  failureReason: String,
  description: String,
  timestamp: Date,
  createdAt: Date,
  updatedAt: Date
}
\`\`\`

## 🔐 Validation & Error Handling

### Validations
- Sender and receiver must exist
- Amount must be > 0
- Sender cannot transfer to themselves
- Sender balance must be sufficient
- Email must be unique and valid format

### Error Codes
- **400**: Bad request (missing fields, invalid amount, insufficient balance)
- **404**: User not found
- **409**: Conflict (email already exists)
- **500**: Server error

## 💡 How It Works

### Transfer Process

1. **Fetch Sender**: Retrieve sender account from database
2. **Validate Sender**: Check if sender exists
3. **Fetch Receiver**: Retrieve receiver account from database
4. **Validate Receiver**: Check if receiver exists
5. **Check Balance**: Verify sender has sufficient balance
   - If insufficient: Create failed transaction record and return error
6. **Update Sender**: Deduct amount from sender's balance
7. **Update Receiver**: Add amount to receiver's balance
8. **Log Transaction**: Create successful transaction record

### Why No Database Transactions?

This implementation demonstrates application-level logic without database transactions:
- Validation happens before any updates
- Balance check prevents invalid transfers
- Sequential updates ensure consistency
- Transaction log provides audit trail
- Suitable for educational purposes and simple scenarios

## 🛠 Development

### Watch mode
\`\`\`bash
npm run dev
\`\`\`

### Reseed database
\`\`\`bash
npm run seed
\`\`\`

## 📝 Project Structure

\`\`\`
├── server.js                 # Express app setup
├── models/
│   ├── User.js              # User schema
│   └── Transaction.js       # Transaction schema
├── routes/
│   ├── users.js            # User endpoints
│   └── transfers.js        # Transfer endpoints
├── scripts/
│   ├── seed-data.js        # Database seeding
│   └── test-transfers.js   # Test scenarios
├── package.json
├── .env.example
└── README.md
\`\`\`

## 📌 Learning Objectives Covered

✓ Express.js API development
✓ MongoDB schema design
✓ Input validation and error handling
✓ Sequential database updates
✓ Transaction logging
✓ Balance validation logic
✓ RESTful API design
✓ Error response formatting

## 🤝 Contributing

This is an educational project. Feel free to extend with:
- Database transaction implementation
- User authentication
- Rate limiting
- Transaction fees
- Scheduled recurring transfers
- Advanced analytics

## 📄 License

MIT
