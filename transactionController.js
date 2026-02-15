// controllers/transactionController.js - Transaction Controller
const db = require('../config/database');
const crypto = require('crypto');

// Generate unique transaction ID
const generateTransactionId = () => {
    return `TXN${Date.now()}${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
};

// @desc    Deposit money
// @route   POST /api/transactions/deposit
// @access  Private
const deposit = (req, res) => {
    try {
        const { accountNumber, amount, description } = req.body;

        // Validation
        if (!accountNumber || !amount) {
            return res.status(400).json({
                success: false,
                message: 'Please provide account number and amount'
            });
        }

        if (amount <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Amount must be greater than 0'
            });
        }

        // Get account
        const account = db.prepare(`
      SELECT id, balance, status FROM accounts 
      WHERE account_number = ? AND user_id = ?
    `).get(accountNumber, req.user.id);

        if (!account) {
            return res.status(404).json({
                success: false,
                message: 'Account not found'
            });
        }

        if (account.status !== 'ACTIVE') {
            return res.status(403).json({
                success: false,
                message: `Account is ${account.status}`
            });
        }

        // Convert amount to paise
        const amountInPaise = Math.round(amount * 100);

        // Start transaction
        const transactionId = generateTransactionId();

        db.transaction(() => {
            // Update account balance
            db.prepare(`
        UPDATE accounts SET balance = balance + ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(amountInPaise, account.id);

            // Record transaction
            db.prepare(`
        INSERT INTO transactions (transaction_id, to_account_id, transaction_type, amount, description, status)
        VALUES (?, ?, 'DEPOSIT', ?, ?, 'COMPLETED')
      `).run(transactionId, account.id, amountInPaise, description || 'Cash deposit');
        })();

        // Get updated balance
        const updatedAccount = db.prepare('SELECT balance FROM accounts WHERE id = ?').get(account.id);

        res.status(200).json({
            success: true,
            message: 'Deposit successful',
            data: {
                transactionId,
                accountNumber,
                amount,
                newBalance: updatedAccount.balance / 100
            }
        });
    } catch (error) {
        console.error('Deposit error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during deposit',
            error: error.message
        });
    }
};

// @desc    Withdraw money
// @route   POST /api/transactions/withdraw
// @access  Private
const withdraw = (req, res) => {
    try {
        const { accountNumber, amount, description } = req.body;

        // Validation
        if (!accountNumber || !amount) {
            return res.status(400).json({
                success: false,
                message: 'Please provide account number and amount'
            });
        }

        if (amount <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Amount must be greater than 0'
            });
        }

        // Get account
        const account = db.prepare(`
      SELECT id, balance, status FROM accounts 
      WHERE account_number = ? AND user_id = ?
    `).get(accountNumber, req.user.id);

        if (!account) {
            return res.status(404).json({
                success: false,
                message: 'Account not found'
            });
        }

        if (account.status !== 'ACTIVE') {
            return res.status(403).json({
                success: false,
                message: `Account is ${account.status}`
            });
        }

        // Convert amount to paise
        const amountInPaise = Math.round(amount * 100);

        // Check sufficient balance
        if (account.balance < amountInPaise) {
            return res.status(400).json({
                success: false,
                message: 'Insufficient balance',
                currentBalance: account.balance / 100
            });
        }

        // Start transaction
        const transactionId = generateTransactionId();

        db.transaction(() => {
            // Update account balance
            db.prepare(`
        UPDATE accounts SET balance = balance - ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(amountInPaise, account.id);

            // Record transaction
            db.prepare(`
        INSERT INTO transactions (transaction_id, from_account_id, transaction_type, amount, description, status)
        VALUES (?, ?, 'WITHDRAWAL', ?, ?, 'COMPLETED')
      `).run(transactionId, account.id, amountInPaise, description || 'Cash withdrawal');
        })();

        // Get updated balance
        const updatedAccount = db.prepare('SELECT balance FROM accounts WHERE id = ?').get(account.id);

        res.status(200).json({
            success: true,
            message: 'Withdrawal successful',
            data: {
                transactionId,
                accountNumber,
                amount,
                newBalance: updatedAccount.balance / 100
            }
        });
    } catch (error) {
        console.error('Withdrawal error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during withdrawal',
            error: error.message
        });
    }
};

// @desc    Transfer money
// @route   POST /api/transactions/transfer
// @access  Private
const transfer = (req, res) => {
    try {
        const { fromAccountNumber, toAccountNumber, amount, description } = req.body;

        // Validation
        if (!fromAccountNumber || !toAccountNumber || !amount) {
            return res.status(400).json({
                success: false,
                message: 'Please provide from account, to account, and amount'
            });
        }

        if (amount <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Amount must be greater than 0'
            });
        }

        if (fromAccountNumber === toAccountNumber) {
            return res.status(400).json({
                success: false,
                message: 'Cannot transfer to the same account'
            });
        }

        // Get from account (must belong to user)
        const fromAccount = db.prepare(`
      SELECT id, balance, status FROM accounts 
      WHERE account_number = ? AND user_id = ?
    `).get(fromAccountNumber, req.user.id);

        if (!fromAccount) {
            return res.status(404).json({
                success: false,
                message: 'Source account not found'
            });
        }

        if (fromAccount.status !== 'ACTIVE') {
            return res.status(403).json({
                success: false,
                message: `Source account is ${fromAccount.status}`
            });
        }

        // Get to account (can belong to any user)
        const toAccount = db.prepare(`
      SELECT id, status FROM accounts WHERE account_number = ?
    `).get(toAccountNumber);

        if (!toAccount) {
            return res.status(404).json({
                success: false,
                message: 'Destination account not found'
            });
        }

        if (toAccount.status !== 'ACTIVE') {
            return res.status(403).json({
                success: false,
                message: `Destination account is ${toAccount.status}`
            });
        }

        // Convert amount to paise
        const amountInPaise = Math.round(amount * 100);

        // Check sufficient balance
        if (fromAccount.balance < amountInPaise) {
            return res.status(400).json({
                success: false,
                message: 'Insufficient balance',
                currentBalance: fromAccount.balance / 100
            });
        }

        // Start transaction
        const transactionId = generateTransactionId();

        db.transaction(() => {
            // Deduct from source account
            db.prepare(`
        UPDATE accounts SET balance = balance - ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(amountInPaise, fromAccount.id);

            // Add to destination account
            db.prepare(`
        UPDATE accounts SET balance = balance + ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(amountInPaise, toAccount.id);

            // Record transaction
            db.prepare(`
        INSERT INTO transactions (transaction_id, from_account_id, to_account_id, transaction_type, amount, description, status)
        VALUES (?, ?, ?, 'TRANSFER', ?, ?, 'COMPLETED')
      `).run(transactionId, fromAccount.id, toAccount.id, amountInPaise, description || 'Fund transfer');
        })();

        // Get updated balance
        const updatedAccount = db.prepare('SELECT balance FROM accounts WHERE id = ?').get(fromAccount.id);

        res.status(200).json({
            success: true,
            message: 'Transfer successful',
            data: {
                transactionId,
                fromAccountNumber,
                toAccountNumber,
                amount,
                newBalance: updatedAccount.balance / 100
            }
        });
    } catch (error) {
        console.error('Transfer error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during transfer',
            error: error.message
        });
    }
};

// @desc    Get transaction history
// @route   GET /api/transactions
// @access  Private
const getTransactions = (req, res) => {
    try {
        const { limit = 20, offset = 0 } = req.query;

        // Get user's account IDs
        const accounts = db.prepare('SELECT id FROM accounts WHERE user_id = ?').all(req.user.id);
        const accountIds = accounts.map(a => a.id);

        if (accountIds.length === 0) {
            return res.status(200).json({
                success: true,
                count: 0,
                data: []
            });
        }

        const placeholders = accountIds.map(() => '?').join(',');

        const transactions = db.prepare(`
      SELECT 
        t.id,
        t.transaction_id,
        t.transaction_type,
        t.amount,
        t.description,
        t.status,
        t.created_at,
        a1.account_number as from_account,
        a2.account_number as to_account
      FROM transactions t
      LEFT JOIN accounts a1 ON t.from_account_id = a1.id
      LEFT JOIN accounts a2 ON t.to_account_id = a2.id
      WHERE t.from_account_id IN (${placeholders}) OR t.to_account_id IN (${placeholders})
      ORDER BY t.created_at DESC
      LIMIT ? OFFSET ?
    `).all(...accountIds, ...accountIds, parseInt(limit), parseInt(offset));

        res.status(200).json({
            success: true,
            count: transactions.length,
            data: transactions.map(tx => ({
                ...tx,
                amount: tx.amount / 100
            }))
        });
    } catch (error) {
        console.error('Get transactions error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

module.exports = {
    deposit,
    withdraw,
    transfer,
    getTransactions
};
