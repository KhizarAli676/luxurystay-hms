import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useAuth } from './auth.jsx';
import { Icon, useLoad } from './ui.jsx';
import { api } from './api.js';
import { CookieNotice, LegalDialog } from './legal.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Rooms from './pages/Rooms.jsx';
import Bookings from './pages/Bookings.jsx';
import Guests from './pages/Guests.jsx';
import Billing from './pages/Billing.jsx';
import Housekeeping from './pages/Housekeeping.jsx';
import Reports from './pages/Reports.jsx';
import Staff from './pages/Staff.jsx';
import Feedback from './pages/Feedback.jsx';
import Settings from './pages/Settings.jsx';

const A = ['admin'], M = ['admin', 'manager'], F = ['admin', 'manager', 'receptionist'], S = ['admin', 'manager', 'receptionist', 'housekeeping'], ALL = [...S, 'guest'];
// One place that decides which role sees which page
const PAGES = [
  { path: '/', label: 'Dashboard', el: <Dashboard />, roles: F },
  { path: '/rooms', label: 'Rooms', el: <Rooms />, roles: S },
  { path: '/bookings', label: 'Bookings', el: <Bookings />, roles: F },
  { path: '/guests', label: 'Guests', el: <Guests />, roles: F },
  { path: '/billing', label: 'Billing', el: <Billing />, roles: F },
  { path: '/housekeeping', label: 'Housekeeping', el: <Housekeeping />, roles: S },
  { path: '/requests', label: 'My requests', el: <Housekeeping />, roles: ['guest'] },
  { path: '/reports', label: 'Reports', el: <Reports />, roles: M },
  { path: '/feedback', label: 'Feedback', el: <Feedback />, roles: ALL },
  { path: '/staff', label: 'Staff', el: <Staff />, roles: A },
  { path: '/settings', label: 'Settings', el: <Settings />, roles: A },
];

function Bell() {
  const [list, reload] = useLoad('notifications', () => api.get('/notifications'));
  const unread = (list || []).filter(n => !n.read).length;
  return <details className="bell"><summary><Icon name="Alerts" />Alerts{unread > 0 && <b>{unread}</b>}</summary>
    <div className="pop">{(list || []).slice(0, 8).map(n => <p key={n.id} className={n.read ? '' : 'new'}>{n.message}</p>)}
      {!list?.length && <p>No alerts.</p>}
      <button className="btn ghost" onClick={() => api.put('/notifications/read').then(reload)}>Mark all read</button></div></details>;
}

function ThemeToggle() {
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem('ls-theme');
    return saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    localStorage.setItem('ls-theme', dark ? 'dark' : 'light');
  }, [dark]);
  return <button className="theme-toggle" onClick={() => setDark(!dark)} aria-label="Toggle light or dark theme" title="Toggle theme"><Icon name={dark ? 'Sun' : 'Moon'} size={16} /></button>;
}

export default function App() {
  const { user, ready, logout } = useAuth();
  const loc = useLocation();
  const [legal, setLegal] = useState(null);
  useEffect(() => {
    const open = e => setLegal(e.detail);
    window.addEventListener('open-legal', open);
    return () => window.removeEventListener('open-legal', open);
  }, []);
  if (!ready) return <p className="empty">Loading…</p>;
  if (!user) return <Login />;
  const mine = PAGES.filter(p => p.roles.includes(user.role));
  const groups = [
    { label: 'Overview', items: mine.filter(p => p.path === '/') },
    { label: 'Operations', items: mine.filter(p => ['/rooms', '/bookings', '/guests', '/billing', '/housekeeping', '/requests'].includes(p.path)) },
    { label: 'Insights', items: mine.filter(p => ['/reports', '/feedback'].includes(p.path)) },
    { label: 'Administration', items: mine.filter(p => ['/staff', '/settings'].includes(p.path)) },
  ].filter(g => g.items.length);
  const today = new Date().toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'long' });
  return <div className="app">
    <nav className="side">
      <div className="brand"><span className="brand-mark">L</span><span className="brand-copy"><span>LuxuryStay</span><small><Icon name="Crown" size={11} />Hospitality OS</small></span></div>
      {groups.map(g => <div key={g.label}>
        <div className="nav-label">{g.label}</div>
        {g.items.map(p => <NavLink key={p.path} to={p.path} end><Icon name={p.label} />{p.label}</NavLink>)}
      </div>)}
      <div className="who">
        <span className="avatar">{String(user.name || '?').slice(0, 1).toUpperCase()}</span>
        <span className="who-meta"><strong>{user.name}</strong><small>{user.role}</small></span>
        <button onClick={logout}><Icon name="CheckOut" />Log out</button>
      </div>
    </nav>
    <main className="main">
      <div className="topbar">
        <span className="greeting">Welcome back, {user.name}</span>
        <span className="today">{today}</span>
        <span className="role-pill"><Icon name="Diamond" size={11} />{user.role}</span>
        <ThemeToggle />
        {user.role !== 'guest' && <Bell />}
        <button className="logout-top" onClick={logout}><Icon name="CheckOut" />Log out</button>
      </div>
      <div className="view" key={loc.pathname}>
        <Routes>
          {mine.map(p => <Route key={p.path} path={p.path} element={p.el} />)}
          <Route path="*" element={<Navigate to={mine[0].path} />} />
        </Routes>
      </div>
      <footer className="app-foot">
        <span>© {new Date().getFullYear()} LuxuryStay</span>
        <span className="app-foot-links">
          <button type="button" className="link" onClick={() => setLegal('privacy')}>Privacy Policy</button>
          <button type="button" className="link" onClick={() => setLegal('cookies')}>Cookie Policy</button>
        </span>
      </footer>
    </main>
    {!legal && <CookieNotice />}
    <LegalDialog kind={legal} onClose={() => setLegal(null)} />
  </div>;
}
