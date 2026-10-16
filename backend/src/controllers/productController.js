const Product = require('../models/Product');
const ApiResponse = require('../utils/apiResponse');

// @desc Get all products with filters
// @route GET /api/products
const getProducts = async (req, res, next) => {
  try {
    const { category, subcategory, search, featured, bestseller, sort, diet } = req.query;

    const query = {
      available: true
    };

    if (diet && diet.toLowerCase() !== 'all') {
      if (diet === 'veg') {
        query.vegetarian = true;
      } else if (diet === 'non-veg') {
        query.vegetarian = false;
      }
    }

    if (category && category.toLowerCase() !== 'all') {
      query.categoryId = category;
    }

    if (subcategory && !subcategory.toLowerCase().startsWith('all')) {
      query.subcategory = subcategory;
    }

    if (featured === 'true') {
      query.featured = true;
    }

    if (bestseller === 'true') {
      query.bestseller = true;
    }

    if (search && search.trim() !== '') {
      const rawSearch = search.trim();
      const tokens = rawSearch.toLowerCase().split(/\s+/).filter((t) => t.length > 0);

      const tokenConditions = tokens.map((token) => {
        let singular = token;
        if (token.length > 3 && token.endsWith('ies')) {
          singular = token.slice(0, -3) + 'y';
        } else if (token.length > 3 && token.endsWith('es')) {
          singular = token.slice(0, -2);
        } else if (token.length > 3 && token.endsWith('s')) {
          singular = token.slice(0, -1);
        }

        const pattern = singular !== token ? `(${token}|${singular})` : token;
        const tokenRegex = new RegExp(pattern, 'i');

        return {
          $or: [
            { name: tokenRegex },
            { brand: tokenRegex },
            { subcategory: tokenRegex },
            { categoryId: tokenRegex },
            { description: tokenRegex },
            { tags: tokenRegex },
            { slug: tokenRegex }
          ]
        };
      });

      if (tokenConditions.length > 0) {
        query.$and = tokenConditions;
      }

      delete query.categoryId;
      delete query.subcategory;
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
      ]
    });

    if (!product) {
      return ApiResponse.error(res, 'Product not found', 404);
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
