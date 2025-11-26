// Success response helper

/**
 * Sends a standardized success JSON response.
 *
 * @param {import('express').Response} res - Express response object.
 * @param {*} data - Response payload to send back.
 * @param {number} [statusCode=200] - HTTP status code for the response.
 * @returns {void}
 */
const successResponse = (res, data, statusCode = 200) => {
  res.status(statusCode).json({
    status: 'success',
    data,
  });
};

// Error handler for async/await

/**
 * Wraps an async route handler and passes any thrown error to Express error middleware.
 *
 * @param {Function} fn - Async Express route handler function.
 * @returns {Function} Wrapped function that handles errors automatically.
 *
 * @example
 * router.get('/users', asyncHandler(async (req, res) => {
 *   const users = await User.find();
 *   successResponse(res, users);
 * }));
 */
const asyncHandler = fn => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = {
  successResponse,
  asyncHandler,
};
