import { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import {
  getFarms,
  getFarmCrops,
  deleteCrop,
} from '../services/api';

const HEALTH_STYLES = {
  'healthy': 'health-healthy',
  'needs attention': 'health-attention',
  'critical': 'health-critical',
};

function healthClass(status) {
  return HEALTH_STYLES[(status || '').toLowerCase()] || 'health-unknown';
}

export function MyFarm({ onNavigate }) {
  const [farm, setFarm] = useState(null);
  const [crops, setCrops] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingCropId, setDeletingCropId] = useState(null);

  const loadFarmData = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const farms = await getFarms();
      if (!farms || farms.length === 0) {
        setFarm(null);
        setCrops([]);
        setIsLoading(false);
        return;
      }
      const primaryFarm = farms[0];
      const farmCrops = await getFarmCrops(primaryFarm.id);
      setFarm(primaryFarm);
      setCrops(farmCrops || []);
    } catch (err) {
      console.error('Failed to load farm data:', err);
      setError(err.message || 'Unable to load your farm.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFarmData();
  }, [loadFarmData]);

  const handleViewCrop = (crop) => {
    onNavigate('crop-detail', { cropId: crop.id });
  };

  const handleEditCrop = (crop) => {
    onNavigate('crop-form', { farmId: crop.farm_id, crop });
  };

  const handleDeleteCrop = async (crop) => {
    if (!window.confirm(`Remove ${crop.name} from your farm?`)) return;
    setDeletingCropId(crop.id);
    try {
      await deleteCrop(crop.id);
      setCrops((prev) => prev.filter((c) => c.id !== crop.id));
    } catch (err) {
      alert(err.message || 'Could not delete crop.');
    } finally {
      setDeletingCropId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="container center-loading">
        <div className="card loading-skeleton">
          <div className="spinner-large"></div>
          <p className="loading-text">Loading your farm...</p>
        </div>
      </div>
    );
  }

  // Empty state: farmer has not created a farm yet
  if (!farm) {
    return (
      <div className="container page-container">
        <div className="page-header-row">
          <h2 className="page-title">🌾 My Farm</h2>
        </div>
        {error && (
          <div className="alert-box error" role="alert"><span className="alert-icon">⚠️</span> {error}</div>
        )}
        <div className="card empty-state-card">
          <div className="empty-icon">🚜</div>
          <h3>Welcome! Set up your farm</h3>
          <p>
            Add your farm details and start tracking crops, growth stages, harvest dates
            and crop health — all in one place.
          </p>
          <button type="button" className="btn-analyze" onClick={() => onNavigate('farm-form')}>
            <span className="btn-icon">➕</span> Create My Farm
          </button>
        </div>
        <footer className="footer">Smart Agriculture AI Platform &copy; 2026</footer>
      </div>
    );
  }

  return (
    <div className="container page-container">
      <div className="page-header-row">
        <h2 className="page-title">🌾 My Farm</h2>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => onNavigate('crop-form', { farmId: farm.id })}
        >
          ➕ Add Crop
        </button>
      </div>

      {error && (
        <div className="alert-box error" role="alert"><span className="alert-icon">⚠️</span> {error}</div>
      )}

      {/* FARM OVERVIEW */}
      <section className="card farm-overview-card">
        <div className="card-header">
          <h3 className="card-title"><span className="title-icon">🏡</span> Farm Overview</h3>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => onNavigate('farm-form', { farmId: farm.id })}
          >
            ✏️ Edit Farm
          </button>
        </div>

        <h4 className="farm-name">{farm.name}</h4>
        <p className="farm-location-line">
          📍 {[farm.location, farm.district, farm.state, farm.country].filter(Boolean).join(', ') || 'Location not set'}
        </p>
        {farm.description && <p className="farm-description">{farm.description}</p>}

        <div className="farm-facts-grid">
          <div className="sub-metric">
            <span className="sub-label">Farm Size</span>
            <span className="sub-val">{farm.size != null ? `${farm.size} acres` : '—'}</span>
          </div>
          <div className="sub-metric">
            <span className="sub-label">Soil Type</span>
            <span className="sub-val">{farm.soil_type || '—'}</span>
          </div>
          <div className="sub-metric">
            <span className="sub-label">Farming Method</span>
            <span className="sub-val">{farm.farming_method || '—'}</span>
          </div>
          <div className="sub-metric">
            <span className="sub-label">Total Crops</span>
            <span className="sub-val">{crops.length}</span>
          </div>
        </div>
      </section>

      {/* MY CROPS */}
      <section className="my-crops-section">
        <h3 className="section-heading">🌱 My Crops</h3>

        {crops.length === 0 ? (
          <div className="card empty-state-card small">
            <div className="empty-icon">🌱</div>
            <h4>No crops yet</h4>
            <p>Add your first crop to start tracking its growth and health.</p>
            <button
              type="button"
              className="btn-analyze"
              onClick={() => onNavigate('crop-form', { farmId: farm.id })}
            >
              <span className="btn-icon">➕</span> Add Crop
            </button>
          </div>
        ) : (
          <div className="crops-grid">
            {crops.map((crop) => (
              <div key={crop.id} className="card crop-card">
                <div className="crop-card-top">
                  <span className="crop-name-badge">{crop.name}</span>
                  <span className={`health-pill ${healthClass(crop.health_status)}`}>
                    {crop.health_status || 'Unknown'}
                  </span>
                </div>

                <dl className="crop-meta-list">
                  <div className="crop-meta-row">
                    <dt>Variety</dt>
                    <dd>{crop.variety || '—'}</dd>
                  </div>
                  <div className="crop-meta-row">
                    <dt>Growth Stage</dt>
                    <dd>{crop.growth_stage || '—'}</dd>
                  </div>
                  <div className="crop-meta-row">
                    <dt>Planting Date</dt>
                    <dd>{crop.planting_date || '—'}</dd>
                  </div>
                  <div className="crop-meta-row">
                    <dt>Expected Harvest</dt>
                    <dd>{crop.expected_harvest_date || '—'}</dd>
                  </div>
                </dl>

                <div className="crop-card-actions">
                  <button
                    type="button"
                    className="btn-analyze btn-sm"
                    onClick={() => handleViewCrop(crop)}
                  >
                    View Crop
                  </button>
                  <button type="button" className="btn-link" onClick={() => handleEditCrop(crop)}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn-delete"
                    title="Delete this crop"
                    disabled={deletingCropId === crop.id}
                    onClick={() => handleDeleteCrop(crop)}
                  >
                    {deletingCropId === crop.id ? '...' : '🗑️'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <footer className="footer">Smart Agriculture AI Platform &copy; 2026</footer>
    </div>
  );
}

MyFarm.propTypes = {
  onNavigate: PropTypes.func.isRequired,
};

export default MyFarm;
