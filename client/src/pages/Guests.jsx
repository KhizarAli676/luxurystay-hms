import { useState } from 'react';
import { api } from '../api.js';
import { Err, Icon, Page, Table, useAct, useLoad } from '../ui.jsx';
const blank = { name: '', email: '', phone: '', preferences: '' };
export default function Guests() {
  const [guests, load, e] = useLoad('guests', () => api.get('/guests')), [err, act] = useAct(load);
  const [f, setF] = useState(blank), [editing, setEditing] = useState(null), set = k => ev => setF({ ...f, [k]: ev.target.value });
  const save = act(async ev => {
    ev.preventDefault();
    await (editing ? api.put('/guests/' + editing, f) : api.post('/guests', f));
    setF(blank); setEditing(null);
  });
  return <Page title="Guests" note="Contact details and preferences, so every stay starts informed.">
    <form className="inline" onSubmit={save}>
      <input placeholder="Full name" value={f.name} onChange={set('name')} required />
      <input type="email" placeholder="Email" value={f.email} onChange={set('email')} />
      <input placeholder="Phone" value={f.phone} onChange={set('phone')} />
      <input placeholder="Preferences" value={f.preferences} onChange={set('preferences')} />
      <button className="btn"><Icon name={editing ? 'Check' : 'Plus'} />{editing ? 'Save changes' : 'Add guest'}</button>
      {editing && <button type="button" className="btn ghost" onClick={() => { setEditing(null); setF(blank); }}><Icon name="Close" />Cancel</button>}</form>
    <Err msg={err || e} />
    <Table head={['Name', 'Email', 'Phone', 'Preferences', '']} rows={(guests || []).map(g => [g.name, g.email, g.phone, g.preferences,
      <><button className="link" onClick={() => { setEditing(g.id); setF({ name: g.name, email: g.email || '', phone: g.phone || '', preferences: g.preferences || '' }); }}><Icon name="Edit" />Edit</button>{' '}
        <button className="link danger" onClick={act(() => confirm('Delete ' + g.name + '?') && api.del('/guests/' + g.id))}><Icon name="Trash" />Delete</button></>])} />
  </Page>;
}
