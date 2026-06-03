const db = require('../config/db');

class Position {
  static async findAll() {
    const [rows] = await db.query(
      'SELECT p.*, d.name AS department_name FROM positions p LEFT JOIN departments d ON p.department_id = d.id'
    );
    return rows;
  }

  static async findById(id) {
    const [rows] = await db.query('SELECT * FROM positions WHERE id = ?', [id]);
    return rows[0] || null;
  }

  static async create({ title, department_id, basic_salary }) {
    const [result] = await db.query(
      'INSERT INTO positions (title, department_id, basic_salary) VALUES (?, ?, ?)',
      [title, department_id || null, basic_salary]
    );
    return result.insertId;
  }

  static async update(id, { title, department_id, basic_salary }) {
    const [result] = await db.query(
      'UPDATE positions SET title = ?, department_id = ?, basic_salary = ? WHERE id = ?',
      [title, department_id || null, basic_salary, id]
    );
    return result.affectedRows > 0;
  }

  static async delete(id) {
    const [result] = await db.query('DELETE FROM positions WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = Position;
