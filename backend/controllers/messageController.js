const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Notification = require('../models/Notification');
const { getIO } = require('../socket');

// @desc    Get user conversations
// @route   GET /api/messages/conversations
// @access  Private
exports.getConversations = async (req, res, next) => {
  try {
    const conversations = await Conversation.find({
      participants: req.user.id
    })
      .populate('participants', 'name email role avatar')
      .populate('expo', 'title')
      .sort({ lastMessageAt: -1 });

    res.status(200).json({
      success: true,
      count: conversations.length,
      data: conversations
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get messages in conversation
// @route   GET /api/messages/:conversationId
// @access  Private
exports.getMessages = async (req, res, next) => {
  try {
    const { conversationId } = req.params;

    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({ success: false, message: 'Conversation not found' });
    }

    if (!conversation.participants.some((p) => p.toString() === req.user.id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this conversation' });
    }

    const messages = await Message.find({ conversation: conversationId })
      .populate('sender', 'name email role avatar')
      .sort({ createdAt: 1 });

    // Mark messages addressed to current user as read
    await Message.updateMany(
      { conversation: conversationId, receiver: req.user.id, read: false },
      { read: true }
    );

    res.status(200).json({
      success: true,
      count: messages.length,
      data: messages
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Send message or start conversation
// @route   POST /api/messages
// @access  Private
exports.sendMessage = async (req, res, next) => {
  try {
    const { conversationId, recipientId, content, expoId, subject } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, message: 'Message content is required' });
    }

    let conversation;

    if (conversationId) {
      conversation = await Conversation.findById(conversationId);
      if (!conversation) {
        return res.status(404).json({ success: false, message: 'Conversation not found' });
      }
    } else if (recipientId) {
      // Find existing between these 2 or create
      conversation = await Conversation.findOne({
        participants: { $all: [req.user.id, recipientId] }
      });

      if (!conversation) {
        conversation = await Conversation.create({
          participants: [req.user.id, recipientId],
          expo: expoId || null,
          subject: subject || 'Direct Message'
        });
      }
    } else {
      return res.status(400).json({ success: false, message: 'Either conversationId or recipientId must be provided' });
    }

    // Determine receiver
    const otherParticipant = conversation.participants.find((p) => p.toString() !== req.user.id);
    const receiverId = otherParticipant ? otherParticipant.toString() : recipientId;

    const message = await Message.create({
      conversation: conversation._id,
      sender: req.user.id,
      receiver: receiverId,
      content: content.trim()
    });

    // Update conversation lastMessage
    conversation.lastMessage = content.trim();
    conversation.lastMessageSender = req.user.id;
    conversation.lastMessageAt = new Date();
    await conversation.save();

    const populatedMessage = await Message.findById(message._id)
      .populate('sender', 'name email role avatar')
      .populate('receiver', 'name email role avatar');

    // Socket real-time message emit
    try {
      const io = getIO();
      if (io) {
        io.to(`user:${receiverId}`).emit('message:new', {
          conversationId: conversation._id,
          message: populatedMessage
        });
        io.to(`user:${req.user.id}`).emit('message:sent', {
          conversationId: conversation._id,
          message: populatedMessage
        });
      }
    } catch (e) {
      console.warn('Socket message delivery warning:', e.message);
    }

    res.status(201).json({
      success: true,
      data: populatedMessage
    });
  } catch (error) {
    next(error);
  }
};
