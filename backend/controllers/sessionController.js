const Session = require('../models/Session');
const SessionRegistration = require('../models/SessionRegistration');
const Bookmark = require('../models/Bookmark');
const Notification = require('../models/Notification');

// @desc    Get all sessions for an expo
// @route   GET /api/sessions?expoId=...
// @access  Public
exports.getSessionsByExpo = async (req, res, next) => {
  try {
    const { expoId, category, date } = req.query;

    if (!expoId) {
      return res.status(400).json({ success: false, message: 'Expo ID is required' });
    }

    const query = { expo: expoId };
    if (category && category !== 'all') query.category = category;
    if (date) query.date = new Date(date);

    const sessions = await Session.find(query).sort({ date: 1, startTime: 1 });

    // If user is authenticated, attach isBookmarked and isRegistered
    let userBookmarks = [];
    let userRegistrations = [];

    if (req.user) {
      const bmarks = await Bookmark.find({ user: req.user.id, expo: expoId });
      userBookmarks = bmarks.map((b) => b.session.toString());

      const regs = await SessionRegistration.find({
        attendee: req.user.id,
        expo: expoId,
        status: 'registered'
      });
      userRegistrations = regs.map((r) => r.session.toString());
    }

    const formatted = sessions.map((s) => ({
      ...s.toObject(),
      isBookmarked: userBookmarks.includes(s._id.toString()),
      isRegistered: userRegistrations.includes(s._id.toString()),
      isFull: s.currentParticipantsCount >= s.maxParticipants
    }));

    res.status(200).json({
      success: true,
      count: formatted.length,
      data: formatted
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create session
// @route   POST /api/sessions
// @access  Private (Admin)
exports.createSession = async (req, res, next) => {
  try {
    const {
      expo,
      title,
      description,
      speakerName,
      speakerBio,
      date,
      startTime,
      endTime,
      venue,
      category,
      maxParticipants
    } = req.body;

    let speakerPhoto = req.body.speakerPhoto || '';
    if (req.file) {
      speakerPhoto = `/uploads/${req.file.filename}`;
    }

    const session = await Session.create({
      expo,
      title,
      description,
      speakerName,
      speakerBio: speakerBio || '',
      speakerPhoto,
      date,
      startTime,
      endTime,
      venue,
      category: category || 'Keynote',
      maxParticipants: maxParticipants ? parseInt(maxParticipants) : 100
    });

    res.status(201).json({
      success: true,
      message: 'Session created successfully',
      data: session
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update session
// @route   PUT /api/sessions/:id
// @access  Private (Admin)
exports.updateSession = async (req, res, next) => {
  try {
    const updateData = { ...req.body };
    if (req.file) {
      updateData.speakerPhoto = `/uploads/${req.file.filename}`;
    }

    const session = await Session.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    });

    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Session updated successfully',
      data: session
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete session
// @route   DELETE /api/sessions/:id
// @access  Private (Admin)
exports.deleteSession = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    await SessionRegistration.deleteMany({ session: session._id });
    await Bookmark.deleteMany({ session: session._id });
    await Session.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Session deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Register for session (Attendee) - ATOMIC CAPACITY SAFE
// @route   POST /api/sessions/:id/register
// @access  Private (Attendee)
exports.registerForSession = async (req, res, next) => {
  try {
    const sessionId = req.params.id;

    // Check existing registration
    const existing = await SessionRegistration.findOne({
      session: sessionId,
      attendee: req.user.id,
      status: 'registered'
    });

    if (existing) {
      return res.status(400).json({ success: false, message: 'You are already registered for this session' });
    }

    // Atomic conditional increment if participants count < maxParticipants
    const session = await Session.findOneAndUpdate(
      {
        _id: sessionId,
        $expr: { $lt: ['$currentParticipantsCount', '$maxParticipants'] }
      },
      {
        $inc: { currentParticipantsCount: 1 }
      },
      { new: true }
    );

    if (!session) {
      return res.status(400).json({
        success: false,
        message: 'This session is fully booked. No seats remaining.'
      });
    }

    // Upsert registration record
    await SessionRegistration.findOneAndUpdate(
      { session: sessionId, attendee: req.user.id },
      {
        expo: session.expo,
        status: 'registered'
      },
      { upsert: true, new: true }
    );

    await Notification.create({
      recipient: req.user.id,
      title: 'Session Registration Confirmed',
      message: `You have registered for the session "${session.title}" on ${new Date(session.date).toLocaleDateString()} at ${session.startTime}.`,
      type: 'schedule',
      link: `/dashboard/my-schedule`
    });

    res.status(200).json({
      success: true,
      message: `Successfully registered for "${session.title}"!`,
      data: session
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel session registration
// @route   POST /api/sessions/:id/cancel
// @access  Private (Attendee)
exports.cancelSessionRegistration = async (req, res, next) => {
  try {
    const sessionId = req.params.id;

    const reg = await SessionRegistration.findOne({
      session: sessionId,
      attendee: req.user.id,
      status: 'registered'
    });

    if (!reg) {
      return res.status(400).json({ success: false, message: 'You are not registered for this session' });
    }

    reg.status = 'cancelled';
    await reg.save();

    // Decrement count safely
    await Session.findByIdAndUpdate(sessionId, {
      $inc: { currentParticipantsCount: -1 }
    });

    res.status(200).json({
      success: true,
      message: 'Session registration cancelled'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle bookmark session
// @route   POST /api/sessions/:id/bookmark
// @access  Private
exports.toggleBookmark = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    const existing = await Bookmark.findOne({
      user: req.user.id,
      session: session._id
    });

    if (existing) {
      await Bookmark.findByIdAndDelete(existing._id);
      return res.status(200).json({
        success: true,
        isBookmarked: false,
        message: 'Session removed from bookmarks'
      });
    } else {
      await Bookmark.create({
        user: req.user.id,
        session: session._id,
        expo: session.expo
      });
      return res.status(200).json({
        success: true,
        isBookmarked: true,
        message: 'Session bookmarked!'
      });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's registered & bookmarked sessions
// @route   GET /api/sessions/my/schedule
// @access  Private
exports.getMySessions = async (req, res, next) => {
  try {
    const registrations = await SessionRegistration.find({
      attendee: req.user.id,
      status: 'registered'
    }).populate({
      path: 'session',
      populate: { path: 'expo', select: 'title venue city' }
    });

    const bookmarks = await Bookmark.find({
      user: req.user.id
    }).populate({
      path: 'session',
      populate: { path: 'expo', select: 'title venue city' }
    });

    res.status(200).json({
      success: true,
      registered: registrations.filter((r) => r.session).map((r) => r.session),
      bookmarked: bookmarks.filter((b) => b.session).map((b) => b.session)
    });
  } catch (error) {
    next(error);
  }
};
