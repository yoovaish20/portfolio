// Procedural ink-wash artwork. Everything here is generated in the browser:
// no painted assets are shipped, so the whole landscape is original.

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const h1 = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const noise1 = (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return h1(i) * (1 - u) + h1(i + 1) * u; };
export const fbm1 = (x, o = 5) => { let v = 0, a = 0.5; for (let i = 0; i < o; i++) { v += a * noise1(x); x = x * 2.03 + 11.7; a *= 0.5; } return v; };
const f = (n) => n.toFixed(1);

export const svgUrl = (svg) => URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
export const wrap = (w, h, body, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs>${defs}</defs>${body}</svg>`;
export const inkFilter = (id, seed, freq = 0.012, scale = 14, blur = 0.6) =>
  `<filter id="${id}" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="3" seed="${seed}"/><feDisplacementMap in="SourceGraphic" scale="${scale}"/><feGaussianBlur stdDeviation="${blur}"/></filter>`;

// ------------------------------------------------------------ mountains
const RIDGE = {
  far: { seed: 2, base: 0.52, amp: 0.3, freq: 2.2, top: '#b9b9b8', bot: '#e4e4e2', stroke: '#9d9d9c', op: 0.75 },
  mid: { seed: 7, base: 0.62, amp: 0.26, freq: 3.1, top: '#8f8f8e', bot: '#e4e4e2', stroke: '#6a6a6a', op: 0.85 },
  near: { seed: 13, base: 0.8, amp: 0.16, freq: 4.2, top: '#4a4a4b', bot: '#e4e4e2', stroke: '#1e1e1e', op: 1 },
};
export function mountains(kind) {
  const W = 2400, H = 1340, c = RIDGE[kind];
  const pts = [];
  for (let i = 0; i <= 160; i++) {
    const x = i / 160;
    let y = c.base - c.amp * (fbm1(x * c.freq + c.seed * 3.1) - 0.3);
    if (kind === 'near') y += 0.12 * Math.pow(Math.abs(x - 0.5) * 2, 3) - 0.1 * Math.exp(-Math.pow((x - 0.5) / 0.12, 2));
    pts.push([x * W, y * H]);
  }
  const d = `M0 ${H}L${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join('L')}L${W} ${H}Z`;
  const ridge = `M${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join('L')}`;
  const defs = `<linearGradient id="g${kind}" x1="0" y1="0" x2="0" y2="1"><stop offset="${c.base - c.amp}" stop-color="${c.top}"/><stop offset="1" stop-color="${c.bot}" stop-opacity="0"/></linearGradient>${inkFilter('r' + kind, c.seed, 0.008, 18, 1.2)}`;
  return svgUrl(wrap(W, H, `<g opacity="${c.op}" filter="url(#r${kind})"><path d="${d}" fill="url(#g${kind})"/><path d="${ridge}" fill="none" stroke="${c.stroke}" stroke-width="3" stroke-opacity=".55"/></g>`, defs));
}

// ------------------------------------------------------------ brush helpers
export function taper(points, w0, w1, r = Math.random) {
  const L = [], R = [];
  points.forEach((p, i) => {
    const t = i / (points.length - 1), q = points[Math.min(i + 1, points.length - 1)], o = points[Math.max(i - 1, 0)];
    const ang = Math.atan2(q[1] - o[1], q[0] - o[0]) + Math.PI / 2;
    const w = (w0 + (w1 - w0) * t) * (0.85 + 0.3 * r()) / 2;
    L.push([p[0] + Math.cos(ang) * w, p[1] + Math.sin(ang) * w]); R.push([p[0] - Math.cos(ang) * w, p[1] - Math.sin(ang) * w]);
  });
  const all = L.concat(R.reverse());
  return `M${all.map((p) => `${f(p[0])} ${f(p[1])}`).join('L')}Z`;
}
export function curve(x, y, ang, len, bend, steps = 14, r = Math.random) {
  const pts = [[x, y]]; let a = ang;
  for (let i = 1; i <= steps; i++) { a += bend / steps + (r() - 0.5) * 0.12; x += Math.cos(a) * len / steps; y += Math.sin(a) * len / steps; pts.push([x, y]); }
  return pts;
}
export function petal(i, blur = 0) {
  const r = rng(40 + i);
  const fills = ['#f3c3d1', '#eeb3c4', '#f8d6e0', '#e9a6ba'];
  const w = 60, h = 60, s = 0.85 + r() * 0.2;
  const d = `M30 ${f(56 * s)}C${f(6 + r() * 4)} ${f(40 * s)} ${f(8 + r() * 4)} ${f(14)} 26 6Q30 ${f(12 + r() * 3)} 34 6C${f(52 - r() * 4)} 14 ${f(54 - r() * 4)} ${f(40 * s)} 30 ${f(56 * s)}Z`;
  const defs = blur ? `<filter id="b"><feGaussianBlur stdDeviation="${blur}"/></filter>` : '';
  return svgUrl(wrap(w, h, `<path d="${d}" fill="${fills[i % 4]}" ${blur ? 'filter="url(#b)"' : ''}/><path d="M30 ${f(52 * s)}Q31 30 30 12" stroke="#d98aa3" stroke-width="1" fill="none" opacity=".5"/>`, defs));
}
function leafPath(cx, cy, size, rot) {
  const pts = [];
  for (let i = 0; i <= 80; i++) {
    const a = (i / 80) * Math.PI * 2;
    const lobe = 0.55 + 0.45 * Math.pow(Math.abs(Math.cos(a * 2.5)), 0.7);
    pts.push([cx + Math.cos(a + rot) * size * lobe, cy + Math.sin(a + rot) * size * lobe]);
  }
  return `M${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join('L')}Z`;
}
export function leaf(i, amber = false) {
  const r = rng(90 + i);
  const col = amber ? ['#d9822b', '#c4651f'][i % 2] : ['#3a3a3b', '#555556', '#2a2a2b', '#6b6b6b'][i % 4];
  return svgUrl(wrap(80, 80, `<path d="${leafPath(40, 40, 32, -Math.PI / 2 + r() * 0.4)}" fill="${col}" opacity=".92"/><path d="M40 40L40 76" stroke="${col}" stroke-width="2"/>`));
}
function bloomSVG(x, y, s, stage, r) {
  if (stage === 0) return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(s * 0.35)}" fill="#e4869f"/>`;
  let out = '';
  const n = 5, rad = stage === 1 ? s * 0.45 : s * 0.62, rot = r() * 6.28;
  for (let k = 0; k < n; k++) {
    const a = rot + (k / n) * Math.PI * 2;
    const px = x + Math.cos(a) * rad * 0.55, py = y + Math.sin(a) * rad * 0.55;
    out += `<ellipse cx="${f(px)}" cy="${f(py)}" rx="${f(rad * 0.48)}" ry="${f(rad * 0.36)}" transform="rotate(${f((a * 180) / Math.PI)} ${f(px)} ${f(py)})" fill="${['#f6c9d6', '#f2b8c8', '#fadbe4'][k % 3]}" opacity=".95"/>`;
  }
  return out + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rad * 0.18)}" fill="#c9566f"/>`;
}
export function blossom(stage) {
  const r = rng(7 + stage);
  return svgUrl(wrap(100, 100, bloomSVG(50, 50, 80, stage, r)));
}
export function ripple(i) {
  const W = 875, H = 301; let body = '';
  const rings = 2 + i;
  for (let k = 0; k < rings; k++) {
    const t = (k + 1) / rings;
    body += `<ellipse cx="${W / 2}" cy="${H / 2}" rx="${f(W * 0.48 * t)}" ry="${f(H * 0.46 * t)}" fill="none" stroke="#333334" stroke-width="${f(3.2 - t * 2)}" stroke-opacity="${f(0.6 - t * 0.35)}"/>`;
  }
  return svgUrl(wrap(W, H, `<g filter="url(#rp)">${body}</g>`, inkFilter('rp', i + 3, 0.02, 10, 0.8)));
}

// branch (recursive)
function branchSVG(r, x, y, ang, len, w, depth, kind, out) {
  const pts = curve(x, y, ang, len, (r() - 0.5) * 0.9, 12, r);
  out.ink.push(`<path d="${taper(pts, w, w * 0.45, r)}"/>`);
  const end = pts[pts.length - 1];
  if (depth <= 0 || w < 2) {
    if (kind === 'maple') for (let k = 0; k < 3; k++) out.top.push(`<path d="${leafPath(end[0] + (r() - 0.5) * 40, end[1] + (r() - 0.5) * 40, 18 + r() * 14, r() * 6)}" fill="${['#333334', '#555556', '#1e1e1e', '#7c7c7a'][k]}" opacity="${f(0.7 + r() * 0.3)}"/>`);
    else out.top.push(bloomSVG(end[0], end[1], 26 + r() * 20, r() < 0.2 ? 1 : 2, r));
    return;
  }
  const kids = 2 + (r() < 0.4 ? 1 : 0);
  for (let k = 0; k < kids; k++) {
    const p = pts[Math.floor(pts.length * (0.45 + r() * 0.5))];
    branchSVG(r, p[0], p[1], ang + (r() - 0.5) * 1.6, len * (0.5 + r() * 0.25), w * 0.55, depth - 1, kind, out);
  }
  if (kind === 'cherry' && r() < 0.6) out.top.push(bloomSVG(pts[6][0], pts[6][1], 22, 0, r));
}
function tree(W, H, seed, start, kind, depth, len, w, filterSeed, ink = '#1e1e1e') {
  const r = rng(seed), out = { ink: [], top: [] };
  start.forEach(([x, y, a, l, ww]) => branchSVG(r, x, y, a, l ?? len, ww ?? w, depth, kind, out));
  return wrap(W, H, `<g filter="url(#ink)" fill="${ink}">${out.ink.join('')}</g><g>${out.top.join('')}</g>`, inkFilter('ink', filterSeed, 0.03, 6, 0.5));
}
export const heroBranch = () => svgUrl(tree(2400, 1340, 5, [[2450, 120, Math.PI * 0.86, 1100, 70]], 'maple', 4, 900, 60, 4));
export const twig = (seed = 3, ink) => svgUrl(tree(1000, 1000, seed, [[1000, 380, Math.PI * 0.97, 650, 26]], 'cherry', 3, 600, 26, seed, ink));
export function tagBranch() {
  const r = rng(21), out = { ink: [], top: [] };
  const pts = curve(-10, 150, -0.04, 1280, 0.12, 20, r);
  out.ink.push(`<path d="${taper(pts, 22, 6, r)}"/>`);
  for (let i = 0; i < 4; i++) { const p = pts[3 + i * 4]; branchSVG(r, p[0], p[1], -0.8 - r() * 0.8, 120, 6, 1, 'cherry', out); }
  return svgUrl(wrap(1261, 271, `<g filter="url(#ink)" fill="#1e1e1e">${out.ink.join('')}</g>${out.top.join('')}`, inkFilter('ink', 9, 0.03, 5, 0.4)));
}
export function pine(side = 'L') {
  const W = 1200, H = 1340, r = rng(side === 'L' ? 31 : 37);
  let body = '';
  // cliff
  const cliff = [[0, H]]; for (let i = 0; i <= 30; i++) { const t = i / 30; cliff.push([t * 520 + fbm1(t * 4 + 2) * 60, 640 + t * 700 - fbm1(t * 6) * 90]); } cliff.push([0, H]);
  body += `<path d="M${cliff.map((p) => `${f(p[0])} ${f(p[1])}`).join('L')}Z" fill="url(#cl)"/>`;
  // trunk
  const tr = curve(170, 760, -Math.PI / 2 + 0.35, 620, -0.6, 16, r);
  body += `<path d="${taper(tr, 34, 10, r)}" fill="#1e1e1e"/>`;
  // needle clouds
  for (let i = 0; i < 9; i++) {
    const p = tr[Math.floor(4 + i * 1.3)] || tr[tr.length - 1];
    const cx = p[0] + 30 + r() * 220, cy = p[1] - 20 + r() * 40, rw = 110 + r() * 120, rh = 26 + r() * 22;
    body += `<path d="${taper(curve(p[0], p[1], -0.1 + r() * 0.3, cx - p[0] + rw * 0.4, 0.2, 6, r), 9, 3, r)}" fill="#1e1e1e"/>`;
    body += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rw)}" ry="${f(rh)}" fill="#2a2a2b" opacity="${f(0.75 + r() * 0.2)}" filter="url(#nd)"/>`;
  }
  const defs = `<linearGradient id="cl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a3a3b"/><stop offset=".6" stop-color="#7c7c7a" stop-opacity=".7"/><stop offset="1" stop-color="#e4e4e2" stop-opacity="0"/></linearGradient>${inkFilter('nd', 8, 0.05, 30, 1.2)}`;
  const g = side === 'R' ? `<g transform="translate(${W} 0) scale(-1 1)">${body}</g>` : body;
  return svgUrl(wrap(W, H, `<g filter="url(#ik)">${g}</g>`, defs + inkFilter('ik', 4, 0.02, 8, 0.6)));
}
export function trunk(seed = 1) {
  const W = 3168, H = 1344, r = rng(seed), out = { ink: [], top: [] };
  const main = curve(-40, H * 0.55, -0.05 + (r() - 0.5) * 0.1, W + 80, (r() - 0.5) * 0.25, 30, r);
  out.ink.push(`<path d="${taper(main, 120, 40, r)}"/>`);
  const anchors = [];
  for (let i = 0; i < 9; i++) {
    const p = main[2 + Math.floor(i * 3.1)];
    const up = r() < 0.6;
    const pts = curve(p[0], p[1], (up ? -1 : 1) * (0.5 + r() * 0.6), 260 + r() * 300, (r() - 0.5) * 0.8, 10, r);
    out.ink.push(`<path d="${taper(pts, 28, 6, r)}"/>`);
    const e = pts[pts.length - 1];
    anchors.push({ x: (e[0] / W) * 100, y: (e[1] / H) * 100, kind: 'bloom' });
    if (r() < 0.5) { const m = pts[5]; anchors.push({ x: (m[0] / W) * 100, y: (m[1] / H) * 100, kind: 'bloom' }); }
  }
  const svg = wrap(W, H, `<g filter="url(#ink)" fill="#1e1e1e">${out.ink.join('')}</g>`, inkFilter('ink', seed + 2, 0.015, 16, 0.8));
  return { url: svgUrl(svg), anchors };
}

export const loadImage = (src) => new Promise((res, rej) => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = rej; i.src = src; });

// ------------------------------------------------------------ profile cherry tree (canvas)
export async function cherryTree(w = 1344, h = 1800) {
  const r = rng(77), out = { ink: [], top: [] };
  const start = curve(w * 0.62, h, -Math.PI / 2 - 0.12, h * 0.42, -0.2, 12, r);
  out.ink.push(`<path d="${taper(start, 110, 50, r)}"/>`);
  const crown = start[start.length - 1];
  for (let k = 0; k < 6; k++) branchSVG(r, crown[0], crown[1], -Math.PI / 2 + (k - 2.5) * 0.45, h * (0.22 + r() * 0.1), 34, 3, 'cherry', out);
  // soft blossom clouds
  let clouds = '';
  for (let i = 0; i < 26; i++) clouds += `<ellipse cx="${f(crown[0] + (r() - 0.5) * w * 0.85)}" cy="${f(crown[1] - h * 0.15 + (r() - 0.5) * h * 0.32)}" rx="${f(70 + r() * 110)}" ry="${f(50 + r() * 70)}" fill="${['#f6c9d6', '#f8d6e0', '#eeb3c4'][i % 3]}" opacity=".45"/>`;
  const fig = `<g transform="translate(${f(w * 0.29)} ${f(h * 0.86)})" fill="#333334"><circle cx="0" cy="-58" r="13"/><path d="M-26 0Q-22-40 0-44Q22-40 26 0Q30 6 40 8L-40 8Q-30 6-26 0Z"/></g>`;
  const svg = wrap(w, h, `<g filter="url(#bl)">${clouds}</g><g filter="url(#ink)" fill="#1e1e1e">${out.ink.join('')}</g>${out.top.join('')}${fig}`, inkFilter('ink', 12, 0.02, 10, 0.7) + '<filter id="bl"><feGaussianBlur stdDeviation="22"/></filter>');
  const img = await loadImage(svgUrl(svg));
  const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0);
  return c;
}

// ------------------------------------------------------------ contact lake plate
export async function lakePlate(canvas, horizon = 0.64) {
  const W = 2000, H = 900; canvas.width = W; canvas.height = H;
  const x = canvas.getContext('2d');
  const sky = x.createLinearGradient(0, 0, 0, H * horizon);
  sky.addColorStop(0, '#141415'); sky.addColorStop(1, '#2e2d31');
  x.fillStyle = sky; x.fillRect(0, 0, W, H);
  const mx = W * 0.745, my = H * 0.3;
  const glow = x.createRadialGradient(mx, my, 0, mx, my, 240);
  glow.addColorStop(0, 'rgba(250,214,225,.35)'); glow.addColorStop(1, 'rgba(250,214,225,0)');
  x.fillStyle = glow; x.fillRect(0, 0, W, H);
  x.fillStyle = '#f4ecee'; x.beginPath(); x.arc(mx, my, 34, 0, 7); x.fill();
  const layers = [[0.44, 0.16, 2, '#3a393e'], [0.53, 0.12, 4, '#28272b'], [0.6, 0.07, 7, '#19191b']];
  layers.forEach(([base, amp, s, col]) => {
    x.fillStyle = col; x.beginPath(); x.moveTo(0, H * horizon);
    for (let i = 0; i <= 200; i++) { const t = i / 200; x.lineTo(t * W, H * (base - amp * (fbm1(t * 3 + s) - 0.3))); }
    x.lineTo(W, H * horizon); x.closePath(); x.fill();
  });
  const wg = x.createLinearGradient(0, H * horizon, 0, H);
  wg.addColorStop(0, '#222124'); wg.addColorStop(1, '#0b0b0c');
  x.fillStyle = wg; x.fillRect(0, H * horizon, W, H);
  return canvas;
}

// ------------------------------------------------------------ project laptop mock
export function projectMock(p, F = { display: 'Unbounded, sans-serif', body: 'Manrope, sans-serif' }) {
  const W = 1600, H = 1000, m = p.mock;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  x.fillStyle = '#f4f4f3'; x.fillRect(0, 0, W, H);
  // laptop body
  const sx = 230, sy = 90, sw = 1140, sh = 720;
  x.fillStyle = '#1e1e1e'; x.beginPath(); x.roundRect(sx - 22, sy - 22, sw + 44, sh + 44, 26); x.fill();
  x.fillStyle = '#c9c9c7'; x.beginPath(); x.moveTo(110, 856); x.lineTo(1490, 856); x.lineTo(1440, 890); x.lineTo(160, 890); x.closePath(); x.fill();
  x.fillStyle = '#a8a8a6'; x.fillRect(sx - 22, 834, sw + 44, 22);
  x.save(); x.beginPath(); x.rect(sx, sy, sw, sh); x.clip();
  const g = x.createLinearGradient(sx, sy, sx + sw, sy + sh);
  m.bg.forEach((col, i) => g.addColorStop(i / Math.max(1, m.bg.length - 1), col));
  x.fillStyle = g; x.fillRect(sx, sy, sw, sh);
  const r = rng(m.seed);
  (m.blobs || []).forEach(([col, bx, by, rad]) => { const rg = x.createRadialGradient(sx + bx * sw, sy + by * sh, 0, sx + bx * sw, sy + by * sh, rad); rg.addColorStop(0, col); rg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = rg; x.fillRect(sx, sy, sw, sh); });
  if (m.stars) for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(255,255,255,${0.2 + r() * 0.7})`; x.fillRect(sx + r() * sw, sy + r() * sh, 1.6, 1.6); }
  if (m.planet) { const px = sx + sw * 0.76, py = sy + sh * 0.58, pr = 190; const pg = x.createRadialGradient(px - 60, py - 70, 10, px, py, pr); pg.addColorStop(0, m.planet[0]); pg.addColorStop(1, m.planet[1]); x.fillStyle = pg; x.beginPath(); x.arc(px, py, pr, 0, 7); x.fill(); }
  if (m.nodes) {
    const pts = Array.from({ length: 26 }, () => [sx + sw * (0.55 + r() * 0.42), sy + sh * (0.2 + r() * 0.7)]);
    x.strokeStyle = m.accent + '55'; x.lineWidth = 1.4;
    pts.forEach((a, i) => pts.slice(i + 1).forEach((b) => { if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 170) { x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); } }));
    x.fillStyle = m.accent; pts.forEach((a) => { x.beginPath(); x.arc(a[0], a[1], 4 + r() * 4, 0, 7); x.fill(); });
  }
  // nav
  x.fillStyle = m.fg; x.font = `500 22px ${F.display}`; x.textBaseline = 'middle';
  x.fillText(m.brand, sx + 56, sy + 56);
  x.font = `500 17px ${F.body}`; x.globalAlpha = 0.75;
  let nx = sx + sw - 56; [...m.nav].reverse().forEach((n) => { const w = x.measureText(n).width; nx -= w; x.fillText(n, nx, sy + 56); nx -= 36; });
  x.globalAlpha = 1;
  // title
  const big = m.big ? 76 : 68;
  x.font = `400 ${big}px ${F.display}`; x.textBaseline = 'alphabetic';
  m.title.forEach((t, i) => x.fillText(t, sx + 56, sy + 230 + i * big * 1.08));
  const after = sy + 230 + m.title.length * big * 1.08;
  x.font = `400 22px ${F.body}`; x.globalAlpha = 0.78;
  x.fillText(m.sub, sx + 58, after + 18);
  x.globalAlpha = 1;
  x.font = `500 18px ${F.body}`;
  const bw = x.measureText(m.cta).width + 64;
  x.fillStyle = m.accent; x.beginPath(); x.roundRect(sx + 56, after + 60, bw, 58, 29); x.fill();
  x.fillStyle = m.accentFg; x.textBaseline = 'middle'; x.fillText(m.cta, sx + 88, after + 89);
  x.restore();
  return c;
}

// ------------------------------------------------------------ profile watercolour wash
export function blushWash(w, h, inset = 60) {
  const s = 4, cw = Math.ceil(w / s), ch = Math.ceil(h / s);
  const c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const x = c.getContext('2d'), img = x.createImageData(cw, ch);
  const ins = inset / s, rad = 40 / s;
  const A = [252, 235, 228], B = [246, 214, 204], R = [238, 190, 180];
  const n2 = (px, py) => noise1(px * 0.05 + noise1(py * 0.05) * 4) * 0.5 + noise1(py * 0.043 + noise1(px * 0.031) * 3 + 9) * 0.5;
  for (let y = 0; y < ch; y++) for (let X = 0; X < cw; X++) {
    const dx = Math.max(ins + rad - X, 0, X - (cw - ins - rad)), dy = Math.max(ins + rad - y, 0, y - (ch - ins - rad));
    const sd = Math.hypot(dx, dy) - rad;
    const warp = (n2(X, y) - 0.5) * 34 / s;
    const e = sd + warp;
    const inside = Math.min(1, Math.max(0, 0.5 - e / (10 / s)));
    const ridge = Math.exp(-Math.pow((e + 3 / s) / (3 / s), 2)) * 0.6;
    const mot = n2(X * 1.7 + 50, y * 1.7);
    const i4 = (y * cw + X) * 4;
    for (let k = 0; k < 3; k++) img.data[i4 + k] = A[k] + (B[k] - A[k]) * mot + (R[k] - A[k]) * ridge + (Math.random() - 0.5) * 3;
    img.data[i4 + 3] = Math.min(255, (inside * 0.96 + ridge * 0.6) * 255);
  }
  x.putImageData(img, 0, 0);
  return c;
}

// ------------------------------------------------------------ ensō
export function ensoPath() {
  const r = rng(11), pts = [];
  const sweep = Math.PI * 1.86, start = Math.PI * 0.62;
  for (let i = 0; i <= 90; i++) {
    const t = i / 90, a = start + sweep * t;
    const rr = 150 + (fbm1(t * 5 + 3) - 0.5) * 14 + t * 6;
    pts.push([200 + Math.cos(a) * rr, 200 + Math.sin(a) * rr]);
  }
  return `M${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join('L')}`;
}

// ------------------------------------------------------------ bake SVG → bitmap
// SVG filters (turbulence + displacement) are very slow to repaint. Each piece of
// art is rasterised once, at the size it is shown, and served as a plain bitmap.
export async function bake(url, w, h = w) {
  const img = await loadImage(url);
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  URL.revokeObjectURL(url);
  const blob = await new Promise((r) => c.toBlob(r, 'image/webp', 0.9));
  return blob ? URL.createObjectURL(blob) : c.toDataURL();
}
export const idle = () => new Promise((r) => (window.requestIdleCallback ? requestIdleCallback(() => r(), { timeout: 120 }) : setTimeout(r, 16)));
