const express = require('express');
const router = express.Router();
const {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus
} = require('../controllers/orderController');
const { optionalAuth } = require('../middleware/authMiddleware');

router.use(optionalAuth);

router.post('/', createOrder);
router.get('/', getOrders);
router.get('/:orderNumber', getOrderById);
router.patch('/:orderNumber/status', updateOrderStatus);

module.exports = router;
