import { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import { getCrop, deleteCrop } from '../services/api';

const HEALTH_STYLES = {
  'healthy': 'health-healthy',
  'needs attention': 'health-attention',
  'critical': 'health-critical',
};

function healthClass(status) {
  return HEALTH_STYLES[(status || '').toLowerCase()] || 'health-unknown';
}

export function CropDetail({ cropId, onNavigate }) {
  const [crop, setCrop] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCrop = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await getCrop(cropId);
      setCrop(data);
    } catch (err) {
      console.error('Failed to load crop:', err);
      setError(err.message || 'Could not load this crop.');
    } finally {
      setIsLoading(false);
    }
  }, [cropId]);

  useEffect(() => {
    loadCrop();
  }, [loadCrop]);

  const handleDelete = async () => {
    if (!window.confirm(`Remove ${crop?.name} from your farm?`)) return;
    try {
      await deleteCrop(crop.id);
      onNavigate('my-farm');
    } catch (err) {
      alert(err.message || 'Could not delete this crop.');
    }
  };

  if (isLoading) {
    return (
      <div className="container center-loading">
        <div className="card loading-skeleton">
          <div className="spinner-large"></div>
          <p className="loading-text">Loading crop details...</p>
        </div>
      </div>
    );
  }

  if (error || !crop) {
    return (
      <div className="container page-container">
        <div className="card empty-state-card">
          <div className="empty-icon">🥀</div>
          <h4>Crop not found</h4>
          <p>{error}</p>
          <button type="button" className="btn-analyze" onClick={() => onNavigate('my-farm')}>
            Back to My Farm
          </button>
        </div>
        <footer className="footer">Smart Agriculture AI Platform &copy; 2026</footer>
      </div>
    );
  }

  return (
    <div className="container page-container">
      <button type="button" className="btn-back" onClick={() => onNavigate('my-farm')}>
        ← Back to My Farm
      </button>

      <div className="card farm-overview-card">
        <div className="card-header">
          <h3 className="card-title"><span className="title-icon">🌱</span> Crop Details</h3>
          <span className={`health-pill ${healthClass(crop.health_status)}`}>
            {crop.health_status || 'Unknown'}
          </span>
        </div>

        <h4 className="farm-name">{crop.name}{crop.variety ? ` (${crop.variety})` : ''}</h4>

        <div className="farm-facts-grid">
          <div className="sub-metric">
            <span className="sub-label">Variety</span>
            <span className="sub-val">{crop.variety || '—'}</span>
          </div>
          <div className="sub-metric">
            <span className="sub-label">Growth Stage</span>
            <span className="sub-val">{crop.growth_stage || '—'}</span>
          </div>
          <div className="sub-metric">
            <span className="sub-label">Planting Date</span>
            <span className="sub-val">{crop.planting_date || '—'}</span>
          </div>
          <div className="sub-metric">
            <span className="sub-label">Expected Harvest</span>
            <span className="sub-val">{crop.expected_harvest_date || '—'}</span>
          </div>
        </div>

        {crop.notes && (
          <div className="detail-section reason-section">
            <h5 className="section-subtitle"><span className="subtitle-icon">📝</span> Notes</h5>
            <p className="reason-text">{crop.notes}</p>
          </div>
        )}

        <div className="form-actions detail-actions">
          <button
            type="button"
            className="btn-analyze"
            onClick={() => onNavigate('crop-form', { farmId: crop.farm_id, crop })}
          >
            ✏️ Edit Crop
          </button>
          <button type="button" className="btn-secondary danger" onClick={handleDelete}>
            🗑️ Delete Crop
          </button>
        </div>
      </div>

      <footer className="footer">Smart Agriculture AI Platform &copy; 2026</footer>
    </div>
  );
}

CropDetail.propTypes = {
  cropId: PropTypes.number.isRequired,
  onNavigate: PropTypes.func.isRequired,
};

export default CropDetail;
