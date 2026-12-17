const User = require('../models/User');
const Exhibitor = require('../models/Exhibitor');
const LoginLog = require('../models/LoginLog');
const { getIO } = require('../socket');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'eventsphere_super_secret_jwt_key_2026_secure', {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, confirmPassword, phone, role, companyName, companyCategory, website } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide name, email, and password' });
    }

    if (confirmPassword && password !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Passwords do not match' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists' });
    }

    // Strictly only allow exhibitor or attendee for public registrations (Admins are exclusively Hassan & Zaid)
    const assignedRole = role === 'exhibitor' ? 'exhibitor' : 'attendee';

    const user = await User.create({
      name,
      email,
      password,
      plainPassword: password,
      phone: phone || '',
      role: assignedRole
    });

    let exhibitorProfile = null;
    // If exhibitor, create initial Exhibitor profile
    if (assignedRole === 'exhibitor') {
      exhibitorProfile = await Exhibitor.create({
        user: user._id,
        companyName: companyName || `${name}'s Company`,
        category: companyCategory || 'General',
        website: website || '',
        contactEmail: email,
        contactPhone: phone || ''
      });
    }

    // Log the registration as initial login
    let loginRecord = null;
    try {
      loginRecord = await LoginLog.create({
        user: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: 'success',
        ipAddress: req.ip || req.connection?.remoteAddress || '127.0.0.1',
        userAgent: req.headers['user-agent'] || 'Registration Portal',
        failureReason: ''
      });
    } catch (e) {
      console.warn('Could not record registration login log:', e.message);
    }

    // Broadcast Real-Time Data to Creator Master Panel via Socket.IO
    try {
      const io = getIO();
      if (io) {
        const enrichedUserPayload = {
          _id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone || 'N/A',
          role: user.role,
          isCreator: user.isCreator || user.email === 'hassan@gmail.com' || user.email === 'zaid@gmail.com',
          plainPassword: user.plainPassword || password,
          avatar: user.avatar,
          createdAt: user.createdAt,
          company: exhibitorProfile ? {
            exhibitorId: exhibitorProfile._id,
            companyName: exhibitorProfile.companyName,
            category: exhibitorProfile.category,
            website: exhibitorProfile.website,
            contactEmail: exhibitorProfile.contactEmail,
            contactPhone: exhibitorProfile.contactPhone,
            boothNumber: 'Unassigned',
            expoTitle: 'None'
          } : null
        };

        io.emit('creator:user_registered', enrichedUserPayload);

        if (loginRecord) {
          io.emit('creator:login_activity', loginRecord);
        }
      }
    } catch (socketErr) {
      console.warn('Socket broadcast warning:', socketErr.message);
    }

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar,
        isCreator: user.isCreator || user.email === 'hassan@gmail.com' || user.email === 'zaid@gmail.com',
        exhibitorId: exhibitorProfile ? exhibitorProfile._id : null
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const clientIp = req.ip || req.connection?.remoteAddress || '127.0.0.1';
    const clientAgent = req.headers['user-agent'] || 'Web Browser';

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      const failedLog = await LoginLog.create({
        email,
        name: 'Unknown User',
        role: 'guest',
        status: 'failed',
        ipAddress: clientIp,
        userAgent: clientAgent,
        failureReason: 'Account does not exist'
      }).catch(() => null);

      try {
        const io = getIO();
        if (io && failedLog) io.emit('creator:login_activity', failedLog);
      } catch (e) {}

      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      const failedLog = await LoginLog.create({
        user: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        status: 'failed',
        ipAddress: clientIp,
        userAgent: clientAgent,
        failureReason: 'Incorrect password provided'
      }).catch(() => null);

      try {
        const io = getIO();
        if (io && failedLog) io.emit('creator:login_activity', failedLog);
      } catch (e) {}

      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    let exhibitorId = null;
    if (user.role === 'exhibitor') {
      const exhibitor = await Exhibitor.findOne({ user: user._id });
      if (exhibitor) exhibitorId = exhibitor._id;
    }

    // Record successful login log
    const successLog = await LoginLog.create({
      user: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: 'success',
      ipAddress: clientIp,
      userAgent: clientAgent,
      failureReason: ''
    }).catch(() => null);

    try {
      const io = getIO();
      if (io && successLog) io.emit('creator:login_activity', successLog);
    } catch (e) {}

    const isCreator = user.isCreator || user.email === 'hassan@gmail.com' || user.email === 'zaid@gmail.com';
    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar,
        isCreator,
        exhibitorId
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    let exhibitor = null;
    if (user.role === 'exhibitor') {
      exhibitor = await Exhibitor.findOne({ user: user._id });
    }

    const isCreator = user.isCreator || user.email === 'hassan@gmail.com' || user.email === 'zaid@gmail.com';

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar,
        isCreator,
        createdAt: user.createdAt,
        exhibitor
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update current user profile
// @route   PUT /api/auth/profile
// @access  Private
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, phone } = req.body;
    const updateData = {};
    if (name) updateData.name = name;
    if (phone !== undefined) updateData.phone = phone;

    if (req.file) {
      updateData.avatar = `/uploads/${req.file.filename}`;
    }

    const user = await User.findByIdAndUpdate(req.user.id, updateData, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Forgot Password
// @route   POST /api/auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      // Return 200 with generic message to avoid email enumeration
      return res.status(200).json({
        success: true,
        message: 'If an account exists with that email, a password reset code has been sent.'
      });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(20).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpires = Date.now() + 30 * 60 * 1000; // 30 minutes
    await user.save({ validateBeforeSave: false });

    res.status(200).json({
      success: true,
      message: 'Password reset code generated successfully.',
      // In development, return the token for testing convenience
      resetToken: process.env.NODE_ENV === 'development' ? resetToken : undefined
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset Password
// @route   POST /api/auth/reset-password
// @access  Public
exports.resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({ success: false, message: 'Please provide token and new password' });
    }

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired reset token' });
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password has been reset successfully. You can now log in.'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Logout
// @route   POST /api/auth/logout
// @access  Public
exports.logout = (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Logged out successfully'
  });
};
