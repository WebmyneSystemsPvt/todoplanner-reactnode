import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import todoService from '../services/todoService';

const todoSchema = yup.object().shape({
  title: yup.string().required('Title is required'),
  description: yup.string().required('Description is required'),
  status: yup.string().oneOf(['todo', 'in_progress', 'completed']).required(),
});

const TodoForm = ({ isEdit = false }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const todoData = location.state?.todo;

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(todoSchema),
    defaultValues: {
      title: '',
      description: '',
      status: 'todo',
    },
  });

  useEffect(() => {
    if (isEdit && todoData) {
      setValue('title', todoData.title || '');
      setValue('description', todoData.description || '');
      const status = todoData.completed
        ? 'completed'
        : todoData.in_progress
          ? 'in_progress'
          : 'todo';
      setValue('status', status);
    }
  }, [isEdit, todoData, setValue]);

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const submitData = {
        title: data.title,
        description: data.description,
        status: data.status,
      };

      if (isEdit && todoData) {
        await todoService.updateTodo(todoData.id, submitData);
      } else {
        await todoService.createTodo(submitData);
      }
      navigate('/');
    } catch (error) {
      console.error('Error submitting todo:', error);
      if (error.errors) {
        const errorMessages = error.errors.map((err) => err.message).join(', ');
        toast.error(errorMessages);
      } else {
        toast.error(typeof error === 'string' ? error : 'Failed to save todo');
      }
    }
    setIsSubmitting(false);
  };

  return (
    <div className="card shadow-sm mx-2 mx-md-0">
      <div className="card-body p-3 p-md-4">
        <h2 className="card-title mb-4">{isEdit ? 'Edit Todo' : 'Add New Todo'}</h2>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="mb-3">
            <label htmlFor="title" className="form-label">
              Title <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              id="title"
              className={`form-control ${errors.title ? 'is-invalid' : ''}`}
              {...register('title')}
              disabled={isSubmitting}
            />
            {errors.title && <div className="invalid-feedback">{errors.title.message}</div>}
          </div>

          <div className="mb-3">
            <label htmlFor="description" className="form-label">
              Description <span className="text-danger">*</span>
            </label>
            <textarea
              id="description"
              rows={4}
              className={`form-control ${errors.description ? 'is-invalid' : ''}`}
              {...register('description')}
              disabled={isSubmitting}
            />
            {errors.description && (
              <div className="invalid-feedback">{errors.description.message}</div>
            )}
          </div>

          <div className="mb-3">
            <label htmlFor="status" className="form-label">
              Status <span className="text-danger">*</span>
            </label>
            <select
              id="status"
              className={`form-select ${errors.status ? 'is-invalid' : ''}`}
              {...register('status')}
              disabled={isSubmitting}
            >
              <option value="todo">Todo</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
            {errors.status && <div className="invalid-feedback">{errors.status.message}</div>}
          </div>

          <div className="d-flex flex-column flex-sm-row justify-content-end gap-2">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="btn btn-outline-secondary order-2 order-sm-1"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-primary order-1 order-sm-2"
            >
              {isSubmitting ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2"></span>
                  {isEdit ? 'Updating...' : 'Creating...'}
                </>
              ) : isEdit ? (
                'Update Todo'
              ) : (
                'Submit'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TodoForm;
