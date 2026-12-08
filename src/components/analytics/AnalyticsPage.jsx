import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  Layers,
  Percent,
  RotateCcw,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useTaskContext } from '../../context/useTaskContext';
import { TASK_STATUSES } from '../../data/sampleTasks';
import {
  buildStatusDistribution,
  calculateEmployeePerformance,
  calculateTaskSummary,
  filterAnalyticsTasks,
} from '../../utils/analytics';
import StatCard from '../dashboard/StatCard';
import StatusPieChart from './StatusPieChart';
import EmployeeBarChart from './EmployeeBarChart';
import './AnalyticsPage.css';

function AnalyticsPage() {
  const { tasks, employees } = useTaskContext();

  const [employeeId, setEmployeeId] = useState('All');
  const [status, setStatus] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const isInvalidDateRange = Boolean(startDate && endDate && startDate > endDate);

  const filteredTasks = isInvalidDateRange
    ? []
    : filterAnalyticsTasks(tasks, { employeeId, status, startDate, endDate });

  const summary = calculateTaskSummary(filteredTasks);
  const pieData = buildStatusDistribution(summary);
  const employeePerformance = calculateEmployeePerformance(employees, filteredTasks, employeeId);

  const hasActiveFilters =
    employeeId !== 'All' || status !== 'All' || Boolean(startDate) || Boolean(endDate);

  const handleResetFilters = () => {
    setEmployeeId('All');
    setStatus('All');
    setStartDate('');
    setEndDate('');
  };

  const completedSegmentWidth =
    summary.total > 0 ? Math.round((summary.completedCount / summary.total) * 100) : 0;
  const pendingSegmentWidth =
    summary.total > 0 ? Math.round((summary.pendingCount / summary.total) * 100) : 0;
  const failedSegmentWidth =
    summary.total > 0
      ? Math.max(0, 100 - completedSegmentWidth - pendingSegmentWidth)
      : 0;

  return (
    <div className="analytics-page">
      {/* Filters Bar */}
      <section className="analytics-filters-card" aria-label="Analytics filters">
        <div className="analytics-filters__header">
          <div>
            <h2 className="analytics-filters__title">Filter Analytics</h2>
            <p className="analytics-filters__subtitle">
              Slice metrics by employee, status, or task deadline date range
            </p>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              className="analytics-reset-btn"
              onClick={handleResetFilters}
            >
              <RotateCcw size={14} />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        <div className="analytics-filters__grid">
          <div className="analytics-filter-field">
            <label htmlFor="analytics-employee">Employee</label>
            <select
              id="analytics-employee"
              value={employeeId}
              onChange={(event) => setEmployeeId(event.target.value)}
            >
              <option value="All">All Employees</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name}
                </option>
              ))}
            </select>
          </div>

          <div className="analytics-filter-field">
            <label htmlFor="analytics-status">Task Status</label>
            <select
              id="analytics-status"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="All">All Statuses</option>
              {TASK_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="analytics-filter-field">
            <label htmlFor="analytics-start-date">Deadline From</label>
            <input
              id="analytics-start-date"
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
            />
          </div>

          <div className="analytics-filter-field">
            <label htmlFor="analytics-end-date">Deadline To</label>
            <input
              id="analytics-end-date"
              type="date"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
            />
          </div>
        </div>

        {isInvalidDateRange && (
          <p className="analytics-date-warning" role="alert">
            &ldquo;Deadline From&rdquo; cannot be later than &ldquo;Deadline To&rdquo;. Adjust the
            date range to view matching analytics.
          </p>
        )}
      </section>

      {/* Task Analytics KPI Cards */}
      <section className="analytics-kpis" aria-label="Task analytics summary">
        <StatCard
          label="Total Tasks"
          count={summary.total}
          helperText="Matching selected filters"
          icon={Layers}
          variant="purple"
        />
        <StatCard
          label="New Tasks"
          count={summary.newCount}
          helperText="Awaiting acceptance"
          icon={Sparkles}
          variant="new"
        />
        <StatCard
          label="Accepted"
          count={summary.acceptedCount}
          helperText="Currently in progress"
          icon={Clock3}
          variant="accepted"
        />
        <StatCard
          label="Completed"
          count={summary.completedCount}
          helperText="Successfully delivered"
          icon={CheckCircle2}
          variant="completed"
        />
        <StatCard
          label="Failed"
          count={summary.failedCount}
          helperText="Closed as failed"
          icon={AlertCircle}
          variant="failed"
        />
        <StatCard
          label="Completion Rate"
          count={`${summary.completionPercentage}%`}
          helperText="Completed / Total tasks"
          icon={Percent}
          variant="purple"
        />
      </section>

      {/* Visual Task Completion Overview */}
      <section className="completion-overview-card" aria-label="Visual task completion overview">
        <div className="completion-overview__top">
          <div className="completion-overview__heading">
            <div className="completion-overview__icon">
              <TrendingUp size={18} />
            </div>
            <div>
              <h3 className="completion-overview__title">Task Completion Overview</h3>
              <p className="completion-overview__subtitle">
                Completion percentage = (Completed &divide; Total) &times; 100 &mdash; currently{' '}
                <strong>{summary.completedCount}</strong> of <strong>{summary.total}</strong> tasks
                completed ({summary.completionPercentage}%)
              </p>
            </div>
          </div>

          <div className="completion-overview__badges">
            <span className="completion-pill completion-pill--completed">
              Completed: {summary.completedCount}
            </span>
            <span className="completion-pill completion-pill--pending">
              Pending: {summary.pendingCount}
            </span>
            <span className="completion-pill completion-pill--failed">
              Failed: {summary.failedCount}
            </span>
          </div>
        </div>

        <div className="segmented-progress" aria-hidden="true">
          {summary.total > 0 && (
            <>
              <div
                className="segmented-progress__bar segmented-progress__bar--completed"
                style={{ width: `${completedSegmentWidth}%` }}
                title={`Completed: ${summary.completedCount}`}
              />
              <div
                className="segmented-progress__bar segmented-progress__bar--pending"
                style={{ width: `${pendingSegmentWidth}%` }}
                title={`Pending: ${summary.pendingCount}`}
              />
              <div
                className="segmented-progress__bar segmented-progress__bar--failed"
                style={{ width: `${failedSegmentWidth}%` }}
                title={`Failed: ${summary.failedCount}`}
              />
            </>
          )}
        </div>
      </section>

      {/* Recharts Visualizations */}
      <section className="analytics-charts-grid" aria-label="Analytics charts">
        <StatusPieChart data={pieData} totalTasks={summary.total} />
        <EmployeeBarChart data={employeePerformance} />
      </section>

      {/* Employee Performance Comparison Table */}
      <section className="performance-table-card" aria-label="Employee performance comparison">
        <div className="performance-table__header">
          <div>
            <h3 className="performance-table__title">Employee Performance Breakdown</h3>
            <p className="performance-table__subtitle">
              Assigned, completed, pending, and failed task counts per employee
            </p>
          </div>
        </div>

        {employeePerformance.length === 0 ? (
          <div className="chart-empty-state">
            <p>No employees found to display performance metrics.</p>
          </div>
        ) : (
          <div className="performance-table-wrap">
            <table className="performance-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Total Assigned</th>
                  <th>Completed</th>
                  <th>Pending</th>
                  <th>Failed</th>
                  <th>Completion Rate</th>
                </tr>
              </thead>
              <tbody>
                {employeePerformance.map((emp) => (
                  <tr key={emp.id}>
                    <td>
                      <div className="performance-emp">
                        <span className="performance-emp__avatar">{emp.initials}</span>
                        <div>
                          <strong className="performance-emp__name">{emp.name}</strong>
                          <span className="performance-emp__role">{emp.role}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <strong>{emp.total}</strong>
                    </td>
                    <td>
                      <span className="table-badge table-badge--completed">{emp.completed}</span>
                    </td>
                    <td>
                      <span className="table-badge table-badge--pending">{emp.pending}</span>
                    </td>
                    <td>
                      <span className="table-badge table-badge--failed">{emp.failed}</span>
                    </td>
                    <td>
                      <div className="rate-cell">
                        <div className="rate-cell__bar">
                          <div
                            className="rate-cell__fill"
                            style={{ width: `${emp.completionRate}%` }}
                          />
                        </div>
                        <span className="rate-cell__value">{emp.completionRate}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default AnalyticsPage;
