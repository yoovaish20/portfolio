// Browser-only motion core. Imported dynamically from a client component.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CustomEase } from 'gsap/CustomEase';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, CustomEase, SplitText);
gsap.config({ force3D: true });
CustomEase.create('dad', '0.625,0.05,0,1');
CustomEase.create('reveal', '0.16,1,0.3,1');
CustomEase.create('melt', '0.3,0.2,0.35,1');
CustomEase.create('veilOut', '0.25,0.45,0.25,1');
CustomEase.create('veilIn', '0.35,0.1,0.25,1');

export { gsap, ScrollTrigger };
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
export const rand = gsap.utils.random;

// ------------------------------------------------------------ lite mode
const q = new URLSearchParams(location.search).get('lite');
const weak = (navigator.deviceMemory !== undefined && navigator.deviceMemory <= 4) || (navigator.hardwareConcurrency || 8) <= 4;
const slow = navigator.connection && (navigator.connection.saveData || /2g|3g/.test(navigator.connection.effectiveType || ''));
export const lite = { on: q === '1' || (q !== '0' && (weak || slow)) };
if (lite.on) document.documentElement.classList.add('is-lite');

// ------------------------------------------------------------ smooth scroll
export let lenis = null;
export function initScroll() {
  if (reduced) return;
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  if (document.documentElement.classList.contains('intro-on')) lenis.stop();
}
export const scrollTo = (y, opts = {}) => {
  if (lenis) return lenis.scrollTo(y, opts);
  const top = typeof y === 'number' ? y : y.getBoundingClientRect().top + window.scrollY;
  window.scrollTo({ top, behavior: opts.immediate || reduced ? 'auto' : 'smooth' });
};

// ------------------------------------------------------------ text reveal ("ink sweep")
export const W = { duration: 1.2, stagger: 0.1, rise: 0.14, from: 28.6, text: 0.35 };
export const FADE = { y: 24, duration: 0.9, ease: 'reveal' };
const inOut = gsap.parseEase('power1.inOut');
const splits = new WeakMap();

function glueWords(el) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) if (walker.currentNode.data.includes(' ') && !walker.currentNode.parentElement.closest('.nobr')) nodes.push(walker.currentNode);
  for (const t of nodes) {
    const frag = document.createDocumentFragment();
    const parts = t.data.split(/(\s+)/); // word, space, word, space…
    for (let i = 0; i < parts.length; i += 4) {
      const w1 = parts[i], gap = parts[i + 1], w2 = parts[i + 2], after = parts[i + 3];
      if (w1 && w2 !== undefined && w2 !== '') {
        const sp = document.createElement('span'); sp.className = 'nobr'; sp.textContent = w1 + gap + w2; frag.append(sp);
      } else { if (w1) frag.append(w1); if (gap) frag.append(gap); if (w2) frag.append(w2); }
      if (after) frag.append(after);
    }
    t.replaceWith(frag);
  }
}

export function inkText(targets) {
  const els = [].concat(targets instanceof NodeList ? [...targets] : targets).filter(Boolean);
  const st = { p: 0 };
  const sp = [];
  const paint = () => {
    const lines = sp.flatMap((s) => s.lines || []);
    const total = W.duration + W.stagger * Math.max(0, lines.length - 1);
    lines.forEach((l, i) => {
      const f = inOut(Math.min(1, Math.max(0, (st.p * total - i * W.stagger) / W.duration)));
      if (f >= 1) { if (l.classList.contains('wv-on')) { l.classList.remove('wv-on'); l.style.transform = ''; } return; }
      l.classList.add('wv-on');
      l.style.setProperty('--wv', (W.from + (100 - W.from) * f).toFixed(2));
      l.style.transform = `translateY(${((1 - f) * W.rise).toFixed(3)}em)`;
    });
  };
  for (const el of els) {
    splits.get(el)?.revert();
    if (getComputedStyle(el).display === 'block') el.classList.add('wv-host');
    glueWords(el);
    const align = getComputedStyle(el).textAlign;
    const s = SplitText.create(el, {
      type: 'lines', linesClass: 'wv-l', autoSplit: true, aria: 'none',
      onSplit(self) {
        const ink = getComputedStyle(el).color;
        for (const l of self.lines) {
          l.style.setProperty('--wv-ink', ink);
          if (align === 'center') l.style.marginInline = 'auto'; else l.classList.add('wv-s');
        }
        if (sp.length === els.length) paint();
      },
    });
    sp.push(s); splits.set(el, s);
  }
  paint();
  const count = sp.reduce((n, s) => n + (s.lines?.length || 0), 0);
  const dur = W.duration + W.stagger * Math.max(0, count - 1);
  return {
    set: (p) => { gsap.killTweensOf(st); st.p = p; paint(); },
    tween: (o = {}) => gsap.to(st, { p: 1, duration: dur, ease: 'none', onUpdate: paint, ...o }),
  };
}

// fade-up group for things that can't be line-split (buttons, lists…)
export function fadeGroup(els, { stagger = 0.08, alpha = 'autoAlpha' } = {}) {
  els = [...els].filter(Boolean);
  const textEls = els.filter((e) => e.matches('p, h1, h2, h3, h4, dt, dd') && !e.querySelector('img, svg, .btn'));
  const rest = els.filter((e) => !textEls.includes(e));
  const t = textEls.length && !reduced ? inkText(textEls) : null;
  if (rest.length && !reduced) gsap.set(rest, { [alpha]: 0, y: FADE.y });
  return (tl, at = 0) => {
    if (t) tl.add(t.tween(), at);
    if (rest.length && !reduced) tl.to(rest, { ...FADE, [alpha]: 1, y: 0, stagger, clearProps: 'transform' }, at);
    return tl;
  };
}

// heading reveal bound to scroll
export function revealOnScroll(el, { trigger = el, start = 'top 85%', delay = 0, add } = {}) {
  if (reduced || !el) return;
  const t = inkText(el);
  const tl = gsap.timeline({ paused: true }).add(t.tween(), delay);
  add?.(tl, delay);
  ScrollTrigger.create({ trigger, start, onEnter: () => tl.timeScale(1).play(), onLeaveBack: () => tl.timeScale(2).reverse() });
}

// ------------------------------------------------------------ link "roll"
function rollWrap(node, icon) {
  const r = document.createElement('span');
  r.className = icon ? 'link-roll link-roll--icon' : 'link-roll';
  const a = document.createElement('span'); a.append(node);
  const b = a.cloneNode(true); b.setAttribute('aria-hidden', 'true');
  r.append(a, b);
  return r;
}
export function initLinkRolls(root = document) {
  root.querySelectorAll(':is(a:not([class]), .link):not(:is(h1,h2,h3) *)').forEach((el) => {
    if (el.dataset.roll) return;
    el.dataset.roll = '1';
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.data.trim() && !n.parentElement.closest('svg') ? 1 : 2) });
    const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach((t) => {
      const frag = document.createDocumentFragment();
      for (const part of t.data.split(/(\s+)/)) if (part) frag.append(/\s/.test(part) ? document.createTextNode(part) : rollWrap(document.createTextNode(part)));
      t.replaceWith(frag);
    });
    el.querySelectorAll('svg.icon').forEach((s) => s.replaceWith(rollWrap(s.cloneNode(true), true)));
  });
}

// ------------------------------------------------------------ ink button
function brushMask(w, h, f, seed) {
  const Wd = Math.round((w + 2 * f) * 2), H = Math.round(h * 2), L = f * 2;
  const c = document.createElement('canvas'); c.width = Wd; c.height = H;
  const x = c.getContext('2d'), img = x.createImageData(Wd, H);
  const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  const vn = (n) => { const i = Math.floor(n), t = n - i, u = t * t * (3 - 2 * t); return hash(i) * (1 - u) + hash(i + 1) * u; };
  const ss = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let y = 0; y < H; y++) {
    const yy = y / 2;
    const edge = (o) => Math.min(0.86, Math.max(0.14, 0.5 + 0.55 * (vn((yy / h) * 1.5 + seed + o) - 0.5) + 0.16 * (vn(yy / 2.2 + seed * 7 + o * 3) - 0.5)));
    const a = edge(0), b = edge(11);
    for (let px = 0; px < Wd; px++) {
      let al = 1;
      if (px < L) al = ss(a - 0.2, a + 0.04, px / L + (hash(px * 0.73 + y * 1.37 + seed) - 0.5) * 0.06) * ss(0, 0.06, px / L);
      else if (px >= Wd - L) { const t = (Wd - 1 - px) / L; al = ss(b - 0.2, b + 0.04, t + (hash(px * 0.73 + y * 1.37 + seed) - 0.5) * 0.06) * ss(0, 0.06, t); }
      img.data[(y * Wd + px) * 4 + 3] = al * 255;
    }
  }
  x.putImageData(img, 0, 0);
  return c.toDataURL();
}
function roll(el) {
  if (!el) return;
  const r = document.createElement('span'); r.className = 'ink-btn__roll';
  const a = document.createElement('span'); a.append(...el.childNodes);
  const b = a.cloneNode(true); b.setAttribute('aria-hidden', 'true');
  r.append(a, b); el.append(r);
}
export function initInkButtons() {
  document.querySelectorAll('.ink-btn').forEach((btn, idx) => {
    if (btn.dataset.ink) return;
    btn.dataset.ink = '1';
    roll(btn.querySelector('.ink-btn__label'));
    roll(btn.querySelector('.ink-btn__icon'));
    const face = document.createElement('span'); face.className = 'ink-btn__face'; face.append(...btn.childNodes);
    const wash = document.createElement('span'); wash.className = 'ink-btn__wash'; wash.setAttribute('aria-hidden', 'true'); wash.append(face.cloneNode(true));
    btn.append(face, wash);
    const s = { p: 0, dir: 1, w: 0, h: 0, f: 0 };
    let key = '', tw = null, target = 0, touch = false, inside = false;
    const setM = (k, v) => { wash.style.setProperty(`mask-${k}`, v); wash.style.setProperty(`-webkit-mask-${k}`, v); };
    const pos = () => { const span = 2 * (s.w + s.f); const x = s.dir > 0 ? -(s.w + 2 * s.f) + s.p * span : s.w - s.p * span; setM('position', `${x}px 0`); };
    const size = () => {
      const w = btn.offsetWidth, h = btn.offsetHeight, k = `${w}x${h}`;
      if (!w || k === key) return;
      key = k; s.w = w; s.h = h; s.f = Math.round(Math.min(w * 0.4, h * 1.6));
      setM('image', `url(${brushMask(w, h, s.f, 3.7 + idx * 1.9)})`);
      setM('size', `${w + 2 * s.f}px ${h}px`);
      btn.classList.add('is-ready'); pos();
    };
    const go = (p, d) => {
      tw?.kill(); target = p;
      if (reduced) { s.p = p === 1 ? 0 : p; pos(); return; }
      tw = gsap.to(s, { p, duration: d * Math.abs(p - s.p) * 2, ease: 'melt', onUpdate: pos, onComplete: () => { if (s.p === 1) { s.p = 0; pos(); } } });
    };
    const enter = (fromLeft, d) => { size(); if (s.p === 0) s.dir = fromLeft ? 1 : -1; btn.classList.add('is-inked'); go(0.5, d); };
    const leave = () => { btn.classList.remove('is-inked'); if (!(s.p === 0 && target !== 0.5)) go(1, touch ? 0.4 : 1.1); };
    document.fonts.ready.then(size);
    new ResizeObserver(() => { key = ''; size(); }).observe(btn);
    btn.addEventListener('pointerenter', (e) => { inside = true; touch = e.pointerType === 'touch'; const r = btn.getBoundingClientRect(); enter(e.clientX < r.left + r.width / 2, touch ? 0.4 : 1.1); });
    btn.addEventListener('pointerleave', () => { inside = false; if (!btn.matches(':focus-visible')) leave(); });
    btn.addEventListener('focus', () => btn.matches(':focus-visible') && enter(true, 1.1));
    btn.addEventListener('blur', () => !inside && leave());
  });
}

// ------------------------------------------------------------ leaves / petals emitter
export function emitter(box, { max = 10, sizes = [12, 40], wind = [-240, -80], every = [0.5, 1.4], fade = 1, sprites }) {
  let on = false, next = null;
  const live = new Set();
  const draw = () => live.forEach((p) => { const s = p.s; p.el.style.transform = `translate(${s.xPercent.toFixed(2)}%,0) translate3d(${s.x.toFixed(2)}px,${s.y.toFixed(2)}px,0) rotate(${s.rotation.toFixed(2)}deg) scale(${s.scaleX.toFixed(3)},1)`; });
  let ticking = false;
  const tick = () => { const want = live.size > 0; if (want !== ticking) { ticking = want; want ? gsap.ticker.add(draw) : gsap.ticker.remove(draw); } };
  function spawn({ seeded = false, gust = 0 } = {}) {
    if (!box.isConnected) return;
    const w = box.clientWidth, h = box.clientHeight, size = rand(...sizes);
    const big = size > sizes[0] + (sizes[1] - sizes[0]) * 0.75, small = size < sizes[0] + (sizes[1] - sizes[0]) * 0.2;
    const dur = rand(8, 14) * (big ? 0.65 : small ? 1.3 : 1) * (gust ? 0.7 : 1);
    const el = document.createElement('img'); el.className = 'leaf'; el.alt = ''; el.src = gsap.utils.random(sprites);
    el.style.width = `${size}px`;
    const op = (small ? 0.5 : big ? 0.9 : 0.8) * fade;
    el.style.opacity = op;
    box.append(el);
    const s = { x: gust ? w + rand(20, 120) : rand(0.05, 1.1) * w, y: gust ? rand(-0.05, 0.45) * h : -60, rotation: rand(0, 360), scaleX: 1, xPercent: 0 };
    const p = { el, s };
    p.tw = [
      gsap.to(s, { y: h + 80, duration: dur, ease: 'none', onComplete: () => kill(p) }),
      gust ? gsap.to(s, { x: `-=${rand(gust * 0.5, gust)}`, duration: dur * 0.6, ease: 'expo.out' }) : gsap.to(s, { x: `+=${rand(...wind)}`, duration: dur, ease: 'sine.inOut' }),
      gsap.to(s, { rotation: `+=${rand(-320, 320)}`, duration: dur, ease: 'none' }),
      gsap.fromTo(s, { scaleX: 1 }, { scaleX: -1, duration: rand(0.9, 1.8), yoyo: true, repeat: Math.ceil(dur / 0.9), ease: 'sine.inOut' }),
      gsap.to(s, { xPercent: rand(-140, 140), duration: rand(1.2, 2.2), yoyo: true, repeat: Math.ceil(dur / 1.6), ease: 'sine.inOut' }),
    ];
    if (seeded) { const at = rand(0.05, 0.55); p.tw.forEach((t) => t.progress(at)); gsap.fromTo(el, { opacity: 0 }, { opacity: op, duration: 1.2 }); }
    live.add(p); tick();
  }
  function kill(p) { p.tw.forEach((t) => t.kill()); live.delete(p); p.el.remove(); tick(); }
  function loop() {
    if (!on) return;
    if (box.childElementCount < (lite.on ? Math.max(1, Math.round(max / 3)) : max) && !document.hidden) spawn();
    next = gsap.delayedCall(rand(...every), loop);
  }
  return {
    start({ seed = 0 } = {}) { if (on || reduced) return; on = true; for (let i = 0; i < seed; i++) spawn({ seeded: true }); loop(); },
    stop() { on = false; next?.kill(); },
    gust(n, g = box.clientWidth * 0.9) { for (let i = 0; i < n; i++) gsap.delayedCall(i * 0.07, () => spawn({ gust: g })); },
  };
}
