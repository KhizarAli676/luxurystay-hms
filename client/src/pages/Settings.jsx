import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { Err, Icon, Page, useAct, useLoad } from '../ui.jsx';
export default function Settings() {
  const [s, load, e] = useLoad('settings', () => api.get('/settings')), [f, setF] = useState(null), [saved, setSaved] = useState(false), [err, act] = useAct(load);
  useEffect(() => { if (s) setF(s); }, [s]);
  if (!f) return <Page title="Settings"><Err msg={e} /></Page>;
  const svc = (i, k, v) => setF({ ...f, services: f.services.map((x, j) => j === i ? { ...x, [k]: v } : x) });
  const save = act(async ev => {
    ev.preventDefault();
    await api.put('/settings', { tax_rate: +f.tax_rate, policy: f.policy, services: f.services });
    setSaved(true);
  });
  return <Page title="Settings" note="Tax, hotel policy and the services guests can be charged for.">
    <form className="card stack" onSubmit={save}>
      <label>Tax rate (%)<input type="number" min="0" max="100" step="0.01" value={f.tax_rate} onChange={ev => setF({ ...f, tax_rate: ev.target.value })} /></label>
      <label>Hotel policy<input value={f.policy} onChange={ev => setF({ ...f, policy: ev.target.value })} /></label>
      <h3>Extra services</h3>
      {f.services.map((x, i) => <div className="inline" key={i}>
        <input value={x.name} onChange={ev => svc(i, 'name', ev.target.value)} />
        <input type="number" min="0" value={x.price} onChange={ev => svc(i, 'price', ev.target.value)} />
        <button type="button" className="link danger" onClick={() => setF({ ...f, services: f.services.filter((_, j) => j !== i) })}><Icon name="Trash" />Remove</button></div>)}
      <button type="button" className="btn ghost" onClick={() => setF({ ...f, services: [...f.services, { name: '', price: 0 }] })}><Icon name="Plus" />Add service</button>
      <Err msg={err} />{saved && <p className="ok">Settings saved.</p>}
      <button className="btn"><Icon name="Check" />Save settings</button></form></Page>;
}
