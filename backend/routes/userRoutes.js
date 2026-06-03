const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { auth, authorize } = require('../middleware/authMiddleware');

router.use(auth); // Require auth for all user routes

router.get('/', authorize(['admin', 'hr']), userController.getUsers);
router.get('/:id', authorize(['admin', 'hr']), userController.getUserById);
router.post('/', authorize('admin'), userController.createUser);
router.put('/:id', authorize('admin'), userController.updateUser);
router.delete('/:id', authorize('admin'), userController.deleteUser);

module.exports = router;
