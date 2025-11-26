const todoService = require('../services/todoService');
const { ApiError } = require('../utils/errorHandler');
const { streamFile } = require('../utils/fileUtils');
const { successResponse, asyncHandler } = require('../utils/responseHandler');
const { TODO, PDF } = require('../constants/errorMessages');

/**
 * @desc Get all todos, optionally filtered by status.
 * @route GET /api/todos
 * @query {string} [status] - Filter todos by status (todo, in_progress, completed)
 * @returns {Object} JSON list of todos and their count.
 */
const getTodos = asyncHandler(async (req, res) => {
  const { status } = req.query;
  let todos;

  if (status) {
    todos = await todoService.getTodosByStatus(status);
  } else {
    todos = await todoService.getAllTodos();
  }

  successResponse(res, { todos, count: todos.length });
});

/**
 * @desc Get a single todo by ID.
 * @route GET /api/todos/:id
 * @param {string} id - MongoDB Todo ID.
 * @throws {ApiError} 404 - If todo not found.
 */
const getTodo = asyncHandler(async (req, res) => {
  const todo = await todoService.getTodoById(req.params.id);
  if (!todo) {
    throw new ApiError(TODO.NOT_FOUND, 404, 'NOT_FOUND');
  }
  successResponse(res, { todo });
});

/**
 * @desc Create a new todo item.
 * @route POST /api/todos
 * @body {string} title - Required title of the todo.
 * @body {string} [description] - Optional description.
 * @body {string} [status=todo] - Status (todo, in_progress, completed).
 * @throws {ApiError} 400 - Invalid status or duplicate title.
 * @returns {Object} Created todo.
 */
const createTodo = asyncHandler(async (req, res) => {
  try {
    const { title, description, status = 'todo' } = req.body;

    const validStatuses = ['todo', 'in_progress', 'completed'];
    if (status && !validStatuses.includes(status)) {
      throw new ApiError('Invalid status value', 400, 'INVALID_STATUS');
    }

    const newTodo = await todoService.createTodo({
      title,
      description,
      status,
    });
    successResponse(res, { todo: newTodo }, 201);
  } catch (error) {
    if (error.code === 11000) {
      throw new ApiError(TODO.DUPLICATE_TITLE, 400, 'DUPLICATE_TITLE');
    }
    throw error;
  }
});

/**
 * @desc Update a todo's fields.
 * @route PATCH /api/todos/:id
 * @param {string} id - Todo ID.
 * @body {string} [title] - Updated title.
 * @body {string} [description] - Updated description.
 * @body {string} [status] - Updated status.
 * @throws {ApiError} 400 - Invalid status or no fields provided.
 * @throws {ApiError} 404 - Todo not found.
 */
const updateTodo = asyncHandler(async (req, res) => {
  const { title, description, status } = req.body;
  const updateData = {};

  if (title !== undefined) updateData.title = title;
  if (description !== undefined) updateData.description = description;
  if (status !== undefined) {
    const validStatuses = ['todo', 'in_progress', 'completed'];
    if (!validStatuses.includes(status)) {
      throw new ApiError('Invalid status value', 400, 'INVALID_STATUS');
    }
    updateData.status = status;
  }

  if (Object.keys(updateData).length === 0) {
    throw new ApiError(TODO.NO_UPDATE_FIELDS, 400, 'NO_UPDATE_FIELDS');
  }

  const todo = await todoService.updateTodo(req.params.id, updateData);
  if (!todo) {
    throw new ApiError(TODO.NOT_FOUND, 404, 'NOT_FOUND');
  }

  successResponse(res, { todo });
});

/**
 * @desc Delete a todo.
 * @route DELETE /api/todos/:id
 * @param {string} id - Todo ID.
 * @throws {ApiError} 404 - Todo not found.
 * @returns {null} 204 No Content.
 */
const deleteTodo = asyncHandler(async (req, res) => {
  const todo = await todoService.deleteTodo(req.params.id);
  if (!todo) {
    throw new ApiError(TODO.NOT_FOUND, 404, 'NOT_FOUND');
  }
  successResponse(res, null, 204);
});

/**
 * @desc Generate and stream a PDF for a single todo.
 * @route GET /api/todos/:id/pdf
 * @param {string} id - Todo ID.
 * @throws {ApiError} 404 - Todo not found.
 * @throws {ApiError} 500 - Error generating PDF.
 */
const streamTodoPdf = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const todo = await todoService.getTodoById(id);
  if (!todo) {
    throw new ApiError(TODO.NOT_FOUND, 404, 'NOT_FOUND');
  }

  const pdfPath = await todoService.generateTodoPdf(id);
  streamFile(
    pdfPath,
    res,
    {
      contentType: 'application/pdf',
      filename: `todo-${id}.pdf`,
    },
    () => {
      throw new ApiError(PDF.GENERATION_ERROR, 500, 'PDF_GENERATION_ERROR');
    }
  );
});

/**
 * @desc Generate a date-range PDF report of all todos.
 * @route GET /api/todos/report
 * @query {string} startDate - Start date ISO.
 * @query {string} endDate - End date ISO.
 * @query {string} [status] - Filter by a specific status.
 * @throws {ApiError} 500 - PDF generation error.
 */
const downloadTodoReport = async (req, res) => {
  const { startDate, endDate, status } = req.query;

  const todos = await todoService.getTodosByDateRange(startDate, endDate, status);
  const pdfPath = await todoService.generateTodosPdf(todos.length > 0 ? todos : null, {
    startDate,
    endDate,
    isEmpty: todos.length === 0,
  });

  const formattedStartDate = new Date(startDate).toISOString().split('T')[0];
  const formattedEndDate = new Date(endDate).toISOString().split('T')[0];
  const filename = `todos-report-${formattedStartDate}-to-${formattedEndDate}.pdf`;

  streamFile(
    pdfPath,
    res,
    {
      contentType: 'application/pdf',
      filename,
    },
    () => {
      throw new ApiError(PDF.REPORT_GENERATION_ERROR, 500, 'PDF_REPORT_GENERATION_ERROR');
    }
  );
};

module.exports = {
  getTodos,
  getTodo,
  createTodo,
  updateTodo,
  deleteTodo,
  streamTodoPdf,
  downloadTodoReport,
};
