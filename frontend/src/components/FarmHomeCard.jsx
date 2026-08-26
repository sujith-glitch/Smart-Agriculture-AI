import PropTypes from 'prop-types';

const HEALTH_DOT = {
  'healthy': 'dot-healthy',
  'needs attention': 'dot-attention',
  'critical': 'dot-critical',
};

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning!';
  if (hour < 17) return 'Good afternoon!';
  return 'Good evening!';
}

export function FarmHomeCard({ home, isLoading, onNavigate }) {
  if (isLoading) {
    return (
      <div className="card farm-home-card loading-skeleton">
        <div className="skeleton-line"></div>
      </div>
    );
  }

  if (!home) return null;

  const { farm, total_crops, overall_health_percent, recent_crops } = home;

  return (
    <div className="card farm-home-card">
      <div className="farm-home-top">
        <div className="farm-home-greeting">
          <h3 className="greeting-title">{getGreeting()}</h3>
          <p className="greeting-subtitle">Your Farm</p>
          {farm ? (
            <>
              <h4 className="farm-home-name">{farm.name}</h4>
              {farm.location && (
                <p className="farm-home-location">📍 {[farm.location, farm.state].filter(Boolean).join(', ')}</p>
              )}
            </>
          ) : (
            <p className="farm-home-empty-line">No farm set up yet.</p>
          )}
        </div>

        <div className="farm-home-stats">
          <div className="home-stat">
            <span className="home-stat-value">{total_crops}</span>
            <span className="home-stat-label">{total_crops === 1 ? 'Crop' : 'Crops'}</span>
          </div>
          <div className="home-stat">
            <span className="home-stat-value">
              {overall_health_percent != null ? `${overall_health_percent}%` : '—'}
            </span>
            <span className="home-stat-label">Overall Health</span>
          </div>
        </div>
      </div>

      {!farm && (
        <button
          type="button"
          className="btn-analyze"
          onClick={() => onNavigate('my-farm')}
        >
          <span className="btn-icon">🚜</span> Set Up My Farm
        </button>
      )}

      {recent_crops && recent_crops.length > 0 && (
        <div className="recent-crops-block">
          <h5 className="section-subtitle">
            <span className="subtitle-icon">🌿</span> Recent Crop Activity
          </h5>
          <ul className="recent-crop-list">
            {recent_crops.map((crop) => (
              <li key={crop.id} className="recent-crop-item">
                <button
                  type="button"
                  className="recent-crop-btn"
                  onClick={() => onNavigate('crop-detail', { cropId: crop.id })}
                >
                  <span className="crop-name-badge small">{crop.name}</span>
                  <span className={`health-dot ${HEALTH_DOT[(crop.health_status || '').toLowerCase()] || 'dot-unknown'}`}></span>
                  <span className="recent-crop-status">{crop.health_status}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="home-actions">
        <button type="button" className="btn-analyze" onClick={() => onNavigate('dashboard', { askAi: true })}>
          <span className="btn-icon">🤖</span> Ask AI
        </button>
        <button
          type="button"
          className="btn-secondary scan-btn"
          onClick={() => window.alert('Plant photo scanning is coming soon in a future update!')}
        >
          <span className="btn-icon">📷</span> Scan Plant
        </button>
      </div>
    </div>
  );
}

FarmHomeCard.propTypes = {
  home: PropTypes.shape({
    farm: PropTypes.shape({
      name: PropTypes.string,
      location: PropTypes.string,
      state: PropTypes.string,
    }),
    total_crops: PropTypes.number.isRequired,
    overall_health_percent: PropTypes.number,
    recent_crops: PropTypes.arrayOf(PropTypes.shape({
      id: PropTypes.number.isRequired,
      name: PropTypes.string.isRequired,
      health_status: PropTypes.string,
    })),
  }),
  isLoading: PropTypes.bool,
  onNavigate: PropTypes.func.isRequired,
};

export default FarmHomeCard;
