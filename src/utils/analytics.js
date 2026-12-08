// Pure analytics calculation helpers derived directly from Context task & employee data.

export const STATUS_CHART_COLORS = {
  New: '#2563eb',
  Accepted: '#7c3aed',
  Completed: '#059669',
  Failed: '#dc2626',
};

/**
 * Filters tasks by employee, status, and inclusive deadline date range (YYYY-MM-DD).
 */
export function filterAnalyticsTasks(tasks, { employeeId, status, startDate, endDate }) {
  return tasks.filter((task) => {
    const matchesEmployee = employeeId === 'All' || task.assigneeId === employeeId;
    const matchesStatus = status === 'All' || task.status === status;

    const taskDate = task.dueDate || '';
    const matchesStart = !startDate || (taskDate && taskDate >= startDate);
    const matchesEnd = !endDate || (taskDate && taskDate <= endDate);

    return matchesEmployee && matchesStatus && matchesStart && matchesEnd;
  });
}

/**
 * Calculates aggregate task metrics without division-by-zero errors.
 * Completion percentage = Math.round((completed / total) * 100), or 0 when total === 0.
 */
export function calculateTaskSummary(tasks) {
  const total = tasks.length;
  const newCount = tasks.filter((task) => task.status === 'New').length;
  const acceptedCount = tasks.filter((task) => task.status === 'Accepted').length;
  const completedCount = tasks.filter((task) => task.status === 'Completed').length;
  const failedCount = tasks.filter((task) => task.status === 'Failed').length;
  const pendingCount = newCount + acceptedCount;

  const completionPercentage = total > 0 ? Math.round((completedCount / total) * 100) : 0;

  return {
    total,
    newCount,
    acceptedCount,
    completedCount,
    failedCount,
    pendingCount,
    completionPercentage,
  };
}

/**
 * Builds dataset for the task status distribution pie chart.
 */
export function buildStatusDistribution(summary) {
  const items = [
    {
      name: 'New',
      value: summary.newCount,
      color: STATUS_CHART_COLORS.New,
      fill: STATUS_CHART_COLORS.New,
    },
    {
      name: 'Accepted',
      value: summary.acceptedCount,
      color: STATUS_CHART_COLORS.Accepted,
      fill: STATUS_CHART_COLORS.Accepted,
    },
    {
      name: 'Completed',
      value: summary.completedCount,
      color: STATUS_CHART_COLORS.Completed,
      fill: STATUS_CHART_COLORS.Completed,
    },
    {
      name: 'Failed',
      value: summary.failedCount,
      color: STATUS_CHART_COLORS.Failed,
      fill: STATUS_CHART_COLORS.Failed,
    },
  ];

  return items.filter((item) => item.value > 0);
}

/**
 * Calculates per-employee performance metrics from the filtered task dataset.
 */
export function calculateEmployeePerformance(employees, filteredTasks, selectedEmployeeId) {
  const scopedEmployees =
    selectedEmployeeId === 'All'
      ? employees
      : employees.filter((emp) => emp.id === selectedEmployeeId);

  return scopedEmployees.map((employee) => {
    const empTasks = filteredTasks.filter((task) => task.assigneeId === employee.id);
    const total = empTasks.length;
    const newCount = empTasks.filter((task) => task.status === 'New').length;
    const acceptedCount = empTasks.filter((task) => task.status === 'Accepted').length;
    const completed = empTasks.filter((task) => task.status === 'Completed').length;
    const failed = empTasks.filter((task) => task.status === 'Failed').length;
    const pending = newCount + acceptedCount;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    return {
      id: employee.id,
      name: employee.name,
      shortName: employee.name.split(' ')[0] || employee.name,
      initials: employee.initials,
      role: employee.role,
      total,
      newCount,
      acceptedCount,
      pending,
      completed,
      failed,
      completionRate,
    };
  });
}
