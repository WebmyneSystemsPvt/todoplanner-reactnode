require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const fs = require('fs');
const connectDB = require('./config/db');
const errorHandler = require('./utils/errorHandler');
const todoRoutes = require('./routes/todoRoutes');
const logger = require('./utils/logger');

/**
 * Ensure logs directory exists.
 * Used for Winston and Morgan log file outputs.
 */
const logDir = 'logs';
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir);
}

// Initialize Express App
/**
 * @type {import('express').Express}
 * Express application instance.
 */
const app = express();

// Global Middleware
app.use(cors());
app.use(express.json());

/**
 * HTTP request logging using Morgan.
 * Uses Winston stream so logs integrate with file + console transports.
 */
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev', { stream: logger.stream }));
} else {
  app.use(morgan('combined', { stream: logger.stream }));
}

/**
 * Connect to MongoDB.
 * Loaded from /config/db.js
 */
connectDB();

/**
 * Application Routes.
 * All Todo API endpoints are mounted under /api/todos.
 */
app.use('/api/todos', todoRoutes);

/**
 * Health check endpoint.
 * Useful for uptime monitoring, CI/CD pipelines, Kubernetes, etc.
 */
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  });
});

/**
 * 404 Handler for unmatched routes.
 */
app.use((req, res) => {
  res.status(404).json({
    status: 'error',
    message: 'Not Found',
  });
});

/**
 * Main error handling middleware.
 * Delegates to custom errorHandler.
 */
app.use(errorHandler);

// Start Server
/**
 * Port number where Express server runs.
 * Default: 5000 (if PORT env not provided)
 */
const PORT = process.env.PORT || 5000;

/**
 * HTTP server instance.
 * Useful for graceful shutdown on unhandled promise rejections.
 */
const server = app.listen(PORT, () => {
  logger.info(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

/**
 * Global handler for unhandled promise rejections.
 * Ensures logs are saved and server shuts down cleanly.
 */
process.on('unhandledRejection', err => {
  logger.error(`Unhandled Rejection: ${err.message}`, { stack: err.stack });

  server.close(() => {
    logger.error('Server closed due to unhandled rejection');
    process.exit(1);
  });
});
