const mongoose = require('mongoose');

/**
 * Connects to MongoDB Atlas using the connection string in .env
 * Section 3.2 / 3.3 of the docs: MongoDB Atlas + Mongoose ODM
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
