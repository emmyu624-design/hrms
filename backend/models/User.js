const db = require('../config/db');

class User {
  static async findByUsername(username) {
    const [rows] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
    return rows[0] || null;
  }

  static async findByEmail(email) {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0] || null;
  }

  static async findById(id) {
    const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [id]);
    return rows[0] || null;
  }

  static async findAll() {
    const [rows] = await db.query('SELECT id, username, email, role, created_at FROM users');
    return rows;
  }

  static async create({ username, password, email, role }) {
    const [result] = await db.query(
      'INSERT INTO users (username, password, email, role) VALUES (?, ?, ?, ?)',
      [username, password, email, role || 'employee']
    );
    return result.insertId;
  }

  static async update(id, { username, email, role }) {
    const [result] = await db.query(
      'UPDATE users SET username = ?, email = ?, role = ? WHERE id = ?',
      [username, email, role, id]
    );
    return result.affectedRows > 0;
  }

  static async updateWithPassword(id, { username, password, email, role }) {
    const [result] = await db.query(
      'UPDATE users SET username = ?, password = ?, email = ?, role = ? WHERE id = ?',
      [username, password, email, role, id]
    );
    return result.affectedRows > 0;
  }

  static async delete(id) {
    const [result] = await db.query('DELETE FROM users WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = User;
