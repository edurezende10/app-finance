const db = require('../config/database');

class PaymentMethod {
  /**
   * Create a new payment method
   * @param {Object} params
   * @param {number} params.userId
   * @param {string} params.type - 'credit_card' | 'debit_card' | 'pix' | 'money' | 'transfer'
   * @param {Object} params.details - JSON with type‑specific info
   * @returns {Promise<Object>} created row
   */
  static async create({ userId, type, details }) {
    const result = await db.query(
      `INSERT INTO payment_methods (user_id, type, details) VALUES ($1, $2, $3) RETURNING *`,
      [userId, type, details]
    );
    return result.rows[0];
  }

  /**
   * Return all payment methods for a user
   * @param {number} userId
   * @returns {Promise<Array<Object>>}
   */
  static async findAll(userId) {
    const result = await db.query(`SELECT * FROM payment_methods WHERE user_id = $1 ORDER BY name ASC`, [userId]);
    return result.rows;
  }

  /**
   * Find a single payment method by id
   * @param {number} id
   * @returns {Promise<Object|null>}
   */
  static async findById(id) {
    const result = await db.query(`SELECT * FROM payment_methods WHERE id = $1`, [id]);
    return result.rows[0];
  }

  /**
   * Update a payment method
   * @param {number} id
   * @param {Object} updates - name, type, details
   * @returns {Promise<Object|null>}
   */
  static async update(id, updates) {
    const fields = Object.keys(updates).map((key, index) => {
      const dbCol = {
        name: 'name',
        type: 'type',
        details: 'details',
      }[key] || key;
      return `${dbCol} = $${index + 2}`;
    });

    if (fields.length === 0) return null;

    const values = Object.values(updates);
    values.unshift(id);

    const result = await db.query(`UPDATE payment_methods SET ${fields.join(', ')}, updated_at = NOW() WHERE id = $1 RETURNING *`, values);
    return result.rows[0];
  }

  /**
   * Delete a payment method
   * @param {number} id
   * @returns {Promise<Object|null>}
   */
  static async delete(id) {
    const result = await db.query(`DELETE FROM payment_methods WHERE id = $1 RETURNING *`, [id]);
    return result.rows[0];
  }
}

module.exports = PaymentMethod;