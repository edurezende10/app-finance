const db = require('../config/database');

class TransactionParticipant {
  static async create({ transactionId, userId, amountOwed, amountPaid = 0, status = 'pending' }) {
    const result = await db.query(
      `INSERT INTO transaction_participants (transaction_id, user_id, amount_owed, amount_paid, status) VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [transactionId, userId, amountOwed, amountPaid, status]
    );
    return result.rows[0];
  }

  static async findByTransactionId(transactionId) {
    const result = await db.query(
      `SELECT tp.*, u.id as user_id, u.name as user_name, u.email as user_email FROM transaction_participants tp JOIN users u ON tp.user_id = u.id WHERE tp.transaction_id = $1`,
      [transactionId]
    );
    return result.rows;
  }

  static async findById(id) {
    const result = await db.query(
      `SELECT * FROM transaction_participants WHERE id = $1`,
      [id]
    );
    return result.rows[0];
  }

  static async update(id, updates) {
    const fields = Object.keys(updates).map((key, idx) => {
      const dbCol = {
        transactionId: 'transaction_id',
        userId: 'user_id',
        amountOwed: 'amount_owed',
        amountPaid: 'amount_paid',
        status: 'status',
      }[key] || key;
      return `${dbCol} = $${idx + 2}`;
    });
    if (fields.length === 0) return null;
    const values = Object.values(updates);
    values.unshift(id);
    const result = await db.query(
      `UPDATE transaction_participants SET ${fields.join(', ')}, updated_at = NOW() WHERE id = $1 RETURNING *`,
      values
    );
    return result.rows[0];
  }

  static async delete(id) {
    const result = await db.query(
      `DELETE FROM transaction_participants WHERE id = $1 RETURNING *`,
      [id]
    );
    return result.rows[0];
  }
}

module.exports = TransactionParticipant;