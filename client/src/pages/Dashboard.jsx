import { api } from '../api.js';
import { Err, Page, money, useLoad } from '../ui.jsx';
export default function Dashboard() {
  const [s, , e] = useLoad('summary', () => api.get('/reports/summary'));
  if (!s) return <Page title="Dashboard"><Err msg={e} /></Page>;
  const stats = [['Occupancy', s.occupancy + '%'], ['Arrivals today', s.arrivalsToday], ['Revenue (checked out)', money(s.revenue)], ['Guest rating', s.avgRating ? s.avgRating + ' / 5' : 'No ratings']];
  return <Page title="Today at the hotel" note="Live room board. Colour shows what each room needs right now.">
    <div className="board">{s.rooms.map(r => <div key={r.id} className={'key ' + r.status}><b>{r.number}</b><span>{r.type}</span><small>{r.status}</small></div>)}</div>
    <div className="stats">{stats.map(([l, v]) => <div key={l}><b>{v}</b><span>{l}</span></div>)}</div>
  </Page>;
}
