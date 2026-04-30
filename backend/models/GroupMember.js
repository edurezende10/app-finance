const db = require('../config/database');

class GroupMember {
  static async create({ groupId, userId, role = 'member' }) {
    const result = await db.query(
      `INSERT INTO group_members (group_id, user_id, role) VALUES ($1, $2, $3) RETURNING *`,
      [groupId, userId, role]
    );
    return result.rows[0];
  }

  static async findByGroupId(groupId) {
    const result = await db.query(
      `SELECT gm.*, u.id as user_id, u.name as user_name, u.email as user_email FROM group_members gm JOIN users u ON gm.user_id = u.id WHERE gm.group_id = $1`,
      [groupId]
    );
    return result.rows;
  }

  static async findById(id) {
    const result = await db.query(
      `SELECT * FROM group_members WHERE id = $1`,
      [id]
    );
    return result.rows[0];
  }

  static async delete(id) {
    const result = await db.query(
      `DELETE FROM group_members WHERE id = $1 RETURNING *`,
      [id]
    );
    return result.rows[0];
  }
}

module.exports = GroupMember;