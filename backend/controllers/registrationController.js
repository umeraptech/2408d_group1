const AttendeeRegistration = require('../models/AttendeeRegistration');
const Expo = require('../models/Expo');
const Notification = require('../models/Notification');
const crypto = require('crypto');

// @desc    Register for an expo (Attendee) - ATOMIC CAPACITY SAFE
// @route   POST /api/registrations
// @access  Private (Attendee)
exports.registerForExpo = async (req, res, next) => {
  try {
    const { expoId, notes } = req.body;

    if (!expoId) {
      return res.status(400).json({ success: false, message: 'Expo ID is required' });
    }

    // Check existing registration
    const existing = await AttendeeRegistration.findOne({
      expo: expoId,
      attendee: req.user.id,
      status: 'confirmed'
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'You are already registered for this expo! View your ticket in My Registrations.'
      });
    }

    // Atomically increment attendee count if less than maxAttendees
    const expo = await Expo.findOneAndUpdate(
      {
        _id: expoId,
        $expr: { $lt: ['$currentAttendeesCount', '$maxAttendees'] }
      },
      {
        $inc: { currentAttendeesCount: 1 }
      },
      { new: true }
    );

    if (!expo) {
      return res.status(400).json({
        success: false,
        message: 'This expo has reached maximum attendee capacity or is not accepting registrations.'
      });
    }

    // Generate unique ticket number
    const ticketNumber = `ES-${expo._id.toString().substring(18).toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const registration = await AttendeeRegistration.findOneAndUpdate(
      { expo: expoId, attendee: req.user.id },
      {
        ticketNumber,
        status: 'confirmed',
        notes: notes || ''
      },
      { upsert: true, new: true }
    ).populate('expo');

    await Notification.create({
      recipient: req.user.id,
      title: 'Expo Registration Confirmed!',
      message: `You are confirmed for "${expo.title}". Your digital ticket number is ${ticketNumber}.`,
      type: 'announcement',
      link: '/dashboard/tickets'
    });

    res.status(201).json({
      success: true,
      message: `Registration confirmed for ${expo.title}!`,
      data: registration
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get my registrations (Attendee)
// @route   GET /api/registrations/my
// @access  Private (Attendee)
exports.getMyRegistrations = async (req, res, next) => {
  try {
    const registrations = await AttendeeRegistration.find({
      attendee: req.user.id
    })
      .populate('expo')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: registrations.length,
      data: registrations
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all registrations (Admin)
// @route   GET /api/registrations
// @access  Private (Admin)
exports.getAllRegistrations = async (req, res, next) => {
  try {
    const { expoId, status, search, page = 1, limit = 20 } = req.query;
    const query = {};

    if (expoId) query.expo = expoId;
    if (status && status !== 'all') query.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await AttendeeRegistration.countDocuments(query);
    const registrations = await AttendeeRegistration.find(query)
      .populate('expo', 'title venue city startDate endDate')
      .populate('attendee', 'name email phone avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      count: registrations.length,
      data: registrations
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel registration
// @route   POST /api/registrations/:id/cancel
// @access  Private
exports.cancelRegistration = async (req, res, next) => {
  try {
    const registration = await AttendeeRegistration.findById(req.params.id);

    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }

    if (req.user.role !== 'admin' && registration.attendee.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this registration' });
    }

    if (registration.status === 'confirmed') {
      registration.status = 'cancelled';
      await registration.save();

      // Decrement expo count
      await Expo.findByIdAndUpdate(registration.expo, {
        $inc: { currentAttendeesCount: -1 }
      });
    }

    res.status(200).json({
      success: true,
      message: 'Registration has been cancelled successfully',
      data: registration
    });
  } catch (error) {
    next(error);
  }
};
