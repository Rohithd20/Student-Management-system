import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: 'bi-grid' },
  { to: '/students', label: 'Students', icon: 'bi-people' },
  { to: '/assignments', label: 'Assignments', icon: 'assignments' },
  { to: '/attendance', label: 'Attendance', icon: 'attendance' },
  { to: '/schedule', label: 'Schedule', icon: 'schedule' },
  { to: '/events', label: 'Events', icon: 'events' },
  { to: '/reports', label: 'Reports', icon: 'reports' },
];

const titles = {
  '/dashboard': ['Dashboard', 'Overview of your student records'],
  '/students': ['Students', 'Add, edit and manage records'],
  '/assignments': ['Assignments', 'Create assignments and track completion'],
  '/attendance': ['Attendance', 'Mark and review daily attendance'],
  '/schedule': ['Activity schedule', 'Plan the day\'s activities'],
  '/events': ['Events', 'Upcoming and past campus events'],
  '/reports': ['Reports', 'Attendance and assignment performance'],
};

export default function Layout() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [title, subtitle] = titles[pathname] || ['', ''];

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar no-print ${open ? 'open' : ''}`}>
        <div className="brand"><span className="brand-mark" />StudentDesk</div>
        <nav className="sidebar-nav" aria-label="Main">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className="side-link" onClick={() => setOpen(false)}>
              <NavIcon name={l.icon} />
              {l.label}
            </NavLink>
          ))}
        </nav>
        <button type="button" className="side-link logout-link" onClick={handleLogout}>
          <NavIcon name="logout" />
          Logout
        </button>
      </aside>
      {open && <div className="sidebar-backdrop" onClick={() => setOpen(false)} />}

      <div className="main-area">
        <header className="topbar no-print">
          <button type="button" className="menu-btn" aria-label="Open menu" onClick={() => setOpen(true)}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
          <div className="flex-grow-1">
            <h1 className="page-title">{title}</h1>
            <div className="page-sub">{subtitle}</div>
          </div>
          <div className="user-chip">
            <span className="avatar">{user?.username?.[0]?.toUpperCase()}</span>
            <span className="d-none d-sm-block">
              <strong>{user?.username}</strong>
              <small>Administrator</small>
            </span>
          </div>
        </header>
        <main className="content"><Outlet /></main>
      </div>
    </div>
  );
}

function NavIcon({ name }) {
  const paths = {
    'bi-grid': <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
    'bi-people': <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" /><circle cx="17" cy="9" r="2.5" /><path d="M17.5 14.2c2.3.3 4 2 4 4.8" /></>,
    assignments: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4V3h6v1M9 11h6M9 15h4" /></>,
    attendance: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4" /></>,
    schedule: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    events: <><path d="M5 21V4M5 4h11l-2 4 2 4H5" /></>,
    reports: <><path d="M4 20V10M10 20V4M16 20v-8M22 20H2" /></>,
    logout: <><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" /><path d="M10 17l-5-5 5-5M5 12h11" /></>,
  };
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}
