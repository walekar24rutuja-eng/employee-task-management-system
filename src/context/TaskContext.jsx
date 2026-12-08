import { useCallback, useEffect, useRef, useState } from 'react';
import { INITIAL_EMPLOYEES } from '../data/employees';
import { SAMPLE_TASKS } from '../data/sampleTasks';
import { createInitials } from '../utils/authCrypto';
import { STORAGE_KEYS, loadFromStorage, saveToStorage } from '../utils/storage';
import { useAuth } from './useAuth';
import { TaskContext } from './useTaskContext';

function generateNextTaskId(tasks) {
  const maxNumber = tasks.reduce((highest, task) => {
    const match = /^TSK-(\d+)$/.exec(task.id);
    if (!match) return highest;
    const numericId = Number.parseInt(match[1], 10);
    return numericId > highest ? numericId : highest;
  }, 100);

  return `TSK-${maxNumber + 1}`;
}

function generateNextEmployeeId(employees) {
  const maxNumber = employees.reduce((highest, emp) => {
    const match = /^emp-(\d+)$/.exec(emp.id);
    if (!match) return highest;
    const numericId = Number.parseInt(match[1], 10);
    return numericId > highest ? numericId : highest;
  }, 0);

  return `emp-${maxNumber + 1}`;
}

function getInitialWorkspaceData() {
  const empResult = loadFromStorage(STORAGE_KEYS.EMPLOYEES, INITIAL_EMPLOYEES);
  const employeesData = Array.isArray(empResult.data) ? empResult.data : INITIAL_EMPLOYEES;

  const taskResult = loadFromStorage(STORAGE_KEYS.TASKS, SAMPLE_TASKS);
  const tasksData = Array.isArray(taskResult.data) ? taskResult.data : SAMPLE_TASKS;

  const seedEmpErr =
    window.localStorage.getItem(STORAGE_KEYS.EMPLOYEES) !== null
      ? null
      : saveToStorage(STORAGE_KEYS.EMPLOYEES, employeesData);
  const seedTaskErr =
    window.localStorage.getItem(STORAGE_KEYS.TASKS) !== null
      ? null
      : saveToStorage(STORAGE_KEYS.TASKS, tasksData);

  return {
    employeesData,
    tasksData,
    initialError: empResult.error || taskResult.error || seedEmpErr || seedTaskErr,
  };
}

export function TaskProvider({ children }) {
  const { currentUser, updateCurrentSessionProfile } = useAuth();
  const [initialState] = useState(getInitialWorkspaceData);

  const [employees, setEmployees] = useState(initialState.employeesData);
  const [tasks, setTasks] = useState(initialState.tasksData);
  const [storageError, setStorageError] = useState(initialState.initialError);
  const [toasts, setToasts] = useState([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [employeeFilter, setEmployeeFilter] = useState('All');
  const [activeNav, setActiveNav] = useState('dashboard');

  const toastTimersRef = useRef({});

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      Object.values(timers).forEach((timerId) => window.clearTimeout(timerId));
    };
  }, []);

  const dismissToast = useCallback((toastId) => {
    if (toastTimersRef.current[toastId]) {
      window.clearTimeout(toastTimersRef.current[toastId]);
      delete toastTimersRef.current[toastId];
    }
    setToasts((prev) => prev.filter((toast) => toast.id !== toastId));
  }, []);

  const addToast = useCallback(
    (message, type = 'info') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);

      toastTimersRef.current[id] = window.setTimeout(() => {
        dismissToast(id);
      }, 3600);
    },
    [dismissToast]
  );

  const persistKey = (key, value) => {
    const err = saveToStorage(key, value);
    if (err) {
      setStorageError(err);
      addToast(err, 'error');
    }
  };

  const updateTasksState = (updater) => {
    setTasks((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      persistKey(STORAGE_KEYS.TASKS, next);
      return next;
    });
  };

  const updateEmployeesState = (updater) => {
    setEmployees((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      persistKey(STORAGE_KEYS.EMPLOYEES, next);
      return next;
    });
  };

  const refreshWorkspaceData = () => {
    const empResult = loadFromStorage(STORAGE_KEYS.EMPLOYEES, INITIAL_EMPLOYEES);
    if (Array.isArray(empResult.data)) {
      setEmployees(empResult.data);
    }

    const taskResult = loadFromStorage(STORAGE_KEYS.TASKS, SAMPLE_TASKS);
    if (Array.isArray(taskResult.data)) {
      setTasks(taskResult.data);
    }
  };

  const resetNavigationState = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setEmployeeFilter('All');
    setActiveNav('dashboard');
  };

  const requireAdminRole = () => {
    if (currentUser?.role !== 'admin') {
      addToast('Permission denied. Only Admin accounts can perform this action.', 'error');
      return false;
    }
    return true;
  };

  const createEmployee = ({ name, email, role }) => {
    if (!requireAdminRole()) {
      return { ok: false, error: 'Admin permission required.' };
    }

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedRole = role.trim();

    const duplicate = employees.some((emp) => emp.email.toLowerCase() === trimmedEmail);
    if (duplicate) {
      const errorMsg = 'An employee with this email address already exists.';
      addToast(errorMsg, 'error');
      return { ok: false, error: errorMsg };
    }

    let createdEmployee = null;
    updateEmployeesState((prev) => {
      createdEmployee = {
        id: generateNextEmployeeId(prev),
        name: trimmedName,
        email: trimmedEmail,
        role: trimmedRole,
        initials: createInitials(trimmedName),
      };
      return [...prev, createdEmployee];
    });

    addToast('Employee added successfully.', 'success');
    return { ok: true, employee: createdEmployee };
  };

  const updateEmployee = (employeeId, { name, email, role }) => {
    if (!requireAdminRole()) {
      return { ok: false, error: 'Admin permission required.' };
    }

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedRole = role.trim();

    const duplicate = employees.some(
      (emp) => emp.id !== employeeId && emp.email.toLowerCase() === trimmedEmail
    );
    if (duplicate) {
      const errorMsg = 'Another employee already uses this email address.';
      addToast(errorMsg, 'error');
      return { ok: false, error: errorMsg };
    }

    const updatedInitials = createInitials(trimmedName);

    updateEmployeesState((prev) =>
      prev.map((emp) =>
        emp.id === employeeId
          ? {
              ...emp,
              name: trimmedName,
              email: trimmedEmail,
              role: trimmedRole,
              initials: updatedInitials,
            }
          : emp
      )
    );

    // Keep all assigned tasks synchronized with the updated employee details.
    const now = new Date().toISOString();
    updateTasksState((prev) =>
      prev.map((task) =>
        task.assigneeId === employeeId
          ? {
              ...task,
              assignee: trimmedName,
              assigneeInitials: updatedInitials,
              updatedAt: now,
            }
          : task
      )
    );

    // Keep any linked user account in taskflow_users synchronized without touching passwordHash.
    const usersResult = loadFromStorage(STORAGE_KEYS.USERS, null);
    if (Array.isArray(usersResult.data)) {
      const syncedUsers = usersResult.data.map((user) =>
        user.employeeId === employeeId
          ? {
              ...user,
              name: trimmedName,
              email: trimmedEmail,
              title: trimmedRole,
              initials: updatedInitials,
            }
          : user
      );
      saveToStorage(STORAGE_KEYS.USERS, syncedUsers);
    }

    if (currentUser?.role === 'employee' && currentUser.employeeId === employeeId) {
      updateCurrentSessionProfile({
        name: trimmedName,
        email: trimmedEmail,
        initials: updatedInitials,
        title: trimmedRole,
      });
    }

    addToast('Employee updated successfully.', 'success');
    return { ok: true };
  };

  const deleteEmployee = (employeeId, reassignToId = '') => {
    if (!requireAdminRole()) {
      return false;
    }

    const targetEmployee = reassignToId
      ? employees.find((emp) => emp.id === reassignToId && emp.id !== employeeId)
      : null;

    const now = new Date().toISOString();
    updateTasksState((prev) => {
      if (targetEmployee) {
        return prev.map((task) =>
          task.assigneeId === employeeId
            ? {
                ...task,
                assigneeId: targetEmployee.id,
                assignee: targetEmployee.name,
                assigneeInitials: targetEmployee.initials,
                updatedAt: now,
              }
            : task
        );
      }

      return prev.filter((task) => task.assigneeId !== employeeId);
    });

    updateEmployeesState((prev) => prev.filter((emp) => emp.id !== employeeId));

    // Remove any registered Employee user account linked to the deleted employee.
    const usersResult = loadFromStorage(STORAGE_KEYS.USERS, null);
    if (Array.isArray(usersResult.data)) {
      const remainingUsers = usersResult.data.filter(
        (user) => user.employeeId !== employeeId
      );
      saveToStorage(STORAGE_KEYS.USERS, remainingUsers);
    }

    if (employeeFilter === employeeId) {
      setEmployeeFilter('All');
    }

    addToast('Employee deleted successfully.', 'success');
    return true;
  };

  const createTask = (formValues) => {
    if (!requireAdminRole()) {
      return null;
    }

    const assignee = employees.find((emp) => emp.id === formValues.assigneeId);
    if (!assignee) {
      addToast('Please select a valid employee to assign this task.', 'error');
      return null;
    }

    let createdTask = null;
    updateTasksState((prev) => {
      createdTask = {
        id: generateNextTaskId(prev),
        title: formValues.title.trim(),
        description: formValues.description.trim(),
        category: formValues.category,
        priority: formValues.priority,
        dueDate: formValues.dueDate,
        assigneeId: assignee.id,
        assignee: assignee.name,
        assigneeInitials: assignee.initials,
        status: 'New',
        updatedAt: new Date().toISOString(),
      };
      return [createdTask, ...prev];
    });

    addToast('Task created successfully.', 'success');
    return createdTask;
  };

  const updateTask = (taskId, formValues) => {
    if (!requireAdminRole()) {
      return false;
    }

    const assignee = employees.find((emp) => emp.id === formValues.assigneeId);
    if (!assignee) {
      addToast('Please select a valid employee to assign this task.', 'error');
      return false;
    }

    const now = new Date().toISOString();
    updateTasksState((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? {
              ...task,
              title: formValues.title.trim(),
              description: formValues.description.trim(),
              category: formValues.category,
              priority: formValues.priority,
              dueDate: formValues.dueDate,
              assigneeId: assignee.id,
              assignee: assignee.name,
              assigneeInitials: assignee.initials,
              status: formValues.status || task.status,
              updatedAt: now,
            }
          : task
      )
    );

    addToast('Task updated successfully.', 'success');
    return true;
  };

  const deleteTask = (taskId) => {
    if (!requireAdminRole()) {
      return false;
    }

    updateTasksState((prev) => prev.filter((task) => task.id !== taskId));
    addToast('Task deleted successfully.', 'info');
    return true;
  };

  const updateTaskStatus = (taskId, nextStatus) => {
    if (!currentUser) {
      addToast('Please sign in to update task status.', 'error');
      return false;
    }

    const targetTask = tasks.find((task) => task.id === taskId);
    if (!targetTask) {
      addToast('Task could not be found.', 'error');
      return false;
    }

    if (
      currentUser.role === 'employee' &&
      targetTask.assigneeId !== currentUser.employeeId
    ) {
      addToast('Permission denied. You can only update tasks assigned to you.', 'error');
      return false;
    }

    const now = new Date().toISOString();
    updateTasksState((prev) =>
      prev.map((task) =>
        task.id === taskId ? { ...task, status: nextStatus, updatedAt: now } : task
      )
    );
    addToast(`Task status updated to ${nextStatus}.`, 'success');
    return true;
  };

  const dismissStorageError = () => {
    setStorageError(null);
  };

  const value = {
    employees,
    tasks,
    storageError,
    toasts,
    searchQuery,
    statusFilter,
    employeeFilter,
    activeNav,
    setSearchQuery,
    setStatusFilter,
    setEmployeeFilter,
    setActiveNav,
    addToast,
    dismissToast,
    refreshWorkspaceData,
    resetNavigationState,
    createEmployee,
    updateEmployee,
    deleteEmployee,
    createTask,
    updateTask,
    deleteTask,
    updateTaskStatus,
    dismissStorageError,
  };

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}
