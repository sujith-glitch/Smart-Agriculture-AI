import PropTypes from 'prop-types';

export function AIResultCard({ result, error, isLoading }) {
  if (isLoading) {
    return (
      <div className="card result-card loading-skeleton">
        <div className="skeleton-header">
          <div className="skeleton-line title"></div>
        </div>
        <div className="skeleton-body">
          <div className="spinner-large"></div>
          <p className="loading-text">Analyzing field conditions with AI model...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card result-card error-state">
        <div className="card-header">
          <h3 className="card-title">
            <span className="title-icon">⚠️</span> Analysis Error
          </h3>
        </div>
        <div className="error-box">
          <p className="error-message">{error}</p>
          <span className="error-hint">
            Ensure your FastAPI server is running on <code>http://127.0.0.1:8000</code>.
          </span>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="card result-card empty-state">
        <div className="card-header">
          <h3 className="card-title">
            <span className="title-icon">📊</span> AI Recommendation Results
          </h3>
        </div>
        <div className="empty-content">
          <div className="empty-icon">🌱</div>
          <h4>Ready for Field Analysis</h4>
          <p>
            Configure your crop and environmental metrics on the left panel and click{' '}
            <strong>Analyze Field</strong> to view machine learning predictions and irrigation recommendations.
          </p>
        </div>
      </div>
    );
  }

  const { prediction, recommendation, crop_type } = result;
  const { status, priority, reason, factors } = recommendation || {};

  // Formatter for predicted moisture
  const predictedMoistureValue = prediction?.soil_moisture !== undefined
    ? Number(prediction.soil_moisture).toFixed(2)
    : '--';

  // Recommendation status configuration
  const getStatusConfig = (recStatus) => {
    switch (recStatus?.toUpperCase()) {
      case 'IRRIGATION REQUIRED':
        return {
          themeClass: 'status-required',
          icon: '🚨',
          badgeText: 'IRRIGATION REQUIRED',
          accentColor: '#ef4444',
        };
      case 'MONITOR':
        return {
          themeClass: 'status-monitor',
          icon: '👁️',
          badgeText: 'MONITOR CLOSELY',
          accentColor: '#f59e0b',
        };
      case 'NO IRRIGATION NEEDED':
      default:
        return {
          themeClass: 'status-sufficient',
          icon: '✅',
          badgeText: 'NO IRRIGATION NEEDED',
          accentColor: '#10b981',
        };
    }
  };

  // Priority configuration
  const getPriorityBadge = (prio) => {
    const p = prio?.toUpperCase() || 'LOW';
    let colorClass = 'prio-low';
    if (p === 'HIGH') colorClass = 'prio-high';
    if (p === 'MEDIUM') colorClass = 'prio-medium';

    return <span className={`priority-tag ${colorClass}`}>Priority: {p}</span>;
  };

  const statusConfig = getStatusConfig(status);

  return (
    <div className={`card result-card ${statusConfig.themeClass}`}>
      <div className="card-header">
        <h3 className="card-title">
          <span className="title-icon">🤖</span> AI Analysis Dashboard
        </h3>
        <span className="crop-badge">{crop_type}</span>
      </div>

      <div className="results-grid">
        {/* Metric Card: Predicted Moisture */}
        <div className="metric-box">
          <div className="metric-header">
            <span className="metric-icon">💧</span>
            <span className="metric-label">Predicted Soil Moisture</span>
          </div>
          <div className="metric-value">
            {predictedMoistureValue}<span className="unit">%</span>
          </div>
        </div>

        {/* Recommendation Header & Priority */}
        <div className={`recommendation-banner ${statusConfig.themeClass}`}>
          <div className="banner-top">
            <span className="rec-icon">{statusConfig.icon}</span>
            <div className="rec-text-group">
              <span className="rec-subtitle">Action Recommendation</span>
              <h4 className="rec-status-title">{statusConfig.badgeText}</h4>
            </div>
            {getPriorityBadge(priority)}
          </div>
        </div>

        {/* Reason Section */}
        {reason && (
          <div className="detail-section reason-section">
            <h5 className="section-subtitle">
              <span className="subtitle-icon">💡</span> Primary Rationale
            </h5>
            <p className="reason-text">{reason}</p>
          </div>
        )}

        {/* Factors List */}
        {factors && factors.length > 0 && (
          <div className="detail-section factors-section">
            <h5 className="section-subtitle">
              <span className="subtitle-icon">📈</span> Key Influencing Factors
            </h5>
            <ul className="factors-list">
              {factors.map((factor, index) => (
                <li key={index} className="factor-item">
                  <span className="factor-bullet">•</span>
                  <span>{factor}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

AIResultCard.propTypes = {
  result: PropTypes.shape({
    crop_type: PropTypes.string,
    prediction: PropTypes.shape({
      soil_moisture: PropTypes.number,
    }),
    recommendation: PropTypes.shape({
      status: PropTypes.string,
      priority: PropTypes.string,
      reason: PropTypes.string,
      factors: PropTypes.arrayOf(PropTypes.string),
    }),
  }),
  error: PropTypes.string,
  isLoading: PropTypes.bool,
};

export default AIResultCard;
