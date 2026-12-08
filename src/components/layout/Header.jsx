import { LogOut, Menu, Search, Plus, ShieldCheck, UserCheck, X } from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import { useTaskContext } from '../../context/useTaskContext';
import './Header.css';

function Header({ onMenuClick, onCreateTask }) {
  const { currentUser, logoutUser } = useAuth();
  const { searchQuery, setSearchQuery, activeNav, resetNavigationState, addToast } =
    useTaskContext();
  const isAdmin = currentUser?.role === 'admin';

  const getHeaderCopy = () => {
    if (isAdmin && activeNav === 'analytics') {
      return {
        title: 'Reports & Analytics',
        subtitle: 'Analyze task distribution, completion rates, and employee performance',
      };
    }

    if (isAdmin && activeNav === 'employees') {
      return {
        title: 'Employees',
        subtitle: 'Track workload distribution and task outcomes per team member',
      };
    }

    if (isAdmin && activeNav === 'tasks') {
      return {
        title: 'All Tasks',
        subtitle: 'Filter, edit, and manage every task assigned across the team',
      };
    }

    if (!isAdmin) {
      if (activeNav === 'tasks') {
        return {
          title: 'My Tasks',
          subtitle: 'Filter, accept, and update the status of your assigned tasks',
        };
      }

      return {
        title: 'Dashboard',
        subtitle: 'Overview of your assigned tasks and completion progress',
      };
    }

    return {
      title: 'Task Dashboard',
      subtitle: 'Monitor employee assignments and track real-time task progress',
    };
  };

  const { title, subtitle } = getHeaderCopy();

  const handleLogout = () => {
    logoutUser();
    resetNavigationState();
    addToast('You have been signed out.', 'info');
  };

  return (
    <header className="topbar">
      <div className="topbar__left">
        <button
          type="button"
          className="topbar__menu-btn"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <div>
          <h1 className="topbar__title">{title}</h1>
          <p className="topbar__subtitle">{subtitle}</p>
        </div>
      </div>

      <div className="topbar__right">
        {(isAdmin ? activeNav === 'dashboard' || activeNav === 'tasks' : activeNav === 'tasks') && (
          <div className="topbar__search">
            <Search size={16} className="topbar__search-icon" />
            <input
              type="text"
              className="topbar__search-input"
              placeholder={isAdmin ? 'Search tasks or assignees...' : 'Search my tasks...'}
              aria-label="Search tasks"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="topbar__search-clear"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>
        )}

        <span className="topbar__role-badge">
          {isAdmin ? <ShieldCheck size={15} /> : <UserCheck size={15} />}
          <span>{isAdmin ? 'Admin' : 'Employee'}</span>
        </span>

        {isAdmin && (
          <button type="button" className="topbar__primary-btn" onClick={onCreateTask}>
            <Plus size={16} strokeWidth={2.2} />
            <span>New Task</span>
          </button>
        )}

        <button
          type="button"
          className="topbar__logout-btn"
          onClick={handleLogout}
          aria-label="Sign out"
          title="Sign out"
        >
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}

export default Header;
