import { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import {
  MapPin,
  Ruler,
  FlaskConical,
  Cloud,
  Clock,
  Plus,
  ZoomIn,
  ZoomOut,
  Sparkles,
  Sliders,
  Satellite,
  AlertTriangle,
} from 'lucide-react';
import HealthBadge from '../components/HealthStatus';
import UserProfile from '../components/UserProfile';
import NPKLevelsCard from '../components/widgets/NPKLevelsCard';
import LostAreaIndexCard from '../components/widgets/LostAreaIndexCard';
import SoilMoistureCard from '../components/widgets/SoilMoistureCard';
import FarmerPersonaCard from '../components/widgets/FarmerPersonaCard';
import ChatWidget from '../components/widgets/ChatWidget';
import RealWeatherForm from '../components/RealWeatherForm';
import FieldInputForm from '../components/FieldInputForm';
import FieldAnalysisResultCard from '../components/FieldAnalysisResultCard';
import AIResultCard from '../components/AIResultCard';
import AnalysisHistory from '../components/AnalysisHistory';
import Disclaimer from '../components/Disclaimer';
import {
  checkHealth,
  getFieldAnalysis,
  getIrrigationRecommendation,
  getAnalysisHistory,
  deleteAnalysis,
} from '../services/api';

const CROPS = [
  { emoji: '🌽', name: 'Corn' },
  { emoji: '🥕', name: 'Carrot' },
  { emoji: '🥔', name: 'Potato' },
  { emoji: '🌾', name: 'Wheat' },
  { emoji: '🍅', name: 'Tomato' },
];

export function Dashboard({ user, onLogout, onNavigate }) {
  const [isBackendOnline, setIsBackendOnline] = useState(false);
  const [isHealthLoading, setIsHealthLoading] = useState(true);

  // AI Workspace (kept below the Harvesta widget grid)
  const [activeTab, setActiveTab] = useState('field_analysis');
  const [historyData, setHistoryData] = useState([]);
  const [isHistoryLoading, setIsHistoryLoading] = useState(true);
  const [fieldResult, setFieldResult] = useState(null);
  const [isFieldAnalyzing, setIsFieldAnalyzing] = useState(false);
  const [fieldError, setFieldError] = useState(null);
  const [manualResult, setManualResult] = useState(null);
  const [isManualAnalyzing, setIsManualAnalyzing] = useState(false);
  const [manualError, setManualError] = useState(null);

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

  const fetchHistory = useCallback(async () => {
    setIsHistoryLoading(true);
    try {
      const hist = await getAnalysisHistory(50, 0);
      setHistoryData(hist);
    } catch (err) {
      console.error('History load error:', err);
      if (err.isAuthError) onLogout();
      setHistoryData([]);
    } finally {
      setIsHistoryLoading(false);
    }
  }, [onLogout]);

  useEffect(() => {
    verifyHealth();
    fetchHistory();
  }, [verifyHealth, fetchHistory]);

  const handleRealWeatherAnalysis = async (formData) => {
    setIsFieldAnalyzing(true);
    setFieldError(null);
    try {
      const result = await getFieldAnalysis(formData);
      setFieldResult(result);
      await fetchHistory();
    } catch (err) {
      if (err.isAuthError) { onLogout(); return; }
      setFieldError(err.message || 'Field analysis failed.');
      setFieldResult(null);
    } finally {
      setIsFieldAnalyzing(false);
    }
  };

  const handleManualAnalysis = async (formData) => {
    setIsManualAnalyzing(true);
    setManualError(null);
    try {
      const result = await getIrrigationRecommendation(formData);
      setManualResult(result);
    } catch (err) {
      if (err.isAuthError) { onLogout(); return; }
      setManualError(err.message || 'Irrigation recommendation failed.');
      setManualResult(null);
    } finally {
      setIsManualAnalyzing(false);
    }
  };

  const handleDeleteHistory = async (analysisId) => {
    try {
      await deleteAnalysis(analysisId);
      await fetchHistory();
    } catch (err) {
      console.error('Failed to delete history record:', err);
      alert(err.message || 'Unable to delete analysis record.');
    }
  };

  const userName = user?.full_name || user?.email || 'Farmer';
  const firstName = userName.split(' ')[0];

  const handleSeeDetails = () => {
    document.getElementById('ai-workspace')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      {/* ============ HERO AERIAL MAP SECTION ============ */}
      <section className="hero-map" style={{ paddingTop: 24, paddingBottom: 32, position: 'relative' }}>
        <div className="page-shell" style={{ paddingTop: 0, paddingBottom: 0, position: 'relative', zIndex: 2 }}>
          {/* Top bar */}
          <div className="topbar">
            <div className="topbar-left">
              <span className="eyebrow-text">Harvesta · Field 01</span>
              <h1 className="topbar-title" style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                <MapPin size={20} style={{ color: 'var(--c-leaf-400)' }} />
                Field 01
              </h1>
              <p className="topbar-sub" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <MapPin size={13} /> Nebraska, USA · 18.5 acres
              </p>
            </div>
            <div className="topbar-right">
              <HealthBadge isOnline={isBackendOnline} isLoading={isHealthLoading} />
              <UserProfile user={user} onLogout={onLogout} />
            </div>
          </div>

          {/* Hero row: metric pills + 64% health pill + farmer persona */}
          <div className="hero-row" style={{ marginTop: 14 }}>
            {/* Left: mini metric pills + crop scroller */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="mini-pill-row">
                <span className="metric-mini">
                  <Ruler size={14} /> Planted area · <span className="metric-mini-value">125ha</span>
                </span>
                <span className="metric-mini">
                  <FlaskConical size={14} /> Current NPK · <span className="metric-mini-value">0.62</span>
                </span>
                <span className="metric-mini">
                  <Cloud size={14} /> Humidity · <span className="metric-mini-value">19%</span>
                </span>
              </div>

              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                <div className="health-score-pill">
                  <span className="health-score-value">64%</span>
                  <span className="health-score-label">for cultivation</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 200, flex: 1 }}>
                  <span className="metric-mini" style={{ alignSelf: 'flex-start' }}>
                    <Clock size={14} /> Soil Monitoring · <span className="metric-mini-value">12h</span>
                  </span>
                  <span className="metric-mini" style={{ alignSelf: 'flex-start' }}>
                    <MapPin size={14} /> Location · <span className="metric-mini-value">Nebraska</span>
                  </span>
                </div>
              </div>

              {/* Crop scroller */}
              <div className="crop-scroller">
                {CROPS.map((c) => (
                  <button key={c.name} type="button" className="crop-icon-pill" onClick={() => onNavigate('my-farm')}>
                    <span className="crop-emoji">{c.emoji}</span>
                    {c.name}
                  </button>
                ))}
                <button
                  type="button"
                  className="crop-icon-pill add"
                  onClick={() => onNavigate('farm-form')}
                >
                  <Plus size={14} strokeWidth={2.6} />
                  Add crop
                </button>
              </div>
            </div>

            {/* Middle: empty space for map visibility */}
            <div style={{ minHeight: 180 }} />

            {/* Right: Farmer persona card */}
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'flex-end' }}>
              <FarmerPersonaCard onSeeDetails={handleSeeDetails} />
            </div>
          </div>
        </div>

        {/* Map zoom controls (floating on map) */}
        <div className="map-zoom">
          <button type="button" aria-label="Zoom in"><ZoomIn size={16} /></button>
          <button type="button" aria-label="Zoom out"><ZoomOut size={16} /></button>
        </div>
        {/* Map marker (pulse) */}
        <span className="map-marker" style={{ top: '45%', left: '38%' }} />
      </section>

      {/* ============ ANALYTICS GRID — 3 cards ============ */}
      <section className="page-shell" style={{ paddingTop: 28, paddingBottom: 32 }}>
        <div className="analytics-grid">
          <NPKLevelsCard />
          <LostAreaIndexCard />
          <SoilMoistureCard />
        </div>

        {/* ============ AI WORKSPACE (kept accessible below) ============ */}
        <div id="ai-workspace" style={{ marginTop: 32 }}>
          <div className="flex items-center justify-between gap-3 flex-wrap" style={{ marginBottom: 14 }}>
            <div>
              <h2 style={{ fontSize: 22, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                <Sparkles size={20} style={{ color: 'var(--c-lime-deep)' }} />
                AI Analysis Workspace
              </h2>
              <p className="muted" style={{ fontSize: 13, marginTop: 2 }}>
                {firstName}, run a field analysis or irrigation recommendation with real-time weather integration.
              </p>
            </div>
            <div className="segmented" role="tablist" aria-label="Analysis mode">
              <button
                type="button"
                role="tab"
                className={activeTab === 'field_analysis' ? 'active' : ''}
                onClick={() => setActiveTab('field_analysis')}
                aria-selected={activeTab === 'field_analysis'}
              >
                <Satellite size={13} /> Live Weather
              </button>
              <button
                type="button"
                role="tab"
                className={activeTab === 'manual_input' ? 'active' : ''}
                onClick={() => setActiveTab('manual_input')}
                aria-selected={activeTab === 'manual_input'}
              >
                <Sliders size={13} /> Manual
              </button>
            </div>
          </div>

          <div className="grid gap-5 grid-cols-1 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]" style={{ marginBottom: 24 }}>
            {activeTab === 'field_analysis' ? (
              <>
                <RealWeatherForm onSubmit={handleRealWeatherAnalysis} isLoading={isFieldAnalyzing} />
                <FieldAnalysisResultCard result={fieldResult} error={fieldError} isLoading={isFieldAnalyzing} />
              </>
            ) : (
              <>
                <FieldInputForm onSubmit={handleManualAnalysis} isLoading={isManualAnalyzing} />
                <AIResultCard result={manualResult} error={manualError} isLoading={isManualAnalyzing} />
              </>
            )}
          </div>

          <div style={{ marginBottom: 20 }}>
            <AnalysisHistory
              history={historyData}
              isLoading={isHistoryLoading}
              onDelete={handleDeleteHistory}
              onRefresh={fetchHistory}
            />
          </div>

          <div className="analytic-card" style={{ background: 'rgba(212, 225, 87, 0.06)', padding: 16, gap: 8 }}>
            <Disclaimer />
            <p className="footer-text" style={{ fontSize: 11, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <AlertTriangle size={11} style={{ color: 'var(--c-amber-deep)' }} />
              Smart Agriculture AI Platform &copy; 2026 — Harvesta Dashboard v2
            </p>
          </div>
        </div>
      </section>

      {/* ============ FLOATING CHAT WIDGET ============ */}
      <ChatWidget />
    </>
  );
}

Dashboard.propTypes = {
  user: PropTypes.object.isRequired,
  onLogout: PropTypes.func.isRequired,
  onNavigate: PropTypes.func,
};

export default Dashboard;
