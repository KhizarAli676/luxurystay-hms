import { useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Err, Icon, Page, Table, Tag, money, useAct, useLoad } from '../ui.jsx';
const STATUSES = ['available', 'reserved', 'occupied', 'cleaning', 'maintenance'];
export default function Rooms() {
  const { user } = useAuth(), canEdit = ['admin', 'manager'].includes(user.role);
  const [rooms, load, e] = useLoad('rooms', () => api.get('/rooms')), [err, act] = useAct(load);
  const [f, setF] = useState({ number: '', type: 'Standard', price: '' }), set = k => ev => setF({ ...f, [k]: ev.target.value });
  const add = act(async ev => { ev.preventDefault(); await api.post('/rooms', { ...f, price: +f.price }); setF({ number: '', type: 'Standard', price: '' }); });
  return <Page title="Rooms" note="Inventory, price and live status of every room.">
    {canEdit && <form className="inline" onSubmit={add}>
      <input placeholder="Room number" value={f.number} onChange={set('number')} required />
      <select value={f.type} onChange={set('type')}><option>Standard</option><option>Deluxe</option><option>Suite</option></select>
      <input type="number" min="0" placeholder="Price per night" value={f.price} onChange={set('price')} required />
      <button className="btn"><Icon name="Plus" />Add room</button></form>}
    <Err msg={err || e} />
    <Table head={['Room', 'Type', 'Price / night', 'Status', 'Change status', '']} rows={(rooms || []).map(r => [r.number, r.type, money(r.price), <Tag s={r.status} />,
      <select value={r.status} onChange={act(ev => api.put(`/rooms/${r.id}/status`, { status: ev.target.value }))}>{STATUSES.map(s => <option key={s}>{s}</option>)}</select>,
      canEdit && <button className="link danger" onClick={act(() => confirm('Delete room ' + r.number + '?') && api.del('/rooms/' + r.id))}><Icon name="Trash" />Delete</button>])} />
  </Page>;
}
