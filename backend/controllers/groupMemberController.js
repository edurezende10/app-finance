const Group = require('../models/Group');
const GroupMember = require('../models/GroupMember');
const User = require('../models/User');

exports.addMember = async (req, res) => {
  try {
    const groupId = parseInt(req.params.id, 10);
    const { userId, role = 'member' } = req.body;
    if (isNaN(groupId) || !userId) return res.status(400).json({ message: 'groupId and userId required' });
    // Optional: check group exists
    const group = await Group.findById(groupId);
    if (!group) return res.status(404).json({ message: 'Group not found' });
    // Verify user exists
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const member = await GroupMember.create({ groupId, userId, role });
    res.status(201).json({ message: 'Member added', member });
  } catch (err) {
    console.error('Add member', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.listMembers = async (req, res) => {
  try {
    const groupId = parseInt(req.params.id, 10);
    if (isNaN(groupId)) return res.status(400).json({ message: 'Invalid group ID' });
    const members = await GroupMember.findByGroupId(groupId);
    res.json({ members });
  } catch (err) {
    console.error('List members', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteMember = async (req, res) => {
  try {
    const memberId = parseInt(req.params.memberId, 10);
    if (isNaN(memberId)) return res.status(400).json({ message: 'Invalid member ID' });
    const deleted = await GroupMember.delete(memberId);
    if (!deleted) return res.status(404).json({ message: 'Member not found' });
    res.json({ message: 'Member removed' });
  } catch (err) {
    console.error('Delete member', err);
    res.status(500).json({ message: 'Server error' });
  }
};