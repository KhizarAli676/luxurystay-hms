import { useCallback, useEffect, useRef, useState } from 'react';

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
export const Empty = ({ children }) => <p className="empty">{children}</p>;
export function Page({ title, note, children }) {
  return <section className="page"><header className="ph"><span className="eyebrow">LuxuryStay · Workspace</span><h1>{title}</h1>{note && <p>{note}</p>}</header>{children}</section>;
}
export function Table({ head, rows, empty = 'Nothing here yet.' }) {
  if (!rows.length) return <Empty>{empty}</Empty>;
  return <div className="tw"><table><thead><tr>{head.map(h => <th key={h}>{h}</th>)}</tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table></div>;
}
// Runs an async action, showing any error message
export function useAct(after) {
  const [err, setErr] = useState('');
  const act = fn => async (...a) => { try { setErr(''); await fn(...a); after && after(); } catch (e) { setErr(e.message); } };
  return [err, act];
}
