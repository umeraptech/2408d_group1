const express = require('express');
const router = express.Router();
const {
  createFeedback,
  getExpoFeedback,
  getAllFeedback,
  respondFeedback
} = require('../controllers/feedbackController');
const { protect, authorize } = require('../middleware/auth');

router.get('/expo/:expoId', getExpoFeedback);

router.post('/', protect, createFeedback);
router.get('/', protect, authorize('admin'), getAllFeedback);
router.put('/:id/respond', protect, authorize('admin'), respondFeedback);

module.exports = router;
