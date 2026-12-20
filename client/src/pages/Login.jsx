import { useState } from 'react';
import { useAuth } from '../auth.jsx';
import { Err, Icon } from '../ui.jsx';
export default function Login() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login'), [f, setF] = useState({ name: '', email: '', password: '' }), [err, setErr] = useState(''), [note, setNote] = useState('');
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const submit = async e => {
    e.preventDefault();
    try { setErr(''); if (mode === 'login') await login(f.email, f.password); else if ((await register(f)).needsConfirm) { setNote('Account created. Check your email and confirm it, then log in.'); setMode('login'); } } catch (x) { setErr(x.message); }
  };
  return <div className="login">
    <aside className="hero">
      <div className="brand-login"><span className="brand-mark">L</span>LuxuryStay</div>
      <span className="kicker"><Icon name="Crown" size={12} />LuxuryStay Privilege</span>
      <h1>Every stay,<br />beautifully managed.</h1>
      <p>Every room, booking and bill for the whole hotel chain, in one place.</p>
      <ul><li><Icon name="Rooms" size={18} />Live room board</li><li><Icon name="Billing" size={18} />Reservations and billing</li><li><Icon name="Housekeeping" size={18} />Housekeeping in sync</li></ul>
      <span className="foot-note">LuxuryStay · Hospitality OS</span>
    </aside>
    <div className="auth-panel">
      <form onSubmit={submit} className="auth-card">
        <span className="eyebrow"><Icon name="Shield" size={12} />{mode === 'login' ? 'Welcome back' : 'Join as a guest'}</span>
        <h2>{mode === 'login' ? 'Log in' : 'Create guest account'}</h2>
        <p className="auth-sub">{mode === 'login' ? 'Sign in to manage your stay and requests.' : 'A quick account is all you need.'}</p>
        {mode === 'register' && <label>Full name<input value={f.name} onChange={set('name')} required /></label>}
        <label>Email<input type="email" value={f.email} onChange={set('email')} required /></label>
        <label>Password<input type="password" minLength={6} value={f.password} onChange={set('password')} required /></label>
        <Err msg={err} />{note && <p className="ok">{note}</p>}
        <button className="btn">{mode === 'login' ? 'Log in' : 'Create account'}</button>
        <button type="button" className="link" onClick={() => { setErr(''); setMode(mode === 'login' ? 'register' : 'login'); }}>
          {mode === 'login' ? 'Guest? Create an account' : 'Have an account? Log in'}</button>
        <p className="auth-foot">Secure access for guests and staff</p>
      </form>
    </div>
  </div>;
}
