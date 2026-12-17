const express = require('express');
const router = express.Router();
const {
  getCreatorOverview,
  getCreatorUsers,
  getCreatorLogins,
  deleteCreatorUser,
  updateCreatorUser,
  clearCreatorLogins
} = require('../controllers/creatorController');
const { protect } = require('../middleware/auth');

// Middleware to strictly enforce Creator-Only Access (Hassan & Zaid)
const protectCreator = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required to access Creator Command Center.'
    });
  }

  const authorizedEmails = ['hassan@gmail.com', 'zaid@gmail.com'];
  const userEmail = (req.user.email || '').toLowerCase().trim();

  if (!authorizedEmails.includes(userEmail) && !req.user.isCreator) {
    return res.status(403).json({
      success: false,
      message: 'Access Forbidden. This panel is exclusively reserved for Creators Hassan (hassan@gmail.com) and Zaid (zaid@gmail.com).'
    });
  }

  next();
};

router.use(protect);
router.use(protectCreator);

router.get('/overview', getCreatorOverview);
router.get('/users', getCreatorUsers);
router.get('/logins', getCreatorLogins);
router.delete('/logins', clearCreatorLogins);
router.route('/users/:id')
  .put(updateCreatorUser)
  .delete(deleteCreatorUser);

module.exports = router;
