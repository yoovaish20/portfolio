import { gsap, reduced, inkText, fadeGroup, revealOnScroll } from './core';

// Certificates: each frame is wiped open like a brush stroke, then the text inks in.
export function certificates() {
  if (reduced) return;
  const $ = (s, r = document) => r.querySelector(s);
  revealOnScroll($('.certs__title'), { start: 'top 82%', add: (tl, at) => tl.add(inkText($('.certs__intro')).tween(), at + 0.35) });
  document.querySelectorAll('.cert').forEach((c, i) => {
    const frame = $('.cert__frame', c), at = (i % 2) * 0.12;
    gsap.set(frame, { clipPath: 'inset(0% 100% 0% 0%)' });
    revealOnScroll($('.cert__title', c), {
      trigger: c, start: 'top 85%', delay: at + 0.3,
      add: (tl) => {
        tl.to(frame, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'dad' }, at);
        tl.fromTo($('.cert__img', c), { scale: 1.12 }, { scale: 1, duration: 1.8, ease: 'reveal', clearProps: 'transform' }, at);
        fadeGroup([$('.cert__meta', c)])(tl, at + 0.2);
        tl.add(inkText($('.cert__text', c)).tween(), at + 0.65);
        fadeGroup([$('.cert__link', c)])(tl, at + 0.95);
      },
    });
  });
}
