import { Sprout, ArrowRight } from 'lucide-react';

export default function FarmerPersonaCard({ onSeeDetails }) {
  return (
    <div className="farmer-card">
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
        <span className="farmer-photo">
          <Sprout size={36} />
        </span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1, minWidth: 0 }}>
          <span className="farmer-name">Aanya · Field agronomist</span>
          <p className="farmer-quote">
            The conditions are ideal for planting leafy crops such as lettuce.
          </p>
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 2 }}>
        <button type="button" className="btn-pill" onClick={onSeeDetails} style={{ padding: '8px 14px', fontSize: 12 }}>
          See details <ArrowRight size={12} />
        </button>
      </div>
    </div>
  );
}
