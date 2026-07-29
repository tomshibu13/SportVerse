const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri.includes('username:password')) {
    console.log('----------------------------------------------------');
    console.log('⚠️  MongoDB Atlas URI is currently using placeholder credentials.');
    console.log('👉 Update MONGODB_URI in backend/.env with your actual MongoDB Atlas connection string:');
    console.log('   mongodb+srv://<user>:<password>@cluster0.mongodb.net/sportverse');
    console.log('----------------------------------------------------');
    return false;
  }

  try {
    const conn = await mongoose.connect(uri);
    console.log(`✅ MongoDB Atlas Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error(`❌ MongoDB Atlas Connection Error: ${error.message}`);
    return false;
  }
};

module.exports = connectDB;
