import { Download } from 'lucide-react';

/**
 * Donut chart with custom SVG pattern fill (stripes / dots / solid).
 * - kind: 'stripes' | 'dots' | 'solid'
 * - color: stroke color for the unfilled remainder
 * - value: numeric (e.g. -0.7) shown in center
 * - fillPct: percent of the circle filled with the pattern (0-100)
 */
function PatternDonut({ kind, color, fillColor, value, fillPct = 70, size = 110, stroke = 11 }) {
  const r = (size - stroke) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circ = 2 * Math.PI * r;
  // Negative-direction: pattern covers fillPct starting from top going clockwise
  const dashLen = (fillPct / 100) * circ;
  const gid = `pat-${kind}-${color.replace('#', '')}`;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display: 'block' }}>
      <defs>
        {kind === 'stripes' && (
          <pattern id={gid} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="6" height="6" fill={fillColor} />
            <line x1="0" y1="0" x2="0" y2="6" stroke={color} strokeWidth="2.5" />
          </pattern>
        )}
        {kind === 'dots' && (
          <pattern id={gid} width="6" height="6" patternUnits="userSpaceOnUse">
            <rect width="6" height="6" fill={fillColor} />
            <circle cx="3" cy="3" r="1.5" fill={color} />
          </pattern>
        )}
        {kind === 'solid' && (
          <pattern id={gid} width="6" height="6" patternUnits="userSpaceOnUse">
            <rect width="6" height="6" fill={fillColor} />
          </pattern>
        )}
      </defs>

      {/* Background track (light gray) */}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#EFEDE6" strokeWidth={stroke} />

      {/* Pattern-filled arc starting from top (rotate -90deg) */}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke={`url(#${gid})`}
        strokeWidth={stroke}
        strokeDasharray={`${dashLen} ${circ - dashLen}`}
        strokeDashoffset={0}
        strokeLinecap="round"
        transform={`rotate(-90 ${cx} ${cy})`}
      />

      {/* Center value text */}
      <text
        x={cx}
        y={cy + 1}
        textAnchor="middle"
        dominantBaseline="middle"
        style={{
          fontFamily: 'Plus Jakarta Sans, Inter, sans-serif',
          fontSize: 16,
          fontWeight: 700,
          fill: '#1A1D21',
        }}
      >
        {value}
      </text>
    </svg>
  );
}

const DONUTS = [
  { id: 1, kind: 'stripes', color: '#FF9800', fillColor: 'rgba(255, 152, 0, 0.18)', value: '-0.7', fillPct: 32, label: 'Week 01' },
  { id: 2, kind: 'dots', color: '#CDDC39', fillColor: 'rgba(205, 220, 57, 0.22)', value: '-2.2', fillPct: 78, label: 'This week', active: true },
  { id: 3, kind: 'solid', color: '#9CA3AF', fillColor: 'rgba(156, 163, 175, 0.22)', value: '-1.4', fillPct: 48, label: 'Week 02' },
];

export default function LostAreaIndexCard() {
  return (
    <div className="analytic-card">
      <div className="analytic-card-head">
        <h3 className="analytic-card-title">Lost area index</h3>
        <button
          type="button"
          title="Export report"
          aria-label="Export"
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--c-ink-500)',
            cursor: 'pointer',
            padding: 6,
            borderRadius: 8,
            display: 'inline-flex',
          }}
        >
          <Download size={16} />
        </button>
      </div>

      <div className="donut-trio">
        {DONUTS.map((d) => (
          <div key={d.id} className={`donut-cell ${d.active ? 'active' : ''}`}>
            <PatternDonut
              kind={d.kind}
              color={d.color}
              fillColor={d.fillColor}
              value={d.value}
              fillPct={d.fillPct}
            />
            <span className="donut-cell-label">{d.label}</span>
          </div>
        ))}
      </div>

      <p className="muted" style={{ fontSize: 11.5, marginTop: -4 }}>
        Lower values indicate greater crop loss.
      </p>
    </div>
  );
}
