const mongoose = require('mongoose');

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/greenly_grocery';
  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 2500
    });
    console.log(`[Greenly MongoDB] Connected to external MongoDB at ${conn.connection.host}`);
    await autoSeed();
  } catch (error) {
    console.log(`[Greenly DB] External MongoDB unavailable (${error.message}). Initializing MongoMemoryServer...`);
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create();
      const uri = mongod.getUri();
      await mongoose.connect(uri);
      console.log(`[Greenly DB] Connected to In-Memory MongoDB instance at ${uri}`);
      await autoSeed();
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

    await Category.deleteMany();
    await Product.deleteMany();
    await Category.insertMany(categories);
    await Product.insertMany(products);
    console.log(`[Greenly DB] Database seeded with ${categories.length} categories and ${products.length} products.`);
  } catch (err) {
    console.error(`[Greenly DB] Auto-seed error: ${err.message}`);
  }
};

module.exports = connectDB;
