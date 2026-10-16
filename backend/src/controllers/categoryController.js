const mongoose = require('mongoose');
const Category = require('../models/Category');
const ApiResponse = require('../utils/apiResponse');
const { categories: seedCategories } = require('../seed/seedData');

// @desc Get all categories
// @route GET /api/categories
const getCategories = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return ApiResponse.success(res, seedCategories, 'Categories fetched successfully (in-memory mode)');
    }
    const categories = await Category.find({ isActive: true }).sort({ createdAt: 1 });
    return ApiResponse.success(res, categories.length ? categories : seedCategories, 'Categories fetched successfully');
  } catch (error) {
    console.warn(`[Categories API] Falling back to seed categories: ${error.message}`);
    return ApiResponse.success(res, seedCategories, 'Categories fetched successfully (fallback mode)');
  }
};

// @desc Get single category
// @route GET /api/categories/:id
const getCategoryById = async (req, res, next) => {
  try {
    const param = req.params.id;
    if (mongoose.connection.readyState !== 1) {
      const category = seedCategories.find((c) => c.categoryId === param || c._id === param || c.slug === param);
      if (category) {
        return ApiResponse.success(res, category, 'Category fetched successfully (in-memory mode)');
      }
      return ApiResponse.error(res, 'Category not found', 404);
    }

    const category = await Category.findOne({
      $or: [{ categoryId: param }, { _id: param.match(/^[0-9a-fA-F]{24}$/) ? param : null }]
    });

    if (!category) {
      const fallback = seedCategories.find((c) => c.categoryId === param || c._id === param || c.slug === param);
      if (fallback) {
        return ApiResponse.success(res, fallback, 'Category fetched successfully (fallback mode)');
      }
      return ApiResponse.error(res, 'Category not found', 404);
    }

    return ApiResponse.success(res, category, 'Category fetched successfully');
  } catch (error) {
    const fallback = seedCategories.find((c) => c.categoryId === req.params.id || c.slug === req.params.id);
    if (fallback) {
      return ApiResponse.success(res, fallback, 'Category fetched successfully (fallback mode)');
    }
    next(error);
  }
};

module.exports = {
  getCategories,
  getCategoryById
};
