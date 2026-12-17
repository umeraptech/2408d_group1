const express = require('express');
const router = express.Router();
const {
  getBoothsByExpo,
  getBoothById,
  createBooth,
  createBatchBooths,
  updateBooth,
  deleteBooth,
  reserveBooth,
  assignBooth,
  cancelBoothReservation
} = require('../controllers/boothController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getBoothsByExpo);
router.get('/:id', getBoothById);

router.post('/', protect, authorize('admin'), createBooth);
router.post('/batch', protect, authorize('admin'), createBatchBooths);
router.put('/:id', protect, authorize('admin'), updateBooth);
router.delete('/:id', protect, authorize('admin'), deleteBooth);
router.post('/:id/assign', protect, authorize('admin'), assignBooth);

router.post('/:id/reserve', protect, authorize('exhibitor'), reserveBooth);
router.post('/:id/cancel', protect, cancelBoothReservation);

module.exports = router;
