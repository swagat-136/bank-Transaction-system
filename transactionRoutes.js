// routes/transactionRoutes.js - Transaction Routes
const express = require('express');
const { deposit, withdraw, transfer, getTransactions } = require('../controllers/transactionController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All routes are protected
router.use(protect);

router.post('/deposit', deposit);
router.post('/withdraw', withdraw);
router.post('/transfer', transfer);
router.get('/', getTransactions);

module.exports = router;
