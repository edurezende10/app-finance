const LimitCategory = require('../models/LimitCategory');

exports.createLimit = async (req, res) => {
  try {
    const userId = req.user.id;
    const { categoryId, limitAmount, period, notifyAt } = req.body;
    if (!categoryId || !limitAmount) {
      return res.status(400).json({ message: 'categoryId and limitAmount required' });
    }
    const limit = await LimitCategory.create({ userId, categoryId, limitAmount, period, notifyAt });
    res.status(201).json({ message: 'Limit created', limit });
  } catch (err) {
    console.error('Create limit', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getLimits = async (req, res) => {
  try {
    const userId = req.user.id;
    const limits = await LimitCategory.findAll(userId);
    res.json({ limits });
  } catch (err) {
    console.error('Get limits', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getLimitById = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ message: 'Invalid ID' });
    const limit = await LimitCategory.findById(id);
    if (!limit) return res.status(404).json({ message: 'Not found' });
    res.json({ limit });
  } catch (err) {
    console.error('Get limit', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateLimit = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ message: 'Invalid ID' });
    const updates = {};
    const { limitAmount, period, notifyAt, active } = req.body;
    if (limitAmount !== undefined) updates.limitAmount = limitAmount;
    if (period !== undefined) updates.period = period;
    if (notifyAt !== undefined) updates.notifyAt = notifyAt;
    if (active !== undefined) updates.active = active;

    if (Object.keys(updates).length === 0) return res.status(400).json({ message: 'No fields to update' });

    const updated = await LimitCategory.update(id, updates);
    if (!updated) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Updated', limit: updated });
  } catch (err) {
    console.error('Update limit', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteLimit = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ message: 'Invalid ID' });
    const deleted = await LimitCategory.delete(id);
    if (!deleted) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error('Delete limit', err);
    res.status(500).json({ message: 'Server error' });
  }
};