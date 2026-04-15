import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const customerLinks = [
    { path: '/dashboard',     label: '🏠 Home'          },
    { path: '/catalog',       label: '💊 Medicines'     },
    { path: '/prescriptions', label: '📋 Prescriptions' },
    { path: '/cart',          label: '🛒 Cart'          },
    { path: '/orders',        label: '📦 Orders'        },
  ];

  const pharmacistLinks = [
    { path: '/pharmacist',        label: '🏠 Dashboard' },
    { path: '/pharmacist/review', label: '🔬 Review Queue' },
  ];

  const adminLinks = [
    { path: '/admin',       label: '🏠 Dashboard' },
    { path: '/admin/audit', label: '🗂️ Audit Logs' },
  ];

  const links =
    user?.role === 'PHARMACIST' ? pharmacistLinks :
    user?.role === 'ADMIN'      ? adminLinks :
    customerLinks;

  return (
    <nav style={styles.nav}>
      <div style={styles.inner}>
        {/* Brand */}
        <Link to="/" style={styles.brand}>
          <span style={styles.brandIcon}>💊</span>
          <span style={styles.brandText}>Medi<span style={{ color: '#4ade80' }}>Kart</span></span>
        </Link>

        {/* Desktop Links */}
        {user && (
          <div style={styles.links}>
            {links.map(l => (
              <Link
                key={l.path}
                to={l.path}
                style={{
                  ...styles.link,
                  ...(location.pathname.startsWith(l.path) ? styles.linkActive : {}),
                }}
              >
                {l.label}
              </Link>
            ))}
          </div>
        )}

        {/* User Menu */}
        <div style={styles.userArea}>
          {user ? (
            <div style={{ position: 'relative' }}>
              <button style={styles.avatarBtn} onClick={() => setMenuOpen(o => !o)}>
                <span style={styles.avatar}>{user.name[0].toUpperCase()}</span>
                <span style={{ fontSize: '.875rem' }}>{user.name.split(' ')[0]}</span>
                <span style={{ fontSize: '.75rem', color: 'rgba(255,255,255,.6)' }}>▼</span>
              </button>
              {menuOpen && (
                <div style={styles.dropdown}>
                  <div style={styles.dropdownHeader}>
                    <div style={{ fontWeight: 600 }}>{user.name}</div>
                    <div style={{ fontSize: '.8125rem', color: 'var(--text-muted)' }}>{user.email}</div>
                    <span className="badge badge-info" style={{ marginTop: '.25rem', textTransform: 'capitalize' }}>
                      {user.role.toLowerCase()}
                    </span>
                  </div>
                  <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '.5rem 0' }} />
                  <button style={styles.dropdownItem} onClick={handleLogout}>
                    🚪 Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" style={styles.loginBtn}>Sign In</Link>
          )}
        </div>
      </div>
    </nav>
  );
};

const styles: Record<string, React.CSSProperties> = {
  nav: {
    background: 'linear-gradient(135deg, #1a7f5a 0%, #145f44 100%)',
    padding: '0 1.5rem',
    position: 'sticky',
    top: 0,
    zIndex: 900,
    boxShadow: '0 2px 12px rgba(0,0,0,.15)',
  },
  inner: {
    display: 'flex',
    alignItems: 'center',
    height: '60px',
    gap: '2rem',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  brand: {
    display: 'flex', alignItems: 'center', gap: '.5rem',
    textDecoration: 'none', flexShrink: 0,
  },
  brandIcon: { fontSize: '1.5rem' },
  brandText: { fontSize: '1.25rem', fontWeight: 700, color: '#fff' },
  links: { display: 'flex', gap: '.25rem', flex: 1 },
  link: {
    color: 'rgba(255,255,255,.8)',
    textDecoration: 'none',
    fontSize: '.875rem',
    fontWeight: 500,
    padding: '.4rem .75rem',
    borderRadius: '6px',
    transition: 'all 150ms',
  },
  linkActive: {
    color: '#fff',
    background: 'rgba(255,255,255,.18)',
  },
  userArea: { marginLeft: 'auto', flexShrink: 0 },
  avatarBtn: {
    display: 'flex', alignItems: 'center', gap: '.5rem',
    background: 'rgba(255,255,255,.15)',
    border: 'none', borderRadius: '999px',
    padding: '.35rem .85rem .35rem .35rem',
    cursor: 'pointer', color: '#fff',
  },
  avatar: {
    width: '28px', height: '28px',
    borderRadius: '50%',
    background: 'rgba(255,255,255,.3)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 700, fontSize: '.875rem', lineHeight: '28px',
    textAlign: 'center',
  },
  dropdown: {
    position: 'absolute', right: 0, top: 'calc(100% + .5rem)',
    background: '#fff',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    boxShadow: 'var(--shadow-lg)',
    padding: '.75rem',
    minWidth: '200px',
    zIndex: 999,
  },
  dropdownHeader: { padding: '.25rem 0' },
  dropdownItem: {
    display: 'flex', alignItems: 'center', gap: '.5rem',
    width: '100%', padding: '.6rem .75rem',
    background: 'none', border: 'none',
    borderRadius: 'var(--radius-sm)',
    cursor: 'pointer', fontSize: '.9rem',
    color: 'var(--text-primary)',
    textAlign: 'left',
  },
  loginBtn: {
    color: '#fff',
    border: '1.5px solid rgba(255,255,255,.6)',
    borderRadius: '6px',
    padding: '.4rem 1rem',
    fontSize: '.875rem',
    textDecoration: 'none',
  },
};

export default Navbar;
