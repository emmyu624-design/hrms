const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');
const { auth, authorize } = require('../middleware/authMiddleware');

router.use(auth); // Require auth for all employee routes

router.get('/', authorize(['admin', 'hr', 'manager']), employeeController.getEmployees);
router.get('/:id', authorize(['admin', 'hr', 'manager']), employeeController.getEmployeeById);
router.post('/', authorize(['admin', 'hr']), employeeController.createEmployee);
router.put('/:id', authorize(['admin', 'hr']), employeeController.updateEmployee);
router.delete('/:id', authorize(['admin', 'hr']), employeeController.deleteEmployee);

module.exports = router;
