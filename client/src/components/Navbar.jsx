import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import NotificationBell from './NotificationBell.jsx';
import { Icon } from './UI.jsx';

function AccountMenu({ user, onLogout }) {
  return (
    <details className="account-menu">
      <summary aria-label="Account menu">
        <Icon name="user" size={18} />
        <span>Account</span>
      </summary>
      <div className="account-popover">
        <div className="account-identity">
          <strong>{user.name}</strong>
          <span>{user.email}</span>
        </div>
        <Link to={user.role === 'admin' ? '/admin' : '/dashboard'}>
          {user.role === 'admin' ? 'All orders' : 'My orders'}
        </Link>
        <Link to="/change-password">Change password</Link>
        <button type="button" onClick={onLogout}>Log out</button>
      </div>
    </details>
  );
}

export default function Navbar() {
  const { user, initializing, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  async function handleLogout() {
    try {
      await logout();
    } finally {
      navigate('/login');
    }
  }

  const brandTarget = '/';
  const isLanding = location.pathname === '/' || location.pathname === '/welcome';
  const isAdminPanel = !initializing && user?.role === 'admin' && location.pathname === '/admin';

  return (
    <header className={'navbar' + (isLanding ? ' navbar-landing' : '') + (isAdminPanel ? ' navbar-admin' : '') + (initializing ? ' navbar-loading' : '')}>
      <Link to={brandTarget} className="brand" aria-label="EditDesk home">
        <span className="brand-mark">ED</span>
        <span className="brand-name">EditDesk</span>
      </Link>

      {initializing && <span className="navbar-loading-label" role="status">Restoring your workspace</span>}

      {isLanding && !user && !initializing && (
        <div className="landing-nav-group">
          <nav className="nav-links public-links" aria-label="Main navigation">
            <a href="#how-it-works">How it works</a>
            <Link to="/login">Log in</Link>
            <Link to="/register" className="button button-primary button-small">Create an account</Link>
          </nav>
          <div className="landing-theme"><ThemeToggle /></div>
        </div>
      )}

      {user && !initializing && (
        <nav className={'nav-links signed-in-links role-' + user.role} aria-label="Account navigation">
          <ThemeToggle />
          {user.role === 'admin' && <NotificationBell />}
          {user.role === 'admin' ? (
            <Link to="/admin" className="nav-primary-link">All orders</Link>
          ) : (
            <>
              <Link to="/dashboard" className="nav-secondary-link">My orders</Link>
              <Link to="/orders/new" className="button button-primary button-small mobile-new-project">
                <span className="wide-label">New project</span><span className="narrow-label">New project</span>
              </Link>
            </>
          )}
          <AccountMenu user={user} onLogout={handleLogout} />
        </nav>
      )}

      {!user && !initializing && !isLanding && (
        <nav className="nav-links public-links" aria-label="Account navigation">
          <ThemeToggle />
          <Link to="/login">Log in</Link>
          <Link to="/register" className="button button-primary button-small">Sign up</Link>
        </nav>
      )}

    </header>
  );
}
