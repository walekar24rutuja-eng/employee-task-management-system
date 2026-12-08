// Safe LocalStorage helpers with JSON parsing and error handling.

export const STORAGE_KEYS = {
  TASKS: 'taskflow_tasks_v1',
  EMPLOYEES: 'taskflow_employees_v1',
  USERS: 'taskflow_users',
  SESSION: 'taskflow_session',
};

export function loadFromStorage(key, fallbackValue) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      return { data: fallbackValue, error: null };
    }

    const parsed = JSON.parse(raw);
    return { data: parsed, error: null };
  } catch {
    return {
      data: fallbackValue,
      error: 'Saved browser data could not be read. Default data was loaded.',
    };
  }
}

export function saveToStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return null;
  } catch {
    return 'Unable to save changes to browser storage. Please check storage permissions or available space.';
  }
}

export function removeFromStorage(key) {
  try {
    window.localStorage.removeItem(key);
    return null;
  } catch {
    return 'Unable to clear browser storage.';
  }
}

export function formatDisplayDate(isoDate) {
  if (!isoDate) return 'No deadline';

  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }

  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}
