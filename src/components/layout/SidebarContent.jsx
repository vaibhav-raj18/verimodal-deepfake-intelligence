import { Link, NavLink } from 'react-router-dom';
import { LogOut, UserRound } from 'lucide-react';
import BrandMark from '../ui/BrandMark.jsx';
import Avatar from '../ui/Avatar.jsx';
import { NAV_ITEMS } from '../../data/navigation.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { cx } from '../../utils/format.js';

/** Shared by the fixed desktop sidebar and the mobile drawer. */
export default function SidebarContent({ onNavigate }) {
  const { user, signOut } = useAuth();

  return (
    <div className="sidebar__inner">
      <Link to="/" className="brand" onClick={onNavigate} aria-label="VeriModal Deepfake Intelligence, overview">
        <BrandMark />
        <span className="brand__text">
          <strong>VeriModal</strong>
          <span>Deepfake Intelligence</span>
        </span>
      </Link>

      <nav className="sidebar__nav" aria-label="Primary">
        <ul>
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink to={to} end={end} onClick={onNavigate} className={({ isActive }) => cx('nav-link', isActive && 'is-active')}>
                <Icon size={18} aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="sidebar__footer">
        {user ? (
          <div className="user-card">
            <Avatar initials={user.initials} label={`Signed in as ${user.name}`} />
            <div className="user-card__text">
              <strong title={user.name}>{user.name}</strong>
              <span title={user.email}>{user.email}</span>
            </div>
            <button type="button" className="icon-btn" onClick={signOut} aria-label="Sign out" title="Sign out">
              <LogOut size={18} aria-hidden="true" />
            </button>
          </div>
        ) : (
          <Link to="/account" className="btn btn--secondary btn--block" onClick={onNavigate}>
            <UserRound size={16} aria-hidden="true" />
            Sign in
          </Link>
        )}
        <p className="sidebar__version">Prototype build 0.1</p>
      </div>
    </div>
  );
}
