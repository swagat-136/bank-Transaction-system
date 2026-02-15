# 🏦 SecureBank - Industrial Banking Transaction System

A production-ready, full-stack banking transaction system with modern web interface, built with Node.js, Express, SQLite, and vanilla JavaScript.

## ✨ Features

### 🔐 Security
- **JWT Authentication** - Secure token-based authentication
- **Password Hashing** - bcrypt encryption for passwords
- **Rate Limiting** - Protection against brute force attacks
- **Helmet.js** - Security headers
- **Input Validation** - Comprehensive validation on all inputs
- **CORS Protection** - Configured cross-origin resource sharing

### 💰 Banking Operations
- **User Registration & Login** - Secure account creation
- **Account Management** - Automatic account creation with unique account numbers
- **Deposits** - Add money to your account
- **Withdrawals** - Withdraw money with balance validation
- **Transfers** - Send money to other accounts
- **Transaction History** - View all past transactions
- **Account Statements** - Detailed transaction records
- **Real-time Balance Updates** - Instant balance reflection

### 🎨 Modern UI/UX
- **Dark Theme** - Beautiful gradient-based dark interface
- **Responsive Design** - Works on all devices
- **Smooth Animations** - Micro-interactions and transitions
- **Toast Notifications** - Real-time feedback
- **Modal Dialogs** - Clean transaction interfaces
- **Premium Typography** - Inter font family

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   - Edit `.env` file and update:
     - `JWT_SECRET` - Change to a secure random string
     - `PORT` - Server port (default: 5000)

3. **Start the server**
   ```bash
   # Development mode with auto-reload
   npm run dev

   # Production mode
   npm start
   ```

4. **Access the application**
   - Open your browser and navigate to: `http://localhost:5000`

## 📁 Project Structure

```
bank-transaction/
├── config/
│   └── database.js          # SQLite database configuration
├── controllers/
│   ├── authController.js    # Authentication logic
│   ├── accountController.js # Account management
│   └── transactionController.js # Transaction operations
├── middleware/
│   └── auth.js              # JWT authentication middleware
├── routes/
│   ├── authRoutes.js        # Auth endpoints
│   ├── accountRoutes.js     # Account endpoints
│   └── transactionRoutes.js # Transaction endpoints
├── public/
│   ├── index.html           # Frontend HTML
│   ├── styles.css           # Modern CSS styling
│   └── app.js               # Frontend JavaScript
├── server.js                # Main server file
├── .env                     # Environment variables
├── package.json             # Dependencies
└── README.md                # This file
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user info

### Accounts
- `GET /api/accounts` - Get user's accounts
- `GET /api/accounts/:accountNumber/balance` - Get account balance
- `GET /api/accounts/:accountNumber/statement` - Get account statement

### Transactions
- `POST /api/transactions/deposit` - Deposit money
- `POST /api/transactions/withdraw` - Withdraw money
- `POST /api/transactions/transfer` - Transfer money
- `GET /api/transactions` - Get transaction history

## 💡 Usage Examples

### Register a New User
```javascript
POST /api/auth/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepass123",
  "phone": "+91 98765 43210"
}
```

### Deposit Money
```javascript
POST /api/transactions/deposit
{
  "accountNumber": "ACC1234567890",
  "amount": 5000,
  "description": "Salary deposit"
}
```

### Transfer Money
```javascript
POST /api/transactions/transfer
{
  "fromAccountNumber": "ACC1234567890",
  "toAccountNumber": "ACC0987654321",
  "amount": 1000,
  "description": "Payment for services"
}
```

## 🛡️ Security Features

1. **Password Security**
   - Minimum 6 characters
   - Hashed with bcrypt (10 rounds)
   - Never stored in plain text

2. **JWT Tokens**
   - 7-day expiration
   - HTTP-only cookies
   - Secure flag in production

3. **Rate Limiting**
   - 100 requests per 15 minutes per IP
   - Prevents brute force attacks

4. **Input Validation**
   - Email format validation
   - Amount validation (positive numbers)
   - Account number verification

## 🎯 Real-World Use Cases

This system can be adapted for:

1. **Personal Finance Management**
   - Track income and expenses
   - Budget management
   - Savings goals

2. **Small Business Banking**
   - Vendor payments
   - Employee salary disbursement
   - Invoice tracking

3. **Microfinance Applications**
   - Loan disbursement
   - Repayment tracking
   - Interest calculation

4. **Digital Wallets**
   - Peer-to-peer transfers
   - Bill payments
   - Merchant payments

5. **Educational Projects**
   - Learn banking systems
   - Understand transactions
   - Database management

## 🔧 Customization

### Adding New Transaction Types
Edit `controllers/transactionController.js` to add new transaction types like:
- Bill payments
- Recurring transfers
- Loan payments
- Interest credits

### Extending User Profiles
Modify `config/database.js` to add fields like:
- KYC documents
- Credit scores
- Account limits
- Notification preferences

### Adding Analytics
Create new endpoints for:
- Monthly spending reports
- Category-wise expenses
- Income vs. expense charts
- Savings trends

## 📊 Database Schema

### Users Table
- `id` - Primary key
- `name` - User's full name
- `email` - Unique email address
- `password_hash` - Encrypted password
- `phone` - Contact number
- `address` - User address
- `created_at` - Registration timestamp

### Accounts Table
- `id` - Primary key
- `user_id` - Foreign key to users
- `account_number` - Unique account identifier
- `account_type` - SAVINGS/CURRENT/FIXED_DEPOSIT
- `balance` - Account balance (in paise)
- `currency` - Currency code (INR)
- `status` - ACTIVE/FROZEN/CLOSED

### Transactions Table
- `id` - Primary key
- `transaction_id` - Unique transaction identifier
- `from_account_id` - Source account
- `to_account_id` - Destination account
- `transaction_type` - DEPOSIT/WITHDRAWAL/TRANSFER
- `amount` - Transaction amount (in paise)
- `description` - Transaction description
- `status` - PENDING/COMPLETED/FAILED/REVERSED

## 🐛 Debugging

### Common Issues

1. **Port already in use**
   ```bash
   # Change PORT in .env file
   PORT=3000
   ```

2. **Database locked**
   ```bash
   # Delete banking.db and restart server
   # Database will be recreated automatically
   ```

3. **JWT errors**
   ```bash
   # Clear browser cookies
   # Update JWT_SECRET in .env
   ```

## 📝 License

MIT License - feel free to use this project for learning or commercial purposes.

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest features
- Submit pull requests
- Improve documentation

## 📧 Support

For issues or questions, please create an issue in the repository.

---

**Built with ❤️ for real-world banking solutions**
