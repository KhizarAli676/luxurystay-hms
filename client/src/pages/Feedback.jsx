import { useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Err, Icon, Page, Table, day, useAct, useLoad } from '../ui.jsx';
export default function Feedback() {
  const { user } = useAuth(), staff = user.role !== 'guest';
  const [list, load, e] = useLoad(staff ? 'feedback' : null, () => api.get('/feedback'));
  const [err, act] = useAct(load);
  const [f, setF] = useState({ rating: 5, comment: '' }), [sent, setSent] = useState(false);
  const send = act(async ev => { ev.preventDefault(); await api.post('/feedback', f); setSent(true); setF({ rating: 5, comment: '' }); });
  return <Page title="Feedback" note={staff ? 'What guests said about their stay.' : 'Tell us how your stay was.'}>
    <form className="inline" onSubmit={send}>
      <select value={f.rating} onChange={ev => setF({ ...f, rating: +ev.target.value })}>{[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} out of 5</option>)}</select>
      <input placeholder="Comment (optional)" value={f.comment} onChange={ev => setF({ ...f, comment: ev.target.value })} />
      <button className="btn"><Icon name="Send" />Send feedback</button></form>
    {sent && <p className="ok">Thank you. Your feedback was sent.</p>}
    <Err msg={err} />
    {staff && <><Err msg={e} /><Table head={['Guest', 'Rating', 'Comment', 'Date']} rows={(list || []).map(x => [x.name, <><Icon name="Star" size={14} /> {x.rating} / 5</>, x.comment, day(x.created_at)])} /></>}
  </Page>;
}
