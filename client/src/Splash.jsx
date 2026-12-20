import { useEffect, useState } from 'react';
import { Icon } from './ui.jsx';

// A short VIP curtain that clears once the app's fonts are ready.
export default function Splash() {
  const [leaving, setLeaving] = useState(false), [gone, setGone] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const timers = [];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const minimum = reduced ? 400 : 1400;
    const started = performance.now();
    const finish = () => {
      if (cancelled) return;
      const wait = Math.max(0, minimum - (performance.now() - started));
      timers.push(setTimeout(() => setLeaving(true), wait));
      timers.push(setTimeout(() => setGone(true), wait + 420));
    };
    if (document.fonts?.ready) document.fonts.ready.then(finish);
    else finish();
    return () => { cancelled = true; timers.forEach(clearTimeout); };
  }, []);

  if (gone) return null;
  return <div className={`splash${leaving ? ' leaving' : ''}`} role="status" aria-label="LuxuryStay loading">
    <span className="splash-glow" aria-hidden="true" />
    <div className="splash-emblem" aria-hidden="true">
      <span className="splash-orbit" />
      <span className="splash-orbit inner" />
      <span className="splash-crown"><Icon name="Crown" size={15} /></span>
      <span className="splash-mark">L</span>
    </div>
    <span className="splash-eyebrow">LuxuryStay Privilege</span>
    <h1 className="splash-title">LuxuryStay</h1>
    <span className="splash-rule" aria-hidden="true"><i /></span>
    <p className="splash-tag">Every stay, beautifully managed.</p>
    <span className="splash-bar" aria-hidden="true"><i /></span>
    <span className="splash-foot">Hospitality OS · Privilege Access</span>
  </div>;
}
