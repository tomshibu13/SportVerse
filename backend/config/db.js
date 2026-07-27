const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`[MongoDB Atlas] Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[MongoDB Atlas] Connection Error: ${error.message}`);
    // If Atlas URI is a placeholder, log informative message without crashing express process
    if (process.env.MONGODB_URI.includes('<username>') || process.env.MONGODB_URI.includes('cluster0.mongodb.net')) {
      console.warn('[MongoDB Atlas] Please update MONGODB_URI in backend/.env with your MongoDB Atlas connection string.');
    }
  }
};

module.exports = connectDB;
