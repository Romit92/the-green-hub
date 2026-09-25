// Strict vegetarian rule: 100% vegetarian products only.
const FORBIDDEN_NON_VEG_TERMS = [
  'meat',
  'chicken',
  'mutton',
  'beef',
  'pork',
  'fish',
  'salmon',
  'tuna',
  'prawn',
  'shrimp',
  'crab',
  'lobster',
  'squid',
  'bacon',
  'ham',
  'sausage',
  'salami',
  'gelatin',
  'lard'
];

const ORDER_STATUSES = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  PACKED: 'packed',
  OUT_FOR_DELIVERY: 'out_for_delivery',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled'
};

const PAYMENT_METHODS = {
  UPI: 'UPI (Google Pay / PhonePe / Paytm)',
  CARD: 'Credit / Debit Card',
  NET_BANKING: 'Net Banking',
  COD: 'Cash on Delivery'
};

const PRICING_CONFIG = {
  CURRENCY: 'INR',
  CURRENCY_SYMBOL: '₹',
  FREE_DELIVERY_THRESHOLD: 299,
  STANDARD_DELIVERY_FEE: 25,
  COLD_CHAIN_PACKAGING_FEE: 4,
  BOTTLE_RETURN_CREDIT: 20,
  PROMO_CODES: {
    GREENFIRST: {
      minSubtotal: 199,
      discountAmount: 50,
      description: '₹50 OFF on first pure-veg green grocery order'
    }
  }
};

module.exports = {
  FORBIDDEN_NON_VEG_TERMS,
  ORDER_STATUSES,
  PAYMENT_METHODS,
  PRICING_CONFIG
};
