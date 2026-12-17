const Notification = require('../models/Notification');
const User = require('../models/User');
const { getIO } = require('../socket');

// @desc    Get user notifications
// @route   GET /api/notifications
// @access  Private
exports.getMyNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ recipient: req.user.id })
      .sort({ createdAt: -1 })
      .limit(50);

    const unreadCount = await Notification.countDocuments({ recipient: req.user.id, isRead: false });

    res.status(200).json({
      success: true,
      unreadCount,
      count: notifications.length,
      data: notifications
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark single notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
exports.markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user.id },
      { isRead: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Notification marked as read',
      data: notification
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark all user notifications as read
// @route   PUT /api/notifications/read-all
// @access  Private
exports.markAllAsRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ recipient: req.user.id, isRead: false }, { isRead: true });

    res.status(200).json({
      success: true,
      message: 'All notifications marked as read'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Send announcement / direct notification (Admin)
// @route   POST /api/notifications/broadcast
// @access  Private (Admin)
exports.sendNotification = async (req, res, next) => {
  try {
    const { title, message, targetRole, recipientId, link } = req.body;

    if (!title || !message) {
      return res.status(400).json({ success: false, message: 'Title and message are required' });
    }

    let recipients = [];
    if (recipientId) {
      recipients = [recipientId];
    } else {
      const query = targetRole && targetRole !== 'all' ? { role: targetRole } : {};
      const users = await User.find(query).select('_id');
      recipients = users.map((u) => u._id);
    }

    const docs = recipients.map((userId) => ({
      recipient: userId,
      sender: req.user.id,
      title,
      message,
      type: 'announcement',
      link: link || ''
    }));

    await Notification.insertMany(docs);

    // Socket broadcast
    try {
      const io = getIO();
      if (io) {
        if (recipientId) {
          io.to(`user:${recipientId}`).emit('notification:new', { title, message, type: 'announcement' });
        } else if (targetRole && targetRole !== 'all') {
          io.to(`role:${targetRole}`).emit('notification:new', { title, message, type: 'announcement' });
        } else {
          io.emit('notification:new', { title, message, type: 'announcement' });
        }
      }
    } catch (e) {
      console.warn('Socket broadcast error:', e.message);
    }

    res.status(200).json({
      success: true,
      message: `Notification dispatched to ${recipients.length} user(s)`
    });
  } catch (error) {
    next(error);
  }
};
