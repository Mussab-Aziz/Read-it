import React, { ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './Layout.module.css';

const NAV_ITEMS = [
  { path: '/dashboard', label: 'Dashboard',   icon: '📊' },
  { path: '/users',     label: 'Users',        icon: '👥' },
  { path: '/books',     label: 'Books',        icon: '📚' },
  { path: '/orders',    label: 'Orders',       icon: '🛒' },
  { path: '/shorts',    label: 'Shorts',       icon: '💬' },
  { path: '/summaries', label: 'Summaries',    icon: '📝' },
  { path: '/communities', label: 'Communities', icon: '🏘' },
  { path: '/reports',   label: 'Reports',      icon: '🚩' },
  { path: '/book-disputes', label: 'Book Disputes', icon: '⚖️' },
];

export default function Layout({ children }: { children: ReactNode }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <span className={styles.brandText}>Read-it</span>
          <span className={styles.brandBadge}>Admin</span>
        </div>

        <nav className={styles.nav}>
          {NAV_ITEMS.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `${styles.navItem} ${isActive ? styles.active : ''}`
              }
            >
              <span className={styles.navIcon}>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <button className={styles.logoutBtn} onClick={handleLogout}>
          <span>🚪</span> Logout
        </button>
      </aside>

      <main className={styles.main}>
        {children}
      </main>
    </div>
  );
}
