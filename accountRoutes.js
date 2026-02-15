// routes/accountRoutes.js - Account Routes
const express = require('express');
const { getAccounts, getBalance, getStatement } = require('../controllers/accountController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All routes are protected
router.use(protect);

router.get('/', getAccounts);
router.get('/:accountNumber/balance', getBalance);
router.get('/:accountNumber/statement', getStatement);

module.exports = router;
