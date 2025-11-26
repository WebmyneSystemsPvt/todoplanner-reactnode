import { useMemo, useState, useEffect } from 'react';
import todoService from '../services/todoService';
import KanbanColumn from '../common/KanbanColumn';
import DeleteConfirmation from './DeleteConfirmation';

const TodoList = () => {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ show: false, todoId: null });

  const { todoItems, inProgressItems, completedItems } = useMemo(() => {
    const todoItems = todos.filter((todo) => todo.status === 'todo');
    const inProgressItems = todos.filter((todo) => todo.status === 'in_progress');
    const completedItems = todos.filter((todo) => todo.status === 'completed');
    return { todoItems, inProgressItems, completedItems };
  }, [todos]);

  const fetchTodos = async () => {
    setLoading(true);
    try {
      const data = await todoService.getAllTodos();
      setTodos(data);
    } catch (error) {
      console.error('Error fetching todos:', error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  const handleStatusUpdate = (todoId, newStatus) => {
    setTodos((prevTodos) =>
      prevTodos.map((todo) => (todo.id === todoId ? { ...todo, status: newStatus } : todo))
    );
  };

  const handleDelete = async () => {
    try {
      await todoService.deleteTodo(deleteModal.todoId);
      setTodos(todos.filter((todo) => todo.id !== deleteModal.todoId));
    } catch (error) {
      console.error('Error deleting todo:', error);
    }
    setDeleteModal({ show: false, todoId: null });
  };

  return (
    <div className="container-fluid mt-2 mt-md-4">
      <div className="row g-2 g-md-3">
        <KanbanColumn
          title="Todo"
          todos={todoItems}
          bgColor="bg-secondary"
          onDelete={(id) => setDeleteModal({ show: true, todoId: id })}
          onStatusUpdate={handleStatusUpdate}
          loading={loading}
        />
        <KanbanColumn
          title="In Progress"
          todos={inProgressItems}
          bgColor="bg-warning"
          onDelete={(id) => setDeleteModal({ show: true, todoId: id })}
          onStatusUpdate={handleStatusUpdate}
          loading={loading}
        />
        <KanbanColumn
          title="Completed"
          todos={completedItems}
          bgColor="bg-success"
          onDelete={(id) => setDeleteModal({ show: true, todoId: id })}
          onStatusUpdate={handleStatusUpdate}
          loading={loading}
        />
      </div>

      <DeleteConfirmation
        show={deleteModal.show}
        onClose={() => setDeleteModal({ show: false, todoId: null })}
        onConfirm={handleDelete}
      />
    </div>
  );
};

export default TodoList;
