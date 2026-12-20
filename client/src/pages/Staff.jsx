import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Err, Icon, Page, Table, Tag, useAct, useLoad } from '../ui.jsx';
const ROLES = ['admin', 'manager', 'receptionist', 'housekeeping', 'guest'];
export default function Staff() {
  const { user } = useAuth();
  const [users, load, e] = useLoad('profiles', () => api.get('/users')), [err, act] = useAct(load);
  const patch = (id, v) => act(() => api.put('/users/' + id, v));
  return <Page title="Staff and accounts" note="New people sign up as guests. To make someone staff, change their role here. Deactivate someone who has left.">
    <Err msg={err || e} />
    <Table head={['Name', 'Email', 'Role', 'Status', '']} rows={(users || []).map(u => [u.name, u.email,
      <select value={u.role} disabled={u.id === user.id} onChange={ev => patch(u.id, { role: ev.target.value })()}>{ROLES.map(r => <option key={r}>{r}</option>)}</select>,
      <Tag s={u.active ? 'available' : 'maintenance'} />,
      u.id !== user.id && <button className="link" onClick={patch(u.id, { active: !u.active })}><Icon name={u.active ? 'Close' : 'Check'} />{u.active ? 'Deactivate' : 'Reactivate'}</button>])} />
  </Page>;
}
