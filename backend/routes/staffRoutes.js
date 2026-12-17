const express = require('express');
const router = express.Router();
const {
  getStaff,
  createStaff,
  updateStaff,
  deleteStaff
} = require('../controllers/staffController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, getStaff);
router.post('/', protect, authorize('exhibitor'), createStaff);
router.put('/:id', protect, authorize('exhibitor', 'admin'), updateStaff);
router.delete('/:id', protect, authorize('exhibitor', 'admin'), deleteStaff);

module.exports = router;
