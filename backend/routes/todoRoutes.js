const express = require('express');
const router = express.Router();
const {
  getTodos,
  getTodo,
  createTodo,
  updateTodo,
  deleteTodo,
  streamTodoPdf,
  downloadTodoReport,
} = require('../controllers/todoController');

// Import validation middleware
const { todoValidationRules, validate } = require('../utils/validation');

// Route for /todos
router.route('/').get(getTodos).post(validate(todoValidationRules.createTodo), createTodo);

// Route for /todos/report?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
router.get('/report', validate(todoValidationRules.downloadTodoReport), downloadTodoReport);

// Route for /todos/:id/pdf
router.get('/:id/pdf', validate(todoValidationRules.streamTodoPdf), streamTodoPdf);

// Route for /todos/:id
router
  .route('/:id')
  .get(validate(todoValidationRules.getTodo), getTodo)
  .put(validate(todoValidationRules.updateTodo), updateTodo)
  .delete(validate(todoValidationRules.deleteTodo), deleteTodo);

module.exports = router;
