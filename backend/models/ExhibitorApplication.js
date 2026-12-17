const mongoose = require('mongoose');

const exhibitorApplicationSchema = new mongoose.Schema(
  {
    expo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Expo',
      required: true
    },
    exhibitor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Exhibitor',
      required: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending'
    },
    rejectionReason: {
      type: String,
      default: ''
    },
    boothPreference: {
      type: String,
      default: 'Standard'
    },
    notes: {
      type: String,
      default: ''
    },
    documents: [
      {
        name: String,
        fileUrl: String
      }
    ],
    reviewedAt: {
      type: Date
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate applications for the same expo by the same exhibitor
exhibitorApplicationSchema.index({ expo: 1, exhibitor: 1 }, { unique: true });

module.exports = mongoose.model('ExhibitorApplication', exhibitorApplicationSchema);
