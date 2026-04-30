const PaymentMethod = require('../models/PaymentMethod');

exports.createPaymentMethod = async (req, res) => {
  try {
    const userId = req.user.id;
    const { type, details } = req.body;
    if (!type || !details) {
      return res.status(400).json({ message: 'Type and details are required' });
    }
    const pm = await PaymentMethod.create({ userId, type, details });
    res.status(201).json({ message: 'Payment method created', paymentMethod: pm });
  } catch (err) {
    console.error('PaymentMethod create', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getPaymentMethods = async (req, res) => {
  try {
    const userId = req.user.id;
    const methods = await PaymentMethod.findAll(userId);
    res.json({ paymentMethods: methods });
  } catch (err) {
    console.error('PaymentMethod list', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getPaymentMethodById = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ message: 'Invalid ID' });
    const pm = await PaymentMethod.findById(id);
    if (!pm) return res.status(404).json({ message: 'Not found' });
    res.json({ paymentMethod: pm });
  } catch (err) {
    console.error('PaymentMethod get', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updatePaymentMethod = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ message: 'Invalid ID' });
    const { type, details } = req.body;
    const updates = {};
    if (type !== undefined) updates.type = type;
    if (details !== undefined) updates.details = details;
    if (Object.keys(updates).length === 0) return res.status(400).json({ message: 'No fields to update' });
    const updated = await PaymentMethod.update(id, updates);
    if (!updated) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Updated', paymentMethod: updated });
  } catch (err) {
    console.error('PaymentMethod update', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deletePaymentMethod = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ message: 'Invalid ID' });
    const deleted = await PaymentMethod.delete(id);
    if (!deleted) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error('PaymentMethod delete', err);
    res.status(500).json({ message: 'Server error' });
  }
};