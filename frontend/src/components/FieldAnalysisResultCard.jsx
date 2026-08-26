import PropTypes from 'prop-types';

export function FieldAnalysisResultCard({ result, error, isLoading }) {
  if (isLoading) {
    return (
      <div className="card result-card loading-skeleton">
        <div className="skeleton-header">
          <div className="skeleton-line title"></div>
        </div>
        <div className="skeleton-body">
          <div className="spinner-large"></div>
          <p className="loading-text">Fetching real-time weather & computing field analysis...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card result-card error-state">
        <div className="card-header">
          <h3 className="card-title">
            <span className="title-icon">⚠️</span> Field Analysis Error
          </h3>
        </div>
        <div className="error-box">
          <p className="error-message">{error}</p>
          <span className="error-hint">
            Ensure the backend server is active and your soil readings are within valid ranges.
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
            <span className="title-icon">📊</span> AI Field Analysis Results
          </h3>
        </div>
        <div className="empty-content">
          <div className="empty-icon">🌐</div>
          <h4>Ready for Real-Time Weather Field Analysis</h4>
          <p>
            Enter your crop type and soil measurements on the left panel and click{' '}
            <strong>Analyze Field</strong> to fetch real-time weather and explainable irrigation advice.
          </p>
        </div>
      </div>
    );
  }

  const { location, weather, soil, analysis, prototype_notice } = result;
  const { status, priority, reason, factors } = analysis || {};

  // Status visual configurations
  const getStatusConfig = (recStatus) => {
    switch (recStatus?.toUpperCase()) {
      case 'IRRIGATION_REQUIRED':
      case 'IRRIGATION REQUIRED':
        return {
          themeClass: 'status-required',
          icon: '🚨',
          badgeText: 'IRRIGATION REQUIRED',
        };
      case 'MONITOR':
        return {
          themeClass: 'status-monitor',
          icon: '👁️',
          badgeText: 'MONITOR CLOSELY',
        };
      case 'NO_IRRIGATION_NEEDED':
      case 'NO IRRIGATION NEEDED':
      default:
        return {
          themeClass: 'status-sufficient',
          icon: '✅',
          badgeText: 'NO IRRIGATION NEEDED',
        };
    }
  };

  const getPriorityBadge = (prio) => {
    const p = prio?.toUpperCase() || 'LOW';
    let colorClass = 'prio-low';
    if (p === 'HIGH') colorClass = 'prio-high';
    if (p === 'MEDIUM') colorClass = 'prio-medium';

    return <span className={`priority-tag ${colorClass}`}>Priority: {p}</span>;
  };

  const statusConfig = getStatusConfig(status);

  const locationLabel = location?.location_text?.trim();

  return (
    <div className={`card result-card ${statusConfig.themeClass}`}>
      <div className="card-header">
        <h3 className="card-title">
          <span className="title-icon">🛰️</span> AI Field Analysis
        </h3>
        {locationLabel ? (
          <span className="crop-badge">📍 {locationLabel}</span>
        ) : (
          <span className="crop-badge">📡 Live Weather Data</span>
        )}
      </div>

      <div className="results-grid">
        {/* Recommendation Header & Priority */}
        <div className={`recommendation-banner ${statusConfig.themeClass}`}>
          <div className="banner-top">
            <span className="rec-icon">{statusConfig.icon}</span>
            <div className="rec-text-group">
              <span className="rec-subtitle">Irrigation Recommendation</span>
              <h4 className="rec-status-title">{statusConfig.badgeText}</h4>
            </div>
            {getPriorityBadge(priority)}
          </div>
        </div>

        {/* Current Weather Display */}
        <div className="detail-section weather-section">
          <h5 className="section-subtitle">
            <span className="subtitle-icon">🌤️</span> Current Weather Conditions
          </h5>
          <div className="weather-grid">
            <div className="sub-metric">
              <span className="sub-label">Air Temp</span>
              <span className="sub-val">{weather?.temperature}°C</span>
            </div>
            <div className="sub-metric">
              <span className="sub-label">Humidity</span>
              <span className="sub-val">{weather?.humidity}%</span>
            </div>
            <div className="sub-metric">
              <span className="sub-label">Precipitation</span>
              <span className="sub-val">{weather?.precipitation} mm</span>
            </div>
            <div className="sub-metric">
              <span className="sub-label">Wind Speed</span>
              <span className="sub-val">{weather?.wind_speed} km/h</span>
            </div>
          </div>
        </div>

        {/* Soil Conditions Display */}
        <div className="detail-section soil-section">
          <h5 className="section-subtitle">
            <span className="subtitle-icon">🌱</span> Soil Conditions
          </h5>
          <div className="weather-grid">
            <div className="sub-metric">
              <span className="sub-label">Soil Moisture</span>
              <span className="sub-val">{soil?.current_soil_moisture}%</span>
            </div>
            <div className="sub-metric">
              <span className="sub-label">Soil pH</span>
              <span className="sub-val">{soil?.soil_ph}</span>
            </div>
            <div className="sub-metric">
              <span className="sub-label">Soil Temp</span>
              <span className="sub-val">{soil?.soil_temperature}°C</span>
            </div>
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

        {/* Key Factors List */}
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

        {/* Prototype Warning Disclaimer */}
        {prototype_notice && (
          <div className="prototype-banner">
            <span className="proto-icon">⚠️</span>
            <p className="proto-text">{prototype_notice}</p>
          </div>
        )}
      </div>
    </div>
  );
}

FieldAnalysisResultCard.propTypes = {
  result: PropTypes.shape({
    location: PropTypes.shape({
      location_text: PropTypes.string,
    }),
    weather: PropTypes.shape({
      temperature: PropTypes.number,
      humidity: PropTypes.number,
      precipitation: PropTypes.number,
      wind_speed: PropTypes.number,
    }),
    soil: PropTypes.shape({
      current_soil_moisture: PropTypes.number,
      soil_ph: PropTypes.number,
      soil_temperature: PropTypes.number,
    }),
    analysis: PropTypes.shape({
      status: PropTypes.string,
      priority: PropTypes.string,
      reason: PropTypes.string,
      factors: PropTypes.arrayOf(PropTypes.string),
    }),
    prototype_notice: PropTypes.string,
  }),
  error: PropTypes.string,
  isLoading: PropTypes.bool,
};

export default FieldAnalysisResultCard;
