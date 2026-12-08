import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import './AuthPages.css';

function ProtectedRoute({ allowedRoles, onFallback, children }) {
  const { isAuthenticated, currentUser } = useAuth();

  if (!isAuthenticated || !currentUser) {
    return null;
  }

  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return (
      <section className="access-denied-card" role="alert">
        <div className="access-denied-card__icon">
          <ShieldAlert size={26} />
        </div>
        <h2>Access Restricted</h2>
        <p>
          Your current account ({currentUser.role}) does not have permission to view this page.
        </p>
        {onFallback && (
          <button type="button" className="btn-primary" onClick={onFallback}>
            Return to My Dashboard
          </button>
        )}
      </section>
    );
  }

  return children;
}

export default ProtectedRoute;
