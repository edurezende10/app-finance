const Group = require('../models/Group');
const GroupMember = require('../models/GroupMember');
const User = require('../models/User');

exports.createGroup = async (req, res) => {
  try {
    const { name } = req.body;
    const userId = req.user.id;
    if (!name) return res.status(400).json({ message: 'Name is required' });
    const group = await Group.create({ name, createdBy: userId });
    // Add creator as admin member
    await GroupMember.create({ groupId: group.id, userId, role: 'admin' });
    res.status(201).json({ message: 'Group created', group });
  } catch (err) {
    console.error('Create group', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getGroups = async (req, res) => {
  try {
    const userId = req.user.id;
    const groups = await Group.findAll(userId);
    res.json({ groups });
  } catch (err) {
    console.error('Get groups', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getGroup = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ message: 'Invalid ID' });
    const group = await Group.findById(id);
    if (!group) return res.status(404).json({ message: 'Group not found' });
    const members = await GroupMember.findByGroupId(id);
    res.json({ group, members });
  } catch (err) {
    console.error('Get group', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateGroup = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ message: 'Invalid ID' });
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Name is required' });
    const updated = await Group.update(id, { name });
    if (!updated) return res.status(404).json({ message: 'Group not found' });
    res.json({ message: 'Group updated', group: updated });
  } catch (err) {
    console.error('Update group', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteGroup = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ message: 'Invalid ID' });
    const deleted = await Group.delete(id);
    if (!deleted) return res.status(404).json({ message: 'Group not found' });
    res.json({ message: 'Group deleted' });
  } catch (err) {
    console.error('Delete group', err);
    res.status(500).json({ message: 'Server error' });
  }
};