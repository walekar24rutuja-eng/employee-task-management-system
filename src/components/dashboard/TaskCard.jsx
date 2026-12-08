import { useState } from 'react';
import { Calendar, Flag, Pencil, Trash2, Check, X } from 'lucide-react';
import { formatDisplayDate } from '../../utils/storage';
import './TaskCard.css';

function TaskCard({ task, isAdmin, onEdit, onDelete, onStatusChange }) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const statusClass = task.status.toLowerCase();
  const priorityClass = task.priority.toLowerCase();

  const renderFooterActions = () => {
    if (isAdmin) {
      if (confirmingDelete) {
        return (
          <div className="task-card__confirm-group">
            <span className="task-card__confirm-label">Delete?</span>
            <button
              type="button"
              className="task-card__action-btn task-card__action-btn--danger"
              onClick={() => onDelete(task.id)}
            >
              Confirm
            </button>
            <button
              type="button"
              className="task-card__action-btn"
              onClick={() => setConfirmingDelete(false)}
            >
              Cancel
            </button>
          </div>
        );
      }

      return (
        <div className="task-card__actions">
          <button
            type="button"
            className="task-card__icon-btn"
            onClick={() => onEdit(task)}
            aria-label={`Edit ${task.title}`}
            title="Edit task"
          >
            <Pencil size={15} />
          </button>
          <button
            type="button"
            className="task-card__icon-btn task-card__icon-btn--delete"
            onClick={() => setConfirmingDelete(true)}
            aria-label={`Delete ${task.title}`}
            title="Delete task"
          >
            <Trash2 size={15} />
          </button>
        </div>
      );
    }

    if (task.status === 'New') {
      return (
        <button
          type="button"
          className="task-card__action-btn task-card__action-btn--accept"
          onClick={() => onStatusChange(task.id, 'Accepted')}
        >
          Accept Task
        </button>
      );
    }

    if (task.status === 'Accepted') {
      return (
        <div className="task-card__actions">
          <button
            type="button"
            className="task-card__action-btn task-card__action-btn--complete"
            onClick={() => onStatusChange(task.id, 'Completed')}
          >
            <Check size={14} />
            <span>Complete</span>
          </button>
          <button
            type="button"
            className="task-card__action-btn task-card__action-btn--fail"
            onClick={() => onStatusChange(task.id, 'Failed')}
          >
            <X size={14} />
            <span>Failed</span>
          </button>
        </div>
      );
    }

    return (
      <span className="task-card__stage-note">
        {task.status === 'Completed' ? 'Delivered' : 'Closed as Failed'}
      </span>
    );
  };

  return (
    <article className="task-card">
      <div className="task-card__header">
        <div className="task-card__meta-tags">
          <span className="task-card__id">{task.id}</span>
          <span className="task-card__category">{task.category}</span>
        </div>

        <span className={`task-card__status task-card__status--${statusClass}`}>
          <span className="task-card__status-dot" />
          {task.status}
        </span>
      </div>

      <h3 className="task-card__title">{task.title}</h3>
      <p className="task-card__description">{task.description}</p>

      <div className="task-card__details">
        <span className={`task-card__priority task-card__priority--${priorityClass}`}>
          <Flag size={13} />
          {task.priority} Priority
        </span>

        <span className="task-card__date">
          <Calendar size={13} />
          {formatDisplayDate(task.dueDate)}
        </span>
      </div>

      <div className="task-card__footer">
        <div className="task-card__assignee">
          <span className="task-card__avatar">{task.assigneeInitials || 'NA'}</span>
          <span className="task-card__assignee-name">{task.assignee || 'Unassigned'}</span>
        </div>

        {renderFooterActions()}
      </div>
    </article>
  );
}

export default TaskCard;
