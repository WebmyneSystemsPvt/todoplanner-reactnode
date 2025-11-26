import todoService from '../services/todoService';

const TodoStatusNavigation = ({ todo, onStatusUpdate }) => {
  const handleStatusChange = async (newStatus) => {
    try {
      onStatusUpdate(todo.id, newStatus);
      await todoService.updateTodo(todo.id, { ...todo, status: newStatus });
    } catch (error) {
      console.error('Error updating todo status:', error);
      onStatusUpdate(todo.id, todo.status);
    }
  };

  if (todo.status === 'todo') {
    return (
      <button
        className="btn btn-sm btn-primary position-absolute arrow-btn arrow-right"
        onClick={(e) => {
          e.stopPropagation();
          handleStatusChange('in_progress');
        }}
        title="Move to In Progress"
      >
        <i className="bi bi-arrow-right"></i>
      </button>
    );
  }

  if (todo.status === 'in_progress') {
    return (
      <>
        <button
          className="btn btn-sm btn-secondary position-absolute arrow-btn arrow-left"
          onClick={(e) => {
            e.stopPropagation();
            handleStatusChange('todo');
          }}
          title="Move to Todo"
        >
          <i className="bi bi-arrow-left"></i>
        </button>
        <button
          className="btn btn-sm btn-success position-absolute arrow-btn arrow-right"
          onClick={(e) => {
            e.stopPropagation();
            handleStatusChange('completed');
          }}
          title="Move to Completed"
        >
          <i className="bi bi-arrow-right"></i>
        </button>
      </>
    );
  }

  if (todo.status === 'completed') {
    return (
      <button
        className="btn btn-sm btn-warning position-absolute arrow-btn arrow-left"
        onClick={(e) => {
          e.stopPropagation();
          handleStatusChange('in_progress');
        }}
        title="Move to In Progress"
      >
        <i className="bi bi-arrow-left"></i>
      </button>
    );
  }

  return null;
};

export default TodoStatusNavigation;
