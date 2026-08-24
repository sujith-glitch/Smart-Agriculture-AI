import { useState } from 'react';
import PropTypes from 'prop-types';
import AnalysisHistoryCard from './AnalysisHistoryCard';

export function AnalysisHistory({ history, isLoading, onDelete, onRefresh }) {
  const [selectedRecord, setSelectedRecord] = useState(null);

  if (isLoading) {
    return (
      <div className="card history-section loading-skeleton">
        <div className="spinner-large"></div>
        <p className="loading-text">Loading previous field analysis records...</p>
      </div>
    );
  }

  return (
    <div className="card history-section">
      <div className="card-header">
        <h3 className="card-title">
          <span className="title-icon">📜</span> Recent Field Analyses
        </h3>
        <button type="button" className="btn-reset" onClick={onRefresh} title="Refresh analysis history">
          🔄 Refresh History
        </button>
      </div>

      {!history || history.length === 0 ? (
        <div className="empty-state">
          <div className="empty-content">
            <div className="empty-icon">🌱</div>
            <h4>No Field Analyses Saved Yet</h4>
            <p>
              Perform an <strong>AI Field Analysis</strong> above to automatically record real-time weather, soil metrics, and irrigation recommendations.
            </p>
          </div>
        </div>
      ) : (
        <div className="history-list">
          {history.map((item) => (
            <AnalysisHistoryCard
              key={item.id}
              item={item}
              onViewDetails={(record) => setSelectedRecord(record)}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}

      {/* DETAIL MODAL */}
      {selectedRecord && (
        <div className="modal-overlay" onClick={() => setSelectedRecord(null)}>
          <div className="modal-content card" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <h3 className="card-title">
                <span className="title-icon">🌾</span> Analysis #{selectedRecord.id} — {selectedRecord.crop_type}
              </h3>
              <button type="button" className="btn-close-modal" onClick={() => setSelectedRecord(null)}>
                ✕
              </button>
            </div>

            <div className="results-grid">
              <div className="recommendation-banner status-sufficient">
                <div className="banner-top">
                  <span className="rec-icon">📋</span>
                  <div className="rec-text-group">
                    <span className="rec-subtitle">Historic Recommendation</span>
                    <h4 className="rec-status-title">
                      {selectedRecord.analysis?.status?.replace(/_/g, ' ')}
                    </h4>
                  </div>
                  <span className="priority-tag prio-high">
                    {selectedRecord.analysis?.priority} Priority
                  </span>
                </div>
              </div>

              {/* Weather & Soil details */}
              <div className="detail-section weather-section">
                <h5 className="section-subtitle">
                  <span className="subtitle-icon">🌤️</span> Recorded Weather Metrics
                </h5>
                <div className="weather-grid">
                  <div className="sub-metric">
                    <span className="sub-label">Air Temp</span>
                    <span className="sub-val">{selectedRecord.weather?.temperature}°C</span>
                  </div>
                  <div className="sub-metric">
                    <span className="sub-label">Humidity</span>
                    <span className="sub-val">{selectedRecord.weather?.humidity}%</span>
                  </div>
                  <div className="sub-metric">
                    <span className="sub-label">Precipitation</span>
                    <span className="sub-val">{selectedRecord.weather?.precipitation} mm</span>
                  </div>
                  <div className="sub-metric">
                    <span className="sub-label">Wind Speed</span>
                    <span className="sub-val">{selectedRecord.weather?.wind_speed} km/h</span>
                  </div>
                </div>
              </div>

              <div className="detail-section soil-section">
                <h5 className="section-subtitle">
                  <span className="subtitle-icon">🌱</span> Recorded Soil Conditions
                </h5>
                <div className="weather-grid">
                  <div className="sub-metric">
                    <span className="sub-label">Soil Moisture</span>
                    <span className="sub-val">{selectedRecord.soil?.current_soil_moisture}%</span>
                  </div>
                  <div className="sub-metric">
                    <span className="sub-label">Soil pH</span>
                    <span className="sub-val">{selectedRecord.soil?.soil_ph}</span>
                  </div>
                  <div className="sub-metric">
                    <span className="sub-label">Soil Temp</span>
                    <span className="sub-val">{selectedRecord.soil?.soil_temperature}°C</span>
                  </div>
                </div>
              </div>

              {/* Rationale & Factors */}
              {selectedRecord.analysis?.reason && (
                <div className="detail-section reason-section">
                  <h5 className="section-subtitle">
                    <span className="subtitle-icon">💡</span> Primary Rationale
                  </h5>
                  <p className="reason-text">{selectedRecord.analysis.reason}</p>
                </div>
              )}

              {selectedRecord.analysis?.factors && selectedRecord.analysis.factors.length > 0 && (
                <div className="detail-section factors-section">
                  <h5 className="section-subtitle">
                    <span className="subtitle-icon">📈</span> Key Influencing Factors
                  </h5>
                  <ul className="factors-list">
                    {selectedRecord.analysis.factors.map((factor, index) => (
                      <li key={index} className="factor-item">
                        <span className="factor-bullet">•</span>
                        <span>{factor}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="modal-actions">
              <button type="button" className="btn-secondary" onClick={() => setSelectedRecord(null)}>
                Close Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

AnalysisHistory.propTypes = {
  history: PropTypes.arrayOf(PropTypes.object),
  isLoading: PropTypes.bool,
  onDelete: PropTypes.func.isRequired,
  onRefresh: PropTypes.func.isRequired,
};

export default AnalysisHistory;
