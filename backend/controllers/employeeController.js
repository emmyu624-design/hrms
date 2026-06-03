const Employee = require('../models/Employee');
const { getIsFallbackMode } = require('../config/db');

exports.getEmployees = async (req, res) => {
  try {
    const employees = await Employee.findAll();
    console.log(`[Employee] Retrieved ${employees.length} employees (fallback=${getIsFallbackMode()})`);
    res.json({ data: employees, fallbackMode: getIsFallbackMode() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error retrieving employees', error: err.message, fallbackMode: getIsFallbackMode() });
  }
};

exports.getEmployeeById = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      console.log(`[Employee] Employee ${req.params.id} not found`);
      return res.status(404).json({ message: 'Employee not found', fallbackMode: getIsFallbackMode() });
    }
    console.log(`[Employee] Retrieved employee ${req.params.id} (fallback=${getIsFallbackMode()})`);
    res.json({ data: employee, fallbackMode: getIsFallbackMode() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error retrieving employee details', error: err.message, fallbackMode: getIsFallbackMode() });
  }
};

exports.createEmployee = async (req, res) => {
  const { first_name, last_name, email, phone, hire_date, department_id, position_id, status, salary } = req.body;
  if (!first_name || !last_name || !email || !phone || !hire_date || !salary) {
    return res.status(400).json({ message: 'First name, last name, email, phone, hire date, and salary are required' });
  }

  try {
    const employeeId = await Employee.create({
      first_name,
      last_name,
      email,
      phone,
      hire_date,
      department_id,
      position_id,
      status,
      salary
    });

    console.log(`[Employee] Created employee ${employeeId} by user=${req.user?.username || 'anonymous'} (fallback=${getIsFallbackMode()})`);
    res.status(201).json({ message: 'Employee created successfully', id: employeeId, fallbackMode: getIsFallbackMode() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error creating employee record', error: err.message, fallbackMode: getIsFallbackMode() });
  }
};

exports.updateEmployee = async (req, res) => {
  const { first_name, last_name, email, phone, hire_date, department_id, position_id, status, salary } = req.body;
  const employeeId = req.params.id;

  if (!first_name || !last_name || !email || !phone || !hire_date || !salary) {
    return res.status(400).json({ message: 'First name, last name, email, phone, hire date, and salary are required' });
  }

  try {
    const employee = await Employee.findById(employeeId);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found', fallbackMode: getIsFallbackMode() });
    }

    const success = await Employee.update(employeeId, {
      first_name,
      last_name,
      email,
      phone,
      hire_date,
      department_id,
      position_id,
      status,
      salary
    });

    if (success) {
      console.log(`[Employee] Updated employee ${employeeId} by user=${req.user?.username || 'anonymous'} (fallback=${getIsFallbackMode()})`);
      res.json({ message: 'Employee updated successfully', fallbackMode: getIsFallbackMode() });
    } else {
      console.log(`[Employee] Update failed for ${employeeId}`);
      res.status(400).json({ message: 'Failed to update employee', fallbackMode: getIsFallbackMode() });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error updating employee', error: err.message, fallbackMode: getIsFallbackMode() });
  }
};

exports.deleteEmployee = async (req, res) => {
  try {
    const success = await Employee.delete(req.params.id);
    if (success) {
      console.log(`[Employee] Deleted employee ${req.params.id} by user=${req.user?.username || 'anonymous'} (fallback=${getIsFallbackMode()})`);
      res.json({ message: 'Employee deleted successfully', fallbackMode: getIsFallbackMode() });
    } else {
      res.status(404).json({ message: 'Employee not found', fallbackMode: getIsFallbackMode() });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error deleting employee', error: err.message, fallbackMode: getIsFallbackMode() });
  }
};
