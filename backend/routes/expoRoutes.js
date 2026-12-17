const express = require('express');
const router = express.Router();
const {
  getExpos,
  getExpoById,
  createExpo,
  updateExpo,
  deleteExpo
} = require('../controllers/expoController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Optional auth helper middleware for public endpoint so we can check if req.user is admin
const optionalProtect = async (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      const jwt = require('jsonwebtoken');
      const User = require('../models/User');
      const token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'eventsphere_super_secret_jwt_key_2026_secure');
      req.user = await User.findById(decoded.id);
    } catch (e) {
      // Ignore token failure for public endpoints
    }
  }
  next();
};

router.route('/')
  .get(optionalProtect, getExpos)
  .post(protect, authorize('admin'), upload.single('bannerImage'), createExpo);

router.route('/:id')
  .get(getExpoById)
  .put(protect, authorize('admin'), upload.single('bannerImage'), updateExpo)
  .delete(protect, authorize('admin'), deleteExpo);

module.exports = router;
