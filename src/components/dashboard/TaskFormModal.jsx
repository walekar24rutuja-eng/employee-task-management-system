import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { TASK_CATEGORIES, TASK_PRIORITIES, TASK_STATUSES } from '../../data/sampleTasks';
import './TaskFormModal.css';

function getInitialFormState(initialTask, employees) {
  if (initialTask) {
    return {
      title: initialTask.title || '',
      description: initialTask.description || '',
      category: initialTask.category || TASK_CATEGORIES[0],
      priority: initialTask.priority || 'Medium',
      dueDate: initialTask.dueDate || '',
      assigneeId: initialTask.assigneeId || employees[0]?.id || '',
      status: initialTask.status || 'New',
    };
  }

  return {
    title: '',
    description: '',
    category: TASK_CATEGORIES[0],
    priority: 'Medium',
    dueDate: '',
    assigneeId: employees[0]?.id || '',
    status: 'New',
  };
}

function TaskFormModal({ initialTask, employees, onClose, onSubmit, onValidationError }) {
  const isEditing = Boolean(initialTask);
  const [formData, setFormData] = useState(() => getInitialFormState(initialTask, employees));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const validate = () => {
    const nextErrors = {};

    if (!formData.title.trim()) {
      nextErrors.title = 'Task title is required.';
    } else if (formData.title.trim().length < 3) {
      nextErrors.title = 'Task title must be at least 3 characters.';
    }

    if (!formData.description.trim()) {
      nextErrors.description = 'Task description is required.';
    } else if (formData.description.trim().length < 10) {
      nextErrors.description = 'Please enter at least 10 characters.';
    }

    if (!formData.category) {
      nextErrors.category = 'Please choose a category.';
    }

    if (!formData.priority) {
      nextErrors.priority = 'Please choose a priority.';
    }

    if (!formData.dueDate) {
      nextErrors.dueDate = 'Deadline date is required.';
    }

    if (!formData.assigneeId) {
      nextErrors.assigneeId = 'Please assign this task to an employee.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) {
      onValidationError?.('Please fix the highlighted task fields.');
      return;
    }
    onSubmit(formData);
    setErrors({});
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="presentation">
      <div
        className="modal-dialog"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
      >
        <div className="modal-header">
          <div>
            <h2 id="task-modal-title" className="modal-title">
              {isEditing ? `Edit Task (${initialTask.id})` : 'Create New Task'}
            </h2>
            <p className="modal-subtitle">
              {isEditing
                ? 'Update task details, deadline, or assigned employee.'
                : 'Fill in the details below to assign a new task.'}
            </p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        <form className="task-form" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="task-title">Task Title</label>
            <input
              id="task-title"
              name="title"
              type="text"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g., Redesign Dashboard Navigation"
              className={errors.title ? 'input-error' : ''}
            />
            {errors.title && <span className="field-error">{errors.title}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="task-description">Description</label>
            <textarea
              id="task-description"
              name="description"
              rows={3}
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe the task deliverables and expectations..."
              className={errors.description ? 'input-error' : ''}
            />
            {errors.description && <span className="field-error">{errors.description}</span>}
          </div>

          <div className="form-row">
            <div className="form-field">
              <label htmlFor="task-category">Category</label>
              <select
                id="task-category"
                name="category"
                value={formData.category}
                onChange={handleChange}
              >
                {TASK_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              {errors.category && <span className="field-error">{errors.category}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="task-priority">Priority</label>
              <select
                id="task-priority"
                name="priority"
                value={formData.priority}
                onChange={handleChange}
              >
                {TASK_PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
              {errors.priority && <span className="field-error">{errors.priority}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label htmlFor="task-assignee">Assign To</label>
              <select
                id="task-assignee"
                name="assigneeId"
                value={formData.assigneeId}
                onChange={handleChange}
                className={errors.assigneeId ? 'input-error' : ''}
                disabled={employees.length === 0}
              >
                <option value="">
                  {employees.length === 0 ? 'No employees available' : 'Select an employee'}
                </option>
                {employees.map((employee) => (
                  <option key={employee.id} value={employee.id}>
                    {employee.name} ({employee.role})
                  </option>
                ))}
              </select>
              {errors.assigneeId && <span className="field-error">{errors.assigneeId}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="task-dueDate">Deadline</label>
              <input
                id="task-dueDate"
                name="dueDate"
                type="date"
                value={formData.dueDate}
                onChange={handleChange}
                className={errors.dueDate ? 'input-error' : ''}
              />
              {errors.dueDate && <span className="field-error">{errors.dueDate}</span>}
            </div>
          </div>

          {isEditing && (
            <div className="form-field">
              <label htmlFor="task-status">Status</label>
              <select
                id="task-status"
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                {TASK_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {isEditing ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TaskFormModal;
