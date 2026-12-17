const User = require('../models/User');
const Exhibitor = require('../models/Exhibitor');
const BoothReservation = require('../models/BoothReservation');
const Booth = require('../models/Booth');
const Expo = require('../models/Expo');
const LoginLog = require('../models/LoginLog');
const AttendeeRegistration = require('../models/AttendeeRegistration');

// @desc    Get Creator Command Center Overview Metrics
// @route   GET /api/creator/overview
// @access  Private (Creators Hassan & Zaid Only)
exports.getCreatorOverview = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalAttendees,
      totalExhibitors,
      totalAdmins,
      totalLogins,
      successfulLogins,
      failedLogins,
      totalExpos,
      totalBooths,
      bookedBooths,
      recentLogins
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'attendee' }),
      User.countDocuments({ role: 'exhibitor' }),
      User.countDocuments({ role: 'admin' }),
      LoginLog.countDocuments(),
      LoginLog.countDocuments({ status: 'success' }),
      LoginLog.countDocuments({ status: 'failed' }),
      Expo.countDocuments(),
      Booth.countDocuments(),
      Booth.countDocuments({ isBooked: true }),
      LoginLog.find().sort({ createdAt: -1 }).limit(10)
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalAttendees,
        totalExhibitors,
        totalAdmins,
        totalLogins,
        successfulLogins,
        failedLogins,
        totalExpos,
        totalBooths,
        bookedBooths,
        occupancyRate: totalBooths > 0 ? Math.round((bookedBooths / totalBooths) * 100) : 0,
        recentLogins,
        creators: [
          { email: 'hassan@gmail.com', name: 'Hassan', role: 'Lead System Creator & Architect' },
          { email: 'zaid@gmail.com', name: 'Zaid', role: 'Co-System Creator & Architect' }
        ]
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get All Registered Users with Plain Passwords & Company Profiles
// @route   GET /api/creator/users
// @access  Private (Creators Hassan & Zaid Only)
exports.getCreatorUsers = async (req, res, next) => {
  try {
    const { role, search } = req.query;
    const filter = {};

    if (role && role !== 'all') {
      filter.role = role;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    // Select users including plainPassword
    const users = await User.find(filter)
      .select('+password')
      .sort({ createdAt: -1 })
      .lean();

    // Fetch all exhibitor profiles and booth reservations to map company details
    const exhibitors = await Exhibitor.find().lean();
    const reservations = await BoothReservation.find({ status: 'confirmed' })
      .populate('booth')
      .populate('expo', 'title')
      .lean();

    const exhibitorMap = {};
    for (const ex of exhibitors) {
      if (ex.user) {
        exhibitorMap[ex.user.toString()] = ex;
      }
    }

    const reservationMap = {};
    for (const r of reservations) {
      if (r.exhibitor) {
        reservationMap[r.exhibitor.toString()] = r;
      }
    }

    const enrichedUsers = users.map((u) => {
      const exProfile = exhibitorMap[u._id.toString()];
      let company = null;
      if (exProfile) {
        const resv = reservationMap[exProfile._id.toString()];
        company = {
          exhibitorId: exProfile._id,
          companyName: exProfile.companyName,
          category: exProfile.category,
          website: exProfile.website,
          contactEmail: exProfile.contactEmail,
          contactPhone: exProfile.contactPhone,
          address: exProfile.address,
          boothNumber: resv?.booth?.boothNumber || 'Unassigned',
          expoTitle: resv?.expo?.title || 'None'
        };
      }

      return {
        _id: u._id,
        name: u.name,
        email: u.email,
        phone: u.phone || 'N/A',
        role: u.role,
        isCreator: u.isCreator || u.email === 'hassan@gmail.com' || u.email === 'zaid@gmail.com',
        plainPassword: u.plainPassword || '(Set via Encrypted Hash)',
        avatar: u.avatar,
        createdAt: u.createdAt,
        updatedAt: u.updatedAt,
        company
      };
    });

    res.status(200).json({
      success: true,
      count: enrichedUsers.length,
      data: enrichedUsers
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get All Login Logs & Activity History
// @route   GET /api/creator/logins
// @access  Private (Creators Hassan & Zaid Only)
exports.getCreatorLogins = async (req, res, next) => {
  try {
    const { status, search, limit = 100 } = req.query;
    const filter = {};

    if (status && status !== 'all') {
      filter.status = status;
    }

    if (search) {
      filter.$or = [
        { email: { $regex: search, $options: 'i' } },
        { name: { $regex: search, $options: 'i' } },
        { ipAddress: { $regex: search, $options: 'i' } }
      ];
    }

    const logins = await LoginLog.find(filter)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .lean();

    res.status(200).json({
      success: true,
      count: logins.length,
      data: logins
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete User by Creator
// @route   DELETE /api/creator/users/:id
// @access  Private (Creators Hassan & Zaid Only)
exports.deleteCreatorUser = async (req, res, next) => {
  try {
    const targetUser = await User.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Protect Hassan & Zaid creator accounts from deletion
    if (targetUser.email === 'hassan@gmail.com' || targetUser.email === 'zaid@gmail.com') {
      return res.status(403).json({
        success: false,
        message: 'System Creator accounts (Hassan & Zaid) are protected and cannot be deleted.'
      });
    }

    await User.findByIdAndDelete(req.params.id);
    // Cleanup exhibitor profile if exists
    await Exhibitor.deleteMany({ user: req.params.id });
    await AttendeeRegistration.deleteMany({ attendee: req.params.id });

    res.status(200).json({
      success: true,
      message: `User ${targetUser.email} was successfully deleted by Creator.`
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update User by Creator
// @route   PUT /api/creator/users/:id
// @access  Private (Creators Hassan & Zaid Only)
exports.updateCreatorUser = async (req, res, next) => {
  try {
    const { name, email, role, phone, newPassword } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (name) user.name = name;
    if (email) user.email = email;
    if (role) user.role = role;
    if (phone !== undefined) user.phone = phone;

    if (newPassword && newPassword.length >= 6) {
      user.password = newPassword;
      user.plainPassword = newPassword;
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'User credentials and information updated successfully',
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        plainPassword: user.plainPassword
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Clear Login Logs
// @route   DELETE /api/creator/logins
// @access  Private (Creators Hassan & Zaid Only)
exports.clearCreatorLogins = async (req, res, next) => {
  try {
    await LoginLog.deleteMany({});
    res.status(200).json({
      success: true,
      message: 'All system login logs have been cleared successfully.'
    });
  } catch (error) {
    next(error);
  }
};
