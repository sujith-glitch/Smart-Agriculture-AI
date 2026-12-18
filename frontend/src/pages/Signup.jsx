import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { googleStatus, googleLoginUrl } from '../services/api';
import { User, Mail, Lock, Sprout, MailCheck, AlertTriangle, CheckCircle2, ArrowRight, Loader2, Eye, EyeOff } from 'lucide-react';

const GoogleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true" style={{ flexShrink: 0 }}>
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.19 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.89-2.26 5.36-4.79 7.02l7.73 6c4.51-4.18 7.1-10.36 7.1-17.49z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C1.94 16.29 0 20.04 0 24s1.94 7.71 5.55 10.78l7.98-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);

export function Signup({ onSignupSuccess, onSwitchToLogin }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [autoVerified, setAutoVerified] = useState(false);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fullName || !email || !password || !confirmPassword) {
      setError('Please fill in all fields.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setError('');
    setIsLoading(true);
    try {
      const res = await onSignupSuccess({ full_name: fullName, email, password });
      setRegisteredEmail(res?.email || email);
      setAutoVerified(Boolean(res?.auto_verified || res?.is_verified));
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // ---- Success screen (auto-verified: log in right away) ----
  if (registeredEmail && autoVerified) {
    return (
      <div className="auth-shell">
        <div className="auth-card-h">
          <div style={{ textAlign: 'center', marginBottom: 18 }}>
            <div className="brand-ring" style={{ margin: '0 auto 16px' }}>
              <CheckCircle2 size={30} strokeWidth={2.2} />
            </div>
            <span className="eyebrow-text">Account Ready</span>
            <h2 style={{ fontSize: 22, fontWeight: 700, marginTop: 6 }}>Account created & verified</h2>
            <p className="muted" style={{ fontSize: 13, marginTop: 6 }}>
              Your farmer account for <strong className="strong-600">{registeredEmail}</strong> is active.
            </p>
          </div>
          <div className="alert-h success">
            <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <p>Email delivery is not configured on this server, so your account was verified automatically. You can sign in immediately.</p>
          </div>
          <button type="button" className="btn-pill" onClick={onSwitchToLogin} style={{ width: '100%', justifyContent: 'center', marginTop: 18 }}>
            Log In Now <ArrowRight size={14} />
          </button>
        </div>
      </div>
    );
  }

  // ---- Success screen (email verification sent) ----
  if (registeredEmail) {
    return (
      <div className="auth-shell">
        <div className="auth-card-h">
          <div style={{ textAlign: 'center', marginBottom: 18 }}>
            <div className="brand-ring" style={{ margin: '0 auto 16px' }}>
              <MailCheck size={30} strokeWidth={2.2} />
            </div>
            <span className="eyebrow-text">Verification Email Sent</span>
            <h2 style={{ fontSize: 22, fontWeight: 700, marginTop: 6 }}>Check your inbox</h2>
            <p className="muted" style={{ fontSize: 13, marginTop: 6 }}>
              We have sent a verification link to <strong className="strong-600">{registeredEmail}</strong>.
            </p>
          </div>
          <div className="alert-h success">
            <MailCheck size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <p>Please open your Gmail inbox and click <strong className="strong-600">Verify Email Address</strong> to activate your farmer dashboard account.</p>
          </div>
          <button type="button" className="btn-pill" onClick={onSwitchToLogin} style={{ width: '100%', justifyContent: 'center', marginTop: 18 }}>
            Proceed to Farmer Login <ArrowRight size={14} />
          </button>
        </div>
      </div>
    );
  }

  // ---- Registration form ----
  return (
    <div className="auth-shell">
      <div className="auth-card-h">
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div className="brand-ring" style={{ margin: '0 auto 16px' }}>
            <Sprout size={30} strokeWidth={2.2} />
          </div>
          <span className="eyebrow-text">Harvesta · Smart Agriculture AI</span>
          <h2 style={{ fontSize: 26, fontWeight: 700, marginTop: 6 }}>Create Farmer Account</h2>
          <p className="muted" style={{ fontSize: 13, marginTop: 4 }}>
            Register to manage your farm, get AI diagnoses, and receive personalized advice.
          </p>
        </div>

        {error && (
          <div className="alert-h error" role="alert">
            <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group-h" style={{ marginBottom: 14 }}>
            <label htmlFor="fullName" className="form-label-h">Full Name</label>
            <div style={{ position: 'relative' }}>
              <User size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--c-ink-300)' }} />
              <input
                type="text"
                id="fullName"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. John Doe"
                className="form-input-h"
                style={{ paddingLeft: 38 }}
                disabled={isLoading}
                required
              />
            </div>
          </div>

          <div className="form-group-h" style={{ marginBottom: 14 }}>
            <label htmlFor="email" className="form-label-h">Email Address</label>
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

          <div className="form-group-h" style={{ marginBottom: 14 }}>
            <label htmlFor="password" className="form-label-h">Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--c-ink-300)' }} />
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="form-input-h"
                style={{ paddingLeft: 38, paddingRight: 40 }}
                disabled={isLoading}
                minLength={6}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--c-ink-300)', display: 'inline-flex', padding: 4 }}
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          <div className="form-group-h" style={{ marginBottom: 18 }}>
            <label htmlFor="confirmPassword" className="form-label-h">Confirm Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--c-ink-300)' }} />
              <input
                type={showPassword ? 'text' : 'password'}
                id="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className="form-input-h"
                style={{ paddingLeft: 38 }}
                disabled={isLoading}
                minLength={6}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn-pill" disabled={isLoading} style={{ width: '100%', justifyContent: 'center' }}>
            {isLoading ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Creating Account…
              </>
            ) : (
              <>
                <Sprout size={16} strokeWidth={2.4} /> Register Account <ArrowRight size={14} />
              </>
            )}
          </button>
        </form>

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

        <div className="divider-h" />

        <p className="muted" style={{ textAlign: 'center', fontSize: 13 }}>
          Already have a farmer account?{' '}
          <button type="button" className="btn-ghost" onClick={onSwitchToLogin} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            Sign In Here <ArrowRight size={12} />
          </button>
        </p>

        <p style={{ textAlign: 'center', fontSize: 10.5, marginTop: 14, letterSpacing: '0.04em', opacity: 0.62 }}>
          HARVESTA UI · v2.1 · OFFICIAL BUILD
        </p>
      </div>
    </div>
  );
}

Signup.propTypes = {
  onSignupSuccess: PropTypes.func.isRequired,
  onSwitchToLogin: PropTypes.func.isRequired,
};

export default Signup;
