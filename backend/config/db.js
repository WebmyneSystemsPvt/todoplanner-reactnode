const mongoose = require('mongoose');
const logger = require('../utils/logger');

/**
 * Establishes a connection to the MongoDB database using Mongoose.
 * Includes detailed error logging and gracefully exits the process
 * if the connection fails.
 *
 * @returns {Promise<void>}
 */
const connectDB = async () => {
  try {
    // Attempt to connect to MongoDB using connection string from environment variables
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true, // Ensures proper URL parsing
      useUnifiedTopology: true, // Enables the new MongoDB driver's topology engine
    });

    // Log success message when connected
    logger.info('MongoDB Connected');
  } catch (error) {
    // Log detailed error information for debugging
    logger.error('MongoDB connection error', {
      error: error.message,
      stack: error.stack,
      mongoUri: process.env.MONGODB_URI ? '***' : 'MONGODB_URI not set',
    });

    // Exit the process if connection fails
    process.exit(1);
  }
};

module.exports = connectDB;
