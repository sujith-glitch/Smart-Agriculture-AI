import { useState } from 'react';
import PropTypes from 'prop-types';

const CROP_OPTIONS = ['Rice', 'Tomato', 'Maize', 'Cotton', 'Wheat'];

const DEFAULT_REAL_WEATHER_VALUES = {
  crop_type: 'Tomato',
  latitude: '11.6643',
  longitude: '78.1460',
  current_soil_moisture: '35',
  soil_ph: '6.5',
  soil_temperature: '30',
};

export function RealWeatherForm({ onSubmit, isLoading }) {
  const [formData, setFormData] = useState(DEFAULT_REAL_WEATHER_VALUES);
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

    const lat = parseFloat(formData.latitude);
    if (isNaN(lat) || lat < -90 || lat > 90) {
      return 'Latitude must be between -90 and 90 degrees.';
    }

    const lon = parseFloat(formData.longitude);
    if (isNaN(lon) || lon < -180 || lon > 180) {
      return 'Longitude must be between -180 and 180 degrees.';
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
      latitude: parseFloat(formData.latitude),
      longitude: parseFloat(formData.longitude),
      current_soil_moisture: parseFloat(formData.current_soil_moisture),
      soil_ph: parseFloat(formData.soil_ph),
      soil_temperature: parseFloat(formData.soil_temperature),
    });
  };

  const handleReset = () => {
    setFormData(DEFAULT_REAL_WEATHER_VALUES);
    setValidationError('');
  };

  return (
    <div className="card input-card">
      <div className="card-header">
        <h3 className="card-title">
          <span className="title-icon">🛰️</span> AI Field Analysis
        </h3>
        <button type="button" className="btn-reset" onClick={handleReset} title="Reset to default location">
          🔄 Reset Defaults
        </button>
      </div>

      <p className="card-subtitle-text">
        Fetches live satellite & weather station metrics for your location and combines farmer-provided soil data.
      </p>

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
            <label htmlFor="latitude" className="form-label">
              Latitude (°)
            </label>
            <input
              type="number"
              id="latitude"
              name="latitude"
              step="0.0001"
              value={formData.latitude}
              onChange={handleChange}
              placeholder="e.g. 11.6643"
              className="form-input"
              disabled={isLoading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="longitude" className="form-label">
              Longitude (°)
            </label>
            <input
              type="number"
              id="longitude"
              name="longitude"
              step="0.0001"
              value={formData.longitude}
              onChange={handleChange}
              placeholder="e.g. 78.1460"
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

          <div className="form-group full-width">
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
                Fetching weather & analyzing...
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

RealWeatherForm.propTypes = {
  onSubmit: PropTypes.func.isRequired,
  isLoading: PropTypes.bool,
};

export default RealWeatherForm;
