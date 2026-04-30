const db = require('../config/database');

class Transaction {
  static async create({ userId, amount, description, transactionType, categoryId, paymentMethodId, date, status = 'paid' }) {
    const result = await db.query(
      `INSERT INTO transactions (user_id, amount, description, transaction_type, category_id, payment_method_id, date, status) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [userId, amount, description, transactionType, categoryId, paymentMethodId, date, status]
    );
    return result.rows[0];
  }

  static async findByUserId(userId, filters = {}) {
    let query = `
      SELECT t.*, c.name as category_name, c.type as category_type, 
             pm.type as payment_method_type, pm.details as payment_method_details
      FROM transactions t
      LEFT JOIN categories c ON t.category_id = c.id
      LEFT JOIN payment_methods pm ON t.payment_method_id = pm.id
      WHERE t.user_id = $1
    `;
    const values = [userId];
    
    if (filters.startDate) {
      query += ` AND t.date >= $${values.length + 1}`;
      values.push(filters.startDate);
    }
    
    if (filters.endDate) {
      query += ` AND t.date <= $${values.length + 1}`;
      values.push(filters.endDate);
    }
    
    if (filters.transactionType) {
      query += ` AND t.transaction_type = $${values.length + 1}`;
      values.push(filters.transactionType);
    }
    
    if (filters.categoryId) {
      query += ` AND t.category_id = $${values.length + 1}`;
      values.push(filters.categoryId);
    }
    
    if (filters.status) {
      query += ` AND t.status = $${values.length + 1}`;
      values.push(filters.status);
    }
    
    query += ` ORDER BY t.date DESC, t.created_at DESC`;
    
    const result = await db.query(query, values);
    return result.rows;
  }

  static async findById(id, userId) {
    const result = await db.query(
      `SELECT t.*, c.name as category_name, c.type as category_type, 
              pm.type as payment_method_type, pm.details as payment_method_details
       FROM transactions t
       LEFT JOIN categories c ON t.category_id = c.id
       LEFT JOIN payment_methods pm ON t.payment_method_id = pm.id
       WHERE t.id = $1 AND t.user_id = $2`,
      [id, userId]
    );
    return result.rows[0];
  }

  static async update(id, userId, updates) {
    const fields = Object.keys(updates)
      .map((key, index) => {
        // Map JS field names to DB column names
        const dbColumn = {
          amount: 'amount',
          description: 'description',
          transactionType: 'transaction_type',
          categoryId: 'category_id',
          paymentMethodId: 'payment_method_id',
          date: 'date',
          status: 'status'
        }[key] || key;
        return `${dbColumn} = $${index + 2}`;
      })
      .join(', ');
    
    const values = Object.values(updates);
    values.unshift(id, userId);

    const result = await db.query(
      `UPDATE transactions SET ${fields}, updated_at = NOW() 
       WHERE id = $1 AND user_id = $2 RETURNING *`,
      values
    );
    return result.rows[0];
  }

  static async delete(id, userId) {
    const result = await db.query(
      'DELETE FROM transactions WHERE id = $1 AND user_id = $2 RETURNING *',
      [id, userId]
    );
    return result.rows[0];
  }
}

module.exports = Transaction;