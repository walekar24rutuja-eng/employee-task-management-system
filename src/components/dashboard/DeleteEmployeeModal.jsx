import { useEffect, useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import './TaskFormModal.css';

function DeleteEmployeeModal({ employee, assignedCount, otherEmployees, onClose, onConfirm }) {
  const hasTasks = assignedCount > 0;
  const hasAlternatives = otherEmployees.length > 0;

  const [handlingMode, setHandlingMode] = useState(
    hasTasks && hasAlternatives ? 'reassign' : 'remove'
  );
  const [reassignToId, setReassignToId] = useState(otherEmployees[0]?.id || '');

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleConfirm = (event) => {
    event.preventDefault();
    const targetId = hasTasks && handlingMode === 'reassign' ? reassignToId : '';
    onConfirm(employee.id, targetId);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="presentation">
      <div
        className="modal-dialog"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-employee-title"
      >
        <div className="modal-header">
          <div>
            <h2 id="delete-employee-title" className="modal-title">
              Delete Employee
            </h2>
            <p className="modal-subtitle">
              Confirm removing <strong>{employee.name}</strong> from the directory.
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

        <form className="task-form" onSubmit={handleConfirm}>
          {hasTasks ? (
            <div className="delete-warning-box">
              <div className="delete-warning-box__head">
                <AlertTriangle size={18} />
                <span>
                  {employee.name} currently has <strong>{assignedCount}</strong> assigned{' '}
                  {assignedCount === 1 ? 'task' : 'tasks'}.
                </span>
              </div>

              {hasAlternatives ? (
                <div className="delete-handling-options">
                  <label className="delete-radio-option">
                    <input
                      type="radio"
                      name="taskHandling"
                      value="reassign"
                      checked={handlingMode === 'reassign'}
                      onChange={() => setHandlingMode('reassign')}
                    />
                    <span>Reassign tasks to another employee</span>
                  </label>

                  {handlingMode === 'reassign' && (
                    <div className="form-field">
                      <label htmlFor="reassign-employee">Select New Assignee</label>
                      <select
                        id="reassign-employee"
                        value={reassignToId}
                        onChange={(event) => setReassignToId(event.target.value)}
                      >
                        {otherEmployees.map((other) => (
                          <option key={other.id} value={other.id}>
                            {other.name} ({other.role})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <label className="delete-radio-option">
                    <input
                      type="radio"
                      name="taskHandling"
                      value="remove"
                      checked={handlingMode === 'remove'}
                      onChange={() => setHandlingMode('remove')}
                    />
                    <span>Also delete all tasks assigned to {employee.name}</span>
                  </label>
                </div>
              ) : (
                <p className="delete-warning-box__note">
                  No other employees exist to reassign tasks to. Deleting this employee will also
                  remove their assigned tasks.
                </p>
              )}
            </div>
          ) : (
            <p className="delete-confirm-copy">
              {employee.name} has no assigned tasks. Are you sure you want to remove this employee?
            </p>
          )}

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-danger">
              Delete Employee
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default DeleteEmployeeModal;
