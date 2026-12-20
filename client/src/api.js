const BASE = import.meta.env.VITE_API_URL || '/api';
export const saveSession = d => { localStorage.setItem('token', d.token); localStorage.setItem('refresh', d.refresh_token); };
export const clearSession = () => { localStorage.removeItem('token'); localStorage.removeItem('refresh'); };

const send = (method, url, body) => {
  const token = localStorage.getItem('token');
  return fetch(BASE + url, { method, headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) }, body: body && JSON.stringify(body) });
};
async function req(method, url, body) {
  let res = await send(method, url, body);
  // Token expired? Swap the refresh token for a new one and try once more.
  if (res.status === 401 && !url.startsWith('/auth/') && localStorage.getItem('refresh')) {
    const r = await fetch(BASE + '/auth/refresh', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: localStorage.getItem('refresh') }) });
    if (r.ok) { saveSession(await r.json()); res = await send(method, url, body); }
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && !url.startsWith('/auth/')) { clearSession(); window.dispatchEvent(new Event('session-expired')); }
  if (!res.ok) throw Object.assign(new Error(data.message || 'Something went wrong'), { status: res.status });
  return data;
}
export const api = { get: u => req('GET', u), post: (u, b) => req('POST', u, b), put: (u, b) => req('PUT', u, b), del: u => req('DELETE', u) };
