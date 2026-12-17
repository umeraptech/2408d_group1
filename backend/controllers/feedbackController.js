const Feedback = require('../models/Feedback');
const Expo = require('../models/Expo');
const Notification = require('../models/Notification');

// @desc    Submit feedback/rating for an expo
// @route   POST /api/feedback
// @access  Private
exports.createFeedback = async (req, res, next) => {
  try {
    const { expoId, category, rating, message } = req.body;

    if (!expoId || !rating || !message) {
      return res.status(400).json({ success: false, message: 'Expo ID, rating (1-5), and feedback comments are required' });
    }

    const feedback = await Feedback.create({
      user: req.user.id,
      expo: expoId,
      category: category || 'General Experience',
      rating: parseInt(rating),
      message
    });

    res.status(201).json({
      success: true,
      message: 'Thank you for your feedback! It helps improve future expos.',
      data: feedback
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get feedback for a specific expo (public reviews)
// @route   GET /api/feedback/expo/:expoId
// @access  Public
exports.getExpoFeedback = async (req, res, next) => {
  try {
    const feedbackList = await Feedback.find({ expo: req.params.expoId })
      .populate('user', 'name role avatar')
      .sort({ createdAt: -1 });

    const avgRating =
      feedbackList.length > 0
        ? (feedbackList.reduce((acc, curr) => acc + curr.rating, 0) / feedbackList.length).toFixed(1)
        : 0;

    res.status(200).json({
      success: true,
      count: feedbackList.length,
      averageRating: parseFloat(avgRating),
      data: feedbackList
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all feedback (Admin)
// @route   GET /api/feedback
// @access  Private (Admin)
exports.getAllFeedback = async (req, res, next) => {
  try {
    const { expoId, status, rating, page = 1, limit = 20 } = req.query;
    const query = {};

    if (expoId) query.expo = expoId;
    if (status && status !== 'all') query.status = status;
    if (rating) query.rating = parseInt(rating);

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Feedback.countDocuments(query);
    const feedback = await Feedback.find(query)
      .populate('user', 'name email phone avatar role')
      .populate('expo', 'title venue city')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      count: feedback.length,
      data: feedback
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Respond to feedback / complaint (Admin)
// @route   PUT /api/feedback/:id/respond
// @access  Private (Admin)
exports.respondFeedback = async (req, res, next) => {
  try {
    const { adminResponse, status } = req.body;

    const feedback = await Feedback.findById(req.params.id)
      .populate('user', 'name email')
      .populate('expo', 'title');

    if (!feedback) {
      return res.status(404).json({ success: false, message: 'Feedback record not found' });
    }

    feedback.adminResponse = adminResponse || feedback.adminResponse;
    feedback.status = status || 'resolved';
    await feedback.save();

    // Notify user
    await Notification.create({
      recipient: feedback.user._id,
      title: 'Feedback Response Received',
      message: `The event team responded to your feedback regarding "${feedback.expo.title}". Response: "${adminResponse}"`,
      type: 'announcement'
    });

    res.status(200).json({
      success: true,
      message: 'Feedback response saved successfully',
      data: feedback
    });
  } catch (error) {
    next(error);
  }
};
