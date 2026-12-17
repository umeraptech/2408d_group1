const express = require('express');
const router = express.Router();
const {
  getSessionsByExpo,
  createSession,
  updateSession,
  deleteSession,
  registerForSession,
  cancelSessionRegistration,
  toggleBookmark,
  getMySessions
} = require('../controllers/sessionController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Optional auth helper middleware for public endpoint so we can check if req.user is attendee
const optionalProtect = async (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      const jwt = require('jsonwebtoken');
      const User = require('../models/User');
      const token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'eventsphere_super_secret_jwt_key_2026_secure');
      req.user = await User.findById(decoded.id);
    } catch (e) {
      // Ignore token failure
    }
  }
  next();
};

router.get('/', optionalProtect, getSessionsByExpo);
router.get('/my/schedule', protect, getMySessions);

router.post('/', protect, authorize('admin'), upload.single('speakerPhoto'), createSession);
router.put('/:id', protect, authorize('admin'), upload.single('speakerPhoto'), updateSession);
router.delete('/:id', protect, authorize('admin'), deleteSession);

router.post('/:id/register', protect, registerForSession);
router.post('/:id/cancel', protect, cancelSessionRegistration);
router.post('/:id/bookmark', protect, toggleBookmark);

module.exports = router;
