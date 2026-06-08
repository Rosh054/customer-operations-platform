import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/', label: 'Dashboard', icon: '📊' },
  { to: '/customers', label: 'Customers', icon: '👥' },
  { to: '/leads', label: 'Leads', icon: '🎯' },
  { to: '/tasks', label: 'Tasks', icon: '✅' },
  { to: '/service-requests', label: 'Service Requests', icon: '🔧' },
  { to: '/reports', label: 'Reports', icon: '📈' },
];

export default function Sidebar() {
  return (
    <aside
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: 'var(--sidebar-width)',
        height: '100vh',
        background: '#1e293b',
        color: '#f1f5f9',
        padding: '1.5rem 0',
        zIndex: 101,
      }}
    >
      <div style={{ padding: '0 1.25rem', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#fff' }}>COP</h2>
        <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>
          Operations Hub
        </p>
      </div>
      <nav>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.625rem 1.25rem',
              fontSize: '0.875rem',
              color: isActive ? '#fff' : '#94a3b8',
              background: isActive ? 'rgba(37, 99, 235, 0.3)' : 'transparent',
              borderLeft: isActive ? '3px solid #2563eb' : '3px solid transparent',
              textDecoration: 'none',
              transition: 'all 0.15s',
            })}
          >
            <span>{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
