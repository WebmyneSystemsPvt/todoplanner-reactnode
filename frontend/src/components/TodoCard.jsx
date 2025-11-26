import { useNavigate } from 'react-router-dom';
import TodoStatusNavigation from './TodoStatusNavigation';

const TodoCard = ({ todo, onDelete, onDragStart, onStatusUpdate }) => {
  const navigate = useNavigate();

  const handleEdit = () => {
    navigate(`/edit/${todo.id}`, { state: { todo } });
  };

  const handleDragStart = (e) => {
    onDragStart(todo);
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div
      className="card mb-3 shadow-sm todo-card position-relative slide-up"
      onClick={handleEdit}
      draggable
      onDragStart={handleDragStart}
    >
      <TodoStatusNavigation todo={todo} onStatusUpdate={onStatusUpdate} />
      <div className="card-body p-3">
        <h6 className="card-title mb-2">{todo.title}</h6>
        <p className="card-text text-muted small mb-2" style={{ fontSize: '0.85rem' }}>
          {todo.description || 'No description'}
        </p>
        <div className="d-flex justify-content-between align-items-center">
          <small className="text-muted">
            {new Date(todo.createdAt || Date.now()).toLocaleDateString()}
          </small>
          <div className="btn-group btn-group-sm">
            <button
              className="btn btn-outline-primary btn-sm"
              onClick={(e) => {
                e.stopPropagation();
                handleEdit();
              }}
              title="Edit"
            >
              <i className="bi bi-pencil"></i>
            </button>
            <button
              className="btn btn-outline-danger btn-sm"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(todo.id);
              }}
              title="Delete"
            >
              <i className="bi bi-trash"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TodoCard;
