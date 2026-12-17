const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getRegistrationTrends,
  getBoothOccupancy,
  getPopularSessions,
  exportReportCSV
} = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/registrations', getRegistrationTrends);
router.get('/booths', getBoothOccupancy);
router.get('/sessions', getPopularSessions);
router.get('/export', exportReportCSV);

module.exports = router;
