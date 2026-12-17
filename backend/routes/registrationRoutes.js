const express = require('express');
const router = express.Router();
const {
  registerForExpo,
  getMyRegistrations,
  getAllRegistrations,
  cancelRegistration
} = require('../controllers/registrationController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.post('/', registerForExpo);
router.get('/my', getMyRegistrations);
router.get('/', authorize('admin'), getAllRegistrations);
router.post('/:id/cancel', cancelRegistration);

module.exports = router;
