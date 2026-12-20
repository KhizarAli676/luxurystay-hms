import { Err, Icon, Page, Sparkline, money, useLoad } from '../ui.jsx';
import { api } from '../api.js';
const Bars = ({ items, fmt = x => x, max }) => {
  const m = max || Math.max(1, ...items.map(i => i[1]));
  return <div className="bars">{items.map(([l, v]) => <div key={l}><span>{l}</span><i style={{ width: Math.max(2, v / m * 100) + '%' }} /><b>{fmt(v)}</b></div>)}</div>;
};
export default function Reports() {
  const [s, , e] = useLoad('report', () => api.get('/reports/summary'));
  if (!s) return <Page title="Reports"><Err msg={e} /></Page>;
  const outlook = s.outlook || [];
  return <Page title="Reports" note="Occupancy, revenue and demand for the week ahead.">
    <div className="stats">
      <div><Icon name="Chart" className="stat-icon" size={22} /><b>{s.occupancy}%</b><span>Occupancy now</span></div>
      <div><Icon name="Wallet" className="stat-icon" size={22} /><b>{money(s.revenue)}</b><span>Revenue</span></div>
      <div><Icon name="Star" className="stat-icon" size={22} /><b>{s.avgRating ?? '-'}</b><span>Rating from {s.ratingCount} reviews</span></div>
    </div>
    <div className="cols">
      <div className="card"><h3>Rooms by status</h3><Bars items={Object.entries(s.byStatus)} max={s.totalRooms} /></div>
      <div className="card"><h3>Revenue by room type</h3>{Object.keys(s.revenueByType).length ? <Bars items={Object.entries(s.revenueByType)} fmt={money} /> : <p className="empty">Revenue appears after the first check-out.</p>}</div>
      <div className="card wide">
        <h3>Demand forecast: next 7 nights</h3>
        <Bars items={outlook.map(o => [o.date.slice(5), o.pct])} fmt={x => x + '%'} max={100} />
        {outlook.length > 0 && <Sparkline values={outlook.map(o => o.pct)} labels={[outlook[0].date.slice(5), outlook[outlook.length - 1].date.slice(5)]} />}
        <p className="hint">Based on confirmed bookings. Nights above 80% are good candidates for a higher rate.</p>
      </div>
    </div>
  </Page>;
}
