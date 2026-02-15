// controllers/accountController.js - Account Management Controller
const db = require('../config/database');

// @desc    Get user's accounts
// @route   GET /api/accounts
// @access  Private
const getAccounts = (req, res) => {
    try {
        const accounts = db.prepare(`
      SELECT id, account_number, account_type, balance, currency, status, created_at
      FROM accounts
      WHERE user_id = ?
    `).all(req.user.id);

        res.status(200).json({
            success: true,
            count: accounts.length,
            data: accounts.map(acc => ({
                ...acc,
                balance: acc.balance / 100 // Convert to rupees
            }))
        });
    } catch (error) {
        console.error('Get accounts error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get account balance
// @route   GET /api/accounts/:accountNumber/balance
// @access  Private
const getBalance = (req, res) => {
    try {
        const { accountNumber } = req.params;

        const account = db.prepare(`
      SELECT balance, currency, status
      FROM accounts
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

        res.status(200).json({
            success: true,
            data: {
                accountNumber,
                balance: account.balance / 100,
                currency: account.currency,
                status: account.status
            }
        });
    } catch (error) {
        console.error('Get balance error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get account statement
// @route   GET /api/accounts/:accountNumber/statement
// @access  Private
const getStatement = (req, res) => {
    try {
        const { accountNumber } = req.params;
        const { startDate, endDate, limit = 50 } = req.query;

        // Verify account belongs to user
        const account = db.prepare(`
      SELECT id FROM accounts WHERE account_number = ? AND user_id = ?
    `).get(accountNumber, req.user.id);

        if (!account) {
            return res.status(404).json({
                success: false,
                message: 'Account not found'
            });
        }

        let query = `
      SELECT 
        t.id,
        t.transaction_id,
        t.transaction_type,
        t.amount,
        t.description,
        t.status,
        t.created_at,
        CASE 
          WHEN t.from_account_id = ? THEN 'DEBIT'
          WHEN t.to_account_id = ? THEN 'CREDIT'
        END as direction,
        CASE 
          WHEN t.from_account_id = ? THEN a2.account_number
          WHEN t.to_account_id = ? THEN a1.account_number
        END as other_account
      FROM transactions t
      LEFT JOIN accounts a1 ON t.from_account_id = a1.id
      LEFT JOIN accounts a2 ON t.to_account_id = a2.id
      WHERE (t.from_account_id = ? OR t.to_account_id = ?)
    `;

        const params = [account.id, account.id, account.id, account.id, account.id, account.id];

        if (startDate) {
            query += ` AND t.created_at >= ?`;
            params.push(startDate);
        }

        if (endDate) {
            query += ` AND t.created_at <= ?`;
            params.push(endDate);
        }

        query += ` ORDER BY t.created_at DESC LIMIT ?`;
        params.push(parseInt(limit));

        const transactions = db.prepare(query).all(...params);

        res.status(200).json({
            success: true,
            count: transactions.length,
            data: transactions.map(tx => ({
                ...tx,
                amount: tx.amount / 100 // Convert to rupees
            }))
        });
    } catch (error) {
        console.error('Get statement error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

module.exports = {
    getAccounts,
    getBalance,
    getStatement
};
