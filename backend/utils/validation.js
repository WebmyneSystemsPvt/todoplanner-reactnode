const { validationResult, body, param, query } = require('express-validator');
const { ApiError } = require('./errorHandler');

/**
 * Validation rules for Todo-related operations using express-validator.
 *
 * @type {Object}
 */
const todoValidationRules = {
  /**
   * Validation schema for creating a todo.
   *
   * Fields:
   * - title (required, 3–100 chars)
   * - description (optional, max 500 chars)
   * - completed (optional, boolean)
   */
  createTodo: [
    body('title')
      .trim()
      .notEmpty()
      .withMessage('Title is required')
      .isLength({ min: 3, max: 100 })
      .withMessage('Title must be between 3 and 100 characters'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Description cannot exceed 500 characters'),
    body('completed').optional().isBoolean().withMessage('Completed must be a boolean value'),
  ],

  /**
   * Validation schema for updating a todo.
   *
   * Fields:
   * - id (required, MongoID)
   * - title (optional, 3–100 chars)
   * - description (optional, max 500 chars)
   * - completed (optional, boolean)
   */
  updateTodo: [
    param('id').isMongoId().withMessage('Invalid todo ID format'),
    body('title')
      .optional()
      .trim()
      .isLength({ min: 3, max: 100 })
      .withMessage('Title must be between 3 and 100 characters'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Description cannot exceed 500 characters'),
    body('completed').optional().isBoolean().withMessage('Completed must be a boolean value'),
  ],

  /** Validation for fetching a single todo by ID. */
  getTodo: [param('id').isMongoId().withMessage('Invalid todo ID format')],

  /** Validation for deleting a todo by ID. */
  deleteTodo: [param('id').isMongoId().withMessage('Invalid todo ID format')],

  /** Validation for streaming a todo PDF. */
  streamTodoPdf: [param('id').isMongoId().withMessage('Invalid todo ID format')],

  /**
   * Validation for downloading a report based on date range.
   *
   * Query Params:
   * - startDate (required, ISO date)
   * - endDate (required, ISO date, must be >= startDate)
   */
  downloadTodoReport: [
    query('startDate').isISO8601().withMessage('Start date must be a valid ISO date').toDate(),

    query('endDate')
      .isISO8601()
      .withMessage('End date must be a valid ISO date')
      .toDate()
      .custom((value, { req }) => {
        if (new Date(value) < new Date(req.query.startDate)) {
          throw new Error('End date must be after start date');
        }
        return true;
      }),
  ],
};

/**
 * Middleware to execute a set of validation rules and return a structured error.
 *
 * @param {Array} validations - List of express-validator validation chains.
 * @returns {Function} Express middleware.
 *
 * @example
 * router.post('/todos', validate(todoValidationRules.createTodo), controller.createTodo);
 */
const validate = validations => {
  return async (req, res, next) => {
    try {
      await Promise.all(validations.map(validation => validation.run(req)));

      const errors = validationResult(req);
      if (errors.isEmpty()) {
        return next();
      }

      const formattedErrors = errors.array().map(err => ({
        field: err.path,
        message: err.msg,
        value: err.value,
      }));

      const error = new ApiError('Validation failed', 400, 'VALIDATION_ERROR');
      error.errors = formattedErrors;

      return next(error);
    } catch (error) {
      next(error);
    }
  };
};

module.exports = {
  todoValidationRules,
  validate,
};
