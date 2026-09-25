const { FORBIDDEN_NON_VEG_TERMS } = require('../utils/constants');
const ApiResponse = require('../utils/apiResponse');

/**
 * Enforces 100% pure vegetarian compliance.
 * Rejects any request payload attempting to create or update products containing non-veg ingredients or names.
 */
const vegEnforcerMiddleware = (req, res, next) => {
  const bodyString = JSON.stringify(req.body || {}).toLowerCase();

  for (const term of FORBIDDEN_NON_VEG_TERMS) {
    if (bodyString.includes(term)) {
      return ApiResponse.error(
        res,
        `Greenly is a 100% vegetarian platform. Creation or inclusion of '${term}' or any non-vegetarian items is strictly prohibited.`,
        400
      );
    }
  }

  // If a product has explicit vegetarian flag set to false, reject
  if (req.body && req.body.vegetarian === false) {
    return ApiResponse.error(
      res,
      'Greenly is a 100% vegetarian platform. Products must have vegetarian=true.',
      400
    );
  }

  next();
};

module.exports = vegEnforcerMiddleware;
