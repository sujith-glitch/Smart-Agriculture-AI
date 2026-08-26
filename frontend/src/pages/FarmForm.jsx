import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { createFarm, updateFarm, getFarm } from '../services/api';

const SOIL_TYPES = ['Loamy', 'Clay', 'Sandy', 'Silty', 'Peaty', 'Chalky', 'Black Soil', 'Red Soil', 'Alluvial'];
const FARMING_METHODS = ['Organic', 'Conventional', 'Mixed', 'Natural Farming', 'Hydroponic', 'Permaculture'];

const EMPTY_FORM = {
  name: '',
  location: '',
  district: '',
  state: '',
  country: '',
  size: '',
  soil_type: '',
  farming_method: '',
  description: '',
};

export function FarmForm({ farmId, onNavigate }) {
  const isEditMode = Boolean(farmId);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [isLoading, setIsLoading] = useState(isEditMode);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    if (!isEditMode) return undefined;
    getFarm(farmId)
      .then((farm) => {
        if (cancelled) return;
        setFormData({
          name: farm.name || '',
          location: farm.location || '',
          district: farm.district || '',
          state: farm.state || '',
          country: farm.country || '',
          size: farm.size ?? '',
          soil_type: farm.soil_type || '',
          farming_method: farm.farming_method || '',
          description: farm.description || '',
        });
      })
      .catch((err) => setError(err.message || 'Could not load farm details.'))
      .finally(() => !cancelled && setIsLoading(false));
    return () => { cancelled = true; };
  }, [farmId, isEditMode]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError('');
  };

  const validate = () => {
    if (!formData.name.trim()) return 'Please give your farm a name.';
    if (formData.size !== '' && (isNaN(Number(formData.size)) || Number(formData.size) <= 0)) {
      return 'Farm size must be a positive number.';
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSaving(true);
    setError('');
    try {
      const payload = {
        name: formData.name.trim(),
        location: formData.location.trim() || null,
        district: formData.district.trim() || null,
        state: formData.state.trim() || null,
        country: formData.country.trim() || null,
        size: formData.size === '' ? null : Number(formData.size),
        soil_type: formData.soil_type || null,
        farming_method: formData.farming_method || null,
        description: formData.description.trim() || null,
      };

      if (isEditMode) {
        await updateFarm(farmId, payload);
      } else {
        await createFarm(payload);
      }
      onNavigate('my-farm');
    } catch (err) {
      console.error('Farm save failed:', err);
      setError(err.message || 'Could not save your farm. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container center-loading">
        <div className="card loading-skeleton">
          <div className="spinner-large"></div>
          <p className="loading-text">Loading farm details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container page-container">
      <div className="page-header-row">
        <h2 className="page-title">{isEditMode ? '✏️ Edit Farm' : '➕ Add Farm'}</h2>
      </div>

      <div className="card form-card">
        <p className="card-subtitle-text">
          Just tell us about your land in simple terms — no technical details or coordinates needed.
        </p>

        {error && (
          <div className="alert-box error" role="alert">
            <span className="alert-icon">⚠️</span> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="analysis-form">
          <div className="form-group full-width">
            <label htmlFor="name" className="form-label">Farm Name <span className="required-star">*</span></label>
            <input
              type="text" id="name" name="name" value={formData.name}
              onChange={handleChange} placeholder="e.g. Green Valley Farm"
              className="form-input" maxLength={255} disabled={isSaving}
            />
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="location" className="form-label">Farm Location</label>
              <input
                type="text" id="location" name="location" value={formData.location}
                onChange={handleChange} placeholder="e.g. Village / Town"
                className="form-input" maxLength={255} disabled={isSaving}
              />
            </div>
            <div className="form-group">
              <label htmlFor="district" className="form-label">District</label>
              <input
                type="text" id="district" name="district" value={formData.district}
                onChange={handleChange} placeholder="e.g. Salem"
                className="form-input" maxLength={255} disabled={isSaving}
              />
            </div>
            <div className="form-group">
              <label htmlFor="state" className="form-label">State</label>
              <input
                type="text" id="state" name="state" value={formData.state}
                onChange={handleChange} placeholder="e.g. Tamil Nadu"
                className="form-input" maxLength={255} disabled={isSaving}
              />
            </div>
            <div className="form-group">
              <label htmlFor="country" className="form-label">Country</label>
              <input
                type="text" id="country" name="country" value={formData.country}
                onChange={handleChange} placeholder="e.g. India"
                className="form-input" maxLength={255} disabled={isSaving}
              />
            </div>
            <div className="form-group">
              <label htmlFor="size" className="form-label">Farm Size (acres)</label>
              <input
                type="number" id="size" name="size" step="0.1" min="0"
                value={formData.size} onChange={handleChange}
                placeholder="e.g. 12.5" className="form-input" disabled={isSaving}
              />
            </div>
            <div className="form-group">
              <label htmlFor="soil_type" className="form-label">Soil Type</label>
              <input
                type="text" id="soil_type" name="soil_type" list="soil-type-options"
                value={formData.soil_type} onChange={handleChange}
                placeholder="e.g. Loamy" className="form-input" maxLength={100} disabled={isSaving}
              />
              <datalist id="soil-type-options">
                {SOIL_TYPES.map((t) => <option key={t} value={t} />)}
              </datalist>
            </div>
            <div className="form-group">
              <label htmlFor="farming_method" className="form-label">Farming Method</label>
              <input
                type="text" id="farming_method" name="farming_method" list="farming-method-options"
                value={formData.farming_method} onChange={handleChange}
                placeholder="e.g. Organic" className="form-input" maxLength={100} disabled={isSaving}
              />
              <datalist id="farming-method-options">
                {FARMING_METHODS.map((m) => <option key={m} value={m} />)}
              </datalist>
            </div>
          </div>

          <div className="form-group full-width">
            <label htmlFor="description" className="form-label">Description</label>
            <textarea
              id="description" name="description" rows={3}
              value={formData.description} onChange={handleChange}
              placeholder="Anything special about your farm? (optional)"
              className="form-input" maxLength={2000} disabled={isSaving}
            />
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={() => onNavigate('my-farm')} disabled={isSaving}>
              Cancel
            </button>
            <button type="submit" className="btn-analyze" disabled={isSaving}>
              {isSaving ? (
                <>
                  <span className="spinner"></span> Saving...
                </>
              ) : (
                <>
                  <span className="btn-icon">💾</span> {isEditMode ? 'Save Changes' : 'Create Farm'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      <footer className="footer">Smart Agriculture AI Platform &copy; 2026</footer>
    </div>
  );
}

FarmForm.propTypes = {
  farmId: PropTypes.number,
  onNavigate: PropTypes.func.isRequired,
};

export default FarmForm;
