import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { assetUrl } from '../../api/http';
import { useAuth } from '../../context/AuthContext';

const NAV = {
  org: [
    { to: '/dashboard', label: 'Dashboard', icon: '🏠', end: true },
    { to: '/dashboard/events', label: 'My Events', icon: '📅', end: true },
    { to: '/dashboard/events/new', label: 'Create Event', icon: '➕', end: true },
  ],
  admin: [{ to: '/admin', label: 'Platform Overview', icon: '🛡️', end: true }],
};

/** Sidebar layout for the organization dashboard and the admin panel. */
export function AppLayout({ variant = 'org' }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate(variant === 'admin' ? '/admin/login' : '/login');
  }

  return (
    <div className="app-layout">
      <aside className={`sidebar ${menuOpen ? 'sidebar--open' : ''}`}>
        <div className="sidebar__header">
          <Link to={variant === 'admin' ? '/admin' : '/dashboard'} className="brand">
            <span className="brand__mark">E</span> Eventify
          </Link>
          <button type="button" className="icon-btn sidebar__toggle" aria-label="Toggle menu" onClick={() => setMenuOpen((o) => !o)}>
            ☰
          </button>
        </div>

        <nav className="sidebar__nav" onClick={() => setMenuOpen(false)}>
          {NAV[variant].map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className="sidebar__link">
              <span aria-hidden>{item.icon}</span> {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__footer">
          <div className="sidebar__account">
            {user?.logo ? (
              <img src={assetUrl(user.logo)} alt="" className="avatar" />
            ) : (
              <span className="avatar avatar--placeholder">{(user?.name || user?.email || '?')[0].toUpperCase()}</span>
            )}
            <div>
              <strong>{variant === 'admin' ? 'Admin' : user?.name}</strong>
              <small>{user?.email}</small>
            </div>
          </div>
          <button type="button" className="btn btn--ghost btn--block" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </aside>

      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
