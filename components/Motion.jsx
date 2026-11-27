'use client';
import { useEffect } from 'react';

// All animation lives in lib/motion. It mutates the static DOM after hydration,
// so it is loaded once, on the client only.
export default function Motion() {
  useEffect(() => {
    let off = false;
    import('@/lib/motion').then((m) => !off && m.init());
    return () => { off = true; };
  }, []);
  return null;
}
