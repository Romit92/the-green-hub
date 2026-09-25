const mongoose = require('mongoose');
const { ORDER_STATUSES, PAYMENT_METHODS } = require('../utils/constants');

const orderItemSchema = new mongoose.Schema({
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
    required: true
  },
  quantity: {
    type: Number,
    required: true
  },
  unit: {
    type: String,
    default: '1 pc'
  },
  unitPriceINR: {
    type: Number,
    required: true
  },
  totalPriceINR: {
    type: Number,
    required: true
  }
});

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false
    },
    guestId: {
      type: String,
      default: null
    },
    items: [orderItemSchema],
    itemsSummary: {
      type: String,
      required: true
    },
    itemsCount: {
      type: Number,
      required: true
    },
    subtotalINR: {
      type: Number,
      required: true
    },
    productSavingsINR: {
      type: Number,
      default: 0
    },
    deliveryFeeINR: {
      type: Number,
      default: 0
    },
    coldChainFeeINR: {
      type: Number,
      default: 4
    },
    tipINR: {
      type: Number,
      default: 0
    },
    couponCode: {
      type: String,
      default: null
    },
    couponDiscountINR: {
      type: Number,
      default: 0
    },
    bottleReturnCreditINR: {
      type: Number,
      default: 0
    },
    totalINR: {
      type: Number,
      required: true
    },
    currency: {
      type: String,
      default: 'INR'
    },
    orderStatus: {
      type: String,
      enum: Object.values(ORDER_STATUSES),
      default: ORDER_STATUSES.OUT_FOR_DELIVERY
    },
    estimatedDeliveryTime: {
      type: String,
      default: '11 mins (4:45 PM)'
    },
    deliveryAddress: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
      formattedAddress: { type: String, required: true },
      city: { type: String, default: 'Bengaluru' },
      pincode: { type: String, default: '560038' }
    },
    paymentMethod: {
      type: String,
      default: PAYMENT_METHODS.UPI
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed'],
      default: 'paid'
    },
    courier: {
      name: { type: String, default: 'Ramesh S.' },
      rating: { type: Number, default: 4.9 },
      phone: { type: String, default: '+91 98450 99881' },
      vehicleType: { type: String, default: 'Electric Scooter (EV)' }
    },
    verificationPin: {
      type: String,
      default: '8492'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
