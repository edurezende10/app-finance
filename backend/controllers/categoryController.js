const Category = require('../models/Category');

/**
 * @typedef {Object} CategoryParams
 * @property {string} name
 * @property {string} type - 'income' | 'expense'
 * @property {number} [parentId]
 */

exports.createCategory = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, type, parentId } = req.body;

    if (!name || !type) {
      return res.status(400).json({ message: 'Name and type are required' });
    }

    if (!['income', 'expense'].includes(type)) {
      return res.status(400).json({ message: "Type must be 'income' or 'expense'" });
    }

    const category = await Category.create({ userId, name, type, parentId: parentId || null });
    res.status(201).json({ message: 'Category created', category });
  } catch (err) {
    console.error('Category create error', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getCategories = async (req, res) => {
  try {
    const userId = req.user.id;
    const filters = {};
    if (req.query.type) filters.type = req.query.type;
    if (req.query.parentId) filters.parentId = parseInt(req.query.parentId, 10);

    const categories = await Category.findAll(userId, filters);
    res.json({ categories });
  } catch (err) {
    console.error('Categories list error', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getCategoryById = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ message: 'Invalid ID' });
    const category = await Category.findById(id);
    if (!category) return res.status(404).json({ message: 'Not found' });
    res.json({ category });
  } catch (err) {
    console.error('Get category error', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateCategory = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ message: 'Invalid ID' });
    const updates = {};
    const { name, type, parentId } = req.body;
    if (name !== undefined) updates.name = name;
    if (type !== undefined) {
      if (!['income', 'expense'].includes(type)) return res.status(400).json({ message: "type must be 'income' or 'expense'" });
      updates.type = type;
    }
    if (parentId !== undefined) updates.parentId = parentId;

    if (Object.keys(updates).length === 0) return res.status(400).json({ message: 'No fields to update' });

    const updated = await Category.update(id, updates);
    if (!updated) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Updated', category: updated });
  } catch (err) {
    console.error('Update category error', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ message: 'Invalid ID' });
    const deleted = await Category.delete(id);
    if (!deleted) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error('Delete category error', err);
    res.status(500).json({ message: 'Server error' });
  }
};
