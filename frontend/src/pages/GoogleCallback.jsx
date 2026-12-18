import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { Leaf, Loader2, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';
import { setAuthToken, getMe } from '../services/api';

/**
 * Google OAuth landing page.
 * The backend redirects here as: /auth/google/callback?token=...&email=...&name=...
 * (or ?error=... when something went wrong).
 */
export function GoogleCallback({ onAuthSuccess, onSwitchToLogin }) {
  const [status, setStatus] = useState('loading'); // loading | success | error
  const [errorMessage, setErrorMessage] = useState('');
  const [userName, setUserName] = useState('');
  const handled = useRef(false);

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;

    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    const error = params.get('error');

    // Clean the browser URL so refreshes don't replay the token
    window.history.replaceState({}, document.title, '/');

    if (error) {
      setErrorMessage(error);
      setStatus('error');
      return;
    }

    if (!token) {
      setErrorMessage('Google sign-in did not return a session token. Please try again.');
      setStatus('error');
      return;
    }

    setAuthToken(token);

    (async () => {
      try {
        const userData = await getMe();
        setUserName(userData?.full_name || params.get('name') || 'Farmer');
        setStatus('success');
        // Enter the dashboard after a short confirmation beat
        setTimeout(() => onAuthSuccess(userData), 900);
      } catch (err) {
        setErrorMessage(err.message || 'Could not start your session. Please try again.');
        setStatus('error');
      }
    })();
  }, [onAuthSuccess]);

  return (
    <div className="auth-shell">
      <div className="auth-card-h">
        <div style={{ textAlign: 'center', marginBottom: 18 }}>
          <div className="brand-ring" style={{ margin: '0 auto 16px' }}>
            <Leaf size={30} strokeWidth={2.2} />
          </div>
          <span className="eyebrow-text">Harvesta · Smart Agriculture AI</span>
          <h2 style={{ fontSize: 24, fontWeight: 700, marginTop: 6 }}>Google Sign-In</h2>
        </div>

        {status === 'loading' && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: '26px 0', color: 'var(--c-ink-500)', fontSize: 14 }}>
            <Loader2 size={18} className="animate-spin" />
            Completing Google sign-in…
          </div>
        )}

        {status === 'success' && (
          <>
            <div className="alert-h success">
              <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <p>
                Welcome, <strong className="strong-600">{userName}</strong>! Your Google account
                is verified. Taking you to your dashboard…
              </p>
            </div>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="alert-h error" role="alert">
              <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              {errorMessage}
            </div>
            <button
              type="button"
              className="btn-pill"
              onClick={onSwitchToLogin}
              style={{ width: '100%', justifyContent: 'center', marginTop: 18 }}
            >
              Back to Farmer Login <ArrowRight size={14} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}

GoogleCallback.propTypes = {
  onAuthSuccess: PropTypes.func.isRequired,
  onSwitchToLogin: PropTypes.func.isRequired,
};

export default GoogleCallback;
