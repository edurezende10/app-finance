const db = require('../config/database');

class Group {
  static async create({ name, createdBy }) {
    const result = await db.query(
      `INSERT INTO groups (name, created_by) VALUES ($1, $2) RETURNING *`,
      [name, createdBy]
    );
    return result.rows[0];
  }

  static async findAll(userId) {
    const query = `
      SELECT g.* FROM groups g
      WHERE g.created_by = $1
      UNION
      SELECT g.* FROM groups g
      JOIN group_members gm ON g.id = gm.group_id
      WHERE gm.user_id = $1
      ORDER BY g.id DESC`;
    const result = await db.query(query, [userId]);
    return result.rows;
  }

  static async findById(id) {
    const result = await db.query(
      `SELECT * FROM groups WHERE id = $1`,
      [id]
    );
    return result.rows[0];
  }

  static async update(id, updates) {
    const fields = Object.keys(updates).map((key, idx) => {
      const dbCol = { name: 'name' }[key] || key;
      return `${dbCol} = $${idx + 2}`;
    });
    if (fields.length === 0) return null;
    const values = Object.values(updates);
    values.unshift(id);
    const result = await db.query(
      `UPDATE groups SET ${fields.join(', ')}, updated_at = NOW() WHERE id = $1 RETURNING *`,
      values
    );
    return result.rows[0];
  }

  static async delete(id) {
    const result = await db.query(
      `DELETE FROM groups WHERE id = $1 RETURNING *`,
      [id]
    );
    return result.rows[0];
  }
}

module.exports = Group;