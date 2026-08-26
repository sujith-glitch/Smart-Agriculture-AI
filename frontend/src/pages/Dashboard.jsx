import { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import HealthBadge from '../components/HealthStatus';
import UserProfile from '../components/UserProfile';
import DashboardSummary from '../components/DashboardSummary';
import FarmHomeCard from '../components/FarmHomeCard';
import RealWeatherForm from '../components/RealWeatherForm';
import FieldAnalysisResultCard from '../components/FieldAnalysisResultCard';
import FieldInputForm from '../components/FieldInputForm';
import AIResultCard from '../components/AIResultCard';
import AnalysisHistory from '../components/AnalysisHistory';
import Disclaimer from '../components/Disclaimer';
import {
  checkHealth,
  getFieldAnalysis,
  getIrrigationRecommendation,
  getDashboardSummary,
  getDashboardHome,
  getAnalysisHistory,
  deleteAnalysis,
} from '../services/api';

export function Dashboard({ user, onLogout, onNavigate }) {
  const [isBackendOnline, setIsBackendOnline] = useState(false);
  const [isHealthLoading, setIsHealthLoading] = useState(true);

  // Tab mode: 'field_analysis' (Phase 8 Real Weather + Save) vs 'manual_input' (Phase 6 Custom ML)
  const [activeTab, setActiveTab] = useState('field_analysis');

  // Summary state
  const [summaryData, setSummaryData] = useState(null);
  const [isSummaryLoading, setIsSummaryLoading] = useState(true);

  // Farm/Crop home overview state (Phase 2)
  const [homeData, setHomeData] = useState(null);
  const [isHomeLoading, setIsHomeLoading] = useState(true);

  // History state
  const [historyData, setHistoryData] = useState([]);
  const [isHistoryLoading, setIsHistoryLoading] = useState(true);

  // Real Weather Analysis state
  const [fieldResult, setFieldResult] = useState(null);
  const [isFieldAnalyzing, setIsFieldAnalyzing] = useState(false);
  const [fieldError, setFieldError] = useState(null);

  // Custom ML Analysis state
  const [manualResult, setManualResult] = useState(null);
  const [isManualAnalyzing, setIsManualAnalyzing] = useState(false);
  const [manualError, setManualError] = useState(null);

  // Verify backend health
  const verifyHealth = useCallback(async () => {
    setIsHealthLoading(true);
    try {
      const data = await checkHealth();
      setIsBackendOnline(data && data.status === 'ok');
    } catch {
      setIsBackendOnline(false);
    } finally {
      setIsHealthLoading(false);
    }
  }, []);

  // Fetch summary, farm/crop overview and history
  const fetchDashboardData = useCallback(async () => {
    setIsSummaryLoading(true);
    setIsHomeLoading(true);
    setIsHistoryLoading(true);
    try {
      const [sum, home, hist] = await Promise.all([
        getDashboardSummary(),
        getDashboardHome().catch((err) => {
          console.warn('Farm overview unavailable:', err.message);
          return null;
        }),
        getAnalysisHistory(50, 0),
      ]);
      setSummaryData(sum);
      setHomeData(home);
      setHistoryData(hist);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
      if (err.isAuthError) {
        onLogout();
      }
    } finally {
      setIsSummaryLoading(false);
      setIsHomeLoading(false);
      setIsHistoryLoading(false);
    }
  }, [onLogout]);

  useEffect(() => {
    verifyHealth();
    fetchDashboardData();
  }, [verifyHealth, fetchDashboardData]);

  // Handle Real Weather AI Field Analysis
  const handleRealWeatherAnalysis = async (formData) => {
    setIsFieldAnalyzing(true);
    setFieldError(null);
    try {
      const result = await getFieldAnalysis(formData);
      setFieldResult(result);
      // Refresh summary & history after successful analysis
      await fetchDashboardData();
    } catch (err) {
      console.error('Field analysis error:', err);
      if (err.isAuthError) {
        onLogout();
        return;
      }
      setFieldError(err.message || 'Field analysis failed. Check backend connection.');
      setFieldResult(null);
    } finally {
      setIsFieldAnalyzing(false);
    }
  };

  // Handle Custom Parameter Recommendation
  const handleManualAnalysis = async (formData) => {
    setIsManualAnalyzing(true);
    setManualError(null);
    try {
      const result = await getIrrigationRecommendation(formData);
      setManualResult(result);
    } catch (err) {
      console.error('Manual analysis error:', err);
      if (err.isAuthError) {
        onLogout();
        return;
      }
      setManualError(err.message || 'Irrigation recommendation failed.');
      setManualResult(null);
    } finally {
      setIsManualAnalyzing(false);
    }
  };

  // Handle History Deletion
  const handleDeleteHistory = async (analysisId) => {
    try {
      await deleteAnalysis(analysisId);
      // Refresh summary & history list
      await fetchDashboardData();
    } catch (err) {
      console.error('Failed to delete history record:', err);
      alert(err.message || 'Unable to delete analysis record.');
    }
  };

  // FarmHomeCard navigation: "Ask AI" jumps to the AI analysis section;
  // everything else routes through the app shell navigator.
  const handleHomeNavigate = useCallback((view, params = {}) => {
    if (view === 'dashboard' && params.askAi) {
      setActiveTab('field_analysis');
      requestAnimationFrame(() => {
        document.getElementById('analysis-section')?.scrollIntoView({ behavior: 'smooth' });
      });
      return;
    }
    if (onNavigate) onNavigate(view, params);
  }, [onNavigate]);

  return (
    <div className="container">
      {/* HEADER */}
      <header className="header">
        <div className="logo-group">
          <div className="logo-icon">🌱</div>
          <div>
            <h1 className="logo-title">Smart Agriculture AI Platform</h1>
          </div>
        </div>
        <div className="header-right">
          <HealthBadge isOnline={isBackendOnline} isLoading={isHealthLoading} />
          <UserProfile user={user} onLogout={onLogout} />
        </div>
      </header>

      {/* HERO & SUMMARY */}
      <section className="hero">
        <h2 className="hero-title">Smart Agriculture AI Dashboard</h2>
        <p className="hero-subtitle">
          Welcome back, <strong>{user?.full_name || user?.email}</strong>. View live weather field analytics, persistent history, and explainable irrigation decision support.
        </p>

        {/* Farm & Crop Overview (Phase 2) */}
        <FarmHomeCard home={homeData} isLoading={isHomeLoading} onNavigate={handleHomeNavigate} />

        {/* Dashboard Summary Statistics */}
        <DashboardSummary summary={summaryData} isLoading={isSummaryLoading} />

        {/* TAB MODE NAVIGATION */}
        <div className="tab-navigation">
          <button
            type="button"
            className={`tab-button ${activeTab === 'field_analysis' ? 'active' : ''}`}
            onClick={() => setActiveTab('field_analysis')}
          >
            <span className="tab-icon">🛰️</span> AI Field Analysis (Real Weather)
          </button>
          <button
            type="button"
            className={`tab-button ${activeTab === 'manual_input' ? 'active' : ''}`}
            onClick={() => setActiveTab('manual_input')}
          >
            <span className="tab-icon">⚙️</span> Custom Parameter Recommendation
          </button>
        </div>
      </section>

      {/* MAIN ANALYSIS SECTION GRID */}
      <main className="dashboard-grid" id="analysis-section">
        {activeTab === 'field_analysis' ? (
          <>
            <RealWeatherForm onSubmit={handleRealWeatherAnalysis} isLoading={isFieldAnalyzing} />
            <FieldAnalysisResultCard
              result={fieldResult}
              error={fieldError}
              isLoading={isFieldAnalyzing}
            />
          </>
        ) : (
          <>
            <FieldInputForm onSubmit={handleManualAnalysis} isLoading={isManualAnalyzing} />
            <AIResultCard
              result={manualResult}
              error={manualError}
              isLoading={isManualAnalyzing}
            />
          </>
        )}
      </main>

      {/* ANALYSIS HISTORY SECTION */}
      <section className="history-wrapper">
        <AnalysisHistory
          history={historyData}
          isLoading={isHistoryLoading}
          onDelete={handleDeleteHistory}
          onRefresh={fetchDashboardData}
        />
      </section>

      {/* DISCLAIMER & FOOTER */}
      <Disclaimer />

      <footer className="footer">
        Smart Agriculture AI Platform &copy; 2026 — Phase 10 Farmer Dashboard & Analysis History
      </footer>
    </div>
  );
}

Dashboard.propTypes = {
  user: PropTypes.object.isRequired,
  onLogout: PropTypes.func.isRequired,
  onNavigate: PropTypes.func,
};

export default Dashboard;
