const mongoose = require('mongoose');

const boothSchema = new mongoose.Schema(
  {
    expo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Expo',
      required: true
    },
    boothNumber: {
      type: String,
      required: [true, 'Please provide booth number'],
      trim: true
    },
    category: {
      type: String,
      enum: ['Standard', 'Premium', 'Corner', 'Island'],
      default: 'Standard'
    },
    size: {
      type: String,
      default: '10x10 ft'
    },
    price: {
      type: Number,
      default: 500
    },
    location: {
      type: String,
      default: 'Main Exhibition Hall'
    },
    status: {
      type: String,
      enum: ['available', 'reserved', 'occupied', 'unavailable'],
      default: 'available'
    },
    gridRow: {
      type: Number,
      default: 1
    },
    gridCol: {
      type: Number,
      default: 1
    },
    assignedExhibitor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Exhibitor',
      default: null
    },
    assignedUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    reservationNotes: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

// Ensure unique booth number per expo
boothSchema.index({ expo: 1, boothNumber: 1 }, { unique: true });
boothSchema.index({ expo: 1, status: 1 });

module.exports = mongoose.model('Booth', boothSchema);
