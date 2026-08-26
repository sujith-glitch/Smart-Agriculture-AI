import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { resetPassword } from '../services/api';

const MIN_PASSWORD_LENGTH = 6;

export function ResetPassword({ onContinue }) {
  const [token, setToken] = useState('');
  const [statusState, setStatusState] = useState('pending'); // 'pending' | 'submitting' | 'success' | 'error'
  const [message, setMessage] = useState('');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlToken = params.get('token');
    if (urlToken) {
      setToken(urlToken);
    } else {
      setStatusState('error');
      setMessage('No password reset token found in the link. Please request a new reset email.');
    }
  }, []);

  const validateForm = () => {
    if (!newPassword) {
      return 'Please enter a new password.';
    }
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      return `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`;
    }
    if (newPassword !== confirmPassword) {
      return 'Passwords do not match.';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationMessage = validateForm();
    if (validationMessage) {
      setValidationError(validationMessage);
      return;
    }

    setValidationError('');
    setIsLoading(true);
    try {
      const res = await resetPassword(token, newPassword);
      setStatusState('success');
      setMessage(res.message || 'Your password has been updated successfully. You can now log in with your new password.');
    } catch (err) {
      setStatusState('error');
      setMessage(err.message || 'Invalid or expired password reset link.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="card auth-card">
        <div className="auth-header">
          <div className="logo-icon large" style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff' }}>
            {statusState === 'error' ? '⚠️' : statusState === 'success' ? '✅' : '🔑'}
          </div>
          <h2 className="auth-title">Smart Agriculture AI</h2>
          <h3 style={{ color: '#fff', fontSize: '1.25rem', marginBottom: '0.35rem', fontWeight: 600 }}>Reset Password</h3>
          <p className="auth-subtitle">Choose a new password for your farmer account.</p>
        </div>

        {validationError && (
          <div className="alert-box error" role="alert" style={{ marginBottom: '1rem' }}>
            <span className="alert-icon">⚠️</span> {validationError}
          </div>
        )}

        {statusState === 'pending' && (
          <form onSubmit={handleSubmit} className="analysis-form">
            <div className="form-group">
              <label htmlFor="new-password" className="form-label">
                New Password (min {MIN_PASSWORD_LENGTH} characters)
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                id="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter a new password"
                className="form-input"
                disabled={isLoading}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirm-new-password" className="form-label">
                Confirm New Password
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                id="confirm-new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your new password"
                className="form-input"
                disabled={isLoading}
                required
              />
            </div>

            <label
              htmlFor="show-password-toggle"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '0.85rem',
                color: '#99f6e4',
                cursor: 'pointer',
                marginBottom: '1rem',
              }}
            >
              <input
                type="checkbox"
                id="show-password-toggle"
                checked={showPassword}
                onChange={(e) => setShowPassword(e.target.checked)}
              />
              Show passwords
            </label>

            <button type="submit" className="btn-analyze" disabled={isLoading}>
              {isLoading ? (
                <>
                  <span className="spinner"></span> Updating Password...
                </>
              ) : (
                <>🔒 Reset Password</>
              )}
            </button>
          </form>
        )}

        {statusState === 'success' && (
          <div>
            <div className="alert-box success" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#6ee7b7' }}>
              <span className="alert-icon">✅</span> {message}
            </div>
            <button
              type="button"
              className="btn-analyze"
              onClick={onContinue}
              style={{ marginTop: '1.5rem' }}
            >
              Proceed to Farmer Login &rarr;
            </button>
          </div>
        )}

        {statusState === 'error' && !isLoading && (
          <div>
            <div className="alert-box error" role="alert" style={{ marginBottom: '1.25rem' }}>
              <span className="alert-icon">⚠️</span> {message || 'This password reset link is invalid or has expired.'}
            </div>
            <p style={{ fontSize: '0.875rem', color: '#99f6e4', marginBottom: '1rem' }}>
              Password reset links expire after 30 minutes and can only be used once. Request a fresh one to continue.
            </p>
            <button
              type="button"
              className="btn-analyze"
              onClick={onForgotPassword}
            >
              📩 Request New Reset Link
            </button>
            <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
              <button type="button" className="btn-link" onClick={onContinue}>
                Back to Login
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

ResetPassword.propTypes = {
  onContinue: PropTypes.func.isRequired,
  onForgotPassword: PropTypes.func.isRequired,
};

export default ResetPassword;
