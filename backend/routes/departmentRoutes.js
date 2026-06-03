const express = require('express');
const router = express.Router();
const departmentController = require('../controllers/departmentController');
const { auth, authorize } = require('../middleware/authMiddleware');

router.use(auth); // Require auth for all department routes

router.get('/', authorize(['admin', 'hr', 'manager']), departmentController.getDepartments);
router.get('/:id', authorize(['admin', 'hr', 'manager']), departmentController.getDepartmentById);
router.post('/', authorize(['admin', 'hr']), departmentController.createDepartment);
router.put('/:id', authorize(['admin', 'hr']), departmentController.updateDepartment);
router.delete('/:id', authorize(['admin', 'hr']), departmentController.deleteDepartment);

module.exports = router;
