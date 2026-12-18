import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { verifyEmailToken, resendVerificationEmail } from '../services/api';
import { Lock, AlertTriangle, CheckCircle2, Loader2, MailCheck, ArrowRight, KeyRound } from 'lucide-react';

export function VerifyEmail({ user, onContinue }) {
  const [token, setToken] = useState('');
  const [statusState, setStatusState] = useState('pending');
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
      alert('Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      alert('Password must be at least 6 characters.');
      return;
    }
    setStatusState('verifying');
    setMessage('Verifying and setting your password…');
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

  const brandIcon =
    statusState === 'pending' || statusState === 'verifying' ? KeyRound :
    statusState === 'error' ? AlertTriangle : CheckCircle2;

  const BrandIcon = brandIcon;

  return (
    <div className="auth-shell">
      <div className="auth-card-h">
        <div style={{ textAlign: 'center', marginBottom: 22 }}>
          <div className="brand-ring" style={{ margin: '0 auto 16px' }}>
            <BrandIcon size={28} strokeWidth={2.2} />
          </div>
          <span className="eyebrow-text">Account Activation</span>
          <h2 style={{ fontSize: 24, fontWeight: 700, marginTop: 6 }}>Set your password</h2>
          <p className="muted" style={{ fontSize: 13, marginTop: 4 }}>Set your password to activate your account.</p>
        </div>

        {statusState === 'verifying' && (
          <div className="empty-state-h" style={{ padding: '24px 0' }}>
            <Loader2 size={28} className="animate-spin" style={{ color: 'var(--c-lime-deep)' }} />
            <p className="muted" style={{ fontSize: 13 }}>{message}</p>
          </div>
        )}

        {statusState === 'pending' && (
          <form onSubmit={handleSubmitPassword}>
            <div className="form-group-h" style={{ marginBottom: 14 }}>
              <label htmlFor="password" className="form-label-h">New Password (min 6 characters)</label>
              <div style={{ position: 'relative' }}>
                <Lock size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--c-ink-300)' }} />
                <input
                  type="password"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a password"
                  className="form-input-h"
                  style={{ paddingLeft: 38 }}
                  required
                />
              </div>
            </div>
            <div className="form-group-h" style={{ marginBottom: 18 }}>
              <label htmlFor="confirmPassword" className="form-label-h">Confirm Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--c-ink-300)' }} />
                <input
                  type="password"
                  id="confirmPassword"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm your password"
                  className="form-input-h"
                  style={{ paddingLeft: 38 }}
                  required
                />
              </div>
            </div>
            <button type="submit" className="btn-pill" style={{ width: '100%', justifyContent: 'center' }}>
              Save Password & Activate
            </button>
          </form>
        )}

        {(statusState === 'success' || statusState === 'already') && (
          <div>
            <div className="alert-h success">
              <MailCheck size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              {message}
            </div>
            <button type="button" className="btn-pill" onClick={onContinue} style={{ width: '100%', justifyContent: 'center', marginTop: 18 }}>
              Proceed to Farmer Login <ArrowRight size={14} />
            </button>
          </div>
        )}

        {statusState === 'error' && (
          <div>
            <div className="alert-h error">
              <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              {message}
            </div>
            <form onSubmit={handleResend}>
              <p className="muted" style={{ fontSize: 13, marginBottom: 12 }}>
                Enter your registered email address to receive a fresh verification link:
              </p>
              <div className="form-group-h" style={{ marginBottom: 14 }}>
                <input
                  type="email"
                  value={resendEmail}
                  onChange={(e) => setResendEmail(e.target.value)}
                  placeholder="e.g. farmer@gmail.com"
                  className="form-input-h"
                  required
                />
              </div>
              <button type="submit" className="btn-pill" disabled={isResending} style={{ width: '100%', justifyContent: 'center' }}>
                {isResending ? 'Sending…' : 'Resend Verification Email'}
              </button>
            </form>
            {resendStatus && (
              <div className="alert-h success" style={{ marginTop: 12 }}>
                <MailCheck size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                {resendStatus}
              </div>
            )}
            <div style={{ textAlign: 'center', marginTop: 18 }}>
              <button type="button" className="btn-ghost" onClick={onContinue}>Back to Login</button>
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
