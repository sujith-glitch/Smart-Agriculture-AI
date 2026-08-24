import { useState } from 'react';
import PropTypes from 'prop-types';

const CROP_OPTIONS = ['Rice', 'Tomato', 'Maize', 'Cotton', 'Wheat'];

const DEFAULT_FORM_VALUES = {
  crop_type: 'Tomato',
  temperature: '32',
  humidity: '60',
  rainfall: '0',
  current_soil_moisture: '35',
  soil_ph: '6.5',
  soil_temperature: '30',
};

export function FieldInputForm({ onSubmit, isLoading }) {
  const [formData, setFormData] = useState(DEFAULT_FORM_VALUES);
  const [validationError, setValidationError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setValidationError('');
  };

  const validate = () => {
    if (!formData.crop_type) {
      return 'Please select a crop type.';
    }

    const temp = parseFloat(formData.temperature);
    if (isNaN(temp) || temp < -50 || temp > 70) {
      return 'Temperature must be between -50°C and 70°C.';
    }

    const hum = parseFloat(formData.humidity);
    if (isNaN(hum) || hum < 0 || hum > 100) {
      return 'Humidity must be between 0% and 100%.';
    }

    const rain = parseFloat(formData.rainfall);
    if (isNaN(rain) || rain < 0) {
      return 'Rainfall must be 0 mm or greater.';
    }

    const moisture = parseFloat(formData.current_soil_moisture);
    if (isNaN(moisture) || moisture < 0 || moisture > 100) {
      return 'Current Soil Moisture must be between 0% and 100%.';
    }

    const ph = parseFloat(formData.soil_ph);
    if (isNaN(ph) || ph < 0 || ph > 14) {
      return 'Soil pH must be between 0 and 14.';
    }

    const soilTemp = parseFloat(formData.soil_temperature);
    if (isNaN(soilTemp) || soilTemp < -50 || soilTemp > 70) {
      return 'Soil Temperature must be between -50°C and 70°C.';
    }

    return null;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const error = validate();
    if (error) {
      setValidationError(error);
      return;
    }

    setValidationError('');
    onSubmit({
      crop_type: formData.crop_type,
      temperature: parseFloat(formData.temperature),
      humidity: parseFloat(formData.humidity),
      rainfall: parseFloat(formData.rainfall),
      current_soil_moisture: parseFloat(formData.current_soil_moisture),
      soil_ph: parseFloat(formData.soil_ph),
      soil_temperature: parseFloat(formData.soil_temperature),
    });
  };

  const handleReset = () => {
    setFormData(DEFAULT_FORM_VALUES);
    setValidationError('');
  };

  return (
    <div className="card input-card">
      <div className="card-header">
        <h3 className="card-title">
          <span className="title-icon">🌾</span> AI Field Analysis
        </h3>
        <button type="button" className="btn-reset" onClick={handleReset} title="Reset to default values">
          🔄 Reset Defaults
        </button>
      </div>

      {validationError && (
        <div className="alert-box error" role="alert">
          <span className="alert-icon">⚠️</span> {validationError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="analysis-form">
        <div className="form-group full-width">
          <label htmlFor="crop_type" className="form-label">
            Crop Type <span className="required-star">*</span>
          </label>
          <div className="select-wrapper">
            <select
              id="crop_type"
              name="crop_type"
              value={formData.crop_type}
              onChange={handleChange}
              className="form-select"
              disabled={isLoading}
            >
              {CROP_OPTIONS.map((crop) => (
                <option key={crop} value={crop}>
                  {crop}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="temperature" className="form-label">
              Air Temp (°C)
            </label>
            <input
              type="number"
              id="temperature"
              name="temperature"
              step="0.1"
              value={formData.temperature}
              onChange={handleChange}
              placeholder="e.g. 32"
              className="form-input"
              disabled={isLoading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="humidity" className="form-label">
              Humidity (%)
            </label>
            <input
              type="number"
              id="humidity"
              name="humidity"
              step="0.1"
              value={formData.humidity}
              onChange={handleChange}
              placeholder="e.g. 60"
              className="form-input"
              disabled={isLoading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="rainfall" className="form-label">
              Rainfall (mm)
            </label>
            <input
              type="number"
              id="rainfall"
              name="rainfall"
              step="0.1"
              value={formData.rainfall}
              onChange={handleChange}
              placeholder="e.g. 0"
              className="form-input"
              disabled={isLoading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="current_soil_moisture" className="form-label">
              Current Moisture (%)
            </label>
            <input
              type="number"
              id="current_soil_moisture"
              name="current_soil_moisture"
              step="0.1"
              value={formData.current_soil_moisture}
              onChange={handleChange}
              placeholder="e.g. 35"
              className="form-input"
              disabled={isLoading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="soil_ph" className="form-label">
              Soil pH
            </label>
            <input
              type="number"
              id="soil_ph"
              name="soil_ph"
              step="0.1"
              value={formData.soil_ph}
              onChange={handleChange}
              placeholder="e.g. 6.5"
              className="form-input"
              disabled={isLoading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="soil_temperature" className="form-label">
              Soil Temp (°C)
            </label>
            <input
              type="number"
              id="soil_temperature"
              name="soil_temperature"
              step="0.1"
              value={formData.soil_temperature}
              onChange={handleChange}
              placeholder="e.g. 30"
              className="form-input"
              disabled={isLoading}
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-analyze" disabled={isLoading}>
            {isLoading ? (
              <>
                <span className="spinner"></span>
                Analyzing field conditions...
              </>
            ) : (
              <>
                <span className="btn-icon">⚡</span> Analyze Field
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

FieldInputForm.propTypes = {
  onSubmit: PropTypes.func.ariaRequired,
  isLoading: PropTypes.bool,
};

export default FieldInputForm;
