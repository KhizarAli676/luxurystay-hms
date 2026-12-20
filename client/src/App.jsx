import { NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import { useLoad } from './ui.jsx';
import { api } from './api.js';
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

const ICONS = {
  Dashboard: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  Rooms: 'M4 21V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16M9 21V9h6v12M14 14h.01',
  Bookings: 'M4 6h16v14H4zM8 3v5M16 3v5M4 11h16',
  Guests: 'M16 20v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M9.5 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6M21 20v-2a4 4 0 0 0-3-3.9M16 4.1a3 3 0 0 1 0 5.8',
  Billing: 'M5 3h14v18l-3-2-4 2-4-2-3 2zM9 8h6M9 12h6',
  Housekeeping: 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 17l.7 2.3L22 20l-2.3.7L19 23l-.7-2.3L16 20l2.3-.7z',
  'My requests': 'M4 5h16v11H8l-4 4zM8 9h8M8 12h5',
  Reports: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  Feedback: 'M12 3l2.7 5.6 6.3.9-4.5 4.4 1.1 6.2L12 17l-5.6 3.1 1.1-6.2L3 9.5l6.3-.9z',
  Staff: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21a8 8 0 0 1 16 0M17 8h4M19 6v4',
  Settings: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1',
  Alerts: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4',
};
function Icon({ name }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[name] || ICONS.Dashboard} /></svg>;
}

function Bell() {
  const [list, reload] = useLoad('notifications', () => api.get('/notifications'));
  const unread = (list || []).filter(n => !n.read).length;
  return <details className="bell"><summary><Icon name="Alerts" />Alerts{unread > 0 && <b>{unread}</b>}</summary>
    <div className="pop">{(list || []).slice(0, 8).map(n => <p key={n.id} className={n.read ? '' : 'new'}>{n.message}</p>)}
      {!list?.length && <p>No alerts.</p>}
      <button className="btn ghost" onClick={() => api.put('/notifications/read').then(reload)}>Mark all read</button></div></details>;
}

export default function App() {
  const { user, ready, logout } = useAuth();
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
      <div className="brand"><span className="brand-mark">L</span>LuxuryStay</div>
      {groups.map(g => <div key={g.label}>
        <div className="nav-label">{g.label}</div>
        {g.items.map(p => <NavLink key={p.path} to={p.path} end><Icon name={p.label} />{p.label}</NavLink>)}
      </div>)}
      <div className="who">
        <span className="avatar">{String(user.name || '?').slice(0, 1).toUpperCase()}</span>
        <span className="who-meta"><strong>{user.name}</strong><small>{user.role}</small></span>
        <button onClick={logout}>Log out</button>
      </div>
    </nav>
    <main className="main">
      <div className="topbar">
        <span className="today">{today}</span>
        <span className="role-pill">{user.role}</span>
        {user.role !== 'guest' && <Bell />}
      </div>
      <Routes>
        {mine.map(p => <Route key={p.path} path={p.path} element={p.el} />)}
        <Route path="*" element={<Navigate to={mine[0].path} />} />
      </Routes>
    </main>
  </div>;
}
