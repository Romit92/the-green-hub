const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false
    },
    name: {
      type: String,
      required: [true, 'Please provide recipient name'],
      trim: true
    },
    phone: {
      type: String,
      required: [true, 'Please provide recipient phone'],
      trim: true
    },
    house: {
      type: String,
      required: true,
      trim: true
    },
    street: {
      type: String,
      required: true,
      trim: true
    },
    landmark: {
      type: String,
      default: '',
      trim: true
    },
    city: {
      type: String,
      default: 'Bengaluru',
      trim: true
    },
    state: {
      type: String,
      default: 'Karnataka',
      trim: true
    },
    pincode: {
      type: String,
      default: '560038',
      trim: true
    },
    addressType: {
      type: String,
      enum: ['Home', 'Work', 'Other'],
      default: 'Home'
    },
    isDefault: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

addressSchema.virtual('formatted').get(function () {
  return `${this.house}, ${this.street}, ${this.city}, ${this.pincode}`;
});

module.exports = mongoose.model('Address', addressSchema);
