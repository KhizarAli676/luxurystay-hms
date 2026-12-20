import { createContext, useContext, useEffect, useState } from 'react';
import { api, clearSession, saveSession } from './api.js';
const Ctx = createContext();
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null), [ready, setReady] = useState(false);
  useEffect(() => {
    const expired = () => setUser(null);
    window.addEventListener('session-expired', expired);
    if (!localStorage.getItem('token')) setReady(true);
    else api.get('/auth/me').then(setUser).catch(clearSession).finally(() => setReady(true));
    return () => window.removeEventListener('session-expired', expired);
  }, []);
  const login = async (email, password) => { const d = await api.post('/auth/login', { email, password }); saveSession(d); setUser(d.user); };
  // New accounts are always guests. An admin can promote them to staff on the Staff page.
  const register = async f => {
    const d = await api.post('/auth/register', f);
    if (d.needsConfirm) return { needsConfirm: true };
    saveSession(d); setUser(d.user); return {};
  };
  const logout = () => { clearSession(); setUser(null); };
  return <Ctx.Provider value={{ user, ready, login, register, logout }}>{children}</Ctx.Provider>;
}
