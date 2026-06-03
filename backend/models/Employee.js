const db = require('../config/db');

class Employee {
  static async findAll() {
    const [rows] = await db.query(
      'SELECT e.*, d.name AS department_name, p.title AS position_title FROM employees e LEFT JOIN departments d ON e.department_id = d.id LEFT JOIN positions p ON e.position_id = p.id'
    );
    return rows;
  }

  static async findById(id) {
    const [rows] = await db.query(
      'SELECT e.*, d.name AS department_name, p.title AS position_title FROM employees e LEFT JOIN departments d ON e.department_id = d.id LEFT JOIN positions p ON e.position_id = p.id WHERE e.id = ?',
      [id]
    );
    return rows[0] || null;
  }

  static async create({ first_name, last_name, email, phone, hire_date, department_id, position_id, status, salary }) {
    const [result] = await db.query(
      'INSERT INTO employees (first_name, last_name, email, phone, hire_date, department_id, position_id, status, salary) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [first_name, last_name, email, phone, hire_date, department_id || null, position_id || null, status || 'active', salary]
    );
    return result.insertId;
  }

  static async update(id, { first_name, last_name, email, phone, hire_date, department_id, position_id, status, salary }) {
    const [result] = await db.query(
      'UPDATE employees SET first_name = ?, last_name = ?, email = ?, phone = ?, hire_date = ?, department_id = ?, position_id = ?, status = ?, salary = ? WHERE id = ?',
      [first_name, last_name, email, phone, hire_date, department_id || null, position_id || null, status, salary, id]
    );
    return result.affectedRows > 0;
  }

  static async delete(id) {
    const [result] = await db.query('DELETE FROM employees WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = Employee;
