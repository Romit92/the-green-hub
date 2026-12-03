const crypto = require('crypto');

let devSecret = null;

// JWT_SECRET must come from the environment. In production (NODE_ENV=production
// or on Vercel) the server refuses to run without it. For local development a
// random secret is generated per process, so no secret lives in the code; the
// only side effect is that logins reset when the server restarts.
const getJwtSecret = () => {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;

  if (process.env.NODE_ENV === 'production' || process.env.VERCEL) {
    throw new Error('JWT_SECRET environment variable is required in production.');
  }

  if (!devSecret) {
    devSecret = crypto.randomBytes(48).toString('hex');
    console.warn('[Greenly Auth] JWT_SECRET not set. Using a temporary random secret (tokens reset on restart). Set JWT_SECRET in backend/.env.');
  }
  return devSecret;
};

module.exports = { getJwtSecret };
