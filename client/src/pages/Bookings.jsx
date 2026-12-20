import { useState } from 'react';
import { api } from '../api.js';
import { Err, Icon, Page, Table, Tag, day, useAct, useLoad } from '../ui.jsx';
export default function Bookings() {
  const [books, load, e] = useLoad('bookings', () => api.get('/bookings'));
  const [guests] = useLoad('b-guests', () => api.get('/guests'));
  const [rooms, reloadRooms] = useLoad('b-rooms', () => api.get('/rooms'));
  const [settings] = useLoad('b-settings', () => api.get('/settings'));
  const [err, act] = useAct(() => { load(); reloadRooms(); });
  const [f, setF] = useState({ guest_id: '', room_id: '', check_in: '', check_out: '' }), set = k => ev => setF({ ...f, [k]: ev.target.value });
  const book = act(async ev => { ev.preventDefault(); await api.post('/bookings', f); setF({ guest_id: '', room_id: '', check_in: '', check_out: '' }); });
  const status = (id, s) => act(() => api.put(`/bookings/${id}/status`, { status: s }));
  return <Page title="Bookings" note="Reserve rooms, then check guests in and out. Overlapping dates are blocked.">
    <form className="inline" onSubmit={book}>
      <select value={f.guest_id} onChange={set('guest_id')} required><option value="">Guest</option>{(guests || []).map(g => <option key={g.id} value={g.id}>{g.name}</option>)}</select>
      <select value={f.room_id} onChange={set('room_id')} required><option value="">Room</option>{(rooms || []).filter(r => r.status !== 'maintenance').map(r => <option key={r.id} value={r.id}>{r.number} ({r.type})</option>)}</select>
      <input type="date" value={f.check_in} onChange={set('check_in')} required />
      <input type="date" value={f.check_out} onChange={set('check_out')} required />
      <button className="btn"><Icon name="Plus" />Reserve room</button></form>
    <Err msg={err || e} />
    <Table head={['Guest', 'Room', 'Check-in', 'Check-out', 'Status', 'Actions']} rows={(books || []).map(b => [b.guest?.name, b.room?.number, day(b.check_in), day(b.check_out), <Tag s={b.status} />,
      <>{b.status === 'reserved' && <><button className="btn sm" onClick={status(b.id, 'checked-in')}><Icon name="Check" />Check in</button> <button className="link danger" onClick={status(b.id, 'cancelled')}><Icon name="Close" />Cancel</button></>}
        {b.status === 'checked-in' && <>
          <select defaultValue="" onChange={act(async ev => { if (ev.target.value) { await api.post(`/bookings/${b.id}/extras`, { name: ev.target.value }); ev.target.value = ''; } })}>
            <option value="">Add service</option>{(settings?.services || []).map(s => <option key={s.name}>{s.name}</option>)}</select>{' '}
          <button className="btn sm" onClick={status(b.id, 'checked-out')}><Icon name="CheckOut" />Check out</button></>}</>])} />
  </Page>;
}
