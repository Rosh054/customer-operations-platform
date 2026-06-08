import { getStoredUser, logout } from '../api/auth';
import { useNavigate } from 'react-router-dom';

export default function Navbar() {
  const user = getStoredUser();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header
      style={{
        position: 'fixed',
        top: 0,
        left: 'var(--sidebar-width)',
        right: 0,
        height: 'var(--navbar-height)',
        background: 'var(--color-surface)',
        borderBottom: '1px solid var(--color-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 2rem',
        zIndex: 100,
      }}
    >
      <span style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
        Customer Operations Platform
      </span>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {user && (
          <span style={{ fontSize: '0.875rem' }}>
            {user.full_name} <span className="badge badge-new">{user.role}</span>
          </span>
        )}
        <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </header>
  );
}
