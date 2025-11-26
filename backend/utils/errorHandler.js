const logger = require('./logger');

/**
 * Custom API Error Class
 * Extends the base JS Error object with HTTP-friendly fields.
 *
 * @class ApiError
 * @extends Error
 */
class ApiError extends Error {
  /**
   * Creates an operational API error.
   *
   * @param {string} message - Human readable error message.
   * @param {number} statusCode - HTTP status code (e.g., 400, 404, 500).
   * @param {string} [code] - Optional internal error code for debugging.
   */
  constructor(message, statusCode, code) {
    super(message);

    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.code = code;
    this.isOperational = true;
    this.timestamp = new Date().toISOString();

    // Context for structured logging
    const logContext = {
      statusCode,
      code,
      stack: this.stack,
      timestamp: this.timestamp,
    };

    // Severity-based logging
    if (statusCode >= 500) logger.error(message, logContext);
    else if (statusCode >= 400) logger.warn(message, logContext);

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Express Error Handling Middleware.
 * Catches all thrown errors and returns formatted JSON responses.
 *
 * @function errorHandler
 * @param {Error | ApiError} err - Error object caught by Express.
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 */
const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  /**
   * Log non-operational errors here.
   * Operational errors (from ApiError) are already logged at creation.
   */
  if (!err.isOperational) {
    const logContext = {
      url: req.originalUrl,
      method: req.method,
      ip: req.ip,
      ...(req.user && { userId: req.user.id }),
      stack: err.stack,
    };

    logger.error(err.message, logContext);
  }

  // Handle validation errors (Mongoose + custom)
  if (err.name === 'ValidationError' || err.code === 'VALIDATION_ERROR') {
    if (err.name === 'ValidationError') {
      err.errors = Object.values(err.errors).map(e => ({
        field: e.path,
        message: e.message,
      }));
    }

    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: err.errors || err.errorMessages || [err.message],
    });
  }

  // Handle duplicate key error (MongoDB)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];

    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: [`Duplicate field value: ${field}. Please use another value.`],
    });
  }

  // Handle invalid ObjectId (CastError)
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: [`Invalid ${err.path}: ${err.value}`],
    });
  }

  // Log detailed stack trace only in development
  if (process.env.NODE_ENV === 'development') {
    logger.error('Development Error', {
      name: err.name,
      message: err.message,
      stack: err.stack,
      ...(err.errors && { errors: err.errors }),
      ...(err.code && { code: err.code }),
      ...(err.statusCode && { statusCode: err.statusCode }),
    });
  }

  // Production: hide internal details for unknown errors
  if (process.env.NODE_ENV === 'production' && !err.isOperational) {
    return res.status(500).json({
      success: false,
      message: 'Something went wrong!',
    });
  }

  // Default final response
  res.status(err.statusCode).json({
    success: false,
    message: err.message || 'Something went wrong',
    ...(process.env.NODE_ENV === 'development' && {
      error: err,
      stack: err.stack,
    }),
  });
};

module.exports = errorHandler;
module.exports.ApiError = ApiError;
