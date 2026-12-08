import { ArrowRight, Calendar, CheckSquare, Clock3, TrendingUp } from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import { useTaskContext } from '../../context/useTaskContext';
import { formatDisplayDate } from '../../utils/storage';
import StatsGrid from './StatsGrid';
import './EmployeeDashboard.css';

function EmployeeDashboard({ tasks }) {
  const { currentUser } = useAuth();
  const { setActiveNav, setStatusFilter } = useTaskContext();

  const totalTasks = tasks.length;
  const completedCount = tasks.filter((task) => task.status === 'Completed').length;
  const acceptedCount = tasks.filter((task) => task.status === 'Accepted').length;
  const newCount = tasks.filter((task) => task.status === 'New').length;
  const failedCount = tasks.filter((task) => task.status === 'Failed').length;

  const completionPercentage =
    totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  const recentTasks = [...tasks]
    .sort((a, b) => {
      if (a.updatedAt && b.updatedAt) {
        return b.updatedAt.localeCompare(a.updatedAt);
      }
      if (a.updatedAt) return -1;
      if (b.updatedAt) return 1;
      return 0;
    })
    .slice(0, 4);

  const handleGoToMyTasks = (status = 'All') => {
    setStatusFilter(status);
    setActiveNav('tasks');
  };

  return (
    <div className="employee-dashboard">
      <section className="employee-welcome" aria-label="Employee welcome summary">
        <div className="employee-welcome__content">
          <span className="employee-welcome__eyebrow">{currentUser?.title || 'Team Member'}</span>
          <h2 className="employee-welcome__title">Welcome back, {currentUser?.name}</h2>
          <p className="employee-welcome__subtitle">
            You have <strong>{totalTasks}</strong> assigned{' '}
            {totalTasks === 1 ? 'task' : 'tasks'} in total — <strong>{newCount}</strong> awaiting
            acceptance and <strong>{acceptedCount}</strong> currently in progress.
          </p>
        </div>

        <div className="employee-welcome__actions">
          <div className="employee-total-pill">
            <CheckSquare size={18} />
            <div>
              <span className="employee-total-pill__label">Total Assigned</span>
              <strong className="employee-total-pill__value">{totalTasks}</strong>
            </div>
          </div>

          <button
            type="button"
            className="employee-welcome__cta"
            onClick={() => handleGoToMyTasks('All')}
          >
            <span>Go to My Tasks</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </section>

      <StatsGrid tasks={tasks} />

      <div className="employee-dashboard__panels">
        <section className="progress-card" aria-label="Task completion progress">
          <div className="progress-card__header">
            <div className="progress-card__title-group">
              <div className="progress-card__icon">
                <TrendingUp size={18} />
              </div>
              <div>
                <h3 className="progress-card__title">Overall Completion Progress</h3>
                <p className="progress-card__subtitle">
                  {completedCount} of {totalTasks} assigned {totalTasks === 1 ? 'task' : 'tasks'}{' '}
                  completed
                </p>
              </div>
            </div>

            <span className="progress-card__percent">{completionPercentage}%</span>
          </div>

          <div
            className="progress-bar"
            role="progressbar"
            aria-valuenow={completionPercentage}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="progress-bar__fill"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>

          <div className="progress-card__breakdown">
            <button
              type="button"
              className="progress-chip progress-chip--new"
              onClick={() => handleGoToMyTasks('New')}
            >
              <span>New</span>
              <strong>{newCount}</strong>
            </button>
            <button
              type="button"
              className="progress-chip progress-chip--accepted"
              onClick={() => handleGoToMyTasks('Accepted')}
            >
              <span>In Progress</span>
              <strong>{acceptedCount}</strong>
            </button>
            <button
              type="button"
              className="progress-chip progress-chip--completed"
              onClick={() => handleGoToMyTasks('Completed')}
            >
              <span>Completed</span>
              <strong>{completedCount}</strong>
            </button>
            <button
              type="button"
              className="progress-chip progress-chip--failed"
              onClick={() => handleGoToMyTasks('Failed')}
            >
              <span>Failed</span>
              <strong>{failedCount}</strong>
            </button>
          </div>
        </section>

        <section className="recent-card" aria-label="Recently assigned or updated tasks">
          <div className="recent-card__header">
            <div>
              <h3 className="recent-card__title">Recently Assigned &amp; Updated</h3>
              <p className="recent-card__subtitle">Latest activity across your task queue</p>
            </div>

            <button
              type="button"
              className="recent-card__link"
              onClick={() => handleGoToMyTasks('All')}
            >
              <span>Open My Tasks</span>
              <ArrowRight size={15} />
            </button>
          </div>

          {recentTasks.length === 0 ? (
            <div className="recent-card__empty">
              <Clock3 size={22} />
              <p>No tasks have been assigned to you yet.</p>
            </div>
          ) : (
            <ul className="recent-list">
              {recentTasks.map((task) => {
                const statusClass = task.status.toLowerCase();
                return (
                  <li key={task.id} className="recent-list__item">
                    <div className="recent-list__main">
                      <div className="recent-list__meta">
                        <span className="recent-list__id">{task.id}</span>
                        <span className="recent-list__category">{task.category}</span>
                      </div>
                      <p className="recent-list__title">{task.title}</p>
                      <span className="recent-list__date">
                        <Calendar size={12} />
                        Due {formatDisplayDate(task.dueDate)}
                      </span>
                    </div>

                    <div className="recent-list__right">
                      <span className={`task-card__status task-card__status--${statusClass}`}>
                        <span className="task-card__status-dot" />
                        {task.status}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default EmployeeDashboard;
