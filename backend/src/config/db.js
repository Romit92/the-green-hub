const mongoose = require('mongoose');

let cachedConnection = null;

const connectDB = async () => {
  if (cachedConnection && mongoose.connection.readyState === 1) {
    return cachedConnection;
  }

  // In serverless without explicit remote MONGO_URI, do not attempt to connect to localhost:27017 which hangs for 3000ms!
  if (process.env.VERCEL && !process.env.MONGO_URI) {
    return null;
  }

  const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/greenly_grocery';
  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 1500
    });
    cachedConnection = conn;
    console.log(`[Greenly MongoDB] Connected to MongoDB at ${conn.connection.host}`);
    await autoSeed();
    return conn;
  } catch (error) {
    // In serverless (Vercel), MongoMemoryServer cannot run due to read-only container limits
    if (process.env.VERCEL) {
      console.warn(`[Greenly DB] External MongoDB connection unavailable: ${error.message}. Running in high-performance in-memory fallback mode.`);
      return null;
    }

    // Outside local development, never fall back to a throwaway database.
    if (process.env.NODE_ENV === 'production') {
      console.error(`[Greenly DB] MongoDB connection failed: ${error.message}. Set a valid MONGO_URI.`);
      process.exit(1);
    }

    console.warn('[Greenly DB] WARNING: using a temporary in-memory database. Data is lost on restart. Set MONGO_URI in backend/.env for persistent data.');
    console.log(`[Greenly DB] External MongoDB unavailable (${error.message}). Initializing MongoMemoryServer...`);
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create();
      const uri = mongod.getUri();
      const conn = await mongoose.connect(uri);
      cachedConnection = conn;
      console.log(`[Greenly DB] Connected to In-Memory MongoDB instance at ${uri}`);
      await autoSeed();
      return conn;
    } catch (memErr) {
      console.error(`[Greenly DB] Connection failed: ${memErr.message}`);
      process.exit(1);
    }
  }
};

const autoSeed = async () => {
  try {
    const Category = require('../models/Category');
    const Product = require('../models/Product');
    const { categories, products } = require('../seed/seedData');

    const existingCount = await Product.countDocuments();
    if (existingCount === 0) {
      await Category.deleteMany();
      await Product.deleteMany();
      await Category.insertMany(categories);
      await Product.insertMany(products);
      console.log(`[Greenly DB] Database seeded with ${categories.length} categories and ${products.length} products.`);
    }
  } catch (err) {
    console.error(`[Greenly DB] Auto-seed error: ${err.message}`);
  }
};

module.exports = connectDB;
