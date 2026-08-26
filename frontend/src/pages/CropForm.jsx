import { useState } from 'react';
import PropTypes from 'prop-types';
import { createCrop, updateCrop } from '../services/api';

const CROP_NAME_SUGGESTIONS = ['Rice', 'Tomato', 'Maize', 'Cotton', 'Wheat', 'Chili', 'Onion', 'Sugarcane', 'Groundnut', 'Millet'];
const GROWTH_STAGES = ['Seedling', 'Vegetative', 'Flowering', 'Fruiting', 'Maturity'];
const HEALTH_STATUSES = ['Healthy', 'Needs Attention', 'Critical'];

export function CropForm({ farmId, crop, onNavigate }) {
  const isEditMode = Boolean(crop);
  const [formData, setFormData] = useState({
    name: crop?.name || '',
    variety: crop?.variety || '',
    planting_date: crop?.planting_date || '',
    expected_harvest_date: crop?.expected_harvest_date || '',
    growth_stage: crop?.growth_stage || '',
    health_status: crop?.health_status || '',
    notes: crop?.notes || '',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError('');
  };

  const validate = () => {
    if (!formData.name.trim()) return 'Please give your crop a name.';
    if (formData.planting_date && formData.expected_harvest_date &&
        formData.expected_harvest_date < formData.planting_date) {
      return 'Expected harvest date cannot be before the planting date.';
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
        variety: formData.variety.trim() || null,
        planting_date: formData.planting_date || null,
        expected_harvest_date: formData.expected_harvest_date || null,
        growth_stage: formData.growth_stage || null,
        health_status: formData.health_status || null,
        notes: formData.notes.trim() || null,
      };

      if (isEditMode) {
        await updateCrop(crop.id, payload);
      } else {
        await createCrop(farmId, payload);
      }
      onNavigate('my-farm');
    } catch (err) {
      console.error('Crop save failed:', err);
      setError(err.message || 'Could not save your crop. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="container page-container">
      <div className="page-header-row">
        <h2 className="page-title">{isEditMode ? '✏️ Edit Crop' : '➕ Add Crop'}</h2>
      </div>

      <div className="card form-card">
        <p className="card-subtitle-text">
          Only the crop name is required — fill in the rest whenever you are ready.
        </p>

        {error && (
          <div className="alert-box error" role="alert">
            <span className="alert-icon">⚠️</span> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="analysis-form">
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="name" className="form-label">Crop Name <span className="required-star">*</span></label>
              <input
                type="text" id="name" name="name" list="crop-name-options"
                value={formData.name} onChange={handleChange}
                placeholder="e.g. Tomato" className="form-input"
                maxLength={255} disabled={isSaving}
              />
              <datalist id="crop-name-options">
                {CROP_NAME_SUGGESTIONS.map((c) => <option key={c} value={c} />)}
              </datalist>
            </div>
            <div className="form-group">
              <label htmlFor="variety" className="form-label">Variety</label>
              <input
                type="text" id="variety" name="variety" value={formData.variety}
                onChange={handleChange} placeholder="e.g. Roma"
                className="form-input" maxLength={255} disabled={isSaving}
              />
            </div>
            <div className="form-group">
              <label htmlFor="planting_date" className="form-label">Planting Date</label>
              <input
                type="date" id="planting_date" name="planting_date"
                value={formData.planting_date} onChange={handleChange}
                className="form-input" disabled={isSaving}
              />
            </div>
            <div className="form-group">
              <label htmlFor="expected_harvest_date" className="form-label">Expected Harvest Date</label>
              <input
                type="date" id="expected_harvest_date" name="expected_harvest_date"
                value={formData.expected_harvest_date} onChange={handleChange}
                className="form-input" disabled={isSaving}
              />
            </div>
            <div className="form-group">
              <label htmlFor="growth_stage" className="form-label">Growth Stage</label>
              <select
                id="growth_stage" name="growth_stage" value={formData.growth_stage}
                onChange={handleChange} className="form-select" disabled={isSaving}
              >
                <option value="">Select stage (optional)</option>
                {GROWTH_STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="health_status" className="form-label">Health Status</label>
              <select
                id="health_status" name="health_status" value={formData.health_status}
                onChange={handleChange} className="form-select" disabled={isSaving}
              >
                <option value="">Select status (optional)</option>
                {HEALTH_STATUSES.map((h) => <option key={h} value={h}>{h}</option>)}
              </select>
            </div>
          </div>

          <div className="form-group full-width">
            <label htmlFor="notes" className="form-label">Notes</label>
            <textarea
              id="notes" name="notes" rows={3} value={formData.notes}
              onChange={handleChange} placeholder="Observations, treatments, reminders... (optional)"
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
                  <span className="btn-icon">🌱</span> {isEditMode ? 'Save Changes' : 'Add Crop'}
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

CropForm.propTypes = {
  farmId: PropTypes.number,
  crop: PropTypes.object,
  onNavigate: PropTypes.func.isRequired,
};

export default CropForm;
