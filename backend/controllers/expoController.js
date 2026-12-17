const Expo = require('../models/Expo');
const Booth = require('../models/Booth');
const Session = require('../models/Session');
const ExhibitorApplication = require('../models/ExhibitorApplication');

// @desc    Get all expos (public or filtered)
// @route   GET /api/expos
// @access  Public
exports.getExpos = async (req, res, next) => {
  try {
    const { category, status, city, search, page = 1, limit = 12, upcoming } = req.query;
    const query = {};

    // For public users without admin status filter, show published/ongoing
    if (status && status !== 'all') {
      query.status = status;
    } else if (!req.user || req.user.role !== 'admin') {
      query.status = { $in: ['published', 'ongoing'] };
    }

    if (category && category !== 'all') {
      query.category = category;
    }

    if (city) {
      query.city = { $regex: city, $options: 'i' };
    }

    if (upcoming === 'true') {
      query.startDate = { $gte: new Date() };
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { venue: { $regex: search, $options: 'i' } },
        { city: { $regex: search, $options: 'i' } },
        { theme: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Expo.countDocuments(query);
    const expos = await Expo.find(query)
      .populate('organizer', 'name email')
      .sort({ startDate: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      count: expos.length,
      data: expos
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single expo
// @route   GET /api/expos/:id
// @access  Public
exports.getExpoById = async (req, res, next) => {
  try {
    const expo = await Expo.findById(req.params.id).populate('organizer', 'name email phone avatar');

    if (!expo) {
      return res.status(404).json({ success: false, message: 'Expo not found' });
    }

    // Attach statistics
    const totalBooths = await Booth.countDocuments({ expo: expo._id });
    const availableBooths = await Booth.countDocuments({ expo: expo._id, status: 'available' });
    const bookedBooths = await Booth.countDocuments({ expo: expo._id, status: { $in: ['reserved', 'occupied'] } });
    const totalSessions = await Session.countDocuments({ expo: expo._id });
    const approvedExhibitors = await ExhibitorApplication.countDocuments({ expo: expo._id, status: 'approved' });

    res.status(200).json({
      success: true,
      data: {
        ...expo.toObject(),
        stats: {
          totalBooths,
          availableBooths,
          bookedBooths,
          totalSessions,
          approvedExhibitors
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new expo
// @route   POST /api/expos
// @access  Private (Admin)
exports.createExpo = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      theme,
      startDate,
      endDate,
      startTime,
      endTime,
      venue,
      city,
      country,
      registrationDeadline,
      maxAttendees,
      status
    } = req.body;

    let bannerImage = req.body.bannerImage || '';
    if (req.file) {
      bannerImage = `/uploads/${req.file.filename}`;
    }

    const expo = await Expo.create({
      title,
      description,
      category,
      theme: theme || '',
      startDate,
      endDate,
      startTime: startTime || '09:00',
      endTime: endTime || '18:00',
      venue,
      city,
      country,
      bannerImage,
      registrationDeadline: registrationDeadline || endDate,
      maxAttendees: maxAttendees ? parseInt(maxAttendees) : 500,
      status: status || 'published',
      organizer: req.user.id
    });

    res.status(201).json({
      success: true,
      message: 'Expo created successfully',
      data: expo
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update expo
// @route   PUT /api/expos/:id
// @access  Private (Admin)
exports.updateExpo = async (req, res, next) => {
  try {
    let expo = await Expo.findById(req.params.id);

    if (!expo) {
      return res.status(404).json({ success: false, message: 'Expo not found' });
    }

    const updateData = { ...req.body };
    if (req.file) {
      updateData.bannerImage = `/uploads/${req.file.filename}`;
    }

    expo = await Expo.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      message: 'Expo updated successfully',
      data: expo
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete expo
// @route   DELETE /api/expos/:id
// @access  Private (Admin)
exports.deleteExpo = async (req, res, next) => {
  try {
    const expo = await Expo.findById(req.params.id);

    if (!expo) {
      return res.status(404).json({ success: false, message: 'Expo not found' });
    }

    // Cascade delete associated booths, sessions, applications
    await Booth.deleteMany({ expo: expo._id });
    await Session.deleteMany({ expo: expo._id });
    await ExhibitorApplication.deleteMany({ expo: expo._id });
    await Expo.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Expo and associated records removed successfully'
    });
  } catch (error) {
    next(error);
  }
};
