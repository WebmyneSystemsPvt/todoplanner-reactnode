const mongoose = require('mongoose');

/**
 * Todo Schema representing a task item in the database.
 *
 * @typedef {Object} Todo
 * @property {string} title - Title of the todo (required, max 100 chars).
 * @property {string} [description] - Optional description (max 500 chars).
 * @property {'todo'|'in_progress'|'completed'} status - Current status of the todo.
 * @property {Date} createdAt - Auto-generated timestamp when created.
 * @property {Date} updatedAt - Auto-generated timestamp when updated.
 */

const todoSchema = new mongoose.Schema(
  {
    /**
     * Title of the todo.
     * @type {String}
     * @required
     */
    title: {
      type: String,
      required: [true, 'Please add a title'],
      trim: true,
      maxlength: [100, 'Title cannot be more than 100 characters'],
    },

    /**
     * Optional description of the todo.
     * @type {String}
     */
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot be more than 500 characters'],
    },

    /**
     * Current status of the todo.
     * @type {'todo' | 'in_progress' | 'completed'}
     */
    status: {
      type: String,
      enum: ['todo', 'in_progress', 'completed'],
      default: 'todo',
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Text index for improved search on title & description.
 */
todoSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Todo', todoSchema);
