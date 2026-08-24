import PropTypes from 'prop-types';

export function DashboardSummary({ summary, isLoading }) {
  if (isLoading) {
    return (
      <div className="summary-grid loading-skeleton">
        <div className="skeleton-line"></div>
      </div>
    );
  }

  const {
    total_analyses = 0,
    irrigation_required_count = 0,
    monitor_count = 0,
    no_irrigation_needed_count = 0,
    high_priority_count = 0,
  } = summary || {};

  return (
    <div className="summary-grid">
      <div className="summary-card total">
        <div className="summary-icon">📊</div>
        <div className="summary-data">
          <span className="summary-value">{total_analyses}</span>
          <span className="summary-label">Total Analyses</span>
        </div>
      </div>

      <div className="summary-card required">
        <div className="summary-icon">🚨</div>
        <div className="summary-data">
          <span className="summary-value">{irrigation_required_count}</span>
          <span className="summary-label">Irrigation Required</span>
        </div>
      </div>

      <div className="summary-card monitor">
        <div className="summary-icon">👁️</div>
        <div className="summary-data">
          <span className="summary-value">{monitor_count}</span>
          <span className="summary-label">Monitor Closely</span>
        </div>
      </div>

      <div className="summary-card sufficient">
        <div className="summary-icon">✅</div>
        <div className="summary-data">
          <span className="summary-value">{no_irrigation_needed_count}</span>
          <span className="summary-label">No Irrigation Needed</span>
        </div>
      </div>

      <div className="summary-card high-prio">
        <div className="summary-icon">⚡</div>
        <div className="summary-data">
          <span className="summary-value">{high_priority_count}</span>
          <span className="summary-label">High Priority</span>
        </div>
      </div>
    </div>
  );
}

DashboardSummary.propTypes = {
  summary: PropTypes.shape({
    total_analyses: PropTypes.number,
    irrigation_required_count: PropTypes.number,
    monitor_count: PropTypes.number,
    no_irrigation_needed_count: PropTypes.number,
    high_priority_count: PropTypes.number,
    latest_analysis_timestamp: PropTypes.string,
  }),
  isLoading: PropTypes.bool,
};

export default DashboardSummary;
