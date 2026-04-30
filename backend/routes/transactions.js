const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transactionController');
const transactionShareController = require('../controllers/transactionShareController');
const { authenticateToken } = require('../middleware/auth');

// All routes require authentication
router.use(authenticateToken);

// Create transaction
router.post('/', transactionController.createTransaction);

// Get all transactions with filtering
router.get('/', transactionController.getTransactions);

// Get transaction by ID
router.get('/:id', transactionController.getTransactionById);

// Update transaction
router.put('/:id', transactionController.updateTransaction);

// Delete transaction
router.delete('/:id', transactionController.deleteTransaction);

router.post('/:id/share', transactionShareController.shareTransaction);

module.exports = router;