const express = require('express');
const router = express.Router();
const {
  getExhibitors,
  getExhibitorById,
  getProfile,
  updateProfile
} = require('../controllers/exhibitorController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', getExhibitors);
router.get('/me/profile', protect, authorize('exhibitor'), getProfile);
router.put('/profile', protect, authorize('exhibitor'), upload.single('logo'), updateProfile);
router.get('/:id', getExhibitorById);

module.exports = router;
