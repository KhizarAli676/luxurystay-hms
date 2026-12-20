import { api } from '../api.js';
import { Err, Icon, Page, money, useLoad } from '../ui.jsx';
export default function Dashboard() {
  const [s, , e] = useLoad('summary', () => api.get('/reports/summary'));
  if (!s) return <Page title="Dashboard"><Err msg={e} /></Page>;
  const stats = [
    ['Occupancy', s.occupancy + '%', 'Chart'],
    ['Arrivals today', s.arrivalsToday, 'Calendar'],
    ['Revenue (checked out)', money(s.revenue), 'Wallet'],
    ['Guest rating', s.avgRating ? s.avgRating + ' / 5' : 'No ratings', 'Star'],
  ];
  return <Page title="Today at the hotel" note="Live room board. Colour shows what each room needs right now.">
    <div className="vip-banner">
      <div>
        <span className="eyebrow"><Icon name="Crown" size={12} />LuxuryStay Privilege</span>
        <h2>Service, before you ask.</h2>
        <p>Every room, request and stay — handled with care.</p>
      </div>
      <span className="vip-seal"><Icon name="Crown" size={28} /></span>
    </div>
    <div className="board">{s.rooms.map(r => <div key={r.id} className={'key ' + r.status}><b>{r.number}</b><span>{r.type}</span><small>{r.status}</small></div>)}</div>
    <div className="stats">{stats.map(([l, v, icon]) => <div key={l}><Icon name={icon} className="stat-icon" size={22} /><b>{v}</b><span>{l}</span></div>)}</div>
  </Page>;
}
