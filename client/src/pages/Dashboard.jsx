import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { Err, Icon, Page, useLoad } from '../ui.jsx';

function useCount(target, ms = 1200) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let raf, start = null;
    const step = t => {
      if (start === null) start = t;
      const p = Math.min(1, (t - start) / ms);
      setN(Number(target || 0) * (1 - (1 - p) ** 3));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return n;
}

function Clock() {
  const now = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const [time, setTime] = useState(now);
  useEffect(() => { const id = setInterval(() => setTime(now()), 1000); return () => clearInterval(id); }, []);
  return <span className="cmd-clock"><Icon name="Clock" size={14} />{time}</span>;
}

const fmt = (n, d = 0) => n.toLocaleString(undefined, { minimumFractionDigits: d, maximumFractionDigits: d });

function Stat({ item, i }) {
  const n = useCount(item.value);
  const prefix = item.prefix || '', suffix = item.suffix || '';
  return <div style={{ animationDelay: (i * 70) + 'ms' }}>
    <Icon name={item.icon} className="stat-icon" size={22} />
    <b>{item.fallback ? 'No ratings' : prefix + fmt(n, item.decimals || 0) + suffix}</b>
    <span>{item.label}</span>
  </div>;
}

export default function Dashboard() {
  const [s, , e] = useLoad('summary', () => api.get('/reports/summary'));
  const ring = useCount(s?.occupancy || 0);
  const rooms = s?.rooms || [];
  const counts = rooms.reduce((a, r) => (a[r.status] = (a[r.status] || 0) + 1, a), {});
  const legend = ['available', 'occupied', 'cleaning', 'reserved', 'maintenance'].filter(k => counts[k]);
  const stats = [
    { label: 'Occupancy', value: s?.occupancy || 0, suffix: '%', icon: 'Chart' },
    { label: 'Arrivals today', value: s?.arrivalsToday || 0, icon: 'Calendar' },
    { label: 'Revenue (checked out)', value: s?.revenue || 0, prefix: '$', decimals: 2, icon: 'Wallet' },
    { label: 'Guest rating', value: s?.avgRating || 0, suffix: ' / 5', decimals: 1, icon: 'Star', fallback: !s?.avgRating },
  ];
  if (!s) return <Page title="Dashboard"><Err msg={e} /></Page>;
  return <Page title="Today at the hotel" note="Your live command center. Colour shows what each room needs right now.">
    <div className="cmd-hero">
      <span className="cmd-orbit" aria-hidden="true" />
      <div className="cmd-copy">
        <span className="eyebrow"><Icon name="Crown" size={12} />LuxuryStay · Command Center</span>
        <h2>Service, before you ask.</h2>
        <p>Every room, request and stay — handled with care.</p>
        <div className="cmd-meta">
          <span className="live-dot"><i />LIVE</span>
          <Clock />
          <span className="cmd-status">{counts.available || 0} of {rooms.length} rooms ready</span>
        </div>
      </div>
      <div className="cmd-ring" style={{ '--p': Math.round(ring) + '%' }}>
        <div className="cmd-ring-inner"><b>{Math.round(ring)}%</b><span>Occupied</span></div>
      </div>
    </div>

    <div className="board-head">
      <h3>Live room board</h3>
      <div className="legend">{legend.map(k => <span key={k} className={k}><i />{k} <b>{counts[k]}</b></span>)}</div>
    </div>
    <div className="board">{rooms.map((r, i) => <div key={r.id} className={'key ' + r.status} style={{ animationDelay: (i * 26) + 'ms' }}><b>{r.number}</b><span>{r.type}</span><small>{r.status}</small></div>)}</div>

    <div className="stats">{stats.map((x, i) => <Stat key={x.label} item={x} i={i} />)}</div>
  </Page>;
}
