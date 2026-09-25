const Product = require('../models/Product');
const ApiResponse = require('../utils/apiResponse');

// @desc Get all products with filters
// @route GET /api/products
const getProducts = async (req, res, next) => {
  try {
    const { category, subcategory, search, featured, bestseller, sort } = req.query;

    // Strict baseline query: MUST always be vegetarian
    const query = {
      vegetarian: true,
      available: true
    };

    if (category) {
      query.categoryId = category;
    }

    if (subcategory && !subcategory.startsWith('All')) {
      query.subcategory = subcategory;
    }

    if (featured === 'true') {
      query.featured = true;
    }

    if (bestseller === 'true') {
      query.bestseller = true;
    }

    if (search) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { name: searchRegex },
        { brand: searchRegex },
        { subcategory: searchRegex },
        { tags: searchRegex }
      ];
    }

    let productQuery = Product.find(query);

    // Sorting
    if (sort === 'price_asc') {
      productQuery = productQuery.sort({ sellingPriceINR: 1 });
    } else if (sort === 'price_desc') {
      productQuery = productQuery.sort({ sellingPriceINR: -1 });
    } else if (sort === 'discount') {
      productQuery = productQuery.sort({ discountPercentage: -1 });
    } else if (sort === 'rating') {
      productQuery = productQuery.sort({ rating: -1 });
    } else {
      productQuery = productQuery.sort({ createdAt: -1 });
    }

    const products = await productQuery.exec();

    return ApiResponse.success(
      res,
      {
        count: products.length,
        products
      },
      'Products fetched successfully'
    );
  } catch (error) {
    next(error);
  }
};

// @desc Get product by id or slug
// @route GET /api/products/:id
const getProductById = async (req, res, next) => {
  try {
    const param = req.params.id;
    const isObjectId = param.match(/^[0-9a-fA-F]{24}$/);

    const product = await Product.findOne({
      $or: [
        { productId: param },
        { slug: param },
        ...(isObjectId ? [{ _id: param }] : [])
      ],
      vegetarian: true
    });

    if (!product) {
      return ApiResponse.error(res, 'Product not found or not vegetarian', 404);
    }

    return ApiResponse.success(res, product, 'Product fetched successfully');
  } catch (error) {
    next(error);
  }
};

// @desc Create new product (Admin / Seed)
// @route POST /api/products
const createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    return ApiResponse.success(res, product, 'Product created successfully', 201);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct
};
