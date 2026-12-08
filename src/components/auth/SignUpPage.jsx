import { useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Eye,
  EyeOff,
  KeyRound,
  Layers,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  User,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import { useTaskContext } from '../../context/useTaskContext';
import { DEMO_ADMIN_INVITE_CODE } from '../../data/demoUsers';
import './AuthPages.css';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function SignUpPage({ onSwitchToSignIn }) {
  const { registerUser, isLoading } = useAuth();
  const { refreshWorkspaceData, addToast } = useTaskContext();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'employee',
    designation: '',
    adminCode: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFormError('');
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();

    if (!trimmedName) {
      nextErrors.name = 'Full name is required.';
    } else if (trimmedName.length < 2) {
      nextErrors.name = 'Full name must be at least 2 characters.';
    }

    if (!trimmedEmail) {
      nextErrors.email = 'Email address is required.';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!formData.password) {
      nextErrors.password = 'Password is required.';
    } else if (formData.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    if (!formData.confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password.';
    } else if (formData.password !== formData.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    if (formData.role === 'employee' && formData.designation.trim().length === 1) {
      nextErrors.designation = 'Designation must be at least 2 characters.';
    }

    if (formData.role === 'admin' && !formData.adminCode.trim()) {
      nextErrors.adminCode = 'Demo Admin access code is required for Admin registration.';
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');

    if (!validate()) {
      return;
    }

    const result = await registerUser(formData);
    if (!result.ok) {
      setFormError(result.error || 'Registration failed.');
      addToast(result.error || 'Registration failed.', 'error');
      return;
    }

    refreshWorkspaceData();
    const message = 'Account created successfully! Please sign in with your credentials.';
    addToast('Registration successful. You can now sign in.', 'success');
    onSwitchToSignIn(message);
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

          <h1 className="auth-brand-panel__title">Create your TaskFlow workspace account.</h1>
          <p className="auth-brand-panel__copy">
            New Employee accounts automatically link to the Employee Directory so admins can assign
            tasks to you right away.
          </p>
        </div>

        <div className="auth-highlights">
          <div className="auth-highlight-item">
            <UserCheck size={18} className="auth-highlight-icon" />
            <div>
              <strong>Linked Employee Directory</strong>
              <p>Registering as an Employee creates or links your team directory profile.</p>
            </div>
          </div>
          <div className="auth-highlight-item">
            <ShieldCheck size={18} className="auth-highlight-icon" />
            <div>
              <strong>Role Guardrails (Demo Mode)</strong>
              <p>
                Admin registration requires the demo workspace code ({DEMO_ADMIN_INVITE_CODE}).
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="auth-form-panel">
        <form className="auth-card" onSubmit={handleSubmit} noValidate>
          <div className="auth-card__header">
            <h2 className="auth-card__title">Create an Account</h2>
            <p className="auth-card__subtitle">
              Frontend demonstration registration &mdash; fill in your details below to join TaskFlow.
            </p>
          </div>

          {formError && (
            <div className="auth-banner auth-banner--error" role="alert">
              {formError}
            </div>
          )}

          <div className="auth-field">
            <label htmlFor="signup-name">Full Name</label>
            <div className="auth-input-wrap">
              <User size={16} className="auth-input-icon" />
              <input
                id="signup-name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="e.g., Ananya Sharma"
                value={formData.name}
                onChange={handleChange}
                className={fieldErrors.name ? 'auth-input auth-input--error' : 'auth-input'}
                disabled={isLoading}
              />
            </div>
            {fieldErrors.name && <span className="auth-field-error">{fieldErrors.name}</span>}
          </div>

          <div className="auth-field">
            <label htmlFor="signup-email">Email Address</label>
            <div className="auth-input-wrap">
              <Mail size={16} className="auth-input-icon" />
              <input
                id="signup-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="name@taskflow.io"
                value={formData.email}
                onChange={handleChange}
                className={fieldErrors.email ? 'auth-input auth-input--error' : 'auth-input'}
                disabled={isLoading}
              />
            </div>
            {fieldErrors.email && <span className="auth-field-error">{fieldErrors.email}</span>}
          </div>

          <div className="auth-field">
            <span className="auth-label-text">Role Selection (Demo Only)</span>
            <div className="auth-role-grid" role="radiogroup" aria-label="Account role">
              <button
                type="button"
                className={`auth-role-btn ${
                  formData.role === 'employee' ? 'auth-role-btn--active' : ''
                }`}
                onClick={() => {
                  setFormData((prev) => ({ ...prev, role: 'employee' }));
                  setFieldErrors((prev) => ({ ...prev, adminCode: '' }));
                }}
                disabled={isLoading}
              >
                <UserCheck size={17} />
                <span>Employee</span>
              </button>
              <button
                type="button"
                className={`auth-role-btn ${
                  formData.role === 'admin' ? 'auth-role-btn--active' : ''
                }`}
                onClick={() => {
                  setFormData((prev) => ({ ...prev, role: 'admin' }));
                  setFieldErrors((prev) => ({ ...prev, designation: '' }));
                }}
                disabled={isLoading}
              >
                <ShieldCheck size={17} />
                <span>Admin</span>
              </button>
            </div>
          </div>

          {formData.role === 'employee' ? (
            <div className="auth-field">
              <label htmlFor="signup-designation">Designation (Optional)</label>
              <div className="auth-input-wrap">
                <Briefcase size={16} className="auth-input-icon" />
                <input
                  id="signup-designation"
                  name="designation"
                  type="text"
                  placeholder="e.g., QA Engineer (defaults to Team Member)"
                  value={formData.designation}
                  onChange={handleChange}
                  className={
                    fieldErrors.designation ? 'auth-input auth-input--error' : 'auth-input'
                  }
                  disabled={isLoading}
                />
              </div>
              {fieldErrors.designation && (
                <span className="auth-field-error">{fieldErrors.designation}</span>
              )}
            </div>
          ) : (
            <div className="auth-field">
              <label htmlFor="signup-adminCode">
                Demo Admin Access Code <small>(use {DEMO_ADMIN_INVITE_CODE})</small>
              </label>
              <div className="auth-input-wrap">
                <KeyRound size={16} className="auth-input-icon" />
                <input
                  id="signup-adminCode"
                  name="adminCode"
                  type="text"
                  placeholder="Enter demo admin access code"
                  value={formData.adminCode}
                  onChange={handleChange}
                  className={fieldErrors.adminCode ? 'auth-input auth-input--error' : 'auth-input'}
                  disabled={isLoading}
                />
              </div>
              {fieldErrors.adminCode && (
                <span className="auth-field-error">{fieldErrors.adminCode}</span>
              )}
            </div>
          )}

          <div className="auth-row">
            <div className="auth-field">
              <label htmlFor="signup-password">Password</label>
              <div className="auth-input-wrap">
                <Lock size={16} className="auth-input-icon" />
                <input
                  id="signup-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Min. 6 characters"
                  value={formData.password}
                  onChange={handleChange}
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

            <div className="auth-field">
              <label htmlFor="signup-confirm">Confirm Password</label>
              <div className="auth-input-wrap">
                <Lock size={16} className="auth-input-icon" />
                <input
                  id="signup-confirm"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Re-enter password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={
                    fieldErrors.confirmPassword
                      ? 'auth-input auth-input--with-toggle auth-input--error'
                      : 'auth-input auth-input--with-toggle'
                  }
                  disabled={isLoading}
                />
                <button
                  type="button"
                  className="auth-password-toggle"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  disabled={isLoading}
                >
                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {fieldErrors.confirmPassword && (
                <span className="auth-field-error">{fieldErrors.confirmPassword}</span>
              )}
            </div>
          </div>

          <button type="submit" className="auth-submit-btn" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 size={17} className="auth-spinner" />
                <span>Creating account...</span>
              </>
            ) : (
              <>
                <span>Create Account</span>
                <ArrowRight size={17} />
              </>
            )}
          </button>

          <p className="auth-switch-text">
            Already have an account?{' '}
            <button
              type="button"
              className="auth-switch-link"
              onClick={() => onSwitchToSignIn('')}
              disabled={isLoading}
            >
              Sign In
            </button>
          </p>
        </form>
      </section>
    </div>
  );
}

export default SignUpPage;
