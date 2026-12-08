import {
  LayoutDashboard,
  CheckSquare,
  Users,
  BarChart3,
  Layers,
  LogOut,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import { useTaskContext } from '../../context/useTaskContext';
import './Sidebar.css';

function Sidebar({ isOpen, onClose }) {
  const { currentUser, logoutUser } = useAuth();
  const { activeNav, setActiveNav, resetNavigationState, addToast } = useTaskContext();
  const isAdmin = currentUser?.role === 'admin';

  const navItems = isAdmin
    ? [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'tasks', label: 'All Tasks', icon: CheckSquare },
        { id: 'employees', label: 'Employees', icon: Users },
        { id: 'analytics', label: 'Analytics', icon: BarChart3 },
      ]
    : [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'tasks', label: 'My Tasks', icon: CheckSquare },
      ];

  const handleSelectNav = (navId) => {
    setActiveNav(navId);
    onClose();
  };

  const handleLogout = () => {
    logoutUser();
    resetNavigationState();
    onClose();
    addToast('You have been signed out.', 'info');
  };

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} aria-hidden="true" />}

      <aside className={`sidebar ${isOpen ? 'sidebar--open' : ''}`} aria-label="Primary Navigation">
        <div className="sidebar__header">
          <div className="sidebar__brand">
            <div className="sidebar__logo">
              <Layers size={20} strokeWidth={2.2} />
            </div>
            <div>
              <span className="sidebar__brand-name">TaskFlow</span>
              <span className="sidebar__brand-tag">Workspace</span>
            </div>
          </div>

          <button
            type="button"
            className="sidebar__close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar__nav">
          <p className="sidebar__section-label">Main Menu</p>
          <ul className="sidebar__menu">
            {navItems.map((item) => {
              const IconComponent = item.icon;
              const isActive = activeNav === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`sidebar__link ${isActive ? 'sidebar__link--active' : ''}`}
                    onClick={() => handleSelectNav(item.id)}
                  >
                    <IconComponent size={18} strokeWidth={2} />
                    <span>{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="sidebar__footer">
          <div className="sidebar__role-card">
            <div className="sidebar__avatar">{currentUser?.initials || 'TF'}</div>
            <div className="sidebar__role-info">
              <p className="sidebar__user-name">{currentUser?.name}</p>
              <p className="sidebar__user-role">{currentUser?.title}</p>
            </div>
          </div>

          <button type="button" className="sidebar__logout-btn" onClick={handleLogout}>
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
