import { useState } from 'react';
import { useAuth } from '../auth.jsx';
import { Err } from '../ui.jsx';
export default function Login() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login'), [f, setF] = useState({ name: '', email: '', password: '' }), [err, setErr] = useState(''), [note, setNote] = useState('');
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const submit = async e => {
    e.preventDefault();
    try { setErr(''); if (mode === 'login') await login(f.email, f.password); else if ((await register(f)).needsConfirm) { setNote('Account created. Check your email and confirm it, then log in.'); setMode('login'); } } catch (x) { setErr(x.message); }
  };
  return <div className="login">
    <div className="hero"><h1>LuxuryStay</h1><p>Every room, booking and bill for the whole hotel chain, in one place.</p></div>
    <form onSubmit={submit} className="card">
      <h2>{mode === 'login' ? 'Log in' : 'Create guest account'}</h2>
      {mode === 'register' && <label>Full name<input value={f.name} onChange={set('name')} required /></label>}
      <label>Email<input type="email" value={f.email} onChange={set('email')} required /></label>
      <label>Password<input type="password" minLength={6} value={f.password} onChange={set('password')} required /></label>
      <Err msg={err} />{note && <p className="ok">{note}</p>}
      <button className="btn">{mode === 'login' ? 'Log in' : 'Create account'}</button>
      <button type="button" className="link" onClick={() => { setErr(''); setMode(mode === 'login' ? 'register' : 'login'); }}>
        {mode === 'login' ? 'Guest? Create an account' : 'Have an account? Log in'}</button>
      
    </form></div>;
}
