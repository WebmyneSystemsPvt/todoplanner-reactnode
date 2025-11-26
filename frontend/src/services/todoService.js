import api from './api';

const todoService = {
  // Get all todos
  getAllTodos: async () => {
    try {
      const response = await api.get('/todos');
      return response.data.data.todos || [];
    } catch (error) {
      console.error('Error fetching todos:', error);
      throw error;
    }
  },

  // Get a single todo by ID
  getTodoById: async (id) => {
    try {
      const response = await api.get(`/todos/${id}`);
      return response.data || null;
    } catch (error) {
      console.error(`Error fetching todo with id ${id}:`, error);
      throw error;
    }
  },

  // Create a new todo
  createTodo: async (todoData) => {
    try {
      const response = await api.post('/todos', todoData);
      return response.data || null;
    } catch (error) {
      console.error('Error creating todo:', error);
      throw error;
    }
  },

  // Update an existing todo
  updateTodo: async (id, todoData) => {
    try {
      const response = await api.put(`/todos/${id}`, todoData);
      return response.data || null;
    } catch (error) {
      console.error(`Error updating todo with id ${id}:`, error);
      throw error;
    }
  },

  // Delete a todo
  deleteTodo: async (id) => {
    try {
      await api.delete(`/todos/${id}`);
      return id;
    } catch (error) {
      console.error('Error deleting todo:', error);
      throw error;
    }
  },

  // Toggle todo completion status
  toggleTodoStatus: async (id, currentStatus) => {
    try {
      const response = await api.patch(`/todos/${id}`, {
        completed: !currentStatus,
      });
      return response.data;
    } catch (error) {
      console.error(`Error toggling status for todo ${id}:`, error);
      throw error;
    }
  },

  // Download todo as PDF
  downloadTodoPdf: async (id) => {
    try {
      const response = await api.get(`/todos/${id}/pdf`, {
        responseType: 'blob',
      });
      return response.data;
    } catch (error) {
      console.error(`Error downloading PDF for todo ${id}:`, error);
      throw error;
    }
  },

  // Download todo report for date range
  downloadTodoReport: async (startDate, endDate) => {
    try {
      const response = await api.get(`/todos/report?startDate=${startDate}&endDate=${endDate}`, {
        responseType: 'blob',
      });
      return response.data;
    } catch (error) {
      console.error(`Error downloading report for ${startDate} to ${endDate}:`, error);
      throw error;
    }
  },
};

export default todoService;
