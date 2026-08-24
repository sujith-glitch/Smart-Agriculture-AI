import PropTypes from 'prop-types';

export function UserProfile({ user, onLogout }) {
  if (!user) return null;

  return (
    <div className="user-profile-bar">
      <div className="user-info">
        <span className="user-avatar">👨‍🌾</span>
        <div className="user-text">
          <span className="user-name">{user.full_name || 'Farmer Account'}</span>
          <span className="user-email">{user.email}</span>
        </div>
      </div>
      <button type="button" className="btn-logout" onClick={onLogout} title="Sign out of your farmer dashboard">
        🚪 Logout
      </button>
    </div>
  );
}

UserProfile.propTypes = {
  user: PropTypes.shape({
    email: PropTypes.string,
    full_name: PropTypes.string,
  }),
  onLogout: PropTypes.func.isRequired,
};

export default UserProfile;
