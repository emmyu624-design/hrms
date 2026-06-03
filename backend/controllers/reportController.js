const Employee = require('../models/Employee');
const Department = require('../models/Department');
const Position = require('../models/Position');

exports.getEmployeeStatusStats = async (req, res) => {
  try {
    const employees = await Employee.findAll();
    const departments = await Department.findAll();
    const positions = await Position.findAll();

    const totalEmployees = employees.length;
    const totalDepartments = departments.length;
    const totalPositions = positions.length;

    // Status counts
    const statusCounts = { active: 0, inactive: 0, terminated: 0 };
    employees.forEach(e => {
      const s = (e.status || 'active').toLowerCase();
      if (statusCounts[s] !== undefined) {
        statusCounts[s]++;
      }
    });

    // Department breakdown
    const deptStats = departments.map(d => {
      const deptEmployees = employees.filter(e => Number(e.department_id) === Number(d.id));
      const totalSalary = deptEmployees.reduce((sum, e) => sum + Number(e.salary || 0), 0);
      return {
        department_id: d.id,
        department_name: d.name,
        employee_count: deptEmployees.length,
        total_salary: totalSalary
      };
    });

    // Unassigned employees check
    const unassigned = employees.filter(e => !e.department_id);
    if (unassigned.length > 0) {
      const totalSalary = unassigned.reduce((sum, e) => sum + Number(e.salary || 0), 0);
      deptStats.push({
        department_id: null,
        department_name: 'Unassigned',
        employee_count: unassigned.length,
        total_salary: totalSalary
      });
    }

    const totalSalaryExpenses = employees.reduce((sum, e) => sum + Number(e.salary || 0), 0);
    const averageSalary = totalEmployees > 0 ? (totalSalaryExpenses / totalEmployees) : 0;

    res.json({
      summary: {
        totalEmployees,
        totalDepartments,
        totalPositions,
        totalSalaryExpenses,
        averageSalary
      },
      statusDistribution: statusCounts,
      departmentDistribution: deptStats
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error generating metrics report' });
  }
};
