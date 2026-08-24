import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { verifyEmailToken, resendVerificationEmail } from '../services/api';

export function VerifyEmail({ user, onContinue }) {
  const [token, setToken] = useState('');
  const [statusState, setStatusState] = useState('pending'); // 'pending' | 'verifying' | 'success' | 'already' | 'error'
  const [message, setMessage] = useState('Please set your password to activate your account.');
  
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [resendEmail, setResendEmail] = useState('');
  const [resendStatus, setResendStatus] = useState('');
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlToken = params.get('token');
    if (urlToken) {
      setToken(urlToken);
    } else if (user && user.is_verified) {
      setStatusState('already');
      setMessage('Your account email is verified.');
    } else {
      setStatusState('error');
      setMessage('No verification token found in URL link.');
    }
  }, [user]);

  const handleSubmitPassword = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      alert("Passwords do not match.");
      return;
    }
    if (password.length < 6) {
      alert("Password must be at least 6 characters.");
      return;
    }

    setStatusState('verifying');
    setMessage('Verifying and setting your password...');
    try {
      const res = await verifyEmailToken(token, password);
      if (res.status === 'already_verified') {
        setStatusState('already');
        setMessage(res.message || 'Your email address is already verified.');
      } else {
        setStatusState('success');
        setMessage(res.message || 'Password set and email verified successfully! You can now log in.');
      }
    } catch (err) {
      console.error('Verification error:', err);
      setStatusState('error');
      setMessage(err.message || 'Invalid or expired verification token.');
    }
  };

  const handleResend = async (e) => {
    e.preventDefault();
    if (!resendEmail) {
      alert('Please enter your email address.');
      return;
    }
    setIsResending(true);
    setResendStatus('');
    try {
      const res = await resendVerificationEmail(resendEmail);
      setResendStatus(res.message || 'Verification email sent. Please check your inbox.');
    } catch (err) {
      setResendStatus(err.message || 'Failed to resend verification link.');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="card auth-card">
        <div className="auth-header">
          <div className="logo-icon large">
            {statusState === 'pending' || statusState === 'verifying' ? '🔐' : statusState === 'error' ? '⚠️' : '✅'}
          </div>
          <h2 className="auth-title">Account Activation</h2>
          <p className="auth-subtitle">Set your password to activate your account</p>
        </div>

        {statusState === 'verifying' && (
          <div className="loading-skeleton" style={{ padding: '1rem 0' }}>
            <div className="spinner-large"></div>
            <p className="loading-text">{message}</p>
          </div>
        )}

        {statusState === 'pending' && (
          <form onSubmit={handleSubmitPassword} className="analysis-form">
            <div className="form-group">
              <label htmlFor="password" className="form-label">
                New Password (min 6 characters)
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password"
                className="form-input"
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="confirmPassword" className="form-label">
                Confirm Password
              </label>
              <input
                type="password"
                id="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                className="form-input"
                required
              />
            </div>

            <button type="submit" className="btn-analyze">
              Save Password & Activate
            </button>
          </form>
        )}

        {(statusState === 'success' || statusState === 'already') && (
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

        {statusState === 'error' && (
          <div>
            <div className="alert-box error" role="alert" style={{ marginBottom: '1.25rem' }}>
              <span className="alert-icon">⚠️</span> {message}
            </div>

            <form onSubmit={handleResend} className="analysis-form">
              <p style={{ fontSize: '0.875rem', color: '#99f6e4' }}>
                Enter your registered email address to receive a fresh verification link:
              </p>
              <div className="form-group">
                <input
                  type="email"
                  value={resendEmail}
                  onChange={(e) => setResendEmail(e.target.value)}
                  placeholder="e.g. farmer@gmail.com"
                  className="form-input"
                  required
                />
              </div>
              <button type="submit" className="btn-analyze" disabled={isResending}>
                {isResending ? 'Sending...' : '📩 Resend Verification Email'}
              </button>
            </form>

            {resendStatus && (
              <div className="alert-box success" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#6ee7b7', marginTop: '1rem' }}>
                <span className="alert-icon">✉️</span> {resendStatus}
              </div>
            )}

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

VerifyEmail.propTypes = {
  user: PropTypes.object,
  onContinue: PropTypes.func.isRequired,
};

export default VerifyEmail;
