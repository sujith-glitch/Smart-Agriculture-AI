import { useState, useMemo } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, ReferenceDot } from 'recharts';
import { Droplets } from 'lucide-react';

const DATA_24 = [
  { day: 'Mon', value: 38 },
  { day: 'Tue', value: 42 },
  { day: 'Wed', value: 51 },
  { day: 'Thu', value: 49 },
  { day: 'Fri', value: 58 },
  { day: 'Sat', value: 64 },
  { day: 'Sun', value: 68 },
];

const DATA_48 = [
  { day: 'Mon', value: 28 },
  { day: 'Tue', value: 32 },
  { day: 'Wed', value: 36 },
  { day: 'Thu', value: 41 },
  { day: 'Fri', value: 48 },
  { day: 'Sat', value: 55 },
  { day: 'Sun', value: 62 },
];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  const v = payload[0].value;
  return (
    <div
      style={{
        background: '#1A1D21',
        color: '#FFFFFF',
        padding: '6px 10px',
        borderRadius: 8,
        fontSize: 11,
        fontWeight: 600,
        position: 'relative',
        boxShadow: '0 6px 16px rgba(15, 23, 42, 0.25)',
      }}
    >
      High level: {v}
      <span
        style={{
          position: 'absolute',
          bottom: -5,
          left: '50%',
          transform: 'translateX(-50%) rotate(45deg)',
          width: 10,
          height: 10,
          background: '#1A1D21',
          borderRadius: 2,
        }}
      />
    </div>
  );
}

export default function SoilMoistureCard() {
  const [range, setRange] = useState('24h');
  const data = useMemo(() => (range === '24h' ? DATA_24 : DATA_48), [range]);
  const peak = useMemo(() => data.reduce((a, b) => (b.value > a.value ? b : a)), [data]);

  return (
    <div className="analytic-card">
      <div className="analytic-card-head">
        <h3 className="analytic-card-title">
          <Droplets size={18} />
          Soil Moisture
        </h3>
        <div className="toggle-group" role="tablist" aria-label="Time range">
          <button
            type="button"
            className={range === '24h' ? 'active' : ''}
            onClick={() => setRange('24h')}
            role="tab"
            aria-selected={range === '24h'}
          >
            24 hours
          </button>
          <button
            type="button"
            className={range === '48h' ? 'active' : ''}
            onClick={() => setRange('48h')}
            role="tab"
            aria-selected={range === '48h'}
          >
            48 hours
          </button>
        </div>
      </div>

      <div className="soil-chart-wrap">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 12, right: 8, bottom: 4, left: -16 }}>
            <defs>
              <linearGradient id="soilFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(85, 139, 47, 0.32)" />
                <stop offset="100%" stopColor="rgba(85, 139, 47, 0)" />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 10, fill: 'var(--c-ink-400)' }}
              dy={6}
            />
            <YAxis hide domain={['dataMin - 8', 'dataMax + 8']} />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(15, 23, 42, 0.1)', strokeWidth: 1 }} />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#558B2F"
              strokeWidth={2.5}
              fill="url(#soilFill)"
              strokeLinecap="round"
              dot={false}
              activeDot={{ r: 4, fill: '#558B2F', stroke: '#FFFFFF', strokeWidth: 2 }}
            />
            <ReferenceDot
              x={peak.day}
              y={peak.value}
              r={4}
              fill="#1A1D21"
              stroke="#FFFFFF"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <p className="muted" style={{ fontSize: 11.5, marginTop: -2 }}>
        Peak reading: <strong style={{ color: 'var(--c-ink-900)' }}>{peak.value}%</strong> on {peak.day}.
      </p>
    </div>
  );
}
