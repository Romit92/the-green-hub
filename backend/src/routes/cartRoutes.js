const express = require('express');
const router = express.Router();
const {
  getCart,
  addItem,
  updateQuantity,
  removeItem,
  applyCoupon,
  removeCoupon,
  toggleRecycleBottles,
  setTip,
  clearCart
} = require('../controllers/cartController');
const { optionalAuth } = require('../middleware/authMiddleware');

router.use(optionalAuth);

router.get('/', getCart);
router.post('/items', addItem);
router.put('/items/:productId', updateQuantity);
router.delete('/items/:productId', removeItem);
router.post('/coupon', applyCoupon);
router.delete('/coupon', removeCoupon);
router.post('/recycle-bottles', toggleRecycleBottles);
router.post('/tip', setTip);
router.delete('/', clearCart);

module.exports = router;
