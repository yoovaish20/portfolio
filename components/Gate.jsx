'use client';
import { useEffect, useRef, useState } from 'react';
import { Logo } from './ui';

import { GATE_PASSWORD, GATE_KEY } from '@/lib/gate';

// A client-side curtain for a static site, not real access control.

export default function Gate() {
  const [err, setErr] = useState('');
  const input = useRef(null);

  useEffect(() => {
    if (!document.documentElement.classList.contains('unlocked')) input.current?.focus();
  }, []);

  function submit(e) {
    e.preventDefault();
    if (input.current.value !== GATE_PASSWORD) {
      setErr('That password is not right. Try again.');
      input.current.select();
      return;
    }
    try { localStorage.setItem(GATE_KEY, GATE_PASSWORD); } catch (_) {}
    document.documentElement.classList.add('unlocked');
    window.dispatchEvent(new Event('vp:unlock'));
  }

  return (
    <div className="gate" role="dialog" aria-modal="true" aria-labelledby="gate-title">
      <form className="gate__card" onSubmit={submit}>
        <span className="gate__logo"><Logo /></span>
        <p className="gate__eyebrow label">Private preview</p>
        <h1 className="gate__title" id="gate-title">This site is locked for now</h1>
        <label className="gate__label" htmlFor="gate-pw">Password</label>
        <input
          ref={input}
          id="gate-pw"
          className="gate__input"
          type="password"
          autoComplete="current-password"
          aria-invalid={!!err}
          aria-describedby={err ? 'gate-err' : undefined}
          onInput={() => err && setErr('')}
        />
        <p className="gate__err" id="gate-err" role="alert">{err}</p>
        <button className="gate__btn" type="submit">Enter</button>
      </form>
    </div>
  );
}
