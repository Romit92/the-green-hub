const { PRICING_CONFIG } = require('../utils/constants');

class CartService {
  /**
   * Recalculates cart totals strictly on the backend.
   * Never trusts totals submitted by client.
   */
  static calculateTotals(cart) {
    const items = cart.items || [];
    let subtotalINR = 0;
    let mrpTotalINR = 0;

    for (const item of items) {
      const price = Number(item.unitPriceINR || item.sellingPriceINR || item.priceINR || 0);
      const mrp = Number(item.mrpINR || price || 0);
      const qty = Number(item.quantity || 1);
      subtotalINR += price * qty;
      mrpTotalINR += mrp * qty;
    }

    const productSavingsINR = Math.max(0, mrpTotalINR - subtotalINR);

    // Free delivery threshold
    let deliveryFeeINR = 0;
    if (subtotalINR > 0 && subtotalINR < PRICING_CONFIG.FREE_DELIVERY_THRESHOLD) {
      deliveryFeeINR = PRICING_CONFIG.STANDARD_DELIVERY_FEE;
    }

    // Cold chain packaging fee
    const coldChainFeeINR = subtotalINR > 0 ? PRICING_CONFIG.COLD_CHAIN_PACKAGING_FEE : 0;

    // Delivery tip
    const tipINR = Math.max(0, cart.tipINR || 0);

    // Bottle recycling discount credit
    const bottleReturnCreditINR = (cart.recycleBottles && subtotalINR > 0)
      ? PRICING_CONFIG.BOTTLE_RETURN_CREDIT
      : 0;

    // Coupon discount calculation
    let couponDiscountINR = 0;
    let couponCode = cart.appliedCoupon;
    if (couponCode && couponCode.toUpperCase() === 'GREENFIRST') {
      const promo = PRICING_CONFIG.PROMO_CODES.GREENFIRST;
      if (subtotalINR >= promo.minSubtotal) {
        couponDiscountINR = promo.discountAmount;
      } else {
        couponCode = null; // Ineligible
      }
    }

    const totalINR = subtotalINR > 0 ? Math.max(
      0,
      subtotalINR + deliveryFeeINR + coldChainFeeINR + tipINR - couponDiscountINR - bottleReturnCreditINR
    ) : 0;

    const amountNeededForFreeDelivery = subtotalINR > 0 ? Math.max(0, PRICING_CONFIG.FREE_DELIVERY_THRESHOLD - subtotalINR) : PRICING_CONFIG.FREE_DELIVERY_THRESHOLD;
    const isFreeDelivery = subtotalINR >= PRICING_CONFIG.FREE_DELIVERY_THRESHOLD;

    return {
      subtotalINR,
      mrpTotalINR,
      productSavingsINR,
      discountINR: productSavingsINR,
      deliveryFeeINR,
      coldChainFeeINR,
      packagingFeeINR: coldChainFeeINR,
      tipINR,
      couponCode,
      couponDiscountINR,
      bottleReturnCreditINR,
      bottleCreditINR: bottleReturnCreditINR,
      totalINR,
      grandTotalINR: totalINR,
      freeDeliveryGoalINR: PRICING_CONFIG.FREE_DELIVERY_THRESHOLD,
      amountNeededForFreeDelivery,
      isFreeDelivery,
      currency: PRICING_CONFIG.CURRENCY,
      currencySymbol: PRICING_CONFIG.CURRENCY_SYMBOL
    };
  }
}

module.exports = CartService;
