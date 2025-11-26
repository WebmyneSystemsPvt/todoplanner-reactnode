import Skeleton, { SkeletonTheme } from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

const SkeletonCard = () => {
  return (
    <SkeletonTheme baseColor="#f3f4f6" highlightColor="#e5e7eb">
      <div className="card mb-3 shadow-sm todo-card">
        <div className="card-body p-3">
          <Skeleton height={20} width="80%" className="mb-2" />
          <Skeleton height={16} count={2} className="mb-2" />
          <div className="d-flex justify-content-between align-items-center mt-3">
            <Skeleton height={14} width="30%" />
            <div className="d-flex gap-1">
              <Skeleton height={28} width={28} />
              <Skeleton height={28} width={28} />
            </div>
          </div>
        </div>
      </div>
    </SkeletonTheme>
  );
};

export default SkeletonCard;
