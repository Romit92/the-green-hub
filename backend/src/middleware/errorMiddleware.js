const ApiResponse = require('../utils/apiResponse');

const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  console.error(`[Greenly Error]: ${err.stack || err.message}`);

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    return ApiResponse.error(res, `Resource not found with id ${err.value}`, 404);
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    return ApiResponse.error(res, 'Duplicate field value entered', 400);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    return ApiResponse.error(res, message, 400);
  }

  return ApiResponse.error(res, error.message || 'Internal Server Error', error.statusCode || 500);
};

module.exports = errorHandler;
