const Category = require('../models/Category');
const ApiResponse = require('../utils/apiResponse');

// @desc Get all categories
// @route GET /api/categories
const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ createdAt: 1 });
    return ApiResponse.success(res, categories, 'Categories fetched successfully');
  } catch (error) {
    next(error);
  }
};

// @desc Get single category
// @route GET /api/categories/:id
const getCategoryById = async (req, res, next) => {
  try {
    const category = await Category.findOne({
      $or: [{ categoryId: req.params.id }, { _id: req.params.id.match(/^[0-9a-fA-F]{24}$/) ? req.params.id : null }]
    });

    if (!category) {
      return ApiResponse.error(res, 'Category not found', 404);
    }

    return ApiResponse.success(res, category, 'Category fetched successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCategories,
  getCategoryById
};
