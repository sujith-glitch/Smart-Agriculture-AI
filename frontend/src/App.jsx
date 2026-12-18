import { useState, useEffect, useCallback } from 'react';
import { getAuthToken, clearAuthToken, getMe, login, signup } from './services/api';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Signup from './pages/Signup';
import VerifyEmail from './pages/VerifyEmail';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import GoogleCallback from './pages/GoogleCallback';
import MyFarm from './pages/MyFarm';
import FarmForm from './pages/FarmForm';
import CropForm from './pages/CropForm';
import CropDetail from './pages/CropDetail';
import AppNav from './components/AppNav';
import { Leaf, Loader2 } from 'lucide-react';

function App() {
  const [user, setUser] = useState(null);
  const [authView, setAuthView] = useState('login');
  const [isAuthInitializing, setIsAuthInitializing] = useState(true);

  const [route, setRoute] = useState({ view: 'dashboard', params: {} });

  const navigate = useCallback((view, params = {}) => {
    setRoute({ view, params });
    window.scrollTo({ top: 0 });
  }, []);

  const initUserSession = useCallback(async () => {
    const currentPath = window.location.pathname.replace(/\/+$/, '');

    if (currentPath.endsWith('/forgot-password')) {
      setAuthView('forgot');
    } else if (currentPath.endsWith('/reset-password') && window.location.search.includes('token=')) {
      setAuthView('reset');
    } else if (currentPath.endsWith('/auth/google/callback')) {
      setAuthView('google-callback');
    } else if (window.location.search.includes('token=')) {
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

  const handleGoogleAuthSuccess = (userData) => {
    setUser(userData);
    setAuthView('login');
  };

  const handleLogout = () => {
    clearAuthToken();
    setUser(null);
    setAuthView('login');
  };

  const switchAuthView = (view) => {
    setAuthView(view);
    window.history.replaceState({}, document.title, '/');
  };

  if (isAuthInitializing) {
    return (
      <div className="center-loading">
        <div className="auth-card-h" style={{ maxWidth: 380, textAlign: 'center' }}>
          <div className="brand-ring" style={{ margin: '0 auto 18px' }}>
            <Leaf size={28} />
          </div>
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Harvesta</h2>
          <p className="muted" style={{ fontSize: 13, marginBottom: 20 }}>
            Smart Agriculture AI Platform
          </p>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--c-ink-500)', fontSize: 13 }}>
            <Loader2 size={14} className="animate-spin" />
            Initializing your workspace…
          </div>
        </div>
      </div>
    );
  }

  if (authView === 'verify') {
    return <VerifyEmail user={user} onContinue={() => switchAuthView('login')} />;
  }
  if (authView === 'forgot') {
    return <ForgotPassword onSwitchToLogin={() => switchAuthView('login')} />;
  }
  if (authView === 'reset') {
    return (
      <ResetPassword
        user={user}
        onContinue={() => switchAuthView('login')}
        onForgotPassword={() => switchAuthView('forgot')}
      />
    );
  }
  if (authView === 'google-callback') {
    return (
      <GoogleCallback
        onAuthSuccess={handleGoogleAuthSuccess}
        onSwitchToLogin={() => switchAuthView('login')}
      />
    );
  }

  if (user && user.is_verified) {
    const renderView = () => {
      switch (route.view) {
        case 'my-farm':
          return <MyFarm onNavigate={navigate} />;
        case 'farm-form':
          return <FarmForm farmId={route.params.farmId ?? null} onNavigate={navigate} />;
        case 'crop-form':
          return (
            <CropForm
              farmId={route.params.farmId}
              crop={route.params.crop ?? null}
              onNavigate={navigate}
            />
          );
        case 'crop-detail':
          return <CropDetail cropId={route.params.cropId} onNavigate={navigate} />;
        case 'dashboard':
        default:
          return <Dashboard user={user} onLogout={handleLogout} onNavigate={navigate} />;
      }
    };

    const navActive = route.view.startsWith('farm') || route.view.startsWith('crop')
      ? 'my-farm'
      : 'dashboard';

    return (
      <div className="app-shell">
        <AppNav active={navActive} onNavigate={navigate} user={user} />
        <div className="app-main">{renderView()}</div>
      </div>
    );
  }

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
