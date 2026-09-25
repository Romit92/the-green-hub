const jwt = require('jsonwebtoken');
const ApiResponse = require('../utils/apiResponse');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return ApiResponse.error(res, 'Not authorized to access this route, token missing', 401);
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_greenly_jwt_key_2026');
    req.user = decoded;
    next();
  } catch (err) {
    return ApiResponse.error(res, 'Not authorized, invalid or expired token', 401);
  }
};

const optionalAuth = (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_greenly_jwt_key_2026');
      req.user = decoded;
    } catch (err) {
      // Continue without user
    }
  }
  next();
};

module.exports = { protect, optionalAuth };
