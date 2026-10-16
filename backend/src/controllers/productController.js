const mongoose = require('mongoose');
const Product = require('../models/Product');
const ApiResponse = require('../utils/apiResponse');
const { products: seedProducts } = require('../seed/seedData');

// Fallback in-memory filter when MongoDB connection is unavailable (e.g. Serverless instance)
const filterSeedProducts = (queryObj) => {
  let list = [...seedProducts];
  const { category, subcategory, search, featured, bestseller, sort, diet } = queryObj;

  if (diet && diet.toLowerCase() !== 'all') {
    if (diet === 'veg') list = list.filter((p) => p.vegetarian === true);
    if (diet === 'non-veg') list = list.filter((p) => p.vegetarian === false);
  }

  if (category && category.toLowerCase() !== 'all') {
    list = list.filter((p) => p.categoryId === category);
  }

  if (subcategory && !subcategory.toLowerCase().startsWith('all')) {
    list = list.filter((p) => p.subcategory === subcategory);
  }

  if (featured === 'true') {
    list = list.filter((p) => p.featured === true);
  }

  if (bestseller === 'true') {
    list = list.filter((p) => p.bestseller === true);
  }

  if (search && search.trim() !== '') {
    const rawSearch = search.trim().toLowerCase();
    const tokens = rawSearch.split(/\s+/).filter((t) => t.length > 0);
    list = list.filter((p) => {
      const name = (p.name || '').toLowerCase();
      const brand = (p.brand || '').toLowerCase();
      const sub = (p.subcategory || '').toLowerCase();
      const cat = (p.categoryId || '').toLowerCase();
      const tags = (p.tags || []).map((t) => t.toLowerCase()).join(' ');
      const desc = (p.description || '').toLowerCase();
      const combined = `${name} ${brand} ${sub} ${cat} ${tags} ${desc}`;
      return tokens.every((tok) => combined.includes(tok));
    });
  }

  if (sort === 'price_asc') {
    list.sort((a, b) => a.sellingPriceINR - b.sellingPriceINR);
  } else if (sort === 'price_desc') {
    list.sort((a, b) => b.sellingPriceINR - a.sellingPriceINR);
  } else if (sort === 'discount') {
    list.sort((a, b) => (b.mrpINR - b.sellingPriceINR) - (a.mrpINR - a.sellingPriceINR));
  } else if (sort === 'rating') {
    list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  }

  return list;
};

// @desc Get all products with filters
// @route GET /api/products
const getProducts = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const products = filterSeedProducts(req.query);
      return ApiResponse.success(res, { count: products.length, products }, 'Products fetched successfully (in-memory mode)');
    }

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
    console.warn(`[Products API] Falling back to seed products: ${error.message}`);
    const products = filterSeedProducts(req.query);
    return ApiResponse.success(res, { count: products.length, products }, 'Products fetched successfully (fallback mode)');
  }
};

// @desc Get product by id or slug
// @route GET /api/products/:id
const getProductById = async (req, res, next) => {
  try {
    const param = req.params.id;
    if (mongoose.connection.readyState !== 1) {
      const product = seedProducts.find((p) => p.productId === param || p.slug === param || p._id === param);
      if (product) {
        return ApiResponse.success(res, product, 'Product fetched successfully (in-memory mode)');
      }
      return ApiResponse.error(res, 'Product not found', 404);
    }

    const isObjectId = param.match(/^[0-9a-fA-F]{24}$/);

    const product = await Product.findOne({
      $or: [
        { productId: param },
        { slug: param },
        ...(isObjectId ? [{ _id: param }] : [])
      ]
    });

    if (!product) {
      const fallback = seedProducts.find((p) => p.productId === param || p.slug === param || p._id === param);
      if (fallback) {
        return ApiResponse.success(res, fallback, 'Product fetched successfully (fallback mode)');
      }
      return ApiResponse.error(res, 'Product not found', 404);
    }

    return ApiResponse.success(res, product, 'Product fetched successfully');
  } catch (error) {
    const fallback = seedProducts.find((p) => p.productId === req.params.id || p.slug === req.params.id);
    if (fallback) {
      return ApiResponse.success(res, fallback, 'Product fetched successfully (fallback mode)');
    }
    next(error);
  }
};

// @desc Create new product (Admin / Seed)
// @route POST /api/products
const createProduct = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const newProduct = { ...req.body, _id: 'prod_' + Date.now() };
      seedProducts.push(newProduct);
      return ApiResponse.success(res, newProduct, 'Product created in-memory', 201);
    }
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
