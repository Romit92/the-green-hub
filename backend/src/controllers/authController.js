const User = require('../models/User');
const jwt = require('jsonwebtoken');
const ApiResponse = require('../utils/apiResponse');
const { getJwtSecret } = require('../config/jwt');

const generateToken = (id) => {
  return jwt.sign({ id }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRE || '30d'
  });
};

// @desc Register user
// @route POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !password || !phone) {
      return ApiResponse.error(res, 'Please provide name, email, phone, and password', 400);
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return ApiResponse.error(res, 'User already exists with this email', 400);
    }

    const user = await User.create({
      name,
      email,
      phone,
      password
    });

    const token = generateToken(user._id);

    return ApiResponse.success(
      res,
      {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          walletBalanceINR: user.walletBalanceINR,
          plasticSavedKg: user.plasticSavedKg,
          bottlesRecycled: user.bottlesRecycled
        },
        token
      },
      'User registered successfully',
      201
    );
  } catch (error) {
    next(error);
  }
};

// @desc Login user
// @route POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return ApiResponse.error(res, 'Please provide an email and password', 400);
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return ApiResponse.error(res, 'Invalid credentials', 401);
    }

    const token = generateToken(user._id);

    return ApiResponse.success(
      res,
      {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          walletBalanceINR: user.walletBalanceINR,
          plasticSavedKg: user.plasticSavedKg,
          bottlesRecycled: user.bottlesRecycled
        },
        token
      },
      'Logged in successfully'
    );
  } catch (error) {
    next(error);
  }
};

// @desc Get current user profile
// @route GET /api/auth/me
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return ApiResponse.error(res, 'User not found', 404);
    }

    return ApiResponse.success(res, user, 'Profile fetched');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe
};
