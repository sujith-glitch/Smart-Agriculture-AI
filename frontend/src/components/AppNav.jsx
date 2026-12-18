import PropTypes from 'prop-types';
import {
  Leaf,
  LayoutGrid,
  Sprout,
  Tractor,
  CloudSun,
  BellRing,
  Package,
  FileBarChart,
  HelpCircle,
  Settings,
} from 'lucide-react';

const NAV_ITEMS = [
  { view: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
  { view: 'my-farm', label: 'Fields', icon: Sprout, hasDot: true },
  { view: 'dashboard', label: 'Equipment', icon: Tractor },
  { view: 'dashboard', label: 'Climate', icon: CloudSun },
  { view: 'dashboard', label: 'Alerts', icon: BellRing, badge: 1 },
  { view: 'dashboard', label: 'Inventory', icon: Package },
  { view: 'dashboard', label: 'Reports', icon: FileBarChart },
];

const FOOTER_ITEMS = [
  { label: 'Help', icon: HelpCircle },
  { label: 'Settings', icon: Settings },
];

export function AppNav({ active, onNavigate, user }) {
  const go = (view) => () => onNavigate(view);
  const initials = (user?.full_name || user?.email || 'Aanya Sharma')
    .split(' ')
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const displayName = user?.full_name?.split(' ')[0] || 'Aanya';

  return (
    <>
      <aside className="harvesta-sidebar" aria-label="Primary navigation">
        {/* Brand */}
        <button
          type="button"
          onClick={go('dashboard')}
          className="brand-block"
          title="Harvesta — Smart Agriculture AI"
          aria-label="Harvesta home"
        >
          <span className="brand-mark-circle">
            <Leaf size={18} strokeWidth={2.6} />
          </span>
          <span className="brand-word">Harvesta</span>
          <span className="brand-version-badge" title="Harvesta UI v2.1 — official version">v2.1</span>
        </button>

        {/* Primary nav */}
        <nav className="nav-list">
          {NAV_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            const isActive = active === item.view && idx === 0;
            return (
              <button
                key={idx}
                type="button"
                className={`nav-row ${isActive ? 'active' : ''}`}
                onClick={go(item.view)}
              >
                <span className="nav-row-ico">
                  <Icon size={18} strokeWidth={2} />
                  {item.hasDot && <span className="nav-dot" />}
                  {item.badge && <span className="nav-badge">{item.badge}</span>}
                </span>
                <span className="nav-row-label">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-spacer" />

        {/* Footer: Help + Settings + User */}
        <nav className="nav-list nav-list-footer" aria-label="Secondary">
          {FOOTER_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <button
                key={idx}
                type="button"
                className="nav-row"
                title={item.label}
                aria-label={item.label}
              >
                <span className="nav-row-ico">
                  <Icon size={18} strokeWidth={2} />
                </span>
                <span className="nav-row-label">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-user">
          <span className="sidebar-avatar">{initials}</span>
          <div className="sidebar-user-meta">
            <span className="sidebar-user-name">{displayName}</span>
            <span className="sidebar-user-role">Farmer</span>
          </div>
        </div>
      </aside>

      {/* Mobile bottom navigation fallback — icon-only */}
      <nav className="mobile-bottom-nav" aria-label="Primary">
        {NAV_ITEMS.slice(0, 4).map((item, idx) => {
          const Icon = item.icon;
          const isActive = active === item.view && idx === 0;
          return (
            <button
              key={idx}
              type="button"
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={go(item.view)}
              aria-label={item.label}
            >
              <Icon size={20} strokeWidth={2} />
            </button>
          );
        })}
      </nav>
    </>
  );
}

AppNav.propTypes = {
  active: PropTypes.string.isRequired,
  onNavigate: PropTypes.func.isRequired,
  user: PropTypes.object,
};

export default AppNav;
