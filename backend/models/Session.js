const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema(
  {
    expo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Expo',
      required: true
    },
    title: {
      type: String,
      required: [true, 'Please provide session title'],
      trim: true
    },
    description: {
      type: String,
      required: true
    },
    speakerName: {
      type: String,
      required: true
    },
    speakerBio: {
      type: String,
      default: ''
    },
    speakerPhoto: {
      type: String,
      default: ''
    },
    date: {
      type: Date,
      required: true
    },
    startTime: {
      type: String,
      required: true
    },
    endTime: {
      type: String,
      required: true
    },
    venue: {
      type: String,
      required: true
    },
    category: {
      type: String,
      enum: ['Keynote', 'Workshop', 'Panel', 'Presentation', 'Networking'],
      default: 'Keynote'
    },
    maxParticipants: {
      type: Number,
      default: 100
    },
    currentParticipantsCount: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

sessionSchema.index({ expo: 1, date: 1 });

module.exports = mongoose.model('Session', sessionSchema);
