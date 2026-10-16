const { FORBIDDEN_NON_VEG_TERMS } = require('../utils/constants');
const ApiResponse = require('../utils/apiResponse');

/**
 * Validates vegetarian product compliance for veg category items.
 * Rejects any request payload attempting to create vegetarian products containing non-veg ingredients or names.
 */
const vegEnforcerMiddleware = (req, res, next) => {
  const bodyString = JSON.stringify(req.body || {}).toLowerCase();

  for (const term of FORBIDDEN_NON_VEG_TERMS) {
    if (bodyString.includes(term)) {
      return ApiResponse.error(
        res,
        `Vegetarian items cannot include '${term}' or non-vegetarian ingredients.`,
        400
      );
    }
  }

  // If a product has explicit vegetarian flag set to false, reject
  if (req.body && req.body.vegetarian === false) {
    return ApiResponse.error(
      res,
      'This endpoint requires products to have vegetarian=true.',
      400
    );
  }

  next();
};

module.exports = vegEnforcerMiddleware;
