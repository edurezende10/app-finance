const Transaction = require('../models/Transaction');
const GroupMember = require('../models/GroupMember');
const TransactionParticipant = require('../models/TransactionParticipant');
const Group = require('../models/Group');

exports.shareTransaction = async (req, res) => {
  try {
    const transactionId = parseInt(req.params.id, 10);
    const { userIds = [], groupId } = req.body;
    if (isNaN(transactionId)) return res.status(400).json({ message: 'Invalid transaction ID' });

    const transaction = await Transaction.findById(transactionId, req.user.id);
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });

    const recipients = new Set(userIds.map(id => parseInt(id, 10)));

    if (groupId) {
      const members = await GroupMember.findByGroupId(parseInt(groupId, 10));
      members.forEach(m => recipients.add(m.user_id));
    }

    if (recipients.size === 0) return res.status(400).json({ message: 'No recipients provided' });

    const shareAmount = transaction.amount / recipients.size;
    const participants = [];
    for (const uid of recipients) {
      const pt = await TransactionParticipant.create({
        transactionId,
        userId: uid,
        amountOwed: shareAmount,
        status: 'pending'
      });
      participants.push(pt);
    }

    res.status(201).json({ message: 'Transaction shared', participants });
  } catch (err) {
    console.error('Share transaction', err);
    res.status(500).json({ message: 'Server error' });
  }
};