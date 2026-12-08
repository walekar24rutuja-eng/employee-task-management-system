import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import './TaskFormModal.css';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getInitialEmployeeState(initialEmployee) {
  if (initialEmployee) {
    return {
      name: initialEmployee.name || '',
      email: initialEmployee.email || '',
      role: initialEmployee.role || '',
    };
  }

  return {
    name: '',
    email: '',
    role: '',
  };
}

function EmployeeFormModal({ initialEmployee, employees, onClose, onSubmit, onValidationError }) {
  const isEditing = Boolean(initialEmployee);
  const [formData, setFormData] = useState(() => getInitialEmployeeState(initialEmployee));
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
    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim().toLowerCase();
    const trimmedRole = formData.role.trim();

    if (!trimmedName) {
      nextErrors.name = 'Employee name is required.';
    } else if (trimmedName.length < 2) {
      nextErrors.name = 'Name must be at least 2 characters.';
    }

    if (!trimmedEmail) {
      nextErrors.email = 'Email address is required.';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address (e.g., name@company.com).';
    } else {
      const duplicate = employees.some(
        (emp) => emp.id !== initialEmployee?.id && emp.email.toLowerCase() === trimmedEmail
      );
      if (duplicate) {
        nextErrors.email = 'An employee with this email already exists.';
      }
    }

    if (!trimmedRole) {
      nextErrors.role = 'Designation is required.';
    } else if (trimmedRole.length < 2) {
      nextErrors.role = 'Designation must be at least 2 characters.';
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
      onValidationError?.('Please fix the highlighted fields before saving.');
      return;
    }

    const result = onSubmit(formData);
    if (result?.ok) {
      setErrors({});
      onClose();
    } else if (result?.error) {
      setErrors((prev) => ({ ...prev, email: result.error }));
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="presentation">
      <div
        className="modal-dialog"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="employee-modal-title"
      >
        <div className="modal-header">
          <div>
            <h2 id="employee-modal-title" className="modal-title">
              {isEditing ? `Edit Employee (${initialEmployee.name})` : 'Add New Employee'}
            </h2>
            <p className="modal-subtitle">
              {isEditing
                ? 'Update employee details. Assigned tasks will stay synchronized.'
                : 'Add a team member so you can assign tasks to them.'}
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
            <label htmlFor="employee-name">Full Name</label>
            <input
              id="employee-name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g., Ananya Sharma"
              className={errors.name ? 'input-error' : ''}
            />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="employee-email">Email Address</label>
            <input
              id="employee-email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="e.g., ananya@taskflow.io"
              className={errors.email ? 'input-error' : ''}
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="employee-role">Designation</label>
            <input
              id="employee-role"
              name="role"
              type="text"
              value={formData.role}
              onChange={handleChange}
              placeholder="e.g., QA Engineer"
              className={errors.role ? 'input-error' : ''}
            />
            {errors.role && <span className="field-error">{errors.role}</span>}
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {isEditing ? 'Save Changes' : 'Add Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EmployeeFormModal;
