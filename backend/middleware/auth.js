const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route. Please log in.'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'eventsphere_super_secret_jwt_key_2026_secure');
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'The user belonging to this token no longer exists.'
      });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route. Invalid or expired token.'
    });
  }
};

exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role '${req.user ? req.user.role : 'guest'}' is not authorized to perform this action.`
      });
    }

    // Strictly enforce that ONLY zaid@gmail.com and hassan@gmail.com have admin privileges
    if (roles.includes('admin') || req.user.role === 'admin') {
      const email = (req.user.email || '').toLowerCase().trim();
      const authorizedAdmins = ['zaid@gmail.com', 'hassan@gmail.com'];
      if (!authorizedAdmins.includes(email)) {
        return res.status(403).json({
          success: false,
          message: 'Access Forbidden. Only zaid@gmail.com and hassan@gmail.com have administrative authority.'
        });
      }
    }

    next();
  };
};
