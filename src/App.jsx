import { Suspense, lazy, useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { useAuth } from './context/useAuth';
import { useTaskContext } from './context/useTaskContext';
import SignInPage from './components/auth/SignInPage';
import SignUpPage from './components/auth/SignUpPage';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import StatsGrid from './components/dashboard/StatsGrid';
import TaskList from './components/dashboard/TaskList';
import EmployeeDashboard from './components/dashboard/EmployeeDashboard';
import EmployeeOverview from './components/dashboard/EmployeeOverview';
import TaskFormModal from './components/dashboard/TaskFormModal';
import ToastContainer from './components/ui/ToastContainer';
import './App.css';

const AnalyticsPage = lazy(() => import('./components/analytics/AnalyticsPage'));

function App() {
  const { isAuthenticated, currentUser } = useAuth();
  const {
    tasks,
    employees,
    activeNav,
    setActiveNav,
    storageError,
    dismissStorageError,
    createTask,
    updateTask,
    addToast,
  } = useTaskContext();

  const [authView, setAuthView] = useState('signin');
  const [registrationSuccess, setRegistrationSuccess] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [modalState, setModalState] = useState({ isOpen: false, task: null });

  if (!isAuthenticated || !currentUser) {
    return (
      <>
        {authView === 'signup' ? (
          <SignUpPage
            onSwitchToSignIn={(successMsg) => {
              setRegistrationSuccess(successMsg || '');
              setAuthView('signin');
            }}
          />
        ) : (
          <SignInPage
            registrationSuccess={registrationSuccess}
            onSwitchToSignUp={() => {
              setRegistrationSuccess('');
              setAuthView('signup');
            }}
          />
        )}
        <ToastContainer />
      </>
    );
  }

  const isAdmin = currentUser.role === 'admin';

  // Employee accounts only ever see tasks assigned to their linked Employee Directory ID.
  const visibleTasks = isAdmin
    ? tasks
    : tasks.filter((task) => task.assigneeId === currentUser.employeeId);

  const handleOpenCreateModal = () => {
    if (!isAdmin) {
      addToast('Permission denied. Only Admins can create tasks.', 'error');
      return;
    }

    if (employees.length === 0) {
      addToast('Please add at least one employee before creating a task.', 'error');
      setActiveNav('employees');
      return;
    }

    setModalState({ isOpen: true, task: null });
  };

  const handleOpenEditModal = (task) => {
    if (!isAdmin) {
      addToast('Permission denied. Only Admins can edit tasks.', 'error');
      return;
    }
    setModalState({ isOpen: true, task });
  };

  const handleCloseModal = () => {
    setModalState({ isOpen: false, task: null });
  };

  const handleSubmitTask = (formValues) => {
    if (!isAdmin) return;
    if (modalState.task) {
      updateTask(modalState.task.id, formValues);
    } else {
      createTask(formValues);
    }
  };

  const renderMainContent = () => {
    if (activeNav === 'analytics') {
      return (
        <ProtectedRoute
          allowedRoles={['admin']}
          onFallback={() => setActiveNav('dashboard')}
        >
          <Suspense
            fallback={
              <div className="view-loading" role="status">
                Loading analytics...
              </div>
            }
          >
            <AnalyticsPage />
          </Suspense>
        </ProtectedRoute>
      );
    }

    if (activeNav === 'employees') {
      return (
        <ProtectedRoute
          allowedRoles={['admin']}
          onFallback={() => setActiveNav('dashboard')}
        >
          <EmployeeOverview />
        </ProtectedRoute>
      );
    }

    if (isAdmin) {
      if (activeNav === 'tasks') {
        return (
          <ProtectedRoute allowedRoles={['admin']} onFallback={() => setActiveNav('dashboard')}>
            <TaskList
              tasks={visibleTasks}
              onEditTask={handleOpenEditModal}
              onCreateTask={handleOpenCreateModal}
            />
          </ProtectedRoute>
        );
      }

      return (
        <ProtectedRoute allowedRoles={['admin']} onFallback={() => setActiveNav('dashboard')}>
          <StatsGrid tasks={visibleTasks} />
          <TaskList
            tasks={visibleTasks}
            onEditTask={handleOpenEditModal}
            onCreateTask={handleOpenCreateModal}
          />
        </ProtectedRoute>
      );
    }

    if (activeNav === 'tasks') {
      return (
        <ProtectedRoute allowedRoles={['employee']} onFallback={() => setActiveNav('dashboard')}>
          <TaskList
            tasks={visibleTasks}
            onEditTask={handleOpenEditModal}
            onCreateTask={handleOpenCreateModal}
          />
        </ProtectedRoute>
      );
    }

    return (
      <ProtectedRoute allowedRoles={['employee']} onFallback={() => setActiveNav('dashboard')}>
        <EmployeeDashboard tasks={visibleTasks} />
      </ProtectedRoute>
    );
  };

  return (
    <ProtectedRoute allowedRoles={['admin', 'employee']}>
      <div className="app-layout">
        <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

        <div className="app-main">
          <Header
            onMenuClick={() => setIsSidebarOpen(true)}
            onCreateTask={handleOpenCreateModal}
          />

          <main className="dashboard-content">
            {storageError && (
              <div className="storage-alert" role="alert">
                <div className="storage-alert__content">
                  <AlertTriangle size={18} />
                  <span>{storageError}</span>
                </div>
                <button
                  type="button"
                  className="storage-alert__close"
                  onClick={dismissStorageError}
                  aria-label="Dismiss storage warning"
                >
                  <X size={16} />
                </button>
              </div>
            )}

            {renderMainContent()}
          </main>
        </div>

        {isAdmin && modalState.isOpen && (
          <TaskFormModal
            key={modalState.task?.id || 'create'}
            initialTask={modalState.task}
            employees={employees}
            onClose={handleCloseModal}
            onSubmit={handleSubmitTask}
            onValidationError={(msg) => addToast(msg, 'error')}
          />
        )}

        <ToastContainer />
      </div>
    </ProtectedRoute>
  );
}

export default App;
