import PropTypes from 'prop-types';

const NAV_ITEMS = [
  { view: 'dashboard', label: 'Dashboard', icon: '🏠' },
  { view: 'my-farm', label: 'My Farm', icon: '🌾' },
];

export function AppNav({ active, onNavigate }) {
  const go = (view) => () => onNavigate(view);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="app-sidebar">
        <div className="sidebar-brand" onClick={go('dashboard')} role="button" tabIndex={0}>
          <span className="logo-icon">🌱</span>
          <span className="brand-title">Smart Agriculture AI</span>
        </div>
        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.view}
              type="button"
              className={`nav-item ${active === item.view ? 'active' : ''}`}
              onClick={go(item.view)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">Growing smarter, every season.</div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="bottom-nav" aria-label="Primary">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.view}
            type="button"
            className={`bottom-nav-item ${active === item.view ? 'active' : ''}`}
            onClick={go(item.view)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </button>
        ))}
      </nav>
    </>
  );
}

AppNav.propTypes = {
  active: PropTypes.string.isRequired,
  onNavigate: PropTypes.func.isRequired,
};

export default AppNav;
