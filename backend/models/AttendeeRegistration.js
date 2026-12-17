const mongoose = require('mongoose');

const attendeeRegistrationSchema = new mongoose.Schema(
  {
    expo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Expo',
      required: true
    },
    attendee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    ticketNumber: {
      type: String,
      required: true,
      unique: true
    },
    status: {
      type: String,
      enum: ['confirmed', 'cancelled'],
      default: 'confirmed'
    },
    notes: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

attendeeRegistrationSchema.index({ expo: 1, attendee: 1 }, { unique: true });

module.exports = mongoose.model('AttendeeRegistration', attendeeRegistrationSchema);
