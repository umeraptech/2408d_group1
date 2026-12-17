const express = require('express');
const router = express.Router();
const {
  applyForExpo,
  getMyApplications,
  getApplications,
  getApplicationById,
  updateApplicationStatus
} = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);

router.post('/', authorize('exhibitor'), upload.array('documents', 5), applyForExpo);
router.get('/my', authorize('exhibitor'), getMyApplications);
router.get('/', authorize('admin'), getApplications);
router.get('/:id', getApplicationById);
router.put('/:id/status', authorize('admin'), updateApplicationStatus);

module.exports = router;
