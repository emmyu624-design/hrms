const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { auth, authorize } = require('../middleware/authMiddleware');

router.use(auth); // Require auth for all report routes

router.get('/employee-status', authorize(['admin', 'hr', 'manager']), reportController.getEmployeeStatusStats);

module.exports = router;
