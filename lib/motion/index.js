import { gsap, ScrollTrigger, reduced, finePointer, lite, lenis, initScroll, scrollTo, inkText, fadeGroup, revealOnScroll, initLinkRolls, initInkButtons, emitter, rand } from './core';
import * as A from './art';
import { inkImage, veil, tide, water } from './gl';
import { projects } from './projects';
import { certificates } from './certificates';
import { openSource } from './oss';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const html = document.documentElement;
const renders = new Set();
const warm = []; // heavy, idempotent jobs: pre-baked in idle time so scrolling never waits on them
const once = (fn) => { let p = null; return () => (p ||= fn()); };
let booted = false;

export async function init() {
  if (booted) return;
  booted = true;
  initScroll();
  const art = await makeArt();
  // hero art first, everything else only when it gets close to the viewport
  const heroEl = $('.hero');
  const imgs = $$('img[data-art]');
  await Promise.all(imgs.filter((i) => heroEl.contains(i)).map((i) => art.get(i.dataset.art).then((u) => (i.src = u))));
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    art.get(e.target.dataset.art).then((u) => (e.target.src = u));
  }), { rootMargin: '150% 0px' });
  imgs.filter((i) => !heroEl.contains(i)).forEach((i) => io.observe(i));
  initLinkRolls();
  initInkButtons();
  hero(art);
  tags();
  pond(art);
  passages(art);
  skills();
  openSource();
  certificates();
  profile(art);
  contact();
  menu(art);
  anchors(art);
  pageLeaves(art);
  // after the first screen is ready, bake everything else in the background
  const start = () => setTimeout(async () => {
    for (const k of ['ripple1', 'ripple2', 'ripple3', 'twig', 'twig2']) warm.push(() => art.get(k));
    for (const job of warm) { await A.idle(); await job(); }
  }, 600);
  if (html.classList.contains('intro-on')) {
    const mo = new MutationObserver(() => { if (!html.classList.contains('intro-on')) { mo.disconnect(); start(); } });
    mo.observe(html, { attributes: true, attributeFilter: ['class'] });
    setTimeout(() => { mo.disconnect(); start(); }, 9000);
  } else start();
  addEventListener('resize', () => renders.forEach((r) => r()));
  document.fonts.ready.then(() => ScrollTrigger.refresh());
}

const DPR = () => (lite.on ? 1 : Math.min(devicePixelRatio || 1, 2));
async function makeArt() {
  const d = DPR(), W = innerWidth, H = innerHeight, rem = 16;
  const px = (css, max) => Math.min(max, Math.ceil(css * d));
  const land = px(W + 6 * rem, 2400);
  const pine = px(Math.max(W * 0.36, H * 0.46, W < H ? W * 0.62 : 0), 1200);
  const branch = px(W < H ? W * 0.92 : Math.min(W * 0.56, 980), 2400);
  const twig = px(Math.min(W * 0.4, 30 * rem), 1000), twig2 = px(W * 0.34 * 1.5, 1000);
  const tag = px(Math.min(W, 28 * rem), 1261);
  const recipe = {
    far: [() => A.mountains('far'), land, (land * 1340) / 2400],
    mid: [() => A.mountains('mid'), land, (land * 1340) / 2400],
    near: [() => A.mountains('near'), land, (land * 1340) / 2400],
    pineL: [() => A.pine('L'), pine, (pine * 1340) / 1200],
    pineR: [() => A.pine('R'), pine, (pine * 1340) / 1200],
    branch: [() => A.heroBranch(), branch, (branch * 1340) / 2400],
    tagBranch: [() => A.tagBranch(), tag, (tag * 271) / 1261],
    twig: [() => A.twig(3), twig, twig],
    twig2: [() => A.twig(8, '#bdbdbb'), twig2, twig2],
    ripple1: [() => A.ripple(0), 875, 301], ripple2: [() => A.ripple(1), 875, 301], ripple3: [() => A.ripple(2), 875, 301],
  };
  const cache = new Map();
  const get = (k) => {
    if (k === 'petal') return Promise.resolve(petals[0]);
    if (!cache.has(k)) { const [make, w, h] = recipe[k]; cache.set(k, A.idle().then(() => A.bake(make(), w, h))); }
    return cache.get(k);
  };
  const sprite = (url, size) => A.bake(url, size, size);
  let petals;
  const [p4, leaves, blooms] = await Promise.all([
    Promise.all([0, 1, 2, 3].map((i) => sprite(A.petal(i), 120))),
    Promise.all([0, 1, 2, 3].map((i) => sprite(A.leaf(i), 120))),
    Promise.all([0, 1, 2].map((i) => sprite(A.blossom(i), 96))),
  ]);
  petals = p4;
  return { get, petals, leaves, blooms, petal: petals[0] };
}

// ================================================================ hero
function hero(art) {
  const sec = $('.hero');
  const planes = $$('.plane', sec);
  const imgs = $$('.scene-img', sec);
  const word = $('.hero__word', sec);
  const enso = $('.scene__enso', sec), path = $('.enso__path', sec), seal = $('.enso__seal', sec);
  const mists = $$('.mist:not(.mist--hero)', sec), mistHero = $('.mist--hero', sec);
  const pines = [$('.scene-img--left', sec), $('.scene-img--right', sec)];
  const branch = $('.scene-img--branch', sec);
  const title = $('.hero__title', sec), lead = $('.hero__lead', sec);
  const bits = [$('.hero__label', sec), $('.hero__actions', sec), $('.hero__tags', sec)];
  const header = $('.site-header');
  path.setAttribute('d', A.ensoPath());
  const len = path.getTotalLength();
  const back = emitter($('.scene__leaves--back', sec), { max: 5, sizes: [14, 30], every: [1.2, 2.6], sprites: art.leaves });
  const front = emitter($('.scene__leaves--front', sec), { max: 1, sizes: [36, 50], every: [3, 6], sprites: art.leaves });

  const tTitle = reduced ? null : inkText(title);
  const tLead = reduced ? null : inkText(lead);
  tTitle?.set(0); tLead?.set(0);

  const ambient = () => {
    if (reduced) return;
    mists.forEach((m, i) => {
      gsap.to(m, { xPercent: i % 2 ? -6 : 6, duration: 9 + i * 3, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      gsap.to(m, { scaleY: 1.25, duration: 5 + i * 2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    });
    gsap.fromTo(branch, { rotation: 1.2 }, { rotation: -2.2, duration: 3.8, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    pines.forEach((p, i) => gsap.fromTo(p, { skewX: 0 }, { skewX: i ? -1.8 : 1.8, duration: 4.5 + i, ease: 'sine.inOut', yoyo: true, repeat: -1, transformOrigin: '50% 100%' }));
    ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'bottom top', onToggle: (s) => (s.isActive ? (back.start({ seed: 2 }), front.start()) : (back.stop(), front.stop())) });
    back.start({ seed: 2 }); front.start();
    // scroll parallax + dissolve
    gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom top', scrub: true } })
      .to(planes.map((p) => p), { yPercent: (i, el) => 18 * (1 - Math.min(+el.dataset.depth / 60, 1)), ease: 'none' }, 0)
      .to(word, { yPercent: 22, scale: 0.94, ease: 'none' }, 0);
    gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top top', end: '+=520', scrub: 1.2 } })
      .to(['.scene__fog', '.scene__melt'], { scaleY: 1, ease: 'melt' }, 0)
      .to('.scene__grain', { opacity: 0, ease: 'none' }, 0);
    // mouse parallax
    if (finePointer) {
      const q = planes.map((p) => [gsap.quickTo(p, 'x', { duration: 1.4, ease: 'power3.out' }), gsap.quickTo(p, 'y', { duration: 1.4, ease: 'power3.out' }), +p.dataset.depth]);
      addEventListener('pointermove', (e) => {
        if (scrollY > innerHeight) return;
        const mx = e.clientX / innerWidth - 0.5, my = e.clientY / innerHeight - 0.5;
        q.forEach(([qx, qy, d]) => { qx(-mx * d * 1.5); qy(-my * d * 0.9); });
      });
    }
  };

  const finish = () => {
    html.classList.remove('intro-on', 'intro-js');
    try { sessionStorage.setItem('vpIntroSeen', '1'); } catch (_) {}
    lenis?.start();
    ScrollTrigger.refresh();
  };

  if (!html.classList.contains('intro-on')) {
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: 0 });
    gsap.set(enso, { opacity: 0.55, y: -20 });
    ambient();
    if (!reduced) gsap.timeline({ delay: 0.15 }).add(tTitle.tween(), 0).add(tLead.tween(), 0.35);
    return;
  }

  // ----- first-visit intro
  gsap.set([...imgs, word, enso, header, ...bits, title, lead], { opacity: 0 });
  html.classList.add('intro-js');
  gsap.set(title, { opacity: 1 }); gsap.set(lead, { opacity: 1 });
  gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
  gsap.set(seal, { opacity: 0, scale: 1.8, rotation: -18 });
  const tl = gsap.timeline({ defaults: { ease: 'reveal' }, onComplete: finish, paused: true });
  tl.fromTo('.plane--sky', { scale: 1.1, opacity: 0 }, { scale: 1, opacity: 1, duration: 2.4 }, 0)
    .add(() => { back.start({ seed: 3 }); front.start(); }, 0)
    .fromTo(planes, { scale: (i, el) => 1 + +el.dataset.depth * 0.0016 }, { scale: 1, duration: 3.4, ease: 'power2.out' }, 0)
    .fromTo(imgs, { yPercent: 4, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.8, stagger: 0.1 }, 0.05)
    .from(mists, { opacity: 0, duration: 2 }, 0.2)
    .to(enso, { opacity: 1, duration: 0.6 }, 0.3)
    .to(path, { strokeDashoffset: 0, duration: 1.7, ease: 'melt' }, 0.35)
    .fromTo(branch, { x: 60, y: -40 }, { x: 0, y: 0, duration: 2 }, 0.3)
    .add(() => back.gust(5), 1.5)
    .add(() => front.gust(2), 1.6)
    .to(branch, { skewY: -3, duration: 0.5, ease: 'power2.out' }, 1.5)
    .to(branch, { skewY: 0, duration: 1.6, ease: 'elastic.out(1,.4)' }, 2)
    .to(seal, { opacity: 1, scale: 1, rotation: -4, duration: 0.5, ease: 'back.out(2)' }, 2.2)
    .addLabel('descend', 3.4)
    .to(enso, { y: -20, opacity: 0.55, duration: 1.2, ease: 'power2.inOut' }, 'descend')
    .to(pines[0], { xPercent: -16, duration: 1.6, ease: 'dad' }, 'descend')
    .to(pines[1], { xPercent: 16, duration: 1.6, ease: 'dad' }, 'descend')
    .from(mistHero, { yPercent: 30, opacity: 0, duration: 1.4 }, 'descend+=0.15')
    .fromTo(word, { yPercent: 45, opacity: 0 }, { yPercent: 0, opacity: 0.9, duration: 1.6 }, 'descend+=0.25')
    .add(() => { lenis?.start(); }, 'descend+=0.3')
    .add(tTitle.tween(), 'descend+=0.55')
    .add(tLead.tween(), 'descend+=0.9')
    .to(header, { opacity: 1, duration: 1 }, 'descend+=0.6')
    .fromTo(bits, { y: 28, filter: 'blur(10px)', opacity: 0 }, { y: 0, filter: 'blur(0px)', opacity: 1, duration: 0.9, stagger: 0.05, clearProps: 'filter,transform' }, 'descend+=0.7')
    .add(ambient, 'descend+=1.2');
  $('.intro__skip').addEventListener('click', () => {
    if (tl.time() >= tl.labels.descend) return;
    gsap.to(tl, { time: tl.labels.descend, duration: 0.35, ease: 'none', onComplete: () => tl.play() });
  });
  Promise.race([Promise.all(imgs.map((i) => i.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 3000))]).then(() => tl.play());
}

// ================================================================ hanging tags (spring physics)
function tags() {
  const items = $$('.hero__tags li');
  if (!items.length) return;
  if (reduced) { [-0.8, 0.6, -0.4, 0.9].forEach((a, i) => items[i] && (items[i].style.transform = `rotate(${a}deg)`)); return; }
  const Z = [0.42, 0.5, 0.38, 0.46], G = [1, 0.85, 1.12, 0.92];
  const S = items.map((li, i) => ({ li, tag: $('.tag', li), a: 0, v: 0, held: false, grab: 0, damp: 1, i, h: parseFloat(li.style.getPropertyValue('--h')) || 4 }));
  let last = performance.now(), on = true, px = -1, py = -1;
  new IntersectionObserver(([e]) => (on = e.isIntersecting)).observe($('.hero'));
  const kick = (s, imp) => { s.v += Math.max(-10, Math.min(10, imp)) * 60; };
  addEventListener('pointermove', (e) => {
    const dx = px < 0 ? 0 : e.clientX - px, dy = py < 0 ? 0 : e.clientY - py;
    px = e.clientX; py = e.clientY;
    if (!on) return;
    S.forEach((s) => {
      if (s.held) { const r = s.li.getBoundingClientRect(); s.grab = Math.max(-40, Math.min(40, (-Math.atan2(e.clientX - (r.left + r.width / 2), e.clientY - r.top) * 180) / Math.PI)); return; }
      const r = s.tag.getBoundingClientRect();
      const cx = Math.max(r.left, Math.min(r.right, e.clientX)), cy = Math.max(r.top, Math.min(r.bottom, e.clientY));
      const d = Math.hypot(e.clientX - cx, e.clientY - cy);
      if (d > 56) return;
      const fall = 1 - d / 56, imp = -(dx + 0.15 * dy) * 0.06 * fall * fall * G[s.i];
      kick(s, imp);
      [[-1, 0.3, 140], [1, 0.3, 140], [-2, 0.1, 300], [2, 0.1, 300]].forEach(([o, k, ms]) => { const n = S[s.i + o]; if (n) setTimeout(() => kick(n, imp * k), ms); });
    });
  }, { passive: true });
  S.forEach((s) => {
    s.tag.addEventListener('pointerdown', (e) => { if (!finePointer) return; e.preventDefault(); s.held = true; s.tag.classList.add('is-held'); s.li.style.zIndex = 5; s.tag.setPointerCapture(e.pointerId); });
    const up = () => { if (!s.held) return; s.held = false; s.tag.classList.remove('is-held'); s.li.style.zIndex = ''; s.v = Math.max(-420, Math.min(420, s.v)); s.damp = 0.35; };
    s.tag.addEventListener('pointerup', up); s.tag.addEventListener('pointercancel', up);
  });
  gsap.ticker.add(() => {
    const now = performance.now(), dt = Math.min(0.033, (now - last) / 1000); last = now;
    if (!on) return;
    const t = now / 1000;
    S.forEach((s) => {
      const w = (2 * Math.PI) / (1.8 * Math.sqrt(s.h / 3.8));
      let acc;
      if (s.held) acc = -16 * 16 * (s.a - s.grab) - 2 * 0.75 * 16 * s.v;
      else {
        const target = Math.sin(((t + s.i * 0.7) / 3.6) * 2 * Math.PI) * 1.1;
        s.damp = Math.min(1, s.damp + dt / 1.4);
        acc = -w * w * (s.a - target) - 2 * Z[s.i] * s.damp * w * s.v;
        if (Math.abs(s.a) > 40) acc -= (s.a - Math.sign(s.a) * 40) * 200;
      }
      s.v += acc * dt; s.a += s.v * dt;
      s.li.style.transform = `rotate(${s.a.toFixed(3)}deg)`;
    });
  });
}

// ================================================================ pond under "Projects"
function pond(art) {
  const p = $('.pond'); if (!p || reduced) return;
  const twig = $('.pond__branch img', p), ring = $('.pond__ring', p), refl = $('.pond__reflection span', p);
  revealOnScroll($('.chapter__title'), { start: 'top 82%', add: (tl, at) => tl.add(inkText($('.chapter__intro')).tween(), at + 0.35) });
  gsap.fromTo(twig, { rotation: 0 }, { rotation: -2.6, duration: 3.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  gsap.to(refl, { skewX: 4, xPercent: 1.5, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  gsap.from(p.querySelector('.pond__branch'), { opacity: 0, x: 40, duration: 1.6, ease: 'reveal', scrollTrigger: { trigger: p, start: 'top 85%' } });
  const loop = gsap.timeline({ repeat: -1, repeatDelay: 1.2, paused: true });
  const pt = document.createElement('img'); pt.className = 'leaf'; pt.alt = ''; pt.src = art.petals[1]; pt.style.width = '18px'; pt.style.opacity = 0; p.append(pt);
  loop.set(pt, { left: '78%', top: '38%', x: 0, y: 0, opacity: 0, rotation: 0, scaleY: 1 })
    .to(pt, { opacity: 0.9, duration: 0.3 })
    .to(pt, { left: '58%', top: '57%', rotation: 260, duration: 2.4, ease: 'sine.in' }, '<')
    .to(pt, { scaleY: 0.45, duration: 0.15 })
    .fromTo(ring, { left: '50%', scaleX: 0.3, opacity: 0 }, { scaleX: 1.15, duration: 4.8, ease: 'reveal', keyframes: { opacity: [0, 0.8, 0] } }, '<')
    .to(pt, { x: 24, opacity: 0, duration: 2.6 }, '<+0.2');
  ScrollTrigger.create({ trigger: p, start: 'top bottom', end: 'bottom top', onToggle: (s) => (s.isActive ? loop.play() : loop.pause()) });
}

// ================================================================ project passages
function fontStack(v) { return getComputedStyle(html).getPropertyValue(v).trim() || 'sans-serif'; }

function passages(art) {
  const F = { display: fontStack('--f-display'), body: fontStack('--f-body') };
  $$('.passage').forEach((sec, i) => {
    const p = projects[i];
    const trunkBox = $('.passage__trunk', sec), trunkImg = $('.passage__trunk-img', sec), bloomBox = $('.passage__blooms', sec);
    const card = $('.work-card', sec), media = $('.work-card__media', sec), canvas = $('.work-card__gl', sec), img = $('.work-card__img', sec);
    const rulesH = $$('.work-card__rule--t, .work-card__rule--m, .work-card__rule--b', sec), rulesV = $$('.work-card__rule--l, .work-card__rule--r', sec);
    const T = A.trunk(i + 1);
    const blooms = T.anchors.map((a) => { const b = document.createElement('img'); b.className = 'bloom'; b.alt = ''; b.src = art.blooms[0]; b.style.left = `${a.x}%`; b.style.top = `${a.y}%`; bloomBox.append(b); return b; }).sort((a, b) => parseFloat(a.style.left) - parseFloat(b.style.left));
    const origin = sec.classList.contains('passage--l') ? [0.96, 0.06] : [0.04, 0.06];
    const ink = { p: reduced ? 1 : 0, c: reduced ? 1 : 0 };
    let gl = null;
    const paint = () => { if (gl) gl.set(ink.p, ink.c); else { media.style.setProperty('--ink', ink.p); media.style.setProperty('--ink-color', ink.c); } };
    // heavy work (trunk bitmap, laptop mock, WebGL) only once the passage is near
    const load = once(async () => {
      const tw = Math.min(2200, Math.ceil(Math.max(innerWidth * 1.12, innerHeight * 2) * DPR()));
      trunkImg.src = await A.bake(T.url, tw, (tw * 1344) / 3168);
      await document.fonts.ready;
      await A.idle();
      const mock = A.projectMock(p, F);
      gl = inkImage(canvas, mock, { origin, seed: 3 + i * 1.7 });
      if (gl) { media.classList.add('has-gl'); gl.onLost(() => { gl = null; media.classList.remove('has-gl'); mock.toBlob((bl) => (img.src = URL.createObjectURL(bl)), 'image/jpeg', 0.86); paint(); }); renders.add(paint); }
      else mock.toBlob((bl) => (img.src = URL.createObjectURL(bl)), 'image/jpeg', 0.86);
      paint();
    });
    ScrollTrigger.create({ trigger: sec, start: 'top 300%', once: true, onEnter: load });
    warm.push(load);
    paint();
    // trunk position + vertical drift as plain transforms (cheap to composite)
    gsap.set(trunkBox, { xPercent: -50, yPercent: -50, scaleX: sec.classList.contains('passage--l') ? -1 : 1, force3D: true });
    if (!reduced) gsap.fromTo(trunkBox, { y: () => innerHeight * 0.12 }, { y: () => -innerHeight * 0.12, ease: 'none', immediateRender: false, invalidateOnRefresh: true, scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true } });
    // card hover tilt
    if (finePointer) media.addEventListener('pointermove', (e) => { const r = media.getBoundingClientRect(); media.style.setProperty('--mx', ((e.clientX - r.left) / r.width) * 2 - 1); media.style.setProperty('--my', ((e.clientY - r.top) / r.height) * 2 - 1); });
    if (reduced) return;
    // ambient petals
    const em = emitter($('.passage__petals', sec), { max: 9, sizes: [9, 20], every: [0.6, 1.6], sprites: art.petals });
    ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'bottom top', onToggle: (s) => (s.isActive ? em.start({ seed: 3 }) : em.stop()) });
    // timeline
    // compact timeline (~2s) so a project is fully drawn while it is still on screen
    const b = (x) => (x - 0.16) * 3.4;
    const head = [$('.work-card__head', sec), $('.work-card__tags', sec)];
    const tTitle = inkText($('.work-card__title', sec)), tDesc = inkText($('.work-card__desc', sec));
    tTitle.set(0); tDesc.set(0);
    gsap.set(trunkBox, { '--grow': 0 });
    gsap.set(rulesH, { scaleX: 0 }); gsap.set(rulesV, { scaleY: 0 });
    gsap.set(card, { '--paper': 0 });
    gsap.set(blooms, { scale: 0.7, opacity: 0 });
    gsap.set([...head, $('.work-card__cta', sec)], { opacity: 0, y: 16 });
    const tl = gsap.timeline({ paused: true })
      .to(trunkBox, { '--grow': 100, duration: b(0.48), ease: 'melt' }, 0)
      .to(rulesH, { scaleX: 1, duration: 0.9, stagger: 0.025, ease: 'dad' }, b(0.31))
      .to(rulesV, { scaleY: 1, duration: 0.9, ease: 'dad' }, b(0.33))
      .to(card, { '--paper': 1, duration: 0.8, ease: 'melt' }, b(0.35))
      .to(blooms, { scale: 1, opacity: 1, duration: 0.7, stagger: 0.06, ease: 'back.out(2)' }, b(0.36))
      .to(ink, { p: 1, duration: 1.1, ease: 'melt', onUpdate: paint }, b(0.36))
      .to(ink, { c: 1, duration: 1.1, ease: 'melt', onUpdate: paint }, b(0.42))
      .to($('.work-card__cta', sec), { opacity: 1, y: 0, duration: 0.9, ease: 'reveal' }, b(0.5))
      .add(tTitle.tween(), b(0.53))
      .to(head, { opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: 'reveal' }, b(0.53))
      .add(tDesc.tween(), b(0.53) + 0.35);
    blooms.forEach((el, k) => {
      tl.add(() => { el.src = art.blooms[1]; }, b(0.36) + k * 0.06 + 0.25).add(() => { el.src = art.blooms[2]; }, b(0.36) + k * 0.06 + 0.5);
    });
    // start as soon as the project scrolls into view and keep it drawn (no blanking when scrolling back up)
    ScrollTrigger.create({ trigger: sec, start: 'top 85%', once: true, onEnter: () => { load(); tl.play(); } });
  });
  revealOnScroll($('.works__more'), { add: (tl, at) => fadeGroup([...$$('.works__list li'), $('.works__foot .btn')])(tl, at + 0.2) });
}

// ================================================================ skills
function skills() {
  if (reduced) return;
  const lead = $('.skills__lead');
  revealOnScroll($('.skills__title'), { start: 'top 82%', add: (tl, at) => tl.add(inkText($('.skills__intro')).tween(), at + 0.35) });
  $$('.skill').forEach((s) => {
    gsap.fromTo($('.skill__rule', s), { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: 'dad', scrollTrigger: { trigger: s, start: 'top 85%', toggleActions: 'play none none reverse' } });
    revealOnScroll($('.skill__title', s), { trigger: s, add: (tl, at) => { tl.add(inkText($('.skill__text', s)).tween(), at + 0.35); fadeGroup([$('.skill__link', s)])(tl, at + 0.65); } });
  });
  gsap.fromTo('.skills__end', { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: 'dad', scrollTrigger: { trigger: '.skills__end', start: 'top 90%', toggleActions: 'play none none reverse' } });
  // petal falling into the ripple
  const water = $('.ripple__water'), petal = $('.ripple__petal'), mirror = $('.ripple__mirror');
  const rings = $$('.ripple__ring'), steps = $$('.ripple__steps li');
  const OP = [0.85, 0.5, 0.3];
  const rip = gsap.timeline({ paused: true });
  rip.to(petal, { scaleY: 0.55, duration: 0.4, ease: 'melt' }, 0).to(mirror, { opacity: 0.5, duration: 0.6 }, 0);
  [0.8, 0.92, 1.04].forEach((sc, k) => {
    rip.add(() => steps.forEach((li, j) => li.classList.toggle('is-lit', j <= k)), k * 1.2)
      .fromTo(rings[k], { opacity: 0, scale: 0.6 }, { opacity: OP[k], scale: 1, duration: 1.2, ease: 'reveal' }, k * 1.2)
      .to(water, { scale: sc, duration: 1.2, ease: 'melt' }, k * 1.2);
  });
  rip.to(petal, { y: '+=3', duration: 1.6, ease: 'sine.inOut', yoyo: true, repeat: -1 }, 3.6);
  let landed = false;
  const fall = { p: 0 }, cur = { p: 0 };
  const draw = () => {
    cur.p += (fall.p - cur.p) * 0.12;
    const q = cur.p, r = water.getBoundingClientRect();
    const sy = -Math.max(innerHeight * 0.9, r.top + 80);
    const x = (1 - q) * innerWidth * (0.2 - 0.11 * q) + Math.sin(q * 9) * 30 * (1 - q);
    gsap.set(petal, { x, y: sy * (1 - q), rotation: (1 - q) * 300 - 12, scaleX: landed ? 1 : Math.cos(3 * Math.PI * q), opacity: q > 0.01 ? 1 : 0 });
    if (q > 0.985 && !landed) { landed = true; gsap.set(petal, { x: 0, y: 0, scaleX: 1 }); rip.restart(); }
    else if (q < 0.95 && landed) { landed = false; rip.pause(0); rings.forEach((r) => gsap.set(r, { opacity: 0 })); steps.forEach((li) => li.classList.remove('is-lit')); gsap.set(mirror, { opacity: 0 }); gsap.set(water, { scale: 1 }); }
  };
  ScrollTrigger.create({
    trigger: '.skills', start: 'top 80%', end: () => `+=${innerHeight * (innerWidth > 760 ? 1.25 : 0.9)}`,
    onUpdate: (s) => { fall.p = s.progress; },
  });
  ScrollTrigger.create({ trigger: '.skills', start: 'top bottom', end: 'bottom top', onToggle: (s) => (s.isActive ? gsap.ticker.add(draw) : gsap.ticker.remove(draw)) });
  gsap.set(water, { scale: 1 });
  void lead;
}

// ================================================================ profile
function profile(art) {
  const sec = $('.profile'), panel = $('.profile__panel', sec);
  const washCv = $('.profile__wash', sec), treeCv = $('.profile__tree-gl', sec);
  const draw = () => {
    const w = panel.clientWidth, h = panel.clientHeight + 96;
    const src = A.blushWash(w, h, 60);
    const g = inkImage(washCv, src, { origin: [0.15, 0], seed: 4.2, noise: 0.5, rim: 0.12, dpr: 1 });
    panel.classList.add('has-wash');
    if (!g) { washCv.width = src.width; washCv.height = src.height; washCv.getContext('2d').drawImage(src, 0, 0); return null; }
    return g;
  };
  let wash = null;
  const ws = { p: reduced ? 1 : 0 };
  const paintWash = () => { if (wash) wash.set(ws.p, 1); else washCv.style.opacity = ws.p; };
  renders.add(paintWash);
  if (!reduced) gsap.to(ws, { p: 1, ease: 'melt', onUpdate: paintWash, scrollTrigger: { trigger: sec, start: 'top 95%', end: 'top 20%', scrub: 1 } });

  const em = emitter($('.profile__petals', sec), { max: 7, sizes: [8, 16], every: [0.6, 1.6], sprites: art.petals });

  // Vaishnavi's photo: painted in with the ink shader (grey ink first, then colour), then breathes softly
  const person = $('.profile__person', sec), personImg = $('.profile__person-img', sec), personCv = $('.profile__person-gl', sec);
  if (!reduced) person.classList.add('is-waiting');
  const loadPerson = once(() => personImg.decode().catch(() => {}).then(() => {
    const ps = { p: reduced ? 1 : 0, c: reduced ? 1 : 0 };
    const g = inkImage(personCv, personImg, { origin: [0.5, 1], seed: 2.4, noise: 0.36, rim: 0.55 });
    const paint = () => g?.set(ps.p, ps.c);
    if (g) { person.classList.add('has-gl'); person.classList.remove('is-waiting'); paint(); renders.add(paint); g.onLost(() => person.classList.remove('has-gl')); }
    if (reduced) return;
    gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top 60%' } })
      .add(() => person.classList.remove('is-waiting'), 0.5)
      .to(ps, { p: 1, duration: 2.2, ease: 'reveal', onUpdate: paint }, 0.5)
      .to(ps, { c: 1, duration: 1.6, ease: 'reveal', onUpdate: paint }, 1.5)
      .to(person, { scale: 1.008, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 }, 3.2);
  }));
  ScrollTrigger.create({ trigger: sec, start: 'top 250%', once: true, onEnter: loadPerson });
  warm.push(loadPerson);
  const loadArt = once(() => A.idle().then(() => { wash = draw(); paintWash(); return A.idle(); }).then(() => A.cherryTree()).then((src) => {
    const t = inkImage(treeCv, src, { origin: [0.62, 1], seed: 7.7, pivot: [0.62, 1] });
    const st = { p: reduced ? 1 : 0, c: reduced ? 1 : 0 };
    if (!t) { const im = new Image(); im.src = src.toDataURL(); im.alt = ''; treeCv.replaceWith(im); if (!reduced) gsap.from(im, { opacity: 0, duration: 2.4, scrollTrigger: { trigger: sec, start: 'top 60%' } }); return; }
    const paint = () => t.set(st.p, st.c);
    paint(); renders.add(paint);
    if (reduced) return;
    let sway = false;
    gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top 60%' } })
      .to(st, { p: 1, duration: 2.4, ease: 'reveal', onUpdate: paint }, 0)
      .to(st, { c: 1, duration: 1.2, ease: 'reveal', onUpdate: paint }, 1.2)
      .add(() => { sway = true; em.start({ seed: 2 }); });
    let vis = false;
    ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'bottom top', onToggle: (s) => { vis = s.isActive; if (sway) vis ? em.start() : em.stop(); } });
    gsap.ticker.add((time) => { if (sway && vis) t.sway(0.012, time); });
    ScrollTrigger.refresh();
  }));
  ScrollTrigger.create({ trigger: sec, start: 'top 250%', once: true, onEnter: loadArt });
  warm.push(loadArt);

  if (reduced) return;
  revealOnScroll($('.profile__eyebrow', sec), {
    trigger: $('.profile__text', sec), start: 'top 75%',
    add: (tl, at) => {
      tl.add(inkText($('.profile__title', sec)).tween(), at + 0.15);
      tl.add(inkText($('.profile__body', sec)).tween(), at + 0.5);
      tl.fromTo($('.profile__rule', sec), { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: 'dad' }, at + 0.95);
      fadeGroup([...$$('.profile__figures li', sec), $('.profile__clients', sec), $('.profile__btn', sec)])(tl, at + 1.1);
    },
  });
}

// ================================================================ contact lake
function contact() {
  const sec = $('.contact');
  const plate = $('.contact__plate', sec), wcv = $('.contact__water', sec), twig = $('.contact__twig img', sec);
  const loadLake = once(() => A.idle().then(() => A.lakePlate(plate, 0.64)).then(() => {
    const w = water(wcv, plate, 0.64);
    if (!w) return;
    w.state.fade = reduced ? 1 : 0;
    let vis = false;
    ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'bottom top', onToggle: (s) => (vis = s.isActive) });
    gsap.ticker.add((t) => vis && w(t));
    w(0);
    if (!reduced) gsap.to(w.state, { fade: 1, duration: 1.2, ease: 'melt', scrollTrigger: { trigger: sec, start: 'top 85%' } });
  }));
  ScrollTrigger.create({ trigger: sec, start: 'top 250%', once: true, onEnter: loadLake });
  warm.push(loadLake);
  if (reduced) return;
  gsap.fromTo('.contact__glow', { opacity: 0.45 }, { opacity: 0.75, duration: 4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top 75%' } })
    .from(twig, { opacity: 0, clipPath: 'inset(0 0 0 100%)', duration: 2.4, ease: 'reveal' }, 0.6)
    .fromTo(twig, { rotation: 0 }, { rotation: -2.6, duration: 3.6, ease: 'sine.inOut', yoyo: true, repeat: -1 }, 1.8);
  revealOnScroll($('.contact__title', sec), { start: 'top 85%', add: (tl, at) => { tl.add(inkText($('.contact__body', sec)).tween(), at + 0.35); fadeGroup([$('.contact__mail', sec), $('.contact__actions', sec)])(tl, at + 0.65); } });
}

// ================================================================ mobile menu
function menu(art) {
  const btn = $('.burger'), m = $('#menu'), cv = $('.menu__ink', m);
  const [sa, sb] = $$('.burger__stroke', btn);
  const links = $$('.menu__link', m), foot = $('.menu__foot', m), logo = $('.menu__logo', m);
  let ink = null, open = false, raf = 0;
  const st = { p: 0 };
  const touches = [];
  const petals = [0, 1, 2].map((i) => { const p = document.createElement('img'); p.className = 'leaf'; p.alt = ''; p.src = art.petals[i]; p.style.width = '22px'; p.style.opacity = 0; m.append(p); return p; });
  const loop = (now) => {
    const t = now / 1000;
    for (let i = touches.length - 1; i >= 0; i--) { touches[i].s = Math.max(0, 1 - (t - touches[i].t) / 2.6) * touches[i].k; if (touches[i].s <= 0) touches.splice(i, 1); }
    ink?.draw(st.p, t, touches);
    petals.forEach((p, i) => { const y = [0.18, 0.46, 0.71][i]; const edge = 1 - st.p * 1.42 + 0.42 * Math.pow(y, 0.85); gsap.set(p, { x: Math.max(0, edge) * innerWidth - 11, y: y * innerHeight, rotation: 35 * (i - 1) + 120 * st.p, opacity: st.p > 0.02 && st.p < 0.98 ? 0.9 : 0 }); });
    if (open || st.p > 0) raf = requestAnimationFrame(loop);
  };
  m.addEventListener('pointermove', (e) => { const t = performance.now() / 1000; if (touches.length >= 6) touches.shift(); touches.push({ x: e.clientX / innerWidth, y: e.clientY / innerHeight, t, k: Math.min(1, Math.hypot(e.movementX || 0, e.movementY || 0) / 30), s: 0 }); });
  const siblings = () => [...document.body.children].filter((el) => el !== m && el !== btn && el.tagName !== 'SCRIPT');
  const setOpen = (v) => {
    if (v === open) return;
    open = v;
    btn.setAttribute('aria-expanded', v); btn.setAttribute('aria-label', v ? 'Close menu' : 'Open menu');
    if (v) {
      m.hidden = false;
      if (!ink && !reduced) { ink = tide(cv); if (!ink) m.classList.add('is-flat'); }
      if (reduced) m.classList.add('is-flat');
      html.classList.add('is-locked'); lenis?.stop();
      siblings().forEach((el) => (el.inert = true));
      cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
      const tl = gsap.timeline();
      if (ink) tl.to(st, { p: 1, duration: 1, ease: 'power2.inOut' }, 0); else tl.fromTo(m, { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0);
      tl.to(sa, { rotation: 38, y: 3.8, duration: 0.5, ease: 'power3.inOut' }, 0.1)
        .to(sb, { rotation: -38, y: -4.4, x: -5.3, scaleX: 1.3, duration: 0.5, ease: 'power3.inOut' }, 0.1)
        .fromTo(logo, { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.5)
        .fromTo(links, { opacity: 0, y: 30 }, { opacity: (i) => (i === 0 ? 0.45 : 1), y: 0, duration: 0.9, stagger: 0.06, ease: 'reveal', clearProps: 'opacity' }, 0.58)
        .fromTo(foot, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, ease: 'reveal' }, 0.8);
      links[0].focus({ preventScroll: true });
    } else {
      html.classList.remove('is-locked'); lenis?.start();
      siblings().forEach((el) => (el.inert = false));
      const tl = gsap.timeline({ onComplete: () => { if (!open) m.hidden = true; } });
      tl.to([sa, sb], { rotation: 0, x: 0, y: 0, scaleX: 1, duration: 0.45, ease: 'power3.inOut' }, 0)
        .to([...links, foot, logo], { opacity: 0, duration: 0.2 }, 0);
      if (ink) tl.to(st, { p: 0, duration: 0.7, ease: 'power2.inOut' }, 0.1); else tl.to(m, { opacity: 0, duration: 0.3 }, 0.1);
      btn.focus({ preventScroll: true });
    }
  };
  btn.addEventListener('click', () => setOpen(!open));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) setOpen(false); });
  m.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    e.preventDefault(); setOpen(false);
    const t = $(a.getAttribute('href'));
    setTimeout(() => scrollTo(t ? t : 0, { duration: 1.4 }), 350);
  });
  const float = () => btn.classList.toggle('is-floating', scrollY > 80);
  addEventListener('scroll', float, { passive: true }); float();
}

// ================================================================ in-page links: smooth scroll, or ink veil for long jumps
function anchors(art) {
  let busy = false;
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.closest('#menu') || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const id = a.getAttribute('href'), t = id === '#top' ? null : $(id);
    if (id !== '#top' && !t) return;
    e.preventDefault();
    const y = t ? t.getBoundingClientRect().top + scrollY : 0;
    history.replaceState(null, '', id === '#top' ? location.pathname : id);
    if (reduced || Math.abs(y - scrollY) < innerHeight * 1.6 || busy) { scrollTo(t || 0, { duration: 1.4 }); return; }
    busy = true; lenis?.stop();
    const v = veil(), from = [e.clientX / innerWidth || 0.5, e.clientY / innerHeight || 0.5];
    const fl = flurry(art, from);
    v.cover(from);
    gsap.to(v.st, {
      p: 1, duration: 1, ease: 'veilOut', onUpdate: v.render,
      onComplete: () => {
        lenis?.start(); scrollTo(t || 0, { immediate: true, force: true });
        ScrollTrigger.update();
        v.reveal([0.5, 0.35]);
        gsap.to(v.st, { p: 1, duration: 1.3, ease: 'veilIn', delay: 0.1, onUpdate: v.render, onComplete: () => { v.kill(); fl.remove(); busy = false; } });
      },
    });
  });
}
function flurry(art, [fx, fy]) {
  const box = document.createElement('div'); box.className = 'page-leaves'; box.style.zIndex = 51; document.body.append(box);
  for (let i = 0; i < 9; i++) {
    const far = i < 4, s = far ? rand(14, 26) : rand(46, 84);
    const el = document.createElement('img'); el.className = 'leaf'; el.alt = ''; el.src = art.petals[i % 4]; el.style.width = `${s}px`; el.style.opacity = far ? 0.55 : 0.9; box.append(el);
    const x0 = fx * innerWidth, y0 = fy * innerHeight, ang = rand(0, Math.PI * 2), dist = rand(0.4, 0.9) * innerWidth;
    gsap.fromTo(el, { x: x0, y: y0, rotation: rand(0, 360), scale: 0.4 }, { x: innerWidth / 2 + Math.cos(ang) * dist, y: innerHeight / 2 + Math.sin(ang) * dist * 0.6, rotation: `+=${rand(-540, 540)}`, scale: 1, duration: rand(1.2, 1.8), ease: 'power2.out' });
    gsap.to(el, { scaleX: -1, duration: rand(0.3, 0.6), yoyo: true, repeat: 5, ease: 'sine.inOut' });
    gsap.to(el, { opacity: 0, duration: 0.3, delay: 0.85 });
  }
  return box;
}

// ================================================================ petals drifting over the page after the hero
function pageLeaves(art) {
  if (reduced) return;
  const em = emitter($('.page-leaves'), { max: 3, sizes: [10, 18], every: [2.5, 5], fade: 0.9, sprites: art.petals });
  ScrollTrigger.create({ trigger: '.works', start: 'top 60%', endTrigger: '.profile', end: 'bottom top', onToggle: (s) => (s.isActive ? em.start() : em.stop()) });
}
