import { useEffect, useState } from 'react';

/**
 * Premium splash with pulsing Om. Auto-fades after 1.6s.
 * Renders once per session (sessionStorage flag).
 */
export default function Splash() {
  const [show, setShow] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !sessionStorage.getItem('shloka:splashed');
  });

  useEffect(() => {
    if (!show) return;
    sessionStorage.setItem('shloka:splashed', '1');
    const t = setTimeout(() => setShow(false), 2400);
    return () => clearTimeout(t);
  }, [show]);

  if (!show) return null;
  return (
    <div className="splash" aria-hidden>
      <div className="om-big">ॐ</div>
      <div className="splash-tag">Memorise. Reflect. Remember.</div>
    </div>
  );
}
