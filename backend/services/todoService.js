const Todo = require('../models/todoModel');
const { ApiError } = require('../utils/errorHandler');
const { generateTodoPdf } = require('../utils/pdfGenerator');
const moment = require('moment');

/**
 * Fetch all todos sorted by updated and created timestamps.
 * @returns {Promise<Array>} List of todos with formatted IDs.
 */
const getAllTodos = async () => {
  const todos = await Todo.find().sort({ updatedAt: -1, createdAt: -1 }).lean();
  return todos.map(({ _id, ...rest }) => ({
    id: _id.toString(),
    ...rest,
  }));
};

/**
 * Fetch a todo by its ID.
 * @param {string} id - Todo ID.
 * @returns {Promise<Object>} Todo object formatted.
 * @throws {ApiError} If no todo is found.
 */
const getTodoById = async id => {
  const todo = await Todo.findById(id).lean();
  if (!todo) {
    throw new ApiError('No todo found with that ID', 404);
  }
  const { _id, ...rest } = todo;
  return { id: _id.toString(), ...rest };
};

/**
 * Create a new todo.
 * @param {Object} data - Todo data.
 * @param {string} data.title - Title of the todo.
 * @param {string} [data.description] - Description of the todo.
 * @param {string} [data.status='todo'] - Todo status.
 * @returns {Promise<Object>} Created todo with ID formatted.
 */
const createTodo = async ({ title, description, status = 'todo' }) => {
  const todo = await Todo.create({
    title,
    description,
    status,
  });
  const { _id, ...rest } = todo.toObject();
  return { id: _id.toString(), ...rest };
};

/**
 * Update a todo by ID.
 * @param {string} id - Todo ID.
 * @param {Object} updateData - Fields to update.
 * @returns {Promise<Object>} Updated todo with formatted ID.
 * @throws {ApiError} If todo not found.
 */
const updateTodo = async (id, updateData) => {
  if (updateData.status === 'completed' && updateData.status !== undefined) {
    const currentTodo = await Todo.findById(id).lean();
    if (!currentTodo) {
      throw new ApiError('No todo found with that ID', 404);
    }
  }

  const todo = await Todo.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
    lean: true,
  });

  if (!todo) {
    throw new ApiError('No todo found with that ID', 404);
  }

  const { _id, ...rest } = todo;
  return { id: _id.toString(), ...rest };
};

/**
 * Fetch todos between a date range with optional status filter.
 * @param {string} startDate - Start date in ISO format.
 * @param {string} endDate - End date in ISO format.
 * @param {string} [status] - Optional status filter.
 * @returns {Promise<Array>} Filtered todos with formatted IDs.
 */
const getTodosByDateRange = async (startDate, endDate, status) => {
  const query = {};

  if (startDate && endDate) {
    const start = moment.utc(startDate).startOf('day').toDate();
    const end = moment.utc(endDate).endOf('day').toDate();
    query.createdAt = { $gte: start, $lte: end };
  }

  if (status) {
    query.status = status;
  }

  const todos = await Todo.find(query).sort({ createdAt: -1 }).lean();

  return todos.map(({ _id, ...rest }) => ({
    id: _id.toString(),
    ...rest,
  }));
};

/**
 * Fetch todos by status.
 * @param {string} status - Todo status.
 * @returns {Promise<Array>} Todos matching the status.
 */
const getTodosByStatus = async status => {
  const todos = await Todo.find({ status }).sort({ createdAt: -1 }).lean();

  return todos.map(({ _id, ...rest }) => ({
    id: _id.toString(),
    ...rest,
  }));
};

/**
 * Delete a todo by ID.
 * @param {string} id - Todo ID.
 * @returns {Promise<Object>} Deleted todo with formatted ID.
 * @throws {ApiError} If no todo is found.
 */
const deleteTodo = async id => {
  const todo = await Todo.findByIdAndDelete(id).lean();
  if (!todo) {
    throw new ApiError('No todo found with that ID', 404);
  }
  const { _id, ...rest } = todo;
  return { id: _id.toString(), ...rest };
};

/**
 * Generate a PDF for a specific todo by ID.
 * @param {string} id - Todo ID.
 * @returns {Promise<string>} Path to generated PDF file.
 */
const generateTodoPdfById = async id => {
  const todo = await getTodoById(id);
  return await generateTodoPdf(todo);
};

/**
 * Generate PDF for multiple todos.
 * @param {Array|Object} todos - Todo(s) data.
 * @param {Object} meta - Additional metadata.
 * @returns {Promise<string>} Path to generated PDF.
 */
const generateTodosPdf = async (todos, meta = {}) => {
  const todosArray = Array.isArray(todos) ? todos : [todos];

  const todosWithMeta = {
    todos: todosArray,
    meta,
  };
  // Generate the PDF
  const pdfPath = await generateTodoPdf(todosWithMeta);
  return pdfPath;
};

module.exports = {
  getAllTodos,
  getTodoById,
  getTodosByDateRange,
  getTodosByStatus,
  createTodo,
  updateTodo,
  deleteTodo,
  generateTodoPdf: generateTodoPdfById,
  generateTodosPdf,
};
