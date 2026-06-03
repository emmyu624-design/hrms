const express = require('express');
const router = express.Router();
const positionController = require('../controllers/positionController');
const { auth, authorize } = require('../middleware/authMiddleware');

router.use(auth); // Require auth for all position routes

router.get('/', authorize(['admin', 'hr', 'manager']), positionController.getPositions);
router.get('/:id', authorize(['admin', 'hr', 'manager']), positionController.getPositionById);
router.post('/', authorize(['admin', 'hr']), positionController.createPosition);
router.put('/:id', authorize(['admin', 'hr']), positionController.updatePosition);
router.delete('/:id', authorize(['admin', 'hr']), positionController.deletePosition);

module.exports = router;
