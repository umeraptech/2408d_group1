const mongoose = require('mongoose');

const staffSchema = new mongoose.Schema(
  {
    exhibitor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Exhibitor',
      required: true
    },
    expo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Expo'
    },
    name: {
      type: String,
      required: [true, 'Please provide staff name'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Please provide staff email'],
      trim: true
    },
    phone: {
      type: String,
      default: ''
    },
    roleTitle: {
      type: String,
      default: 'Booth Representative'
    },
    badgeNumber: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

staffSchema.index({ exhibitor: 1 });

module.exports = mongoose.model('Staff', staffSchema);
