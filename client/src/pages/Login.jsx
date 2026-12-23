import { useEffect, useState } from 'react';
import { useAuth } from '../auth.jsx';
import { Err, Icon } from '../ui.jsx';
import { CookieNotice, LegalDialog } from '../legal.jsx';
export default function Login() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login'), [f, setF] = useState({ name: '', email: '', password: '' }), [err, setErr] = useState(''), [note, setNote] = useState(''), [busy, setBusy] = useState(false), [legal, setLegal] = useState(null);
  useEffect(() => {
    const open = e => setLegal(e.detail);
    window.addEventListener('open-legal', open);
    return () => window.removeEventListener('open-legal', open);
  }, []);
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const switchMode = () => { setErr(''); setNote(''); setMode(mode === 'login' ? 'register' : 'login'); };
  const submit = async e => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      setErr('');
      if (mode === 'login') await login(f.email, f.password);
      else if ((await register(f)).needsConfirm) { setNote('Account created. Check your email and confirm it, then log in.'); setMode('login'); }
    } catch (x) {
      setErr(x.status === 429 ? `${x.message} We have kept your details — just try again shortly.` : x.message);
    } finally { setBusy(false); }
  };
  return <div className="login">
    <aside className="hero">
      <span className="hero-art" aria-hidden="true" />
      <span className="hero-orbit orbit-a" aria-hidden="true" />
      <span className="hero-orbit orbit-b" aria-hidden="true" />
      <div className="brand-login"><span className="brand-mark">L</span>LuxuryStay</div>
      <span className="kicker"><Icon name="Crown" size={12} />LuxuryStay Privilege</span>
      <h1>Every stay,<br /><em>beautifully</em> managed.</h1>
      <p>Every room, booking and bill for the whole hotel chain, in one place.</p>
      <ul><li><Icon name="Rooms" size={18} />Live room board</li><li><Icon name="Billing" size={18} />Reservations and billing</li><li><Icon name="Housekeeping" size={18} />Housekeeping in sync</li></ul>
      <div className="hero-showcase" aria-hidden="true">
        <div className="showcase-top"><span className="showcase-dots"><i /><i /><i /></span><span>operations.live</span><b>LIVE</b></div>
        <div className="showcase-stats">
          <div><small>OCCUPANCY</small><strong>84%</strong></div>
          <div><small>ARRIVALS</small><strong>12</strong></div>
          <div><small>REVENUE</small><strong>$8.4k</strong></div>
        </div>
        <div className="showcase-rooms">
          <span className="mini-key occupied">101</span><span className="mini-key available">102</span>
          <span className="mini-key cleaning">201</span><span className="mini-key reserved">301</span>
        </div>
        <svg className="showcase-spark" viewBox="0 0 240 40" preserveAspectRatio="none"><path d="M0 30 C30 26 45 10 75 16 S120 34 150 18 S200 8 240 5" /></svg>
      </div>
      <span className="foot-note">LuxuryStay · Hospitality OS</span>
    </aside>
    <div className="auth-panel">
      <form onSubmit={submit} className="auth-card">
        <span className="auth-vip"><Icon name="Crown" size={11} />VIP ACCESS</span>
        <span className="eyebrow"><Icon name="Shield" size={12} />{mode === 'login' ? 'Welcome back' : 'Join as a guest'}</span>
        <h2>{mode === 'login' ? 'Log in' : 'Create guest account'}</h2>
        <p className="auth-sub">{mode === 'login' ? 'Sign in to manage your stay and requests.' : 'A quick account is all you need.'}</p>
        {mode === 'register' && <label>Full name<input value={f.name} onChange={set('name')} required /></label>}
        <label>Email<input type="email" value={f.email} onChange={set('email')} required /></label>
        <label>Password<input type="password" minLength={6} value={f.password} onChange={set('password')} required /></label>
        <Err msg={err} />{note && <p className="ok">{note}</p>}
        <button className="btn" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}</button>
        <button type="button" className="link" disabled={busy} onClick={switchMode}>
          {mode === 'login' ? 'Guest? Create an account' : 'Have an account? Log in'}</button>
        <p className="auth-foot">Secure access for guests and staff</p>
        <p className="legal-links">
          <button type="button" className="link" onClick={() => setLegal('privacy')}>Privacy Policy</button>
          <span aria-hidden="true">·</span>
          <button type="button" className="link" onClick={() => setLegal('cookies')}>Cookie Policy</button>
        </p>
      </form>
    </div>
    {!legal && <CookieNotice />}
    <LegalDialog kind={legal} onClose={() => setLegal(null)} />
  </div>;
}
