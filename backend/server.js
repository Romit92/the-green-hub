const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const connectDB = require('./src/config/db');
const errorHandler = require('./src/middleware/errorMiddleware');

// Route imports
const authRoutes = require('./src/routes/authRoutes');
const categoryRoutes = require('./src/routes/categoryRoutes');
const productRoutes = require('./src/routes/productRoutes');
const cartRoutes = require('./src/routes/cartRoutes');
const orderRoutes = require('./src/routes/orderRoutes');
const addressRoutes = require('./src/routes/addressRoutes');

// Load environment variables
dotenv.config();

const app = express();

// Enable trust proxy for reverse proxies (Vercel, Cloudflare, etc.)
app.set('trust proxy', 1);

// Security Middlewares (allowing CDN assets for fonts & product images)
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  })
);
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true
  })
);

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // Limit each IP to 300 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false },
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes'
  }
});
app.use('/api', limiter);

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static frontend files
app.use(
  express.static(path.join(__dirname, 'public'), {
    setHeaders: (res) => {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
    }
  })
);


// Ensure database connection for serverless invocations (e.g., Vercel)
app.use(async (req, res, next) => {
  if (req.path.startsWith('/api')) {
    try {
      await connectDB();
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: 'Database connection error on serverless instance. Please check MONGO_URI.'
      });
    }
  }
  next();
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/addresses', addressRoutes);

// Dedicated Categories dual-pane page route
app.get(['/categories', '/category', '/departments'], (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'categories.html'));
});

// Preview routes for opening phase / splash mockup
app.get(['/splash-preview', '/splash_preview'], (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'splash_preview.html'));
});

// Preview routes for 6-card row layout mockup
app.get(['/grid-preview', '/grid_preview'], (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'grid_preview.html'));
});

// SPA / Client-side fallback for any non-API web routes
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next();
  }
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 404 Route handler for API endpoints
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API Route ${req.originalUrl} not found`
  });
});

// Error handling middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
const ALT_PORT = 5050;
const HOST = '0.0.0.0';

// Only bind to local ports if not running in a serverless environment like Vercel
if (!process.env.VERCEL && process.env.NODE_ENV !== 'test') {
  connectDB().then(() => {
    app.listen(PORT, HOST, () => {
      console.log(`[Greenly Server] Running on port ${PORT}`);
    });
    // Alternative port 5050 bypasses any cached HSTS / SSL states on mobile browsers
    app.listen(ALT_PORT, HOST, () => {
      console.log(`[Greenly Server] Running on alt port ${ALT_PORT}`);
    });
  });
}

module.exports = app;
