'use client';
import { useEffect } from 'react';

// All animation lives in lib/motion. It mutates the static DOM after hydration,
// so it is loaded once, on the client only.
export default function Motion() {
  useEffect(() => {
    let off = false;
    const start = () => import('@/lib/motion').then((m) => !off && m.init());
    // Wait behind the password gate so the intro plays once the site is unlocked.
    if (document.documentElement.classList.contains('unlocked')) start();
    else window.addEventListener('vp:unlock', start, { once: true });
    return () => { off = true; window.removeEventListener('vp:unlock', start); };
  }, []);
  return null;
}
