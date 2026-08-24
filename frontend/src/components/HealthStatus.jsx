import PropTypes from 'prop-types';

export function HealthBadge({ isOnline, isLoading }) {
  if (isLoading) {
    return (
      <span className="health-badge checking">
        <span className="pulse-dot checking"></span>
        Checking Status...
      </span>
    );
  }

  return isOnline ? (
    <span className="health-badge online">
      <span className="pulse-dot online"></span>
      ● System Online
    </span>
  ) : (
    <span className="health-badge offline">
      <span className="pulse-dot offline"></span>
      ● Backend Offline
    </span>
  );
}

HealthBadge.propTypes = {
  isOnline: PropTypes.bool,
  isLoading: PropTypes.bool,
};

export default HealthBadge;
