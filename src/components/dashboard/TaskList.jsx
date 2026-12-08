import { Inbox, Plus, Search, X } from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import { useTaskContext } from '../../context/useTaskContext';
import { TASK_STATUSES } from '../../data/sampleTasks';
import TaskCard from './TaskCard';
import './TaskList.css';

const STATUS_FILTERS = ['All', ...TASK_STATUSES];

function TaskList({ tasks, onEditTask, onCreateTask }) {
  const { currentUser } = useAuth();
  const {
    employees,
    searchQuery,
    statusFilter,
    employeeFilter,
    setSearchQuery,
    setStatusFilter,
    setEmployeeFilter,
    deleteTask,
    updateTaskStatus,
  } = useTaskContext();

  const isAdmin = currentUser?.role === 'admin';
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredTasks = tasks.filter((task) => {
    const matchesStatus = statusFilter === 'All' || task.status === statusFilter;
    const matchesEmployee =
      !isAdmin || employeeFilter === 'All' || task.assigneeId === employeeFilter;
    const matchesQuery =
      !normalizedQuery ||
      task.title.toLowerCase().includes(normalizedQuery) ||
      task.description.toLowerCase().includes(normalizedQuery) ||
      task.category.toLowerCase().includes(normalizedQuery) ||
      task.assignee.toLowerCase().includes(normalizedQuery) ||
      task.id.toLowerCase().includes(normalizedQuery);

    return matchesStatus && matchesEmployee && matchesQuery;
  });

  const hasActiveFilters =
    statusFilter !== 'All' || (isAdmin && employeeFilter !== 'All') || Boolean(normalizedQuery);

  const handleResetFilters = () => {
    setStatusFilter('All');
    setEmployeeFilter('All');
    setSearchQuery('');
  };

  return (
    <section className="task-section" aria-label="Task list">
      <div className="task-section__header">
        <div>
          <h2 className="task-section__title">{isAdmin ? 'Assigned Tasks' : 'Your Tasks'}</h2>
          <p className="task-section__subtitle">
            Showing {filteredTasks.length} of {tasks.length}{' '}
            {isAdmin ? 'tasks across your team' : 'assigned tasks'}
          </p>
        </div>

        <div className="task-section__controls">
          <div className="task-section__mobile-search">
            <Search size={15} className="task-section__mobile-search-icon" />
            <input
              type="text"
              className="task-section__mobile-search-input"
              placeholder={isAdmin ? 'Search tasks or assignees...' : 'Search my tasks...'}
              aria-label="Search tasks on mobile"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="task-section__mobile-search-clear"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {isAdmin && (
            <select
              className="task-section__employee-select"
              aria-label="Filter tasks by employee"
              value={employeeFilter}
              onChange={(event) => setEmployeeFilter(event.target.value)}
            >
              <option value="All">All Employees</option>
              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.name}
                </option>
              ))}
            </select>
          )}

          <div className="task-section__filters" role="tablist" aria-label="Filter tasks by status">
            {STATUS_FILTERS.map((status) => (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={statusFilter === status}
                className={`task-section__filter-btn ${
                  statusFilter === status ? 'task-section__filter-btn--active' : ''
                }`}
                onClick={() => setStatusFilter(status)}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredTasks.length === 0 ? (
        <div className="task-empty-state">
          <div className="task-empty-state__icon">
            <Inbox size={26} />
          </div>
          <h3 className="task-empty-state__title">
            {tasks.length === 0 ? 'No tasks available yet' : 'No matching tasks found'}
          </h3>
          <p className="task-empty-state__copy">
            {tasks.length === 0
              ? isAdmin
                ? 'Create your first task and assign it to an employee to get started.'
                : 'You do not have any tasks assigned right now.'
              : 'Try adjusting your status filter, employee filter, or search query.'}
          </p>

          {hasActiveFilters ? (
            <button
              type="button"
              className="task-empty-state__btn"
              onClick={handleResetFilters}
            >
              Reset Filters
            </button>
          ) : (
            isAdmin && (
              <button
                type="button"
                className="task-empty-state__btn task-empty-state__btn--primary"
                onClick={onCreateTask}
              >
                <Plus size={16} />
                <span>Create First Task</span>
              </button>
            )
          )}
        </div>
      ) : (
        <div className="task-grid">
          {filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              isAdmin={isAdmin}
              onEdit={onEditTask}
              onDelete={deleteTask}
              onStatusChange={updateTaskStatus}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default TaskList;
