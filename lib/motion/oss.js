import { gsap, reduced, fadeGroup, revealOnScroll } from './core';

// Open source: the heading inks in, then each pull request row draws its rule like a ledger line.
export function openSource() {
  if (reduced) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  revealOnScroll($('.oss__title'), { start: 'top 82%', add: (tl, at) => {
    // the intro holds a link, so it fades in whole rather than word by word
    fadeGroup([$('.oss__eyebrow'), $('.oss__intro')])(tl, at + 0.2);
  } });
  const figs = $$('.oss__figures li');
  gsap.set(figs, { autoAlpha: 0, y: 24 });
  gsap.to(figs, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'reveal', stagger: 0.1, scrollTrigger: { trigger: '.oss__figures', start: 'top 88%', once: true } });

  $$('.pr').forEach((row) => {
    const rule = $('.pr__rule', row), parts = $$('.pr__num, .pr__body, .pr__add, .pr__state, .pr__arrow', row);
    gsap.set(rule, { scaleX: 0 });
    gsap.set(parts, { autoAlpha: 0, y: 14 });
    gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 92%', once: true } })
      .to(rule, { scaleX: 1, duration: 1.1, ease: 'dad' }, 0)
      .to(parts, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'reveal', stagger: 0.05 }, 0.15);
  });
  gsap.from('.oss__all', { autoAlpha: 0, y: 16, duration: 0.8, ease: 'reveal', scrollTrigger: { trigger: '.oss__all', start: 'top 95%', once: true } });
}
