import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { resendVerificationEmail, googleStatus, googleLoginUrl } from '../services/api';
import { Leaf, Mail, Lock, Eye, EyeOff, LogIn, AlertTriangle, MailCheck, Loader2, ArrowRight, Sparkles } from 'lucide-react';

const GoogleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true" style={{ flexShrink: 0 }}>
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.19 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.89-2.26 5.36-4.79 7.02l7.73 6c4.51-4.18 7.1-10.36 7.1-17.49z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C1.94 16.29 0 20.04 0 24s1.94 7.71 5.55 10.78l7.98-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);

export function Login({ onLogin, onSwitchToSignup, onSwitchToForgotPassword }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [isUnverified, setIsUnverified] = useState(false);
  const [resendStatus, setResendStatus] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [isDemoLoading, setIsDemoLoading] = useState(false);
  const [isGoogleReady, setIsGoogleReady] = useState(false);

  // Show the Google button only when the backend has it configured
  useEffect(() => {
    let mounted = true;
    googleStatus().then((res) => {
      if (mounted && res && res.configured) setIsGoogleReady(true);
    }).catch(() => {});
    return () => { mounted = false; };
  }, []);

  const handleGoogleLogin = () => {
    window.location.href = googleLoginUrl();
  };

  const handleDemoLogin = async () => {
    setIsDemoLoading(true);
    setError('');
    try {
      await onLogin({ email: 'demo', password: 'demo' });
    } catch (err) {
      setError(err.message || 'Demo login failed.');
      setIsDemoLoading(false);
    }
  };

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
    <div className="auth-shell">
      <div className="auth-card-h">
        {/* Brand + heading */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div className="brand-ring" style={{ margin: '0 auto 16px' }}>
            <Leaf size={30} strokeWidth={2.4} />
          </div>
          <span className="eyebrow-text">Harvesta · Smart Agriculture AI</span>
          <h2 style={{ fontSize: 26, fontWeight: 700, marginTop: 6 }}>Farmer Login</h2>
          <p className="muted" style={{ fontSize: 13, marginTop: 4 }}>
            Sign in to access your AI Farm Assistant.
          </p>
        </div>

        {error && (
          <div className="alert-h error" role="alert">
            <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            {error}
          </div>
        )}

        {isUnverified && (
          <div style={{ textAlign: 'center', marginTop: 12, marginBottom: 4 }}>
            <p className="muted" style={{ fontSize: 13, marginBottom: 12 }}>
              Did not receive the email or link expired?
            </p>
            <button type="button" className="btn-pill-outline" onClick={handleResendEmail} disabled={isResending}>
              {isResending ? <Loader2 size={14} className="animate-spin" /> : <Mail size={14} />}
              {isResending ? ' Sending Email…' : ' Resend Verification Email'}
            </button>
          </div>
        )}

        {resendStatus && (
          <div className="alert-h success" style={{ marginTop: 12 }}>
            <MailCheck size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            {resendStatus}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ marginTop: 16 }}>
          {/* Email */}
          <div className="form-group-h" style={{ marginBottom: 14 }}>
            <label htmlFor="email" className="form-label-h">Farmer Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--c-ink-300)' }} />
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. farmer@gmail.com"
                className="form-input-h"
                style={{ paddingLeft: 38 }}
                disabled={isLoading}
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="form-group-h" style={{ marginBottom: 12 }}>
            <label htmlFor="password" className="form-label-h">Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--c-ink-300)' }} />
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="form-input-h"
                style={{ paddingLeft: 38, paddingRight: 38 }}
                disabled={isLoading}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--c-ink-400)',
                  cursor: 'pointer',
                  padding: 4,
                }}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between flex-wrap gap-2" style={{ marginBottom: 18 }}>
            <label className="flex items-center gap-2 cursor-pointer" style={{ fontSize: 13, color: 'var(--c-ink-600)' }}>
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                disabled={isLoading}
                style={{ accentColor: 'var(--c-lime-deep)' }}
              />
              Remember me
            </label>
            <button type="button" className="btn-ghost" onClick={onSwitchToForgotPassword}>
              Forgot Password?
            </button>
          </div>

          <button type="submit" className="btn-pill w-full justify-center" disabled={isLoading || isDemoLoading} style={{ width: '100%', justifyContent: 'center' }}>
            {isLoading ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Authenticating…
              </>
            ) : (
              <>
                <LogIn size={16} strokeWidth={2.4} /> Sign In to Dashboard <ArrowRight size={14} />
              </>
            )}
          </button>

          {/* Continue with Google (visible only when the backend configured it) */}
          {isGoogleReady && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 18 }}>
                <span className="divider-h" style={{ flex: 1, margin: 0 }} />
                <span className="muted" style={{ fontSize: 11.5 }}>or</span>
                <span className="divider-h" style={{ flex: 1, margin: 0 }} />
              </div>
              <button
                type="button"
                onClick={handleGoogleLogin}
                style={{
                  width: '100%',
                  marginTop: 14,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10,
                  padding: '11px 16px',
                  borderRadius: 999,
                  border: '1.5px solid rgba(15, 23, 42, 0.14)',
                  background: '#FFFFFF',
                  color: 'var(--c-ink-900)',
                  fontWeight: 600,
                  fontSize: 13.5,
                  cursor: 'pointer',
                  boxShadow: '0 1px 2px rgba(15, 23, 42, 0.05)',
                  transition: 'all 0.18s ease',
                }}
              >
                <GoogleIcon /> Continue with Google
              </button>
            </>
          )}

          {/* Test Login — works without a backend */}
          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={isLoading || isDemoLoading}
            style={{
              width: '100%',
              marginTop: 10,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              padding: '11px 16px',
              borderRadius: 999,
              border: '1.5px dashed var(--c-lime-deep)',
              background: 'rgba(212, 225, 87, 0.18)',
              color: 'var(--c-ink-900)',
              fontWeight: 600,
              fontSize: 13,
              cursor: isLoading || isDemoLoading ? 'not-allowed' : 'pointer',
              opacity: isLoading || isDemoLoading ? 0.6 : 1,
              transition: 'all 0.18s ease',
            }}
          >
            {isDemoLoading ? (
              <>
                <Loader2 size={15} className="animate-spin" /> Loading demo workspace…
              </>
            ) : (
              <>
                <Sparkles size={15} strokeWidth={2.4} /> Test Login (no backend needed)
              </>
            )}
          </button>
          <p className="muted" style={{ textAlign: 'center', fontSize: 11.5, marginTop: 8 }}>
            Skip auth and explore the redesigned UI with sample farm data.
          </p>
        </form>

        <div className="divider-h" />

        <p className="muted" style={{ textAlign: 'center', fontSize: 13 }}>
          New to Smart Agriculture AI?{' '}
          <button type="button" className="btn-ghost" onClick={onSwitchToSignup} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            Create Farmer Account <ArrowRight size={12} />
          </button>
        </p>

        <p style={{ textAlign: 'center', fontSize: 10.5, marginTop: 14, letterSpacing: '0.04em', opacity: 0.62 }}>
          HARVESTA UI · v2.1 · OFFICIAL BUILD
        </p>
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
