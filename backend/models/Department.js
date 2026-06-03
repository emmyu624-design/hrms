const db = require('../config/db');

class Department {
  static async findAll() {
    const [rows] = await db.query('SELECT * FROM departments');
    return rows;
  }

  static async findById(id) {
    const [rows] = await db.query('SELECT * FROM departments WHERE id = ?', [id]);
    return rows[0] || null;
  }

  static async create({ name, description }) {
    const [result] = await db.query(
      'INSERT INTO departments (name, description) VALUES (?, ?)',
      [name, description]
    );
    return result.insertId;
  }

  static async update(id, { name, description }) {
    const [result] = await db.query(
      'UPDATE departments SET name = ?, description = ? WHERE id = ?',
      [name, description, id]
    );
    return result.affectedRows > 0;
  }

  static async delete(id) {
    const [result] = await db.query('DELETE FROM departments WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = Department;
