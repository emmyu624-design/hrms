const Department = require('../models/Department');

exports.getDepartments = async (req, res) => {
  try {
    const departments = await Department.findAll();
    res.json(departments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error retrieving departments' });
  }
};

exports.getDepartmentById = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);
    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }
    res.json(department);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error retrieving department details' });
  }
};

exports.createDepartment = async (req, res) => {
  const { name, description } = req.body;
  if (!name) {
    return res.status(400).json({ message: 'Department name is required' });
  }

  try {
    const departmentId = await Department.create({ name, description });
    res.status(201).json({
      message: 'Department created successfully',
      id: departmentId
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error creating department' });
  }
};

exports.updateDepartment = async (req, res) => {
  const { name, description } = req.body;
  const departmentId = req.params.id;

  if (!name) {
    return res.status(400).json({ message: 'Department name is required' });
  }

  try {
    const department = await Department.findById(departmentId);
    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    const success = await Department.update(departmentId, { name, description });
    if (success) {
      res.json({ message: 'Department updated successfully' });
    } else {
      res.status(400).json({ message: 'Failed to update department' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error updating department' });
  }
};

exports.deleteDepartment = async (req, res) => {
  try {
    const success = await Department.delete(req.params.id);
    if (success) {
      res.json({ message: 'Department deleted successfully' });
    } else {
      res.status(404).json({ message: 'Department not found' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error deleting department' });
  }
};
