import TodoCard from '../components/TodoCard';
import SkeletonCard from './SkeletonCard';
import '../assets/custom.css';

const KanbanColumn = ({ title, todos, bgColor, onDelete, onStatusUpdate, loading = false }) => {
  return (
    <div className="col-12 col-lg-4 kanban-column">
      <div className="card h-100 fade-in">
        <div className={`card-header ${bgColor} text-white`}>
          <h5 className="mb-0 d-flex align-items-center kanban-title">
            {title} <span className="badge bg-light text-dark ms-2">{todos.length}</span>
          </h5>
        </div>
        <div
          className={`card-body scrollable-column ${
            window.innerWidth < 768 ? 'scrollable-column-mobile' : 'scrollable-column-desktop'
          }`}
          style={{ overflowY: 'auto', overflowX: 'hidden' }}
        >
          {loading ? (
            Array.from({ length: 3 }).map((_, index) => <SkeletonCard key={index} />)
          ) : todos.length === 0 ? (
            <div className="empty-state">
              <i className="bi bi-inbox"></i>
              <p>No items</p>
            </div>
          ) : (
            todos.map((todo) => (
              <TodoCard
                key={todo.id}
                todo={todo}
                onDelete={onDelete}
                onStatusUpdate={onStatusUpdate}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default KanbanColumn;
