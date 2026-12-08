import { useState } from 'react';
import {
  ArrowRight,
  Mail,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useTaskContext } from '../../context/useTaskContext';
import EmployeeFormModal from './EmployeeFormModal';
import DeleteEmployeeModal from './DeleteEmployeeModal';
import './EmployeeOverview.css';

function EmployeeOverview() {
  const {
    employees,
    tasks,
    setEmployeeFilter,
    setStatusFilter,
    setActiveNav,
    createEmployee,
    updateEmployee,
    deleteEmployee,
    addToast,
  } = useTaskContext();

  const [employeeSearch, setEmployeeSearch] = useState('');
  const [formModal, setFormModal] = useState({ isOpen: false, employee: null });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const normalizedQuery = employeeSearch.trim().toLowerCase();
  const filteredEmployees = employees.filter((employee) => {
    if (!normalizedQuery) return true;
    return (
      employee.name.toLowerCase().includes(normalizedQuery) ||
      employee.email.toLowerCase().includes(normalizedQuery) ||
      employee.role.toLowerCase().includes(normalizedQuery)
    );
  });

  const handleViewEmployeeTasks = (employeeId) => {
    setEmployeeFilter(employeeId);
    setStatusFilter('All');
    setActiveNav('tasks');
  };

  const handleOpenAdd = () => {
    setFormModal({ isOpen: true, employee: null });
  };

  const handleOpenEdit = (employee) => {
    setFormModal({ isOpen: true, employee });
  };

  const handleCloseForm = () => {
    setFormModal({ isOpen: false, employee: null });
  };

  const handleSubmitEmployee = (formValues) => {
    if (formModal.employee) {
      return updateEmployee(formModal.employee.id, formValues);
    }
    return createEmployee(formValues);
  };

  const deleteTargetTasksCount = deleteTarget
    ? tasks.filter((task) => task.assigneeId === deleteTarget.id).length
    : 0;

  return (
    <section className="employee-overview" aria-label="Employee directory">
      <div className="employee-overview__header">
        <div>
          <h2 className="employee-overview__title">Employee Directory</h2>
          <p className="employee-overview__subtitle">
            Showing {filteredEmployees.length} of {employees.length}{' '}
            {employees.length === 1 ? 'employee' : 'employees'} in your workspace
          </p>
        </div>

        <div className="employee-overview__controls">
          <div className="employee-search">
            <Search size={15} className="employee-search__icon" />
            <input
              type="text"
              className="employee-search__input"
              placeholder="Search by name, email, or role..."
              aria-label="Search employees"
              value={employeeSearch}
              onChange={(event) => setEmployeeSearch(event.target.value)}
            />
            {employeeSearch && (
              <button
                type="button"
                className="employee-search__clear"
                onClick={() => setEmployeeSearch('')}
                aria-label="Clear employee search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <button type="button" className="employee-add-btn" onClick={handleOpenAdd}>
            <Plus size={16} strokeWidth={2.2} />
            <span>Add Employee</span>
          </button>
        </div>
      </div>

      {filteredEmployees.length === 0 ? (
        <div className="employee-empty-state">
          <div className="employee-empty-state__icon">
            <Users size={26} />
          </div>
          <h3 className="employee-empty-state__title">
            {employees.length === 0 ? 'No employees added yet' : 'No matching employees found'}
          </h3>
          <p className="employee-empty-state__copy">
            {employees.length === 0
              ? 'Add your first employee to start assigning and tracking tasks.'
              : 'Try searching with a different name, email address, or designation.'}
          </p>

          {employeeSearch ? (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setEmployeeSearch('')}
            >
              Clear Search
            </button>
          ) : (
            <button type="button" className="btn-primary" onClick={handleOpenAdd}>
              Add First Employee
            </button>
          )}
        </div>
      ) : (
        <div className="employee-grid">
          {filteredEmployees.map((employee) => {
            const employeeTasks = tasks.filter((task) => task.assigneeId === employee.id);
            const countStatus = (status) =>
              employeeTasks.filter((task) => task.status === status).length;

            return (
              <article key={employee.id} className="employee-card">
                <div className="employee-card__top">
                  <div className="employee-card__identity">
                    <span className="employee-card__avatar">{employee.initials}</span>
                    <div className="employee-card__text">
                      <h3 className="employee-card__name">{employee.name}</h3>
                      <p className="employee-card__role">{employee.role}</p>
                      <p className="employee-card__email">
                        <Mail size={12} />
                        <span>{employee.email}</span>
                      </p>
                    </div>
                  </div>
                  <span className="employee-card__total">
                    {employeeTasks.length} {employeeTasks.length === 1 ? 'task' : 'tasks'}
                  </span>
                </div>

                <div className="employee-card__metrics">
                  <div className="employee-metric employee-metric--new">
                    <span>New</span>
                    <strong>{countStatus('New')}</strong>
                  </div>
                  <div className="employee-metric employee-metric--accepted">
                    <span>Accepted</span>
                    <strong>{countStatus('Accepted')}</strong>
                  </div>
                  <div className="employee-metric employee-metric--completed">
                    <span>Completed</span>
                    <strong>{countStatus('Completed')}</strong>
                  </div>
                  <div className="employee-metric employee-metric--failed">
                    <span>Failed</span>
                    <strong>{countStatus('Failed')}</strong>
                  </div>
                </div>

                <div className="employee-card__footer">
                  <button
                    type="button"
                    className="employee-card__action"
                    onClick={() => handleViewEmployeeTasks(employee.id)}
                  >
                    <span>View assigned tasks</span>
                    <ArrowRight size={15} />
                  </button>

                  <div className="employee-card__crud-actions">
                    <button
                      type="button"
                      className="employee-card__icon-btn"
                      onClick={() => handleOpenEdit(employee)}
                      aria-label={`Edit ${employee.name}`}
                      title="Edit employee"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      className="employee-card__icon-btn employee-card__icon-btn--delete"
                      onClick={() => setDeleteTarget(employee)}
                      aria-label={`Delete ${employee.name}`}
                      title="Delete employee"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {formModal.isOpen && (
        <EmployeeFormModal
          key={formModal.employee?.id || 'new-employee'}
          initialEmployee={formModal.employee}
          employees={employees}
          onClose={handleCloseForm}
          onSubmit={handleSubmitEmployee}
          onValidationError={(msg) => addToast(msg, 'error')}
        />
      )}

      {deleteTarget && (
        <DeleteEmployeeModal
          key={deleteTarget.id}
          employee={deleteTarget}
          assignedCount={deleteTargetTasksCount}
          otherEmployees={employees.filter((emp) => emp.id !== deleteTarget.id)}
          onClose={() => setDeleteTarget(null)}
          onConfirm={deleteEmployee}
        />
      )}
    </section>
  );
}

export default EmployeeOverview;
