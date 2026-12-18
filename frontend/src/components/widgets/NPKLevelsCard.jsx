import { useState } from 'react';
import { BarChart3, Plus, CircleDot } from 'lucide-react';

const NPK_ROWS = [
  { key: 'n', label: 'Nitrogen', value: '48.100', percent: 62, dotClass: 'n' },
  { key: 'p', label: 'Phosphorus', value: '40.000', percent: 44, dotClass: 'p' },
  { key: 'k', label: 'Potassium', value: '55.100', percent: 82, dotClass: 'k' },
];

export default function NPKLevelsCard() {
  const [recorded, setRecorded] = useState(false);
  return (
    <div className="analytic-card">
      <div className="analytic-card-head">
        <h3 className="analytic-card-title">
          <BarChart3 size={18} />
          NPK Levels
        </h3>
        <div style={{ display: 'inline-flex', gap: 8 }}>
          <button type="button" className="badge-pill lime" onClick={() => setRecorded(false)}>
            <CircleDot size={11} /> Analyse
          </button>
          <button type="button" className="badge-pill outline" onClick={() => setRecorded(true)}>
            <Plus size={11} /> Record
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {NPK_ROWS.map((row) => (
          <div key={row.key} className="npk-bar-row">
            <div className="npk-bar-head">
              <span className="npk-bar-label">
                <span className={`npk-bar-dot ${row.dotClass}`} />
                {row.label}
              </span>
              <span className="npk-bar-value">{row.value}</span>
            </div>
            <div className="npk-bar-track">
              <div
                className={`npk-bar-fill ${row.dotClass}`}
                style={{ width: `${recorded ? row.percent + 5 : row.percent}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {recorded && (
        <p className="muted" style={{ fontSize: 11.5, marginTop: 2 }}>
          ✓ New NPK reading recorded just now.
        </p>
      )}
    </div>
  );
}
