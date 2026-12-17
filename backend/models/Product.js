const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    exhibitor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Exhibitor',
      required: true
    },
    name: {
      type: String,
      required: [true, 'Please provide product or service name'],
      trim: true
    },
    description: {
      type: String,
      default: ''
    },
    category: {
      type: String,
      default: 'General'
    },
    price: {
      type: Number,
      default: 0
    },
    currency: {
      type: String,
      default: 'USD'
    },
    images: [
      {
        type: String
      }
    ],
    isFeatured: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

productSchema.index({ exhibitor: 1 });

module.exports = mongoose.model('Product', productSchema);
