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

function Bell() {
  const [list, reload] = useLoad('notifications', () => api.get('/notifications'));
  const unread = (list || []).filter(n => !n.read).length;
  return <details className="bell"><summary>Alerts{unread > 0 && <b>{unread}</b>}</summary>
    <div className="pop">{(list || []).slice(0, 8).map(n => <p key={n.id} className={n.read ? '' : 'new'}>{n.message}</p>)}
      {!list?.length && <p>No alerts.</p>}
      <button className="btn ghost" onClick={() => api.put('/notifications/read').then(reload)}>Mark all read</button></div></details>;
}

export default function App() {
  const { user, ready, logout } = useAuth();
  if (!ready) return <p className="empty">Loading…</p>;
  if (!user) return <Login />;
  const mine = PAGES.filter(p => p.roles.includes(user.role));
  return <div className="app">
    <nav className="side">
      <div className="brand">LuxuryStay</div>
      {mine.map(p => <NavLink key={p.path} to={p.path} end>{p.label}</NavLink>)}
      <div className="who"><span>{user.name}</span><small>{user.role}</small><button onClick={logout}>Log out</button></div>
    </nav>
    <main className="main">
      {user.role !== 'guest' && <div className="topbar"><Bell /></div>}
      <Routes>
        {mine.map(p => <Route key={p.path} path={p.path} element={p.el} />)}
        <Route path="*" element={<Navigate to={mine[0].path} />} />
      </Routes>
    </main>
  </div>;
}
