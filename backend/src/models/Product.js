const mongoose = require('mongoose');
const { FORBIDDEN_NON_VEG_TERMS } = require('../utils/constants');

const productSchema = new mongoose.Schema(
  {
    productId: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    name: {
      type: String,
      required: [true, 'Please provide product name'],
      trim: true
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    brand: {
      type: String,
      required: true,
      default: 'Greenly Farm'
    },
    categoryId: {
      type: String,
      required: [true, 'Please provide categoryId'],
      trim: true
    },
    subcategory: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      default: ''
    },
    // Photo gallery (3-7 photos recommended); thumbnail mirrors images[0]
    images: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 7,
        message: 'A product can have at most 7 images'
      }
    },
    thumbnail: {
      type: String,
      required: true
    },
    unit: {
      type: String,
      required: true,
      default: '1 pc'
    },
    quantity: {
      type: String,
      required: true,
      default: '500 g'
    },
    mrpINR: {
      type: Number,
      required: [true, 'Please provide MRP in INR'],
      min: [1, 'MRP must be at least ₹1']
    },
    sellingPriceINR: {
      type: Number,
      required: [true, 'Please provide selling price in INR'],
      min: [1, 'Selling price must be at least ₹1']
    },
    discountPercentage: {
      type: Number,
      default: 0
    },
    stock: {
      type: Number,
      default: 50,
      min: 0
    },
    available: {
      type: Boolean,
      default: true
    },
    vegetarian: {
      type: Boolean,
      default: true
    },
    dietType: {
      type: String,
      enum: ['veg', 'non-veg'],
      default: 'veg'
    },
    ingredients: {
      type: String,
      default: ''
    },
    nutritionalInfo: {
      type: Map,
      of: String,
      default: {}
    },
    tags: [
      {
        type: String,
        lowercase: true,
        trim: true
      }
    ],
    featured: {
      type: Boolean,
      default: false
    },
    bestseller: {
      type: Boolean,
      default: false
    },
    badge: {
      type: String,
      default: ''
    },
    rating: {
      type: Number,
      default: 4.8,
      min: 0,
      max: 5
    },
    reviewCount: {
      type: Number,
      default: 50
    },
    deliveryTimeText: {
      type: String,
      default: '15-min delivery'
    }
  },
  { timestamps: true }
);

// Keep legacy single-image field working: thumbnail falls back to images[0]
productSchema.pre('validate', function (next) {
  if (!this.thumbnail && this.images && this.images.length > 0) {
    this.thumbnail = this.images[0];
  }
  next();
});

// Pre-save validation: Calculate discount percentage
productSchema.pre('save', function (next) {
  // Ensure selling price does not exceed MRP
  if (this.sellingPriceINR > this.mrpINR) {
    return next(new Error('Selling price cannot be higher than MRP'));
  }

  // Calculate discount percentage
  if (this.mrpINR > this.sellingPriceINR) {
    this.discountPercentage = Math.round(((this.mrpINR - this.sellingPriceINR) / this.mrpINR) * 100);
  } else {
    this.discountPercentage = 0;
  }

  if (!this.vegetarian && this.dietType === 'veg') {
    this.dietType = 'non-veg';
  }

  next();
});

module.exports = mongoose.model('Product', productSchema);
