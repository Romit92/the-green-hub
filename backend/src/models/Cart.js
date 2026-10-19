const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.Mixed,
    required: false
  },
  productId: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  thumbnail: {
    type: String,
    default: ''
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, 'Quantity must be at least 1'],
    default: 1
  },
  unit: {
    type: String,
    default: '1 pc'
  },
  unitPriceINR: {
    type: Number,
    default: 0,
    required: false
  },
  mrpINR: {
    type: Number,
    default: 0,
    required: false
  }
});

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false // supports guest carts via session/guestId
    },
    guestId: {
      type: String,
      required: false
    },
    items: [cartItemSchema],
    appliedCoupon: {
      type: String,
      default: null
    },
    recycleBottles: {
      type: Boolean,
      default: false
    },
    tipINR: {
      type: Number,
      default: 20
    },
    deliveryNotes: {
      type: String,
      default: ''
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Cart', cartSchema);
