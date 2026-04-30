const db = require('../config/database');

class Category {
  /**
   * Create a new category
   * @param {Object} params
   * @param {number} params.userId
   * @param {string} params.name
   * @param {string} params.type - 'income' or 'expense'
   * @param {number} [params.parentId]
   * @returns {Promise<Object>} created row
   */
  static async create({ userId, name, type, parentId = null }) {
    const result = await db.query(
      `INSERT INTO categories (user_id, name, type, parent_id) VALUES ($1, $2, $3, $4) RETURNING *`,
      [userId, name, type, parentId]
    );
    return result.rows[0];
  }

  /**
   * Get all categories for a user, optionally filtered by type
   * @param {number} userId
   * @param {Object} [filters]
   * @param {string} [filters.type] - 'income' or 'expense'
   * @param {number} [filters.parentId]
   * @returns {Promise<Array<Object>>}
   */
  static async findAll(userId, filters = {}) {
    const values = [userId];
    let query = `SELECT * FROM categories WHERE user_id = $1`;

    if (filters.type) {
      values.push(filters.type);
      query += ` AND type = $${values.length}`;
    }
    if (filters.parentId !== undefined) {
      values.push(filters.parentId);
      query += ` AND parent_id = $${values.length}`;
    }

    query += ` ORDER BY name ASC`;

    const result = await db.query(query, values);
    return result.rows;
  }

  /**
   * Find a single category by ID
   * @param {number} id
   * @returns {Promise<Object|null>}
   */
  static async findById(id) {
    const result = await db.query(`SELECT * FROM categories WHERE id = $1`, [id]);
    return result.rows[0];
  }

  /**
   * Update a category
   * @param {number} id
   * @param {Object} updates
   * @returns {Promise<Object|null>}
   */
  static async update(id, updates) {
    const fields = Object.keys(updates).map((key, index) => {
      const dbCol = {
        name: 'name',
        type: 'type',
        parentId: 'parent_id',
      }[key] || key;
      return `${dbCol} = $${index + 2}`;
    });

    if (fields.length === 0) return null;

    const values = Object.values(updates);
    values.unshift(id);

    const result = await db.query(`UPDATE categories SET ${fields.join(', ')}, updated_at = NOW() WHERE id = $1 RETURNING *`, values);
    return result.rows[0];
  }

  /**
   * Delete a category
   * @param {number} id
   * @returns {Promise<Object|null>}
   */
  static async delete(id) {
    const result = await db.query(`DELETE FROM categories WHERE id = $1 RETURNING *`, [id]);
    return result.rows[0];
  }
}

module.exports = Category;