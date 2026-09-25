const express = require('express');
const router = express.Router();
const { getProducts, getProductById, createProduct } = require('../controllers/productController');
const vegEnforcerMiddleware = require('../middleware/vegEnforcerMiddleware');

router.get('/', getProducts);
router.get('/:id', getProductById);
router.post('/', vegEnforcerMiddleware, createProduct);

module.exports = router;
