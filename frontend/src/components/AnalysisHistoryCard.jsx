import { useState } from 'react';
import PropTypes from 'prop-types';

export function AnalysisHistoryCard({ item, onViewDetails, onDelete }) {
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    id,
    crop_type,
    location,
    weather,
    soil,
    analysis,
    created_at,
  } = item;

  const formatDate = (isoString) => {
    if (!isoString) return '--';
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoString;
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status?.toUpperCase()) {
      case 'IRRIGATION_REQUIRED':
      case 'IRRIGATION REQUIRED':
        return 'status-required';
      case 'MONITOR':
        return 'status-monitor';
      default:
        return 'status-sufficient';
    }
  };

  const getPriorityBadgeClass = (prio) => {
    const p = prio?.toUpperCase() || 'LOW';
    if (p === 'HIGH') return 'prio-high';
    if (p === 'MEDIUM') return 'prio-medium';
    return 'prio-low';
  };

  const handleDeleteClick = async (e) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete analysis #${id} for ${crop_type}?`)) {
      setIsDeleting(true);
      try {
        await onDelete(id);
      } finally {
        setIsDeleting(false);
      }
    }
  };

  return (
    <div className="history-item-card" onClick={() => onViewDetails(item)}>
      <div className="history-card-header">
        <div className="crop-date-group">
          <span className="history-crop-badge">{crop_type}</span>
          <span className="history-date">🕒 {formatDate(created_at)}</span>
        </div>
        <div className="history-actions">
          <button
            type="button"
            className="btn-delete"
            onClick={handleDeleteClick}
            disabled={isDeleting}
            title="Delete this analysis record"
          >
            {isDeleting ? 'Deleting...' : '🗑️'}
          </button>
        </div>
      </div>

      <div className="history-metrics-row">
        <div className="history-sub-metric">
          <span className="sub-label">Location</span>
          <span className="sub-val">
            ({location?.latitude?.toFixed(2)}, {location?.longitude?.toFixed(2)})
          </span>
        </div>

        <div className="history-sub-metric">
          <span className="sub-label">Soil Moisture</span>
          <span className="sub-val">{soil?.current_soil_moisture}%</span>
        </div>

        <div className="history-sub-metric">
          <span className="sub-label">Air Temp</span>
          <span className="sub-val">{weather?.temperature}°C</span>
        </div>
      </div>

      <div className="history-card-footer">
        <span className={`history-status-badge ${getStatusBadgeClass(analysis?.status)}`}>
          {analysis?.status?.replace(/_/g, ' ')}
        </span>
        <span className={`priority-tag ${getPriorityBadgeClass(analysis?.priority)}`}>
          {analysis?.priority} Priority
        </span>
        <button type="button" className="btn-view-details" onClick={() => onViewDetails(item)}>
          View Details &rarr;
        </button>
      </div>
    </div>
  );
}

AnalysisHistoryCard.propTypes = {
  item: PropTypes.shape({
    id: PropTypes.number.isRequired,
    crop_type: PropTypes.string.isRequired,
    location: PropTypes.shape({
      latitude: PropTypes.number,
      longitude: PropTypes.number,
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
    created_at: PropTypes.string,
  }).isRequired,
  onViewDetails: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};

export default AnalysisHistoryCard;
