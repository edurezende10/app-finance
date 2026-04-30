const db = require('../config/database');

class User {
  static async create({ name, email, passwordHash }) {
    const result = await db.query(
      `INSERT INTO users (name, email, password_hash) 
       VALUES ($1, $2, $3) RETURNING *`,
      [name, email, passwordHash]
    );
    return result.rows[0];
  }

  static async findByEmail(email) {
    const result = await db.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    return result.rows[0];
  }

  static async findById(id) {
    const result = await db.query(
      'SELECT * FROM users WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  static async update(id, updates) {
    const fields = Object.keys(updates)
      .map((key, index) => `${key} = $${index + 2}`)
      .join(', ');
    
    const values = Object.values(updates);
    values.unshift(id);

    const result = await db.query(
      `UPDATE users SET ${fields}, updated_at = NOW() 
       WHERE id = $1 RETURNING *`,
      values
    );
    return result.rows[0];
  }
}

module.exports = User;