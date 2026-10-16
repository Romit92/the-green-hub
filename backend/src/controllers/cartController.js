const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const CartService = require('../services/cartService');
const ApiResponse = require('../utils/apiResponse');
const { products: seedProducts } = require('../seed/seedData');

const inMemoryCarts = new Map();

// Helper to get or create cart for user or guest
const getOrCreateCart = async (req) => {
  const userId = req.user ? req.user.id : null;
  const guestId = req.headers['x-guest-id'] || req.query.guestId || 'guest_default';
  const cartKey = userId ? `user_${userId}` : `guest_${guestId}`;

  if (mongoose.connection.readyState !== 1) {
    if (!inMemoryCarts.has(cartKey)) {
      inMemoryCarts.set(cartKey, {
        _id: 'cart_' + Date.now(),
        user: userId,
        guestId,
        items: [],
        appliedCoupon: null,
        recycleBottles: false,
        tipINR: 0,
        deliveryNotes: '',
        save: async function () {
          return this;
        }
      });
    }
    return inMemoryCarts.get(cartKey);
  }

  let cart;
  if (userId) {
    cart = await Cart.findOne({ user: userId });
    if (!cart) {
      cart = await Cart.create({ user: userId, items: [] });
    }
  } else {
    cart = await Cart.findOne({ guestId });
    if (!cart) {
      cart = await Cart.create({ guestId, items: [] });
    }
  }
  return cart;
};

// @desc Get current cart with server-calculated totals
// @route GET /api/cart
const getCart = async (req, res, next) => {
  try {
    const cart = await getOrCreateCart(req);
    const totals = CartService.calculateTotals(cart);

    return ApiResponse.success(
      res,
      {
        cartId: cart._id,
        items: cart.items,
        appliedCoupon: cart.appliedCoupon,
        recycleBottles: cart.recycleBottles,
        tipINR: cart.tipINR,
        deliveryNotes: cart.deliveryNotes,
        totals
      },
      'Cart fetched successfully'
    );
  } catch (error) {
    next(error);
  }
};

// @desc Add item to cart
// @route POST /api/cart/items
const addItem = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;

    if (!productId) {
      return ApiResponse.error(res, 'Please provide productId', 400);
    }

    let product;
    if (mongoose.connection.readyState === 1) {
      product = await Product.findOne({
        $or: [{ productId }, { _id: productId.match(/^[0-9a-fA-F]{24}$/) ? productId : null }]
      });
    }

    if (!product) {
      product = seedProducts.find((p) => p.productId === productId || p.slug === productId || p._id === productId);
    }

    if (!product) {
      return ApiResponse.error(res, 'Product not found or out of stock', 404);
    }

    const cart = await getOrCreateCart(req);
    const existingIndex = cart.items.findIndex(
      (item) => item.productId === product.productId || (item.product && item.product.toString() === (product._id || '').toString())
    );

    if (existingIndex > -1) {
      cart.items[existingIndex].quantity += Number(quantity);
    } else {
      cart.items.push({
        product: product._id,
        productId: product.productId,
        name: product.name,
        thumbnail: product.thumbnail,
        quantity: Number(quantity),
        unit: product.unit,
        unitPriceINR: product.sellingPriceINR,
        mrpINR: product.mrpINR
      });
    }

    await cart.save();
    const totals = CartService.calculateTotals(cart);

    return ApiResponse.success(
      res,
      {
        items: cart.items,
        totals
      },
      'Item added to cart'
    );
  } catch (error) {
    next(error);
  }
};

// @desc Update item quantity
// @route PUT /api/cart/items/:productId
const updateQuantity = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    if (quantity === undefined) {
      return ApiResponse.error(res, 'Quantity is required', 400);
    }

    const cart = await getOrCreateCart(req);
    const itemIndex = cart.items.findIndex((item) => item.productId === productId);

    if (itemIndex === -1) {
      return ApiResponse.error(res, 'Item not found in cart', 404);
    }

    if (Number(quantity) <= 0) {
      cart.items.splice(itemIndex, 1);
    } else {
      cart.items[itemIndex].quantity = Number(quantity);
    }

    await cart.save();
    const totals = CartService.calculateTotals(cart);

    return ApiResponse.success(res, { items: cart.items, totals }, 'Cart updated');
  } catch (error) {
    next(error);
  }
};

// @desc Remove item from cart
// @route DELETE /api/cart/items/:productId
const removeItem = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const cart = await getOrCreateCart(req);

    cart.items = cart.items.filter((item) => item.productId !== productId);
    await cart.save();

    const totals = CartService.calculateTotals(cart);
    return ApiResponse.success(res, { items: cart.items, totals }, 'Item removed from cart');
  } catch (error) {
    next(error);
  }
};

// @desc Apply promo coupon
// @route POST /api/cart/coupon
const applyCoupon = async (req, res, next) => {
  try {
    const { couponCode } = req.body;

    if (!couponCode) {
      return ApiResponse.error(res, 'Please provide coupon code', 400);
    }

    if (couponCode.toUpperCase() !== 'GREENFIRST') {
      return ApiResponse.error(res, 'Invalid coupon code. Try GREENFIRST', 400);
    }

    const cart = await getOrCreateCart(req);
    cart.appliedCoupon = 'GREENFIRST';
    await cart.save();

    const totals = CartService.calculateTotals(cart);
    return ApiResponse.success(res, { appliedCoupon: cart.appliedCoupon, totals }, 'Coupon GREENFIRST applied! ₹50 OFF');
  } catch (error) {
    next(error);
  }
};

// @desc Remove coupon
// @route DELETE /api/cart/coupon
const removeCoupon = async (req, res, next) => {
  try {
    const cart = await getOrCreateCart(req);
    cart.appliedCoupon = null;
    await cart.save();

    const totals = CartService.calculateTotals(cart);
    return ApiResponse.success(res, { appliedCoupon: null, totals }, 'Coupon removed');
  } catch (error) {
    next(error);
  }
};

// @desc Toggle bottle recycling credit
// @route POST /api/cart/recycle-bottles
const toggleRecycleBottles = async (req, res, next) => {
  try {
    const cart = await getOrCreateCart(req);
    cart.recycleBottles = !cart.recycleBottles;
    await cart.save();

    const totals = CartService.calculateTotals(cart);
    return ApiResponse.success(
      res,
      { recycleBottles: cart.recycleBottles, totals },
      cart.recycleBottles ? 'Bottle return added: ₹20 discount' : 'Bottle return removed'
    );
  } catch (error) {
    next(error);
  }
};

// @desc Set delivery partner tip
// @route POST /api/cart/tip
const setTip = async (req, res, next) => {
  try {
    const { tipINR = 0 } = req.body;
    const cart = await getOrCreateCart(req);
    cart.tipINR = Math.max(0, Number(tipINR));
    await cart.save();

    const totals = CartService.calculateTotals(cart);
    return ApiResponse.success(res, { tipINR: cart.tipINR, totals }, 'Delivery tip updated');
  } catch (error) {
    next(error);
  }
};

// @desc Clear cart
// @route DELETE /api/cart
const clearCart = async (req, res, next) => {
  try {
    const cart = await getOrCreateCart(req);
    cart.items = [];
    cart.appliedCoupon = null;
    await cart.save();

    const totals = CartService.calculateTotals(cart);
    return ApiResponse.success(res, { items: [], totals }, 'Cart cleared');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCart,
  addItem,
  updateQuantity,
  removeItem,
  applyCoupon,
  removeCoupon,
  toggleRecycleBottles,
  setTip,
  clearCart
};
