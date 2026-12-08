import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Layers,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import { useTaskContext } from '../../context/useTaskContext';
import './AuthPages.css';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const LOGIN_ROLES = [
  {
    id: 'employee',
    label: 'Employee',
    description: 'View & update assigned tasks',
    icon: UserCheck,
  },
  {
    id: 'admin',
    label: 'Admin',
    description: 'Manage team, tasks & analytics',
    icon: ShieldCheck,
  },
];

function SignInPage({ onSwitchToSignUp, registrationSuccess }) {
  const { loginUser, isLoading } = useAuth();
  const { refreshWorkspaceData, resetNavigationState, addToast } = useTaskContext();

  const [selectedRole, setSelectedRole] = useState('employee');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [authError, setAuthError] = useState('');

  const validate = () => {
    const nextErrors = {};
    const trimmedEmail = email.trim();

    if (!selectedRole) {
      nextErrors.role = 'Please select a role.';
    }

    if (!trimmedEmail) {
      nextErrors.email = 'Email address is required.';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Password is required.';
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setAuthError('');

    if (!validate()) {
      return;
    }

    const result = await loginUser({ email, password, role: selectedRole, rememberMe });
    if (!result.ok) {
      setAuthError(result.error || 'Invalid email or password.');
      addToast(result.error || 'Sign in failed.', 'error');
      return;
    }

    refreshWorkspaceData();
    resetNavigationState();
    addToast(`Signed in as ${result.user.name}.`, 'success');
  };

  return (
    <div className="auth-page">
      <section className="auth-brand-panel">
        <div className="auth-brand-panel__top">
          <div className="auth-brand">
            <div className="auth-brand__logo">
              <Layers size={22} strokeWidth={2.2} />
            </div>
            <div>
              <span className="auth-brand__name">TaskFlow</span>
              <span className="auth-brand__tag">Employee Task Management</span>
            </div>
          </div>

          <h1 className="auth-brand-panel__title">
            Manage team tasks, employees, and analytics in one place.
          </h1>
          <p className="auth-brand-panel__copy">
            Sign in with your TaskFlow workspace email and password to access your role-based
            dashboard, task queue, and performance reports.
          </p>
        </div>

        <div className="auth-highlights">
          <div className="auth-highlight-item">
            <ShieldCheck size={18} className="auth-highlight-icon" />
            <div>
              <strong>Admin Access</strong>
              <p>Create and assign tasks, manage employees, and inspect Recharts analytics.</p>
            </div>
          </div>
          <div className="auth-highlight-item">
            <UserCheck size={18} className="auth-highlight-icon" />
            <div>
              <strong>Employee Access</strong>
              <p>View only your assigned tasks, accept new assignments, and update outcomes.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="auth-form-panel">
        <form className="auth-card" onSubmit={handleSubmit} noValidate>
          <div className="auth-card__header">
            <h2 className="auth-card__title">Sign in to TaskFlow</h2>
            <p className="auth-card__subtitle">
              Choose your role and enter your account credentials to continue.
            </p>
          </div>

          {registrationSuccess && (
            <div className="auth-banner auth-banner--success" role="status">
              {registrationSuccess}
            </div>
          )}

          {authError && (
            <div className="auth-banner auth-banner--error" role="alert">
              {authError}
            </div>
          )}

          <div className="auth-field">
            <span className="auth-label-text">Login As</span>
            <div className="login-as-grid" role="radiogroup" aria-label="Login As">
              {LOGIN_ROLES.map((roleOption) => {
                const Icon = roleOption.icon;
                const isSelected = selectedRole === roleOption.id;
                return (
                  <button
                    key={roleOption.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className={`login-as-card ${isSelected ? 'login-as-card--active' : ''}`}
                    onClick={() => {
                      setSelectedRole(roleOption.id);
                      setAuthError('');
                      if (fieldErrors.role) {
                        setFieldErrors((prev) => ({ ...prev, role: '' }));
                      }
                    }}
                    disabled={isLoading}
                  >
                    <div className="login-as-card__top">
                      <span className="login-as-card__icon">
                        <Icon size={18} />
                      </span>
                      <span className="login-as-card__check" aria-hidden="true">
                        {isSelected && <Check size={13} strokeWidth={2.6} />}
                      </span>
                    </div>
                    <strong className="login-as-card__title">{roleOption.label}</strong>
                    <span className="login-as-card__desc">{roleOption.description}</span>
                  </button>
                );
              })}
            </div>
            {fieldErrors.role && <span className="auth-field-error">{fieldErrors.role}</span>}
          </div>

          <div className="auth-field">
            <label htmlFor="signin-email">Email Address</label>
            <div className="auth-input-wrap">
              <Mail size={16} className="auth-input-icon" />
              <input
                id="signin-email"
                type="email"
                autoComplete="email"
                placeholder="name@company.com"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setAuthError('');
                  if (fieldErrors.email) {
                    setFieldErrors((prev) => ({ ...prev, email: '' }));
                  }
                }}
                className={fieldErrors.email ? 'auth-input auth-input--error' : 'auth-input'}
                disabled={isLoading}
              />
            </div>
            {fieldErrors.email && <span className="auth-field-error">{fieldErrors.email}</span>}
          </div>

          <div className="auth-field">
            <label htmlFor="signin-password">Password</label>
            <div className="auth-input-wrap">
              <Lock size={16} className="auth-input-icon" />
              <input
                id="signin-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setAuthError('');
                  if (fieldErrors.password) {
                    setFieldErrors((prev) => ({ ...prev, password: '' }));
                  }
                }}
                className={
                  fieldErrors.password
                    ? 'auth-input auth-input--with-toggle auth-input--error'
                    : 'auth-input auth-input--with-toggle'
                }
                disabled={isLoading}
              />
              <button
                type="button"
                className="auth-password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                disabled={isLoading}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {fieldErrors.password && (
              <span className="auth-field-error">{fieldErrors.password}</span>
            )}
          </div>

          <div className="auth-options-row">
            <label className="auth-checkbox">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
                disabled={isLoading}
              />
              <span>Remember me on this browser</span>
            </label>
          </div>

          <button type="submit" className="auth-submit-btn" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 size={17} className="auth-spinner" />
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <span>Sign In as {selectedRole === 'admin' ? 'Admin' : 'Employee'}</span>
                <ArrowRight size={17} />
              </>
            )}
          </button>

          <p className="auth-switch-text">
            Don&apos;t have an account?{' '}
            <button
              type="button"
              className="auth-switch-link"
              onClick={onSwitchToSignUp}
              disabled={isLoading}
            >
              Sign Up
            </button>
          </p>
        </form>
      </section>
    </div>
  );
}

export default SignInPage;
