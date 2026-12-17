const mongoose = require('mongoose');

const expoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide an expo title'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters']
    },
    description: {
      type: String,
      required: [true, 'Please provide a description']
    },
    category: {
      type: String,
      required: [true, 'Please specify category'],
      enum: [
        'Technology & AI',
        'Healthcare & Medical',
        'Automobile & Mobility',
        'Fashion & Retail',
        'Food & Beverage',
        'Green Energy & Environment',
        'Education & EdTech',
        'Real Estate & Construction',
        'General Business'
      ],
      default: 'General Business'
    },
    theme: {
      type: String,
      trim: true,
      default: ''
    },
    startDate: {
      type: Date,
      required: [true, 'Please provide start date']
    },
    endDate: {
      type: Date,
      required: [true, 'Please provide end date']
    },
    startTime: {
      type: String,
      default: '09:00'
    },
    endTime: {
      type: String,
      default: '18:00'
    },
    venue: {
      type: String,
      required: [true, 'Please provide venue name'],
      trim: true
    },
    city: {
      type: String,
      required: [true, 'Please provide city'],
      trim: true
    },
    country: {
      type: String,
      required: [true, 'Please provide country'],
      trim: true
    },
    bannerImage: {
      type: String,
      default: ''
    },
    registrationDeadline: {
      type: Date
    },
    maxAttendees: {
      type: Number,
      default: 500
    },
    currentAttendeesCount: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'ongoing', 'completed', 'cancelled'],
      default: 'draft'
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: true
  }
);

expoSchema.index({ title: 'text', description: 'text', city: 'text' });
expoSchema.index({ status: 1, startDate: 1 });

module.exports = mongoose.model('Expo', expoSchema);
