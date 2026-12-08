import { useState } from 'react';
import { INITIAL_DEMO_USERS, DEMO_ADMIN_INVITE_CODE } from '../data/demoUsers';
import { INITIAL_EMPLOYEES } from '../data/employees';
import { createInitials, hashPassword } from '../utils/authCrypto';
import {
  STORAGE_KEYS,
  loadFromStorage,
  removeFromStorage,
  saveToStorage,
} from '../utils/storage';
import { AuthContext } from './useAuth';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeSessionUser(user) {
  if (!user || typeof user !== 'object') return null;
  if (!user.id || !user.email || (user.role !== 'admin' && user.role !== 'employee')) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    title: user.title || (user.role === 'admin' ? 'Workspace Owner' : 'Team Member'),
    initials: user.initials || createInitials(user.name || 'TF'),
    employeeId: user.employeeId || null,
  };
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

function getInitialUsers() {
  const result = loadFromStorage(STORAGE_KEYS.USERS, INITIAL_DEMO_USERS);
  const validUsers =
    Array.isArray(result.data) &&
    result.data.length > 0 &&
    result.data.every((u) => u && u.email && u.passwordHash && u.role)
      ? result.data
      : INITIAL_DEMO_USERS;

  if (window.localStorage.getItem(STORAGE_KEYS.USERS) === null || validUsers === INITIAL_DEMO_USERS) {
    saveToStorage(STORAGE_KEYS.USERS, validUsers);
  }

  return validUsers;
}

function getInitialSession(users) {
  const sessionResult = loadFromStorage(STORAGE_KEYS.SESSION, null);
  const sanitized = sanitizeSessionUser(sessionResult.data);
  if (!sanitized) {
    return null;
  }

  // Verify the remembered user still exists in taskflow_users and refresh safe fields.
  const matchedUser = users.find(
    (u) => u.id === sanitized.id && u.email.toLowerCase() === sanitized.email.toLowerCase()
  );

  if (!matchedUser) {
    removeFromStorage(STORAGE_KEYS.SESSION);
    return null;
  }

  return sanitizeSessionUser(matchedUser);
}

function ensureLinkedEmployeeRecord({ name, email, designation }) {
  const empResult = loadFromStorage(STORAGE_KEYS.EMPLOYEES, INITIAL_EMPLOYEES);
  const existingEmployees = Array.isArray(empResult.data) ? empResult.data : INITIAL_EMPLOYEES;

  const existingMatch = existingEmployees.find(
    (emp) => emp.email.toLowerCase() === email.toLowerCase()
  );

  if (existingMatch) {
    return existingMatch.id;
  }

  const newEmployee = {
    id: generateNextEmployeeId(existingEmployees),
    name,
    email,
    role: designation || 'Team Member',
    initials: createInitials(name),
  };

  saveToStorage(STORAGE_KEYS.EMPLOYEES, [...existingEmployees, newEmployee]);
  return newEmployee.id;
}

function simulateNetworkDelay(ms = 320) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(getInitialUsers);
  const [currentUser, setCurrentUser] = useState(() => getInitialSession(getInitialUsers()));
  const [isLoading, setIsLoading] = useState(false);

  const syncUsers = () => {
    const latest = getInitialUsers();
    setUsers(latest);
    return latest;
  };

  const registerUser = async ({ name, email, password, confirmPassword, role, designation, adminCode }) => {
    const trimmedName = (name || '').trim();
    const normalizedEmail = (email || '').trim().toLowerCase();
    const trimmedDesignation = (designation || '').trim();
    const selectedRole = role === 'admin' ? 'admin' : 'employee';

    if (!trimmedName || trimmedName.length < 2) {
      return { ok: false, error: 'Full name must be at least 2 characters.' };
    }

    if (!normalizedEmail || !EMAIL_PATTERN.test(normalizedEmail)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }

    if (!password || password.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters.' };
    }

    if (password !== confirmPassword) {
      return { ok: false, error: 'Passwords do not match.' };
    }

    const latestUsers = syncUsers();
    const duplicateUser = latestUsers.some(
      (user) => user.email.toLowerCase() === normalizedEmail
    );
    if (duplicateUser) {
      return { ok: false, error: 'An account with this email address already exists.' };
    }

    // Prevent existing Employee directory accounts from silently registering as Admin.
    if (selectedRole === 'admin') {
      const empResult = loadFromStorage(STORAGE_KEYS.EMPLOYEES, INITIAL_EMPLOYEES);
      const existingEmployees = Array.isArray(empResult.data) ? empResult.data : INITIAL_EMPLOYEES;
      const belongsToEmployee = existingEmployees.some(
        (emp) => emp.email.toLowerCase() === normalizedEmail
      );

      if (belongsToEmployee) {
        return {
          ok: false,
          error: 'Existing employee emails cannot be elevated to Admin accounts.',
        };
      }

      if ((adminCode || '').trim() !== DEMO_ADMIN_INVITE_CODE) {
        return {
          ok: false,
          error: 'Invalid demo Admin access code. Please enter the demo workspace code.',
        };
      }
    }

    setIsLoading(true);
    try {
      await simulateNetworkDelay();
      const passwordHash = await hashPassword(password);

      let linkedEmployeeId = null;
      if (selectedRole === 'employee') {
        linkedEmployeeId = ensureLinkedEmployeeRecord({
          name: trimmedName,
          email: normalizedEmail,
          designation: trimmedDesignation || 'Team Member',
        });
      }

      const newUser = {
        id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: trimmedName,
        email: normalizedEmail,
        role: selectedRole,
        title:
          selectedRole === 'admin'
            ? 'Workspace Owner'
            : trimmedDesignation || 'Team Member',
        initials: createInitials(trimmedName),
        employeeId: linkedEmployeeId,
        passwordHash,
      };

      const nextUsers = [...latestUsers, newUser];
      const saveErr = saveToStorage(STORAGE_KEYS.USERS, nextUsers);
      if (saveErr) {
        return { ok: false, error: saveErr };
      }

      setUsers(nextUsers);
      return {
        ok: true,
        user: sanitizeSessionUser(newUser),
      };
    } catch {
      return {
        ok: false,
        error: 'Unable to complete registration in this browser environment.',
      };
    } finally {
      setIsLoading(false);
    }
  };

  const loginUser = async ({ email, password, role, rememberMe = false }) => {
    const normalizedEmail = (email || '').trim().toLowerCase();
    const selectedRole = role === 'admin' || role === 'employee' ? role : '';

    if (!selectedRole) {
      return { ok: false, error: 'Please select a role to sign in.' };
    }

    if (!normalizedEmail || !EMAIL_PATTERN.test(normalizedEmail)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }

    if (!password) {
      return { ok: false, error: 'Password is required.' };
    }

    setIsLoading(true);
    try {
      await simulateNetworkDelay();
      const latestUsers = syncUsers();
      const matchedUser = latestUsers.find(
        (user) => user.email.toLowerCase() === normalizedEmail
      );

      if (!matchedUser) {
        return { ok: false, error: 'Invalid email or password.' };
      }

      const inputHash = await hashPassword(password);
      if (inputHash !== matchedUser.passwordHash) {
        return { ok: false, error: 'Invalid email or password.' };
      }

      if (matchedUser.role !== selectedRole) {
        return {
          ok: false,
          error: 'Your account does not have access to this role.',
        };
      }

      // Ensure employee accounts remain linked to a valid Employee Directory record.
      let resolvedEmployeeId = matchedUser.employeeId;
      let resolvedName = matchedUser.name;
      let resolvedTitle = matchedUser.title;
      let resolvedInitials = matchedUser.initials;

      if (matchedUser.role === 'employee') {
        const empResult = loadFromStorage(STORAGE_KEYS.EMPLOYEES, INITIAL_EMPLOYEES);
        const employeesList = Array.isArray(empResult.data) ? empResult.data : INITIAL_EMPLOYEES;
        const linkedEmployee =
          employeesList.find((emp) => emp.id === matchedUser.employeeId) ||
          employeesList.find((emp) => emp.email.toLowerCase() === normalizedEmail);

        if (!linkedEmployee) {
          return {
            ok: false,
            error: 'This employee profile is no longer active in the Employee Directory.',
          };
        }

        resolvedEmployeeId = linkedEmployee.id;
        resolvedName = linkedEmployee.name;
        resolvedTitle = linkedEmployee.role;
        resolvedInitials = linkedEmployee.initials;
      }

      const sessionUser = sanitizeSessionUser({
        ...matchedUser,
        name: resolvedName,
        title: resolvedTitle,
        initials: resolvedInitials,
        employeeId: resolvedEmployeeId,
      });

      setCurrentUser(sessionUser);

      if (rememberMe) {
        saveToStorage(STORAGE_KEYS.SESSION, sessionUser);
      } else {
        removeFromStorage(STORAGE_KEYS.SESSION);
      }

      return { ok: true, user: sessionUser };
    } catch {
      return {
        ok: false,
        error: 'An error occurred while signing in. Please try again.',
      };
    } finally {
      setIsLoading(false);
    }
  };

  const logoutUser = () => {
    setCurrentUser(null);
    removeFromStorage(STORAGE_KEYS.SESSION);
  };

  const updateCurrentSessionProfile = (updatedProfile) => {
    setCurrentUser((prev) => {
      if (!prev) return null;
      const next = { ...prev, ...updatedProfile };
      if (window.localStorage.getItem(STORAGE_KEYS.SESSION) !== null) {
        saveToStorage(STORAGE_KEYS.SESSION, next);
      }
      return next;
    });
  };

  const value = {
    users,
    currentUser,
    isAuthenticated: Boolean(currentUser),
    isLoading,
    registerUser,
    loginUser,
    logoutUser,
    updateCurrentSessionProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
