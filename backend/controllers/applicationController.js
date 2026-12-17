const ExhibitorApplication = require('../models/ExhibitorApplication');
const Exhibitor = require('../models/Exhibitor');
const Notification = require('../models/Notification');
const { getIO } = require('../socket');

// @desc    Apply for expo participation
// @route   POST /api/applications
// @access  Private (Exhibitor)
exports.applyForExpo = async (req, res, next) => {
  try {
    const { expoId, boothPreference, notes } = req.body;

    if (!expoId) {
      return res.status(400).json({ success: false, message: 'Expo ID is required' });
    }

    const exhibitor = await Exhibitor.findOne({ user: req.user.id });
    if (!exhibitor) {
      return res.status(400).json({ success: false, message: 'Please create your exhibitor profile first' });
    }

    // Check duplicate
    const existing = await ExhibitorApplication.findOne({
      expo: expoId,
      exhibitor: exhibitor._id
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'You have already submitted an application for this expo. Status: ' + existing.status
      });
    }

    const documents = [];
    if (req.files && req.files.length > 0) {
      req.files.forEach((file) => {
        documents.push({
          name: file.originalname,
          fileUrl: `/uploads/${file.filename}`
        });
      });
    }

    const application = await ExhibitorApplication.create({
      expo: expoId,
      exhibitor: exhibitor._id,
      user: req.user.id,
      boothPreference: boothPreference || 'Standard',
      notes: notes || '',
      documents
    });

    // Notify admins
    try {
      const io = getIO();
      if (io) {
        io.to('role:admin').emit('notification:new', {
          title: 'New Exhibitor Application',
          message: `${exhibitor.companyName} applied for expo participation.`,
          type: 'application'
        });
      }
    } catch (e) {
      console.warn('Socket notification error:', e.message);
    }

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: application
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get my applications
// @route   GET /api/applications/my
// @access  Private (Exhibitor)
exports.getMyApplications = async (req, res, next) => {
  try {
    const exhibitor = await Exhibitor.findOne({ user: req.user.id });
    if (!exhibitor) {
      return res.status(200).json({ success: true, count: 0, data: [] });
    }

    const applications = await ExhibitorApplication.find({ exhibitor: exhibitor._id })
      .populate('expo', 'title category startDate endDate venue city bannerImage status')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all applications (admin)
// @route   GET /api/applications
// @access  Private (Admin)
exports.getApplications = async (req, res, next) => {
  try {
    const { expoId, status, page = 1, limit = 20 } = req.query;
    const query = {};

    if (expoId) query.expo = expoId;
    if (status && status !== 'all') query.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await ExhibitorApplication.countDocuments(query);
    const applications = await ExhibitorApplication.find(query)
      .populate('expo', 'title category venue startDate endDate')
      .populate('exhibitor')
      .populate('user', 'name email phone avatar')
      .populate('reviewedBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      count: applications.length,
      data: applications
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single application
// @route   GET /api/applications/:id
// @access  Private
exports.getApplicationById = async (req, res, next) => {
  try {
    const application = await ExhibitorApplication.findById(req.params.id)
      .populate('expo')
      .populate('exhibitor')
      .populate('user', 'name email phone avatar')
      .populate('reviewedBy', 'name');

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    res.status(200).json({ success: true, data: application });
  } catch (error) {
    next(error);
  }
};

// @desc    Update application status (approve / reject)
// @route   PUT /api/applications/:id/status
// @access  Private (Admin)
exports.updateApplicationStatus = async (req, res, next) => {
  try {
    const { status, rejectionReason } = req.body;

    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const application = await ExhibitorApplication.findById(req.params.id)
      .populate('expo', 'title')
      .populate('exhibitor');

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    application.status = status;
    application.rejectionReason = status === 'rejected' ? (rejectionReason || 'Application does not meet requirements.') : '';
    application.reviewedAt = new Date();
    application.reviewedBy = req.user.id;
    await application.save();

    // Create Notification for the Exhibitor user
    const notifTitle = status === 'approved' ? 'Application Approved!' : 'Application Update';
    const notifMsg = status === 'approved'
      ? `Congratulations! Your exhibitor application for "${application.expo.title}" has been APPROVED. You can now select and reserve your booth.`
      : `Your application for "${application.expo.title}" has been REJECTED. Reason: ${application.rejectionReason}`;

    const notification = await Notification.create({
      recipient: application.user,
      sender: req.user.id,
      title: notifTitle,
      message: notifMsg,
      type: 'application',
      link: status === 'approved' ? `/dashboard/booths?expoId=${application.expo._id}` : '/dashboard/applications'
    });

    // Real-time socket alert
    try {
      const io = getIO();
      if (io) {
        io.to(`user:${application.user}`).emit('notification:new', {
          id: notification._id,
          title: notifTitle,
          message: notifMsg,
          type: 'application',
          createdAt: notification.createdAt
        });
      }
    } catch (e) {
      console.warn('Socket alert error:', e.message);
    }

    res.status(200).json({
      success: true,
      message: `Application status updated to ${status}`,
      data: application
    });
  } catch (error) {
    next(error);
  }
};
