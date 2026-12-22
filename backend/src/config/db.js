
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Check MongoDB URI configuration
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is not defined in environment variables');
    }

    // Connect to MongoDB Atlas
    await mongoose.connect(process.env.MONGO_URI);

    console.log('MongoDB connected successfully');
    console.log(`Database: ${mongoose.connection.name}`);

  } catch (error) {
    console.error('MongoDB connection failed:', error.message);

    // Pass error to server startup handler
    throw error;
  }
};

module.exports = connectDB;
