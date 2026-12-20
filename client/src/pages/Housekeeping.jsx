import { useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Err, Icon, Page, Table, Tag, day, useAct, useLoad } from '../ui.jsx';
export default function Housekeeping() {
  const { user } = useAuth(), guest = user.role === 'guest';
  const [tasks, load, e] = useLoad('tasks', () => api.get('/tasks'));
  const [rooms] = useLoad('hk-rooms', () => api.get('/rooms/numbers')), [err, act] = useAct(load);
  const [f, setF] = useState({ room_id: '', type: guest ? 'service' : 'cleaning', description: '' }), set = k => ev => setF({ ...f, [k]: ev.target.value });
  const create = act(async ev => { ev.preventDefault(); await api.post('/tasks', f); setF({ ...f, description: '' }); });
  const setStatus = (id, status) => act(() => api.put('/tasks/' + id, { status }));
  const types = guest ? ['service', 'maintenance'] : ['cleaning', 'maintenance', 'service'];
  return <Page title={guest ? 'My requests' : 'Housekeeping'} note={guest ? 'Ask for room service, a wake-up call, or report a problem in your room.' : 'Cleaning, maintenance and guest requests. Finishing a job puts the room back in service.'}>
    <form className="inline" onSubmit={create}>
      <select value={f.room_id} onChange={set('room_id')} required><option value="">Room</option>{(rooms || []).map(r => <option key={r.id} value={r.id}>{r.number}</option>)}</select>
      <select value={f.type} onChange={set('type')}>{types.map(t => <option key={t}>{t}</option>)}</select>
      <input placeholder="What is needed?" value={f.description} onChange={set('description')} required />
      <button className="btn"><Icon name="Send" />Send request</button></form>
    <Err msg={err || e} />
    <Table head={['Room', 'Type', 'Details', 'Sent', 'Status', guest ? '' : 'Update']} rows={(tasks || []).map(t => [t.room_number, t.type, t.description, day(t.created_at), <Tag s={t.status} />,
      !guest && t.status !== 'done' && <>{t.status === 'open' && <button className="btn sm ghost" onClick={setStatus(t.id, 'in-progress')}><Icon name="Clock" />Start</button>} <button className="btn sm" onClick={setStatus(t.id, 'done')}><Icon name="Check" />Mark done</button></>])} />
  </Page>;
}
