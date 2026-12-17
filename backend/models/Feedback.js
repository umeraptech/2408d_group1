const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    expo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Expo',
      required: true
    },
    category: {
      type: String,
      enum: ['General Experience', 'Venue & Facilities', 'Exhibitor Quality', 'Sessions & Speakers', 'Complaint', 'Other'],
      default: 'General Experience'
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    message: {
      type: String,
      required: [true, 'Please provide feedback comments']
    },
    adminResponse: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'resolved'],
      default: 'pending'
    }
  },
  {
    timestamps: true
  }
);

feedbackSchema.index({ expo: 1, user: 1 });

module.exports = mongoose.model('Feedback', feedbackSchema);
