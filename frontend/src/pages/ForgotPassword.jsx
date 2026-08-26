import { useState } from 'react';
import PropTypes from 'prop-types';
import { forgotPassword } from '../services/api';

export function ForgotPassword({ onSwitchToLogin }) {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !email.trim()) {
      setError('Please enter your registered email address.');
      return;
    }

    setError('');
    setSuccessMessage('');
    setIsLoading(true);
    try {
      const res = await forgotPassword(email.trim());
      setSuccessMessage(res.message || 'If an account exists for this email, a password reset link has been sent.');
    } catch (err) {
      setError(err.message || 'Failed to send reset email. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="card auth-card">
        <div className="auth-header">
          <div className="logo-icon large" style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff' }}>🔑</div>
          <h2 className="auth-title">Smart Agriculture AI</h2>
          <h3 style={{ color: '#fff', fontSize: '1.25rem', marginBottom: '0.35rem', fontWeight: 600 }}>Forgot Password</h3>
          <p className="auth-subtitle">
            Enter your registered farmer email and we will send you a password reset link.
          </p>
        </div>

        {error && (
          <div className="alert-box error" role="alert">
            <span className="alert-icon">⚠️</span> {error}
          </div>
        )}

        {successMessage && (
          <div className="alert-box success" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#6ee7b7' }}>
            <span className="alert-icon">✉️</span> {successMessage}
          </div>
        )}

        {!successMessage && (
          <form onSubmit={handleSubmit} className="analysis-form" style={{ marginTop: '1rem' }}>
            <div className="form-group">
              <label htmlFor="forgot-email" className="form-label">
                Farmer Email Address
              </label>
              <input
                type="email"
                id="forgot-email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. farmer@gmail.com"
                className="form-input"
                disabled={isLoading}
                required
              />
            </div>

            <button type="submit" className="btn-analyze" disabled={isLoading}>
              {isLoading ? (
                <>
                  <span className="spinner"></span> Sending Reset Link...
                </>
              ) : (
                <>📩 Send Reset Link</>
              )}
            </button>
          </form>
        )}

        {(successMessage || error) && !isLoading && (
          <button
            type="button"
            className="btn-analyze"
            onClick={onSwitchToLogin}
            style={{ marginTop: successMessage ? '1.5rem' : '1rem' }}
          >
            &larr; Back to Farmer Login
          </button>
        )}

        <div className="auth-footer">
          <p>
            Remembered your password?{' '}
            <button type="button" className="btn-link" onClick={onSwitchToLogin}>
              Back to Login
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

ForgotPassword.propTypes = {
  onSwitchToLogin: PropTypes.func.isRequired,
};

export default ForgotPassword;
