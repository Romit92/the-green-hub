const mongoose = require('mongoose');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const CartService = require('../services/cartService');
const ApiResponse = require('../utils/apiResponse');
const { ORDER_STATUSES, PAYMENT_METHODS } = require('../utils/constants');

const inMemoryOrders = [];

// @desc Create order from cart
// @route POST /api/orders
const createOrder = async (req, res, next) => {
  try {
    const userId = req.user ? req.user.id : null;
    const guestId = req.headers['x-guest-id'] || req.body.guestId || 'guest_default';
    const { deliveryAddress, paymentMethod = PAYMENT_METHODS.UPI } = req.body;

    const formattedAddr = deliveryAddress
      ? (deliveryAddress.formattedAddress || deliveryAddress.streetAddress || `${deliveryAddress.house || ''}, ${deliveryAddress.street || ''}, ${deliveryAddress.city || ''}`)
      : null;

    if (!deliveryAddress || !formattedAddr) {
      return ApiResponse.error(res, 'Please provide delivery address details', 400);
    }

    // Retrieve active cart
    let cart;
    if (mongoose.connection.readyState === 1) {
      cart = userId ? await Cart.findOne({ user: userId }) : await Cart.findOne({ guestId });
    }
    if ((!cart || !cart.items || cart.items.length === 0) && req.body.cartItems && req.body.cartItems.length > 0) {
      cart = {
        items: req.body.cartItems,
        recycleBottles: req.body.recycleBottles === true,
        tipINR: Math.max(0, Number(req.body.tipINR) || 0),
        appliedCoupon: req.body.couponCode || null
      };
    }
    if (!cart || !cart.items || cart.items.length === 0) {
      return ApiResponse.error(res, 'Cannot place order with an empty cart', 400);
    }

    // CRITICAL: Calculate totals on the server. Never trust client totals.
    const totals = CartService.calculateTotals(cart);

    // Generate unique order number (e.g. TGH-84920)
    const randomNum = Math.floor(10000 + Math.random() * 90000);
    const orderNumber = `TGH-${randomNum}`;

    const orderItems = cart.items.map((item) => {
      const price = Number(item.unitPriceINR || item.price || item.sellingPriceINR || 99);
      const qty = Number(item.quantity) || 1;
      return {
        productId: item.productId || 'p_item',
        name: item.name || 'Organic Product',
        thumbnail: item.thumbnail || item.image || '',
        quantity: qty,
        unit: item.unit || '1 pc',
        unitPriceINR: price,
        totalPriceINR: price * qty
      };
    });

    const itemsSummary = cart.items.map((it) => `${it.quantity}x ${it.name} (${it.unit})`).join('; ');
    const itemsCount = cart.items.reduce((sum, it) => sum + it.quantity, 0);

    const orderData = {
      orderNumber,
      user: userId,
      guestId,
      items: orderItems,
      itemsSummary,
      itemsCount,
      subtotalINR: totals.subtotalINR,
      productSavingsINR: totals.productSavingsINR,
      deliveryFeeINR: totals.deliveryFeeINR,
      coldChainFeeINR: totals.coldChainFeeINR,
      tipINR: totals.tipINR,
      couponCode: totals.couponCode,
      couponDiscountINR: totals.couponDiscountINR,
      bottleReturnCreditINR: totals.bottleReturnCreditINR,
      totalINR: totals.totalINR,
      currency: 'INR',
      orderStatus: ORDER_STATUSES.OUT_FOR_DELIVERY,
      estimatedDeliveryTime: '11 mins (4:45 PM)',
      deliveryAddress: {
        name: deliveryAddress.name || 'Guest',
        phone: deliveryAddress.phone || 'N/A',
        formattedAddress: formattedAddr,
        city: deliveryAddress.city || 'Bengaluru',
        pincode: deliveryAddress.pincode || '560038'
      },
      paymentMethod,
      paymentStatus: 'paid',
      courier: {
        name: 'Ramesh S.',
        rating: 4.9,
        phone: '+91 98450 99881',
        vehicleType: 'Electric Scooter (EV)'
      },
      verificationPin: '8492',
      createdAt: new Date()
    };

    let order;
    if (mongoose.connection.readyState === 1) {
      order = await Order.create(orderData);
    } else {
      order = { ...orderData, _id: 'ord_' + Date.now() };
      inMemoryOrders.unshift(order);
    }

    // Clear cart after placing order
    cart.items = [];
    cart.appliedCoupon = null;
    if (typeof cart.save === 'function') {
      await cart.save();
    }

    return ApiResponse.success(res, order, 'Order placed successfully! Delivery in ~11 mins', 201);
  } catch (error) {
    next(error);
  }
};

// @desc Get all orders
// @route GET /api/orders
const getOrders = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return ApiResponse.success(res, inMemoryOrders, 'Orders fetched successfully (in-memory mode)');
    }

    const userId = req.user ? req.user.id : null;
    const guestId = req.headers['x-guest-id'] || req.query.guestId || 'guest_default';

    const query = userId ? { user: userId } : { guestId };
    const orders = await Order.find(query).sort({ createdAt: -1 });

    return ApiResponse.success(res, orders, 'Orders fetched successfully');
  } catch (error) {
    return ApiResponse.success(res, inMemoryOrders, 'Orders fetched successfully (fallback mode)');
  }
};

// @desc Get order details by orderNumber or id
// @route GET /api/orders/:orderNumber
const getOrderById = async (req, res, next) => {
  try {
    const param = req.params.orderNumber;
    const isObjectId = param.match(/^[0-9a-fA-F]{24}$/);

    const order = await Order.findOne({
      $or: [{ orderNumber: param }, ...(isObjectId ? [{ _id: param }] : [])]
    });

    if (!order) {
      return ApiResponse.error(res, 'Order not found', 404);
    }

    return ApiResponse.success(res, order, 'Order details fetched');
  } catch (error) {
    next(error);
  }
};

// @desc Update order status
// @route PATCH /api/orders/:orderNumber/status
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!status || !Object.values(ORDER_STATUSES).includes(status)) {
      return ApiResponse.error(
        res,
        `Invalid status. Valid values: ${Object.values(ORDER_STATUSES).join(', ')}`,
        400
      );
    }

    const order = await Order.findOneAndUpdate(
      { orderNumber: req.params.orderNumber },
      { orderStatus: status },
      { new: true }
    );

    if (!order) {
      return ApiResponse.error(res, 'Order not found', 404);
    }

    return ApiResponse.success(res, order, `Order status updated to ${status}`);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus
};
