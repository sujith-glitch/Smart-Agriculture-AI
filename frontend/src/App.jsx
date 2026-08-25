import { useState, useEffect, useCallback } from 'react';
import { getAuthToken, clearAuthToken, getMe, login, signup } from './services/api';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Signup from './pages/Signup';
import VerifyEmail from './pages/VerifyEmail';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

function App() {
  const [user, setUser] = useState(null);
  const [authView, setAuthView] = useState('login'); // 'login' | 'signup' | 'verify' | 'forgot' | 'reset'
  const [isAuthInitializing, setIsAuthInitializing] = useState(true);

  // Initialize and check authenticated user session or URL verification token
  const initUserSession = useCallback(async () => {
    const currentPath = window.location.pathname.replace(/\/+$/, '');

    if (currentPath.endsWith('/forgot-password')) {
      setAuthView('forgot');
    } else if (currentPath.endsWith('/reset-password') && window.location.search.includes('token=')) {
      setAuthView('reset');
    } else if (window.location.search.includes('token=')) {
      // Legacy/default: any other URL carrying ?token= is an email verification link
      setAuthView('verify');
    }

    const token = getAuthToken();
    if (!token) {
      setUser(null);
      setIsAuthInitializing(false);
      return;
    }

    try {
      const userData = await getMe();
      setUser(userData);
    } catch (err) {
      console.warn('Session verification failed:', err.message);
      clearAuthToken();
      setUser(null);
    } finally {
      setIsAuthInitializing(false);
    }
  }, []);

  useEffect(() => {
    initUserSession();
  }, [initUserSession]);

  const handleLoginSubmit = async (credentials) => {
    const data = await login(credentials);
    setUser(data.user);
  };

  const handleSignupSuccess = async (credentials) => {
    const data = await signup(credentials);
    return data;
  };

  const handleLogout = () => {
    clearAuthToken();
    setUser(null);
    setAuthView('login');
  };

  // Navigate to an auth view and clean the browser address bar query/path
  const switchAuthView = (view) => {
    setAuthView(view);
    window.history.replaceState({}, document.title, '/');
  };

  if (isAuthInitializing) {
    return (
      <div className="container center-loading">
        <div className="card loading-skeleton">
          <div className="spinner-large"></div>
          <p className="loading-text">Initializing Smart Agriculture AI Platform...</p>
        </div>
      </div>
    );
  }

  // Handle URL Email Verification view explicitly if requested
  if (authView === 'verify') {
    return (
      <VerifyEmail
        user={user}
        onContinue={() => switchAuthView('login')}
      />
    );
  }

  // Handle Forgot Password view
  if (authView === 'forgot') {
    return (
      <ForgotPassword
        onSwitchToLogin={() => switchAuthView('login')}
      />
    );
  }

  // Handle Reset Password view (token comes from reset email link)
  if (authView === 'reset') {
    return (
      <ResetPassword
        user={user}
        onContinue={() => switchAuthView('login')}
        onForgotPassword={() => switchAuthView('forgot')}
      />
    );
  }

  // Render Authenticated Dashboard if user session exists and is verified
  if (user && user.is_verified) {
    return <Dashboard user={user} onLogout={handleLogout} />;
  }

  // Render Unauthenticated Auth Views
  if (authView === 'signup') {
    return (
      <Signup
        onSignupSuccess={handleSignupSuccess}
        onSwitchToLogin={() => setAuthView('login')}
      />
    );
  }

  return (
    <Login
      onLogin={handleLoginSubmit}
      onSwitchToSignup={() => setAuthView('signup')}
      onSwitchToForgotPassword={() => switchAuthView('forgot')}
    />
  );
}

export default App;
