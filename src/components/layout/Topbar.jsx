import { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import { Menu } from 'lucide-react';
import BrandMark from '../ui/BrandMark.jsx';
import Avatar from '../ui/Avatar.jsx';
import StatusIndicator from '../ui/StatusIndicator.jsx';
import { Badge } from '../ui/Badge.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const Topbar = forwardRef(function Topbar({ navOpen, onMenu }, menuRef) {
  const { user } = useAuth();

  return (
    <header className="topbar">
      <button
        ref={menuRef}
        type="button"
        className="icon-btn topbar__menu"
        onClick={onMenu}
        aria-label="Open navigation menu"
        aria-expanded={navOpen}
        aria-controls="mobile-nav"
      >
        <Menu size={22} aria-hidden="true" />
      </button>

      <Link to="/" className="topbar__brand" aria-label="VeriModal, overview">
        <BrandMark size={26} />
        <span>VeriModal</span>
      </Link>

      <div className="topbar__spacer" />

      <StatusIndicator compact />
      <Badge tone="warning" className="topbar__demo">
        <span className="topbar__demo-long">Demo environment</span>
        <span className="topbar__demo-short">Demo</span>
      </Badge>

      {user ? (
        <Link to="/account" className="topbar__user" aria-label={`Account: ${user.name}`}>
          <Avatar initials={user.initials} size="sm" label={`Signed in as ${user.name}`} />
          <span className="topbar__user-name">{user.name.split(' ')[0]}</span>
        </Link>
      ) : (
        <Link to="/account" className="btn btn--secondary btn--sm">
          Sign in
        </Link>
      )}
    </header>
  );
});

export default Topbar;
