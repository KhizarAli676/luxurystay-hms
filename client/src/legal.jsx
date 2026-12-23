import { useEffect, useState } from 'react';
import { Icon } from './ui.jsx';

const SECTIONS = {
  privacy: {
    title: 'Privacy Policy',
    icon: 'Shield',
    updated: 'December 2026',
    body: [
      ['What we collect', 'Account details you provide (name, email) and the hotel information staff enter to run operations (guests, bookings, rooms, billing records, housekeeping requests and feedback).'],
      ['How we use it', 'Only to operate LuxuryStay: sign you in, show the right workspace for your role, manage reservations and requests, and keep an audit-friendly record of hotel activity.'],
      ['Passwords & security', 'Passwords are never stored in plain text. Sign-in is handled by Supabase Auth, which stores passwords using secure one-way hashing and protects sessions with expiring access tokens.'],
      ['Who can see data', 'Access is role-based. Staff only see the areas their role allows; guests only see their own requests/feedback. Administrators manage staff access.'],
      ['Storage & sharing', 'Data is stored in our Supabase database. We do not sell personal data. We only share data with the infrastructure needed to run this service (hosting and database providers).'],
      ['Your choices', 'You can ask an administrator to correct or remove your account data. For privacy questions, contact the hotel administrator.'],
    ],
  },
  cookies: {
    title: 'Cookie & Storage Policy',
    icon: 'File',
    updated: 'December 2026',
    body: [
      ['No tracking cookies', 'LuxuryStay does not use advertising or tracking cookies.'],
      ['Essential browser storage', 'We use your browser\'s local storage only for what is necessary to run the app: your sign-in session (access/refresh tokens) and your light/dark theme preference.'],
      ['Why it is needed', 'Without this essential storage you would be signed out on every refresh and your theme choice would not be remembered.'],
      ['How to clear it', 'You can clear this data any time by logging out or clearing your browser site data for this site. Clearing it will sign you out.'],
    ],
  },
};

export function LegalDialog({ kind, onClose }) {
  const s = SECTIONS[kind];
  useEffect(() => {
    if (!s) return;
    const onKey = e => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [s, onClose]);
  if (!s) return null;
  return <div className="modal legal-modal" role="dialog" aria-modal="true" aria-label={s.title} onClick={e => e.target === e.currentTarget && onClose()}>
    <div className="paper legal-paper">
      <div className="legal-head">
        <span className="eyebrow"><Icon name={s.icon} size={12} />LuxuryStay · Legal</span>
        <h2>{s.title}</h2>
        <p className="legal-updated">Last updated: {s.updated}</p>
      </div>
      <div className="legal-body">
        {s.body.map(([h, p]) => <section key={h} className="legal-section"><h3>{h}</h3><p>{p}</p></section>)}
      </div>
      <div className="row end legal-actions">
        <button className="btn" onClick={onClose}>Close</button>
      </div>
    </div>
  </div>;
}

export function CookieNotice() {
  const [open, setOpen] = useState(() => !localStorage.getItem('ls-cookie-notice'));
  if (!open) return null;
  const accept = () => { localStorage.setItem('ls-cookie-notice', '1'); setOpen(false); };
  return <div className="cookie-note" role="dialog" aria-label="Cookie notice">
    <div className="cookie-note-inner">
      <span className="cookie-note-icon"><Icon name="Shield" size={18} /></span>
      <p><strong>Essential storage only.</strong> We use local storage for sign-in and your theme preference — no tracking cookies. <button type="button" className="link cookie-link" onClick={() => window.dispatchEvent(new CustomEvent('open-legal', { detail: 'cookies' }))}>Cookie policy</button></p>
      <button className="btn sm" onClick={accept}>Got it</button>
    </div>
  </div>;
}
