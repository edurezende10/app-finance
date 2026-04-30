const Transaction = require('../models/Transaction');
const Category = require('../models/Category');
const PaymentMethod = require('../models/PaymentMethod');
const LimitCategory = require('../models/LimitCategory');
const db = require('../config/database');

async function checkLimitOnTransaction(transaction, userId) {
  if (transaction.transaction_type !== 'expense' || !transaction.category_id) return;
  const limit = await LimitCategory.findByUserAndCategory(userId, transaction.category_id);
  if (!limit || !limit.is_active) return;
  const date = new Date(transaction.date);
  const year = date.getFullYear();
  const month = date.getMonth();
  const start = new Date(year, month, 1);
  const end = new Date(year, month + 1, 0);
  const totalResult = await db.query(
    `SELECT COALESCE(SUM(amount),0) AS total FROM transactions WHERE user_id=$1 AND category_id=$2 AND transaction_type='expense' AND status='paid' AND date BETWEEN $3 AND $4`,
    [userId, transaction.category_id, start, end]
  );
  const totalSoFar = parseFloat(totalResult.rows[0].total);
  const potentialTotal = totalSoFar + parseFloat(transaction.amount);
  const notificationThreshold = limit.limit_amount * limit.notify_at / 100;
  if (potentialTotal >= notificationThreshold) {
    console.log(`User ${userId}: Category ${transaction.category_id} exceeded ${limit.notify_at}% of limit (${limit.limit_amount}). Spent so far: ${potentialTotal}`);
  }
}

exports.createTransaction = async (req, res) => {
  try {
    const userId = req.user.id;
    const { amount, description, transactionType, categoryId, paymentMethodId, date, status } = req.body;
    
    // Validate required fields
    if (!amount || !description || !transactionType || !date) {
      return res.status(400).json({ message: 'Amount, description, transaction type, and date are required' });
    }
    
    // Validate transaction type
    if (!['income', 'expense'].includes(transactionType)) {
      return res.status(400).json({ message: 'Transaction type must be either income or expense' });
    }
    
    // Validate category belongs to user if provided
    if (categoryId) {
      const category = await Category.findById(categoryId);
      if (!category || category.user_id !== userId) {
        return res.status(400).json({ message: 'Invalid category' });
      }
    }
    
    // Validate payment method belongs to user if provided
    if (paymentMethodId) {
      const paymentMethod = await PaymentMethod.findById(paymentMethodId);
      if (!paymentMethod || paymentMethod.user_id !== userId) {
        return res.status(400).json({ message: 'Invalid payment method' });
      }
    }
    
    const transaction = await Transaction.create({
      userId,
      amount,
      description,
      transactionType,
      categoryId,
      paymentMethodId,
      date,
      status
    });
    
    await checkLimitOnTransaction(transaction, userId);
    res.status(201).json({
      message: 'Transaction created successfully',
      transaction
    });
  } catch (error) {
    console.error('Create transaction error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getTransactions = async (req, res) => {
  try {
    const userId = req.user.id;
    const filters = {};
    
    // Apply query parameters as filters
    if (req.query.startDate) filters.startDate = req.query.startDate;
    if (req.query.endDate) filters.endDate = req.query.endDate;
    if (req.query.transactionType) filters.transactionType = req.query.transactionType;
    if (req.query.categoryId) filters.categoryId = parseInt(req.query.categoryId);
    if (req.query.status) filters.status = req.query.status;
    
    const transactions = await Transaction.findByUserId(userId, filters);
    
    res.json({
      transactions
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getTransactionById = async (req, res) => {
  try {
    const userId = req.user.id;
    const transactionId = parseInt(req.params.id);
    
    if (isNaN(transactionId)) {
      return res.status(400).json({ message: 'Invalid transaction ID' });
    }
    
    const transaction = await Transaction.findById(transactionId, userId);
    
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }
    
    res.json({
      transaction
    });
  } catch (error) {
    console.error('Get transaction by ID error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateTransaction = async (req, res) => {
  try {
    const userId = req.user.id;
    const transactionId = parseInt(req.params.id);
    
    if (isNaN(transactionId)) {
      return res.status(400).json({ message: 'Invalid transaction ID' });
    }
    
    const { amount, description, transactionType, categoryId, paymentMethodId, date, status } = req.body;
    
    // Validate transaction type if provided
    if (transactionType && !['income', 'expense'].includes(transactionType)) {
      return res.status(400).json({ message: 'Transaction type must be either income or expense' });
    }
    
    // Validate category belongs to user if provided
    if (categoryId) {
      const category = await Category.findById(categoryId);
      if (!category || category.user_id !== userId) {
        return res.status(400).json({ message: 'Invalid category' });
      }
    }
    
    // Validate payment method belongs to user if provided
    if (paymentMethodId) {
      const paymentMethod = await PaymentMethod.findById(paymentMethodId);
      if (!paymentMethod || paymentMethod.user_id !== userId) {
        return res.status(400).json({ message: 'Invalid payment method' });
      }
    }
    
    const transaction = await Transaction.update(transactionId, userId, {
      amount,
      description,
      transactionType,
      categoryId,
      paymentMethodId,
      date,
      status
    });
    
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }
    
    res.json({
      message: 'Transaction updated successfully',
      transaction
    });
  } catch (error) {
    console.error('Update transaction error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteTransaction = async (req, res) => {
  try {
    const userId = req.user.id;
    const transactionId = parseInt(req.params.id);
    
    if (isNaN(transactionId)) {
      return res.status(400).json({ message: 'Invalid transaction ID' });
    }
    
    const transaction = await Transaction.delete(transactionId, userId);
    
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }
    
    res.json({
      message: 'Transaction deleted successfully'
    });
  } catch (error) {
    console.error('Delete transaction error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};