import { useState } from 'react';
import PropTypes from 'prop-types';
import { resendVerificationEmail } from '../services/api';

export function Login({ onLogin, onSwitchToSignup, onSwitchToForgotPassword }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isUnverified, setIsUnverified] = useState(false);
  const [resendStatus, setResendStatus] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setError('');
    setIsUnverified(false);
    setResendStatus('');
    setIsLoading(true);
    try {
      await onLogin({ email, password });
    } catch (err) {
      if (err.isForbidden || err.status === 403 || (err.message && err.message.toLowerCase().includes('verified'))) {
        setIsUnverified(true);
        setError('Your email address is not verified. Please check your inbox for the verification link.');
      } else {
        setError(err.message || 'Login failed. Please check your credentials.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendEmail = async () => {
    if (!email) {
      setError('Please enter your registered email address above.');
      return;
    }
    setIsResending(true);
    setResendStatus('');
    try {
      const res = await resendVerificationEmail(email);
      setResendStatus(res.message || 'Verification email sent. Please check your inbox.');
    } catch (err) {
      setResendStatus(err.message || 'Failed to resend verification email.');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="card auth-card">
        <div className="auth-header">
          <div className="logo-icon large">🌱</div>
          <h2 className="auth-title">Farmer Login</h2>
          <p className="auth-subtitle">Sign in to access your AI Field Analysis & persistent dashboard.</p>
        </div>

        {error && (
          <div className="alert-box error" role="alert">
            <span className="alert-icon">⚠️</span> {error}
          </div>
        )}

        {isUnverified && (
          <div className="resend-box" style={{ marginTop: '1rem', textAlign: 'center' }}>
            <p style={{ fontSize: '0.875rem', color: '#fde047', marginBottom: '0.75rem' }}>
              Did not receive the email or link expired?
            </p>
            <button
              type="button"
              className="btn-reset"
              onClick={handleResendEmail}
              disabled={isResending}
              style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
            >
              {isResending ? 'Sending Email...' : '📩 Resend Verification Email'}
            </button>
          </div>
        )}

        {resendStatus && (
          <div className="alert-box success" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#6ee7b7', marginTop: '1rem' }}>
            <span className="alert-icon">✉️</span> {resendStatus}
          </div>
        )}

        <form onSubmit={handleSubmit} className="analysis-form" style={{ marginTop: '1rem' }}>
          <div className="form-group">
            <label htmlFor="email" className="form-label">
              Farmer Email Address
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. farmer@gmail.com"
              className="form-input"
              disabled={isLoading}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-label">
              Password
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="form-input"
              disabled={isLoading}
              required
            />
          </div>

          <div className="form-group" style={{ textAlign: 'right', marginTop: '-0.25rem' }}>
            <button
              type="button"
              className="btn-link"
              style={{ marginLeft: 0 }}
              onClick={onSwitchToForgotPassword}
            >
              Forgot Password?
            </button>
          </div>

          <button type="submit" className="btn-analyze" disabled={isLoading}>
            {isLoading ? (
              <>
                <span className="spinner"></span> Authenticating...
              </>
            ) : (
              <>🔓 Sign In to Dashboard</>
            )}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            New to Smart Agriculture AI?{' '}
            <button type="button" className="btn-link" onClick={onSwitchToSignup}>
              Create Farmer Account
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

Login.propTypes = {
  onLogin: PropTypes.func.isRequired,
  onSwitchToSignup: PropTypes.func.isRequired,
  onSwitchToForgotPassword: PropTypes.func.isRequired,
};

export default Login;
