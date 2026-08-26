import { useState } from 'react';
import PropTypes from 'prop-types';

export function Signup({ onSignupSuccess, onSwitchToLogin }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');

  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fullName || !email) {
      setError('Please fill in all required fields.');
      return;
    }


    setError('');
    setIsLoading(true);
    try {
      const res = await onSignupSuccess({ full_name: fullName, email });
      setRegisteredEmail(res?.email || email);
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (registeredEmail) {
    return (
      <div className="auth-container">
        <div className="card auth-card">
          <div className="auth-header">
            <div className="logo-icon large">✉️</div>
            <h2 className="auth-title">Verification Email Sent</h2>
            <p className="auth-subtitle">
              We have sent a verification link to <strong>{registeredEmail}</strong>.
            </p>
          </div>

          <div className="alert-box success" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#6ee7b7' }}>
            <span className="alert-icon">✅</span> Please open your Gmail inbox and click <strong>Verify Email Address</strong> to activate your farmer dashboard account.
          </div>

          <button
            type="button"
            className="btn-analyze"
            onClick={onSwitchToLogin}
            style={{ marginTop: '1.5rem' }}
          >
            Proceed to Farmer Login &rarr;
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="card auth-card">
        <div className="auth-header">
          <div className="logo-icon large" style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff' }}>🌾</div>
          <h2 className="auth-title">Smart Agriculture AI</h2>
          <h3 style={{ color: '#fff', fontSize: '1.25rem', marginBottom: '0.35rem', fontWeight: 600 }}>Create Farmer Account</h3>
          <p className="auth-subtitle">Register to manage your farm, get AI diagnoses, and receive personalized advice.</p>
        </div>

        {error && (
          <div className="alert-box error" role="alert">
            <span className="alert-icon">⚠️</span> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="analysis-form">
          <div className="form-group">
            <label htmlFor="fullName" className="form-label">
              Full Name
            </label>
            <input
              type="text"
              id="fullName"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. John Doe"
              className="form-input"
              disabled={isLoading}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email" className="form-label">
              Email Address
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


          <button type="submit" className="btn-analyze" disabled={isLoading}>
            {isLoading ? (
              <>
                <span className="spinner"></span> Creating Account & Sending Email...
              </>
            ) : (
              <>🌱 Register Account</>
            )}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Already have a farmer account?{' '}
            <button type="button" className="btn-link" onClick={onSwitchToLogin}>
              Sign In Here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

Signup.propTypes = {
  onSignupSuccess: PropTypes.func.isRequired,
  onSwitchToLogin: PropTypes.func.isRequired,
};

export default Signup;
