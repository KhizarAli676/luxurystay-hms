import { useCallback, useEffect, useRef, useState } from 'react';

// Outline (line-style) icon set — stroke only, no fills.
const PATHS = {
  Dashboard: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  Rooms: 'M4 21V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16M9 21V9h6v12M14 14h.01',
  Bookings: 'M4 6h16v14H4zM8 3v5M16 3v5M4 11h16',
  Guests: 'M16 20v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M9.5 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6M21 20v-2a4 4 0 0 0-3-3.9M16 4.1a3 3 0 0 1 0 5.8',
  Billing: 'M5 3h14v18l-3-2-4 2-4-2-3 2zM9 8h6M9 12h6',
  Housekeeping: 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 17l.7 2.3L22 20l-2.3.7L19 23l-.7-2.3L16 20l2.3-.7z',
  'My requests': 'M4 5h16v11H8l-4 4zM8 9h8M8 12h5',
  Reports: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  Feedback: 'M12 3l2.7 5.6 6.3.9-4.5 4.4 1.1 6.2L12 17l-5.6 3.1 1.1-6.2L3 9.5l6.3-.9z',
  Staff: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21a8 8 0 0 1 16 0M17 8h4M19 6v4',
  Settings: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1',
  Alerts: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4',
  Plus: 'M12 5v14M5 12h14',
  Trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6',
  Edit: 'M4 20h4l11-11-4-4L4 16zM14 6l4 4',
  Check: 'M5 12l5 5L19 8',
  CheckOut: 'M4 4h16v16H4zM9 12h6M13 9l3 3-3 3',
  Print: 'M7 9V3h10v6M7 18H5a2 2 0 0 1-2-2v-4a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v4a2 2 0 0 1-2 2h-2M7 14h10v7H7z',
  Mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
  Close: 'M6 6l12 12M18 6L6 18',
  Send: 'M4 12l16-8-6 16-2.5-6.5z',
  Inbox: 'M4 5h16v14H4zM4 13h4l2 3h4l2-3h4',
  Calendar: 'M4 6h16v14H4zM8 3v5M16 3v5M4 11h16',
  Chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  Wallet: 'M3 7h18v12H3zM16 12h4v4h-4a2 2 0 0 1 0-4M3 7l2-4h14',
  Trend: 'M3 17l6-6 4 4 8-8M15 7h6v6',
  User: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21a8 8 0 0 1 16 0',
  Clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2',
  Shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  Crown: 'M3 7l4.5 4L12 4l4.5 7L21 7l-2 12H5z',
  Diamond: 'M12 3l9 9-9 9-9-9z',
  Sun: 'M12 4V2M12 22v-2M4 12H2M22 12h-2M5.6 5.6L4.2 4.2M19.8 19.8l-1.4-1.4M18.4 5.6l1.4-1.4M4.2 19.8l1.4-1.4M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10',
  Moon: 'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5',
};
export function Icon({ name, size = 18, className = '' }) {
  return <svg className={'icon ' + className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[name] || PATHS.Dashboard} /></svg>;
}

// Loads data and lets a page reload it after changes. Pass key=null to skip loading.
export function useLoad(key, fn) {
  const ref = useRef(fn); ref.current = fn;
  const [data, setData] = useState(null), [error, setError] = useState('');
  const load = useCallback(() => !key ? Promise.resolve() : Promise.resolve().then(() => ref.current())
    .then(d => { setData(d); setError(''); }).catch(e => setError(e.message)), [key]);
  useEffect(() => { load(); }, [load]);
  return [data, load, error];
}
export const money = n => '$' + Number(n || 0).toFixed(2);
export const day = d => new Date(String(d).length === 10 ? d + 'T00:00:00' : d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
export const Tag = ({ s }) => <span className={'tag ' + s}>{s}</span>;
export const Err = ({ msg }) => msg ? <p className="err" role="alert">{msg}</p> : null;
export const Empty = ({ children }) => <p className="empty"><Icon name="Inbox" size={24} />{children}</p>;
export function Page({ title, note, children }) {
  return <section className="page"><header className="ph"><span className="ph-art" aria-hidden="true"><Icon name="Diamond" size={38} /></span><span className="eyebrow"><Icon name="Shield" size={12} />LuxuryStay · Workspace</span><h1>{title}</h1>{note && <p>{note}</p>}</header>{children}</section>;
}
export function Table({ head, rows, empty = 'Nothing here yet.' }) {
  if (!rows.length) return <Empty>{empty}</Empty>;
  return <div className="tw"><table><thead><tr>{head.map(h => <th key={h}>{h}</th>)}</tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i} style={{ animationDelay: Math.min(i, 12) * 22 + 'ms' }}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table></div>;
}
// Runs an async action, showing any error message
export function useAct(after) {
  const [err, setErr] = useState('');
  const act = fn => async (...a) => { try { setErr(''); await fn(...a); after && after(); } catch (e) { setErr(e.message); } };
  return [err, act];
}
// Lightweight outline line chart with hairline grid
export function Sparkline({ values = [], labels = [] }) {
  const nums = values.map(v => Number(v) || 0);
  const max = Math.max(100, ...nums);
  const w = 600, h = 140, p = 10;
  const pts = nums.map((v, i) => [p + i * (w - 2 * p) / Math.max(1, nums.length - 1), h - p - (v / max) * (h - 2 * p)]);
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const area = pts.length ? `${d} L${pts[pts.length - 1][0].toFixed(1)} ${h - p} L${pts[0][0].toFixed(1)} ${h - p} Z` : '';
  return <div className="sparkline">
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" role="img" aria-label="Trend line">
      {[.25, .5, .75].map(f => <line key={f} className="grid" x1="0" x2={w} y1={h * f} y2={h * f} />)}
      {area && <path className="area" d={area} />}
      {d && <path className="line" d={d} />}
      {pts.map(([x, y], i) => <circle key={i} className="dot" cx={x} cy={y} r="3.5" />)}
    </svg>
    {labels.length > 0 && <div className="sparkline-labels"><span>{labels[0]}</span><span>{labels[labels.length - 1]}</span></div>}
  </div>;
}
