const db = require('../config/database');

class LimitCategory {
  // Create a new limit for a category
  static async create({ userId, categoryId, limitAmount, period = 'monthly', notifyAt = 80 }) {
    const result = await db.query(
      `INSERT INTO limit_categories (user_id, category_id, limit_amount, period, notify_at) VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [userId, categoryId, limitAmount, period, notifyAt]
    );
    return result.rows[0];
  }

  // Get all limits for a user
  static async findAll(userId) {
    const result = await db.query(`SELECT * FROM limit_categories WHERE user_id = $1 ORDER BY created_at DESC`, [userId]);
    return result.rows;
  }

  // Find a single limit by id
  static async findById(id) {
    const result = await db.query(`SELECT * FROM limit_categories WHERE id = $1`, [id]);
    return result.rows[0];
  }

  // Find limit by user and category
  static async findByUserAndCategory(userId, categoryId) {
    const result = await db.query(`SELECT * FROM limit_categories WHERE user_id = $1 AND category_id = $2`, [userId, categoryId]);
    return result.rows[0];
  }

  // Update a limit
  static async update(id, updates) {
    const fields = Object.keys(updates).map((key, index) => {
      const dbCol = {
        limitAmount: 'limit_amount',
        period: 'period',
        notifyAt: 'notify_at',
        active: 'is_active',
      }[key] || key;
      return `${dbCol} = $${index + 2}`;
    });

    if (fields.length === 0) return null;

    const values = Object.values(updates);
    values.unshift(id);

    const result = await db.query(`UPDATE limit_categories SET ${fields.join(', ')}, updated_at = NOW() WHERE id = $1 RETURNING *`, values);
    return result.rows[0];
  }

  // Delete a limit
  static async delete(id) {
    const result = await db.query(`DELETE FROM limit_categories WHERE id = $1 RETURNING *`, [id]);
    return result.rows[0];
  }
}

module.exports = LimitCategory;