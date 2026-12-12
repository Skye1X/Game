/* Interlinked Expectations: layered comic portrait renderer (pure SVG, no WebGL).
   Everything here is original, procedural line art. */
'use strict';
const INK = '#1b1226';
const f = n => Math.round(n * 10) / 10;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hex2rgb(h) { h = (h || '#000').replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16) || 0; return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function rgb2hex(r, g, b) { return '#' + [r, g, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join(''); }
function mix(a, b, t) { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); }
const shadeC = (c, t = .36) => mix(c, '#2a1648', t);
const hiC = (c, t = .32) => mix(c, '#fff4e2', t);
const lum = c => { const [r, g, b] = hex2rgb(c); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };

/* ---------- path helpers ---------- */
// symmetric closed path: P0 at x=0, segs = cubic [c1x,c1y,c2x,c2y,x,y] down the right side, mirrored back up the left
function sym(P0, segs) {
  let d = `M${f(P0[0])},${f(P0[1])}`;
  for (const s of segs) d += `C${s.map(f).join(',')}`;
  const last = segs[segs.length - 1];
  if (Math.abs(last[4]) > .01) d += `L${f(-last[4])},${f(last[5])}`;
  for (let i = segs.length - 1; i >= 0; i--) {
    const s = segs[i], prev = i ? segs[i - 1].slice(4) : P0;
    d += `C${f(-s[2])},${f(s[3])},${f(-s[0])},${f(s[1])},${f(-prev[0])},${f(prev[1])}`;
  }
  return d + 'Z';
}
function bez(p0, c1, c2, p1, t) { const m = 1 - t; return [m * m * m * p0[0] + 3 * m * m * t * c1[0] + 3 * m * t * t * c2[0] + t * t * t * p1[0], m * m * m * p0[1] + 3 * m * m * t * c1[1] + 3 * m * t * t * c2[1] + t * t * t * p1[1]]; }
function sampleSym(P0, segs, n = 8) { // right-side outline points
  const out = [P0]; let p = P0;
  for (const s of segs) { for (let i = 1; i <= n; i++) out.push(bez(p, [s[0], s[1]], [s[2], s[3]], [s[4], s[5]], i / n)); p = [s[4], s[5]]; }
  return out;
}
function smoothClosed(p) {
  const n = p.length, m = i => { const a = p[i % n], b = p[(i + 1) % n]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
  let s = m(0), d = `M${f(s[0])},${f(s[1])}`;
  for (let i = 1; i <= n; i++) { const q = p[i % n], e = m(i); d += `Q${f(q[0])},${f(q[1])},${f(e[0])},${f(e[1])}`; }
  return d + 'Z';
}
function smoothOpen(p) {
  if (p.length < 3) return `M${p.map(q => f(q[0]) + ',' + f(q[1])).join('L')}`;
  let d = `M${f(p[0][0])},${f(p[0][1])}`;
  for (let i = 1; i < p.length - 1; i++) { const e = [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2]; d += `Q${f(p[i][0])},${f(p[i][1])},${f(e[0])},${f(e[1])}`; }
  const l = p[p.length - 1]; return d + `L${f(l[0])},${f(l[1])}`;
}
function poly(p) { return 'M' + p.map(q => f(q[0]) + ',' + f(q[1])).join('L') + 'Z'; }
function cr(pts, steps = 6) {
  const P = [pts[0], ...pts, pts[pts.length - 1]], out = [];
  for (let i = 1; i < P.length - 2; i++) for (let s = 0; s < steps; s++) {
    const t = s / steps, t2 = t * t, t3 = t2 * t;
    const g = k => 0.5 * ((2 * P[i][k]) + (-P[i - 1][k] + P[i + 1][k]) * t + (2 * P[i - 1][k] - 5 * P[i][k] + 4 * P[i + 1][k] - P[i + 2][k]) * t2 + (-P[i - 1][k] + 3 * P[i][k] - 3 * P[i + 1][k] + P[i + 2][k]) * t3);
    out.push([g(0), g(1)]);
  }
  out.push(pts[pts.length - 1]); return out;
}
// tapered hair lock / strand-shaped ribbon along a Catmull-Rom centreline
function lock(pts, w, o = {}) {
  const c = cr(pts, o.steps || 6), n = c.length, Lp = [], Rp = [], W = [], N = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
    let ww = o.blunt ? (1 - t * (o.blunt === 2 ? .05 : .3)) : Math.pow(1 - t, o.tp || .8);
    if (o.swell) ww *= .7 + .55 * Math.sin(Math.PI * Math.min(1, t * 1.5));
    if (o.root) ww *= .55 + .45 * Math.min(1, t * 5);
    ww = Math.max(ww * w / 2, o.blunt ? 0 : .4);
    W.push(ww); N.push([-dy, dx]);
    Lp.push([c[i][0] - dy * ww, c[i][1] + dx * ww]); Rp.push([c[i][0] + dy * ww, c[i][1] - dx * ww]);
  }
  const off = (k, t0, t1) => { const a = Math.floor(t0 * (n - 1)), b = Math.ceil(t1 * (n - 1)), r = []; for (let i = a; i <= b; i++) r.push([c[i][0] + N[i][0] * W[i] * k, c[i][1] + N[i][1] * W[i] * k]); return smoothOpen(r); };
  return {
    d: smoothClosed(Lp.concat(Rp.reverse())),
    s: [off(.35, .12, .72), off(-.3, .2, .82)],
    h: off(o.hiSide || -.35, .1, .4), hw: Math.max(1.4, w * .13), c, W, N
  };
}
function scallop(pts, bump, closed = true) { // bumpy cloud outline through points
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  const n = pts.length, lim = closed ? n : n - 1;
  for (let i = 0; i < lim; i++) {
    const a = pts[i], b = pts[(i + 1) % n], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    let nx = b[1] - a[1], ny = -(b[0] - a[0]); const l = Math.hypot(nx, ny) || 1;
    d += `Q${f(mx - nx / l * bump)},${f(my - ny / l * bump)},${f(b[0])},${f(b[1])}`;
  }
  return d + (closed ? 'Z' : '');
}

/* ---------- data ---------- */
const RACES = {
  human: { n: 'Human', ears: 'human', face: [1, .97, .78, .3, 0] },
  elf: { n: 'Elf', ears: 'long', face: [.92, .95, .66, .22, 6] },
  dwarf: { n: 'Dwarf', ears: 'human', face: [1.1, 1, .92, .4, -2] },
  halfling: { n: 'Halfling', ears: 'pointed', face: [1.03, 1.02, .8, .32, -8] },
  gnome: { n: 'Gnome', ears: 'pointed', face: [1, 1.03, .74, .26, -10] },
  orc: { n: 'Orc', ears: 'pointed', face: [1.1, 1, .96, .44, 4] },
  tiefling: { n: 'Tiefling', ears: 'pointed', face: [.97, .97, .74, .26, 4] },
  dragonborn: { n: 'Dragonborn', ears: 'fins', face: [1.04, .96, .86, .34, 6] },
  goliath: { n: 'Goliath', ears: 'human', face: [1.06, .98, .9, .38, 8] },
  aasimar: { n: 'Aasimar', ears: 'human', face: [.98, .98, .76, .28, 2] },
};
const CLASSES = ['fighter', 'wizard', 'rogue', 'cleric', 'ranger', 'bard', 'paladin', 'warlock', 'druid', 'monk', 'sorcerer'];
const SKIN = {
  human: ['#fde4d0', '#f6d0ae', '#ebb78f', '#dca27a', '#c78a63', '#ad714d', '#8e5839', '#71432a', '#58331f', '#3e2417'],
  orc: ['#8aa05e', '#6f8c4f', '#5d7a55', '#97a584', '#7a8a6e', '#5a6b4a'],
  tiefling: ['#c4473b', '#a3333f', '#8f4a8f', '#6c3b7c', '#db6f5c', '#4b3468', '#2f2a44'],
  dragonborn: ['#c99a3a', '#a8432f', '#2f6c50', '#2d5089', '#d8d3c6', '#2c2b35', '#9a6234', '#b6bec7', '#7a4ea0'],
  goliath: ['#a3a7ac', '#8b9096', '#b3aa9e', '#7a7f88', '#c9c2b6'],
  aasimar: ['#f6e7cc', '#e7c99f', '#c99b6c', '#8c5c3d', '#f2dcc2'],
  elf: ['#e8dcf0', '#c9d4ea', '#efe4d2', '#b49ac9'],
  gnome: ['#f4d6be', '#e6bfa4'], dwarf: ['#e9c1a0', '#b27a57'], halfling: ['#f1c9a5', '#b98058'],
};
const HAIRC = ['#14100f', '#2b1b14', '#4a2c1c', '#6e3b1e', '#a24a22', '#c77a3c', '#e0b46a', '#f1dca3', '#d9d5cf', '#8e8a88', '#f6f2ea', '#e2558a', '#8b4fd0', '#3f6fe0', '#2aa6a0', '#3f9a4c', '#c3262f', '#1e2a4a'];
const EYEC = ['#3a2418', '#6b3f22', '#8c6a2c', '#4f7a3a', '#3f7fb5', '#7d8c99', '#c98a1e', '#7b4fc0', '#c0302c', '#e3b23c', '#cfe8f2', '#141414', '#2fbfa0', '#e055a0'];
const CLOTH = ['#16151c', '#2c2b36', '#4d4b57', '#8b8a90', '#ece6da', '#7a2430', '#c23b32', '#e0703a', '#e9b949', '#3e6b3f', '#6f7d3d', '#21535e', '#26406f', '#5a77b8', '#4a2f6b', '#8e4a8f', '#6b4630', '#a57a4f', '#c9b28e', '#d96b8c'];
const METAL = ['#c9ccd2', '#d8b45a', '#b8743f', '#5d6470', '#e8e0cf', '#3b3b44'];
const MAGIC = ['#7cf3ff', '#b46bff', '#ff5ec8', '#ffd25e', '#7dff8a', '#ff6a3d', '#5d7bff', '#ffffff', '#2be0b0', '#ff3355'];

/* ---------- face geometry ---------- */
function faceGeo(S) {
  const hw = 92 * S.faceW, ck = S.cheek, jw = S.jaw, cw = S.chinW, cl = S.chinL;
  const P0 = [0, -134 - S.forehead];
  const segs = [
    [hw * .58, -134 - S.forehead, hw, -104 - S.forehead * .6, hw, -40],
    [hw, -8, hw * ck + 2, 8, hw * ck, 26],
    [hw * ck - 2, 52, hw * jw + 10, 72 + cl * .3, hw * jw, 86 + cl * .5],
    [hw * jw - 10, 100 + cl * .6, hw * cw + 8, 116 + cl, hw * cw, 122 + cl],
    [hw * cw * .55, 127 + cl, 6, 128 + cl, 0, 128 + cl],
  ];
  return { hw, ck, jw, cw, cl, P0, segs, d: sym(P0, segs), pts: sampleSym(P0, segs, 10) };
}
function widthAt(G, y) { // half-width of the face at height y
  const p = G.pts; for (let i = 1; i < p.length; i++) if (p[i][1] >= y) { const a = p[i - 1], b = p[i], t = (y - a[1]) / ((b[1] - a[1]) || 1); return a[0] + (b[0] - a[0]) * t; }
  return 0;
}

/* ---------- hair ---------- */
function capPath(v, S, o = {}) {
  const hl = S.hairline || 0, w = o.widow ? 9 : 0, sb = o.sb ?? 4;
  return sym([0, -136 - v], [
    [60 + v * .6, -136 - v, 92 + v * .8, -114 - v * .3, 92 + v * .6, -52],
    [93 + v * .5, -30, 95, -14, 93, sb],
    [86, sb - 3, 84, -26, 82, -46 - hl * .4],
    [72, -72 - hl, 48, -90 - hl, 22, -91 - hl],
    [12, -91 - hl, 5, -89 - hl + w, 0, -86 - hl + w],
  ]);
}
function hairStyle(S) {
  const st = S.hair, R = rng(S.seed * 7 + 11), H = { back: [], cap: null, capOp: 1, front: [], sh: [], lines: [], coils: [], bands: [] };
  const L = (pts, w, o) => lock(pts, w, o);
  const mir = pts => pts.map(p => [-p[0], p[1]]);
  const both = (arr, pts, w, o) => { arr.push(L(pts, w, o)); arr.push(L(mir(pts), w, Object.assign({}, o, { hiSide: .35 }))); };
  const vol = S.hairVol;
  switch (st) {
    case 'bald': break;
    case 'buzz': H.cap = capPath(2, S); H.capOp = .9; H.stipple = true; break;
    case 'crop':
      H.cap = capPath(12 * vol, S);
      for (let i = -4; i <= 4; i++) { const x = i * 19, ty = -84 + (x / 90) ** 2 * 40; H.front.push(L([[x * .5, -146 - 10 * vol], [x * .95 + 6, -128 - 6 * vol], [x * 1.04 + 10 + (i % 2 ? 4 : -3), ty + R() * 6]], 30)); }
      both(H.front, [[78, -122], [96, -76], [93, -30]], 22); break;
    case 'sidepart':
      H.cap = capPath(16 * vol, S);
      for (let i = 0; i < 6; i++) H.front.push(L([[-34 + i * 2, -152 - 6 * vol + i * 2], [4 + i * 12, -152 - 8 * vol + i * 9], [54 + i * 7, -124 + i * 10], [92 + i * 2, -72 + i * 12]], 30));
      H.front.push(L([[-34, -146], [10, -136], [56, -104], [98, -46]], 44));
      H.front.push(L([[-38, -150], [-70, -136], [-94, -82], [-93, -40]], 34, { hiSide: .35 }));
      H.front.push(L([[-30, -142], [4, -124], [34, -100], [64, -86]], 24)); break;
    case 'curlytop': {
      H.cap = capPath(2, S); H.capOp = .55; H.stipple = true;
      const cs = [];
      for (let i = 0; i < 80; i++) { const a = R() * Math.PI * 2, r = Math.sqrt(R()); const x = Math.cos(a) * r * 92, y = -138 - 14 * vol + Math.sin(a) * r * 42 * vol; if (y > -92 || y > -92 - (x / 92) ** 2 * -30 && Math.abs(x) > 80) continue; cs.push([x, y, 11 + R() * 5]); }
      for (let x = -72; x <= 72; x += 16) cs.push([x + R() * 4, -100 - (x / 80) ** 2 * 10 + R() * 4, 11 + R() * 3]);
      cs.sort((a, b) => a[1] - b[1]); H.coils = cs; break;
    }
    case 'afro': {
      const pts = []; const rx = 150 * vol, ry = 148 * vol, cy = -62;
      for (let i = 0; i <= 22; i++) { const a = Math.PI * (1.08 - i * 1.16 / 22); pts.push([Math.cos(a) * rx * (0.94 + R() * .08), cy - Math.sin(a) * ry * (0.94 + R() * .08)]); }
      pts.push([98, 60]); pts.push([-98, 60]);
      H.backCloud = scallop(pts, 9);
      H.cap = capPath(6, S); H.capDark = true;
      for (let i = 0; i < 60; i++) { const a = R() * Math.PI * 2, r = .3 + R() * .62; H.lines.push(`M${f(Math.cos(a) * rx * r)},${f(cy - Math.sin(a) * ry * r)}a5,5 0 1,1 7,3`); }
      break;
    }
    case 'longstraight': case 'longwavy': {
      const wv = st === 'longwavy', j = (y) => wv ? Math.sin(y / 34) * 12 : 0, len = 250 * S.hairLen;
      for (let i = -5; i <= 5; i++) { const s = Math.sign(i) || 1; H.back.push(L([[i * 15, -128], [i * 24 + j(-20), -30], [i * 26 + s * 18 + j(60), 100], [i * 25 + s * 24 + j(140), 100 + len * .55], [i * 24 + s * 26 + j(200), 90 + len + R() * 22]], 48, { tp: .5 })); }
      H.cap = capPath(10 * vol, S); H.part = true;
      both(H.front, [[4, -142], [56, -130], [96, -74], [104 + j(0), 10], [108 + j(80), 120], [104 + j(140), 90 + len * .7]], 48, { tp: .6 });
      both(H.front, [[10, -140], [50, -104], [80, -40], [90 + j(40), 50]], 28);
      both(H.sh, [[100, 30], [120 + j(110), 110], [126 + j(170), 90 + len * .55], [112 + j(240), 70 + len * .9]], 54, { tp: .6 });
      break;
    }
    case 'ponytail':
      H.cap = capPath(8, S); H.sleek = true;
      H.back.push(L([[20, -150], [74, -168], [118, -128], [136, -40], [128, 60 + 50 * S.hairLen], [140, 130 + 90 * S.hairLen]], 56 * vol, { swell: 1, tp: .6 }));
      H.tie = [26, -156];
      both(H.front, [[-66, -84], [-86, -36], [-80, 20], [-90, 64]], 12); break;
    case 'buns':
      H.cap = capPath(6, S); H.part = true; H.sleek = true;
      H.buns = [[-68, -140, 38 * vol], [68, -140, 38 * vol]]; break;
    case 'bob': {
      const len = 110 + 30 * (S.hairLen - 1);
      H.back.push({ d: `M-100,-100C-124,-20 -126,${len - 40} -116,${len}L116,${len}C126,${len - 40} 124,-20 100,-100Z`, s: [], h: '', hw: 0 });
      H.cap = capPath(14 * vol, S);
      for (let x = -72; x <= 72; x += 18) H.front.push(L([[x * .7, -150], [x * .95, -110], [x, -54 + R() * 4]], 26, { blunt: 1 }));
      both(H.front, [[-74, -112], [-104, -40], [-112, 40], [-104, len - 10], [-90, len + 6]], 52, { blunt: 1, hiSide: .35 });
      break;
    }
    case 'pixie':
      H.cap = capPath(10 * vol, S);
      for (let i = 0; i < 6; i++) H.front.push(L([[34 - i * 6, -150], [2 - i * 10, -126], [-38 - i * 8, -84], [-60 - i * 5, -50 + i * 4]], 28));
      both(H.front, [[86, -66], [96, -26], [90, 10]], 16);
      H.front.push(L([[40, -148], [74, -126], [94, -84]], 24)); break;
    case 'mohawk':
      H.cap = capPath(1, S); H.capOp = .5; H.stipple = true;
      for (let i = -3; i <= 3; i++) H.front.push(L([[i * 6, -124], [i * 10, -170], [i * 22, -210 - (3 - Math.abs(i)) * 12 * vol]], 30, { tp: 1 }));
      H.front.push(L([[0, -110], [0, -150], [6, -230 * vol]], 30, { tp: 1 })); break;
    case 'undercut':
      H.cap = capPath(1, S); H.capOp = .5; H.stipple = true;
      H.front.push(L([[-56, -132], [-6, -178 - 10 * vol], [60, -150], [96, -74], [92, -36]], 46));
      H.front.push(L([[-62, -120], [-14, -168 - 10 * vol], [44, -142], [78, -72], [72, -20]], 38));
      H.front.push(L([[-40, -146], [8, -150], [36, -104], [46, -40]], 28));
      H.front.push(L([[-60, -112], [-50, -150], [0, -170 - 10 * vol]], 30, { hiSide: .35 })); break;
    case 'locs': {
      const len = 200 * S.hairLen;
      for (let i = 0; i < 16; i++) { const x = -96 + i * 12.8; H.back.push(L([[x * .7, -126], [x * 1.25, -40], [x * 1.35 + R() * 10 - 5, 80], [x * 1.3 + R() * 14 - 7, 60 + len]], 16, { blunt: 2 })); }
      H.cap = capPath(16 * vol, Object.assign({}, S, { hairline: (S.hairline || 0) - 8 }));
      both(H.front, [[30, -146], [58, -118], [76, -64], [86, 0]], 16, { blunt: 2 });
      both(H.front, [[46, -134], [88, -96], [104, 0], [112, 90 + len * .3]], 17, { blunt: 2 });
      both(H.front, [[22, -140], [70, -110], [92, -40], [96, 60]], 16, { blunt: 2 });
      both(H.sh, [[96, 20], [118, 110], [124, 80 + len * .7]], 16, { blunt: 2 });
      both(H.sh, [[108, 20], [136, 120], [140, 70 + len * .65]], 16, { blunt: 2 });
      H.locBands = true; break;
    }
    case 'braids':
      H.cap = capPath(5, S); H.part = true; H.sleek = true;
      H.braids = [[92, 4, 118, 140 + 130 * S.hairLen], [-92, 4, -118, 140 + 130 * S.hairLen]]; break;
    case 'topknot':
      H.cap = capPath(6, S); H.sleek = true; H.knot = [0, -170 - 6 * vol, 30 * vol]; break;
    case 'wolf': {
      H.cap = capPath(22 * vol, S);
      for (let i = -5; i <= 5; i++) { const s = Math.sign(i) || 1; H.back.push(L([[i * 15, -120], [i * 22, -20], [i * 24 + s * 26, 80], [i * 20 + s * 50, 130 * S.hairLen + 20]], 44, { tp: .7 })); }
      both(H.front, [[0, -150], [-26, -124], [-56, -76], [-66, -40]], 34, { hiSide: .35 });
      both(H.front, [[-82, -110], [-108, -40], [-102, 30], [-128, 76]], 34, { hiSide: .35 });
      H.front.push(L([[10, -150], [8, -110], [14, -70]], 22));
      H.front.push(L([[-14, -150], [-22, -110], [-26, -74]], 22));
      both(H.front, [[60, -140], [96, -110], [108, -60], [116, -24]], 28); break;
    }
    case 'cornrows':
      H.cap = capPath(3, S); H.rows = true; break;
    case 'slick':
      H.cap = capPath(14 * vol, S, { widow: 1 }); H.sleek = true; H.slick = true; break;
    case 'curtain': // curtain fringe, medium length
      H.cap = capPath(14 * vol, S);
      for (let i = -5; i <= 5; i++) { const s = Math.sign(i) || 1; H.back.push(L([[i * 15, -120], [i * 22, -20], [i * 24 + s * 10, 60 + 50 * S.hairLen]], 42, { tp: .6 })); }
      both(H.front, [[2, -148], [-30, -128], [-62, -80], [-76, -30], [-80, 20]], 40, { hiSide: .35 });
      both(H.front, [[-74, -110], [-100, -40], [-104, 40], [-98, 70 + 40 * S.hairLen]], 36, { hiSide: .35 }); break;
  }
  return H;
}

/* ---------- eyes ---------- */
const EYES = {
  almond: [11, 7, 3, -1, 1], round: [13, 10, 0, 0, 1], hooded: [9, 7, 4, 1, 2], cat: [10, 6, 7, -6, 1],
  down: [11, 7, -4, 4, 1], mono: [8, 6, 2, -1, 0], fierce: [7, 5, 5, -3, 1], doe: [14, 9, 2, 1, 1],
};
function eyeSvg(S, side, id) {
  const [ht0, hb0, pk, lift, crease] = EYES[S.eyeShape] || EYES.almond;
  const s = S.eyeSize, w = 35 * s, ht = ht0 * 1.32 * s * S.eyeOpen, hb = hb0 * 1.25 * s * S.eyeOpen, lf = lift * s;
  const up = `M${f(-w / 2)},0C${f(-w / 2 + w * .22 + pk * .3)},${f(-ht * 1.05)} ${f(w / 2 - w * .26 + pk)},${f(-ht * 1.02 + lf * .3)} ${f(w / 2)},${f(lf)}`;
  const lo = `C${f(w / 2 - w * .25)},${f(hb * .95 + lf * .3)} ${f(-w / 2 + w * .28)},${f(hb)} ${f(-w / 2)},0Z`;
  const shape = up + lo, irisC = (side > 0 || !S.hetero) ? S.eyeColor : S.eyeColor2;
  const ir = 10 * s * S.irisSize, gx = S.gaze * 5 * side, gy = ht * .06;
  const ink = S.inkW;
  let g = `<clipPath id="${id}"><path d="${shape}"/></clipPath>`;
  if (S.eyeGlow) {
    g += `<path d="${shape}" fill="${S.magic}" filter="url(#glow)" opacity=".9"/><path d="${shape}" fill="${hiC(S.magic, .6)}"/>`;
    g += `<g clip-path="url(#${id})"><ellipse cx="${gx}" cy="${gy}" rx="${ir * .9}" ry="${ir * .8}" fill="#fff" opacity=".9"/></g>`;
  } else {
    const scl = S.solidEyes ? shadeC(irisC, .55) : '#f6f1e8';
    g += `<path d="${shape}" fill="${scl}"/><g clip-path="url(#${id})">`;
    g += `<circle cx="${f(gx)}" cy="${f(gy)}" r="${f(ir)}" fill="url(#iris${side > 0 ? 'R' : 'L'})"/>`;
    g += `<circle cx="${f(gx)}" cy="${f(gy)}" r="${f(ir)}" fill="none" stroke="${shadeC(irisC, .6)}" stroke-width="1.6"/>`;
    if (S.pupil === 'slit') g += `<ellipse cx="${f(gx)}" cy="${f(gy)}" rx="${f(ir * .16)}" ry="${f(ir * .82)}" fill="${INK}"/>`;
    else if (S.pupil === 'ring') g += `<circle cx="${f(gx)}" cy="${f(gy)}" r="${f(ir * .5)}" fill="none" stroke="${INK}" stroke-width="1.6"/><circle cx="${f(gx)}" cy="${f(gy)}" r="${f(ir * .18)}" fill="${INK}"/>`;
    else if (S.pupil !== 'none') g += `<circle cx="${f(gx)}" cy="${f(gy)}" r="${f(ir * .42 * S.pupilSize)}" fill="${INK}"/>`;
    g += `<path d="M${f(-w)},${f(-ht * 1.4)}C${f(-w / 3)},${f(-ht * .2)} ${f(w / 3)},${f(-ht * .2)} ${f(w)},${f(-ht * 1.4)}Z" fill="${INK}" opacity=".28"/>`; // lid shadow
    g += `<circle cx="${f(gx - ir * .38)}" cy="${f(gy - ir * .42)}" r="${f(ir * .3)}" fill="#fff"/><circle cx="${f(gx + ir * .4)}" cy="${f(gy + ir * .35)}" r="${f(ir * .12)}" fill="#fff" opacity=".8"/>`;
    g += `</g>`;
  }
  // upper lid ink with lash flick, lower lid partial
  const lash = S.lashes;
  g += `<path d="${up}" fill="none" stroke="${INK}" stroke-width="${f(ink * (1.3 + lash * .5))}" stroke-linecap="round"/>`;
  if (lash > 0) g += `<path d="M${f(w / 2 - 6)},${f(lf - ht * .45)}Q${f(w / 2 + 4)},${f(lf - 2)} ${f(w / 2 + 6 + lash * 5)},${f(lf - 5 - lash * 3)}" fill="none" stroke="${INK}" stroke-width="${f(ink * .9)}" stroke-linecap="round"/>`;
  if (S.liner > 0) g += `<path d="M${f(w / 2 - 8)},${f(lf - ht * .5)}L${f(w / 2 + 6 + S.liner * 12)},${f(lf - 4 - S.liner * 7)}L${f(w / 2 - 2)},${f(lf + 1)}Z" fill="${INK}"/>`;
  g += `<path d="M${f(w / 2 - 1)},${f(lf + 1)}C${f(w / 2 - w * .25)},${f(hb * .95 + lf * .3)} ${f(-w / 2 + w * .32)},${f(hb)} ${f(-w / 2 + 6)},${f(hb * .5)}" fill="none" stroke="${INK}" stroke-width="${f(ink * .55)}" stroke-linecap="round" opacity=".8"/>`;
  if (crease) g += `<path d="M${f(-w * .3)},${f(-ht - 4 - crease)}C${f(-w * .05)},${f(-ht - 7 - crease * 2)} ${f(w * .3)},${f(-ht - 6 - crease)} ${f(w * .5)},${f(lf - ht * .7)}" fill="none" stroke="${INK}" stroke-width="${f(ink * .45)}" opacity=".6" stroke-linecap="round"/>`;
  g += `<path d="M${f(w * .05)},${f(hb + 6)}Q${f(w * .25)},${f(hb + 8)} ${f(w * .4)},${f(hb + 4)}" fill="none" stroke="${INK}" stroke-width="${f(ink * .3)}" opacity=".35"/>`; // under-eye
  // blink lid (animated)
  g += `<path class="lid" opacity="0" d="${up}C${f(w / 2 - w * .25)},${f(hb * .2)} ${f(-w / 2 + w * .28)},${f(hb * .3)} ${f(-w / 2)},0Z" fill="${S.skin}" stroke="${INK}" stroke-width="${ink}"/>`;
  return g;
}
function browSvg(S) {
  const t = S.browThick, a = S.browArch, ex = S.browExp, by = -26 + S.browY - S.eyeSize * 2;
  const inY = by + ex * 6, pkY = by - a - 2 - ex * 1.5, outY = by + 3 - ex * .8, x0 = 11 * S.eyeSpace + 4, x1 = 54 * S.eyeSpace;
  let d;
  if (S.browStyle === 'straight') d = `M${x0},${f(inY - t)}L${f(x1 - 4)},${f(pkY - t * .6 + a)}L${x1},${f(outY + 1)}L${f(x1 - 6)},${f(pkY + t * .3 + a)}L${x0},${f(inY + t * .35)}Z`;
  else if (S.browStyle === 'angled') d = `M${x0},${f(inY - t * .7)}L${f(x0 + (x1 - x0) * .62)},${f(pkY - t)}L${x1},${f(outY + 2)}L${f(x0 + (x1 - x0) * .6)},${f(pkY + t * .3)}L${x0},${f(inY + t * .45)}Z`;
  else d = `M${x0},${f(inY - t * .8)}C${f(x0 + 10)},${f(pkY - t * 1.2)} ${f(x1 - 16)},${f(pkY - t)} ${x1},${f(outY)}C${f(x1 - 14)},${f(pkY + t * .1)} ${f(x0 + 12)},${f(pkY + t * .5)} ${x0},${f(inY + t * .4)}Z`;
  const col = S.browColor;
  let g = `<path d="${d}" fill="${col}" stroke="${INK}" stroke-width="${f(S.inkW * .7)}" stroke-linejoin="round"/>`;
  if (t > 3.5) for (let i = 0; i < 6; i++) { const x = x0 + 4 + i * (x1 - x0 - 8) / 6; g += `<path d="M${f(x)},${f(inY + (pkY - inY) * Math.sin(Math.PI * (x - x0) / (x1 - x0)) + t * .2)}l6,-${f(t * .5)}" stroke="${hiC(col, .35)}" stroke-width="1" opacity=".6"/>`; }
  if (S.browSlit) g += `<path d="M${f(x0 + (x1 - x0) * .62)},${f(pkY - t - 2)}l-5,${f(t * 2 + 4)}l5,0z" fill="${S.skin}"/>`;
  return g;
}

/* ---------- nose / mouth ---------- */
function noseSvg(S) {
  const k = S.noseSize, ns = S.nose, ink = S.inkW, sk = S.skin, sh = shadeC(sk, .42);
  const tipY = 50 * k + S.noseY, wide = { button: .8, straight: 1, roman: 1, wide: 1.35, upturned: .9, pointed: .8, broad: 1.45, snout: 1.25 }[ns] || 1;
  const nw = 12 * wide * k; let g = '';
  // shadow side of bridge and under tip
  g += `<path d="M5,${f(-6)}C${f(8 + (ns === 'roman' ? 6 : 0))},${f(tipY * .4)} ${f(nw * .7)},${f(tipY * .7)} ${f(nw * .9)},${f(tipY - 2)}L${f(nw * .3)},${f(tipY)}C${f(nw * .4)},${f(tipY * .6)} 3,${f(tipY * .3)} 1,-4Z" fill="${sh}" opacity=".55"/>`;
  g += `<path d="M${f(nw * .3)},${f(tipY)}Q${f(nw * .6)},${f(tipY + 10 * k)} ${f(-nw * .9)},${f(tipY + 5)}Q0,${f(tipY + 14 * k)} ${f(nw * 1.1)},${f(tipY + 3)}Z" fill="${sh}" opacity=".5"/>`;
  if (ns === 'roman') g += `<path d="M6,${f(tipY * .25)}Q13,${f(tipY * .45)} ${f(9)},${f(tipY * .7)}" fill="none" stroke="${INK}" stroke-width="${f(ink * .6)}" stroke-linecap="round"/>`;
  else if (ns === 'pointed') g += `<path d="M6,${f(tipY * .3)}L${f(nw * .6)},${f(tipY - 2)}" fill="none" stroke="${INK}" stroke-width="${f(ink * .5)}" stroke-linecap="round" opacity=".8"/>`;
  else if (ns !== 'button') g += `<path d="M7,${f(tipY * .45)}Q${f(nw * .55)},${f(tipY * .7)} ${f(nw * .7)},${f(tipY - 4)}" fill="none" stroke="${INK}" stroke-width="${f(ink * .45)}" stroke-linecap="round" opacity=".7"/>`;
  // tip and nostrils
  const up = ns === 'upturned' ? -4 : 0, tipDrop = ns === 'pointed' ? 6 : 0;
  g += `<path d="M${f(-nw * .45)},${f(tipY + 3 + up)}Q0,${f(tipY + 8 + tipDrop + up)} ${f(nw * .45)},${f(tipY + 3 + up)}" fill="none" stroke="${INK}" stroke-width="${f(ink * .7)}" stroke-linecap="round"/>`;
  g += `<path d="M${f(-nw)},${f(tipY - 2)}Q${f(-nw * 1.15)},${f(tipY + 5)} ${f(-nw * .55)},${f(tipY + 5 + up)}" fill="none" stroke="${INK}" stroke-width="${f(ink * .8)}" stroke-linecap="round"/>`;
  g += `<path d="M${f(nw)},${f(tipY - 2)}Q${f(nw * 1.15)},${f(tipY + 5)} ${f(nw * .55)},${f(tipY + 5 + up)}" fill="none" stroke="${INK}" stroke-width="${f(ink * .8)}" stroke-linecap="round"/>`;
  if (ns === 'upturned' || ns === 'broad' || ns === 'snout') g += `<ellipse cx="${f(-nw * .5)}" cy="${f(tipY + 4 + up)}" rx="${f(2.6 * k * wide)}" ry="1.8" fill="${INK}" opacity=".7"/><ellipse cx="${f(nw * .5)}" cy="${f(tipY + 4 + up)}" rx="${f(2.6 * k * wide)}" ry="1.8" fill="${INK}" opacity=".7"/>`;
  g += `<ellipse cx="${f(-nw * .25)}" cy="${f(tipY - 4)}" rx="${f(nw * .28)}" ry="3" fill="#fff" opacity=".35"/>`;
  if (S.pierceNose === 'stud') g += `<circle cx="${f(-nw * .8)}" cy="${f(tipY)}" r="2.2" fill="${S.metal}" stroke="${INK}" stroke-width=".8"/>`;
  if (S.pierceNose === 'ring') g += `<path d="M${f(-nw * .75)},${f(tipY + 1)}a4.5,4.5 0 1,0 6,4" fill="none" stroke="${S.metal}" stroke-width="2"/>`;
  if (S.pierceNose === 'septum') g += `<path d="M-5,${f(tipY + 7 + up)}a5,5 0 0,0 10,0" fill="none" stroke="${S.metal}" stroke-width="2.2"/>`;
  return g;
}
const MOUTHS = { // [cornerL, cornerR, open, teeth]
  neutral: [0, 0, 0, 0], smile: [-5, -5, 0, 0], grin: [-6, -6, 9, 1], smirk: [1, -6, 0, 0], frown: [4, 4, 0, 0],
  open: [1, 1, 12, 0], fierce: [2, 2, 6, 2], soft: [-2, -2, 0, 0], shout: [3, 3, 18, 1],
};
function mouthSvg(S, G) {
  const [cl, cr2, op, teeth] = MOUTHS[S.mouth] || MOUTHS.neutral, mw = 24 * S.mouthW, lf = 5 * S.lips, y = 82 + S.mouthY, ink = S.inkW;
  const lipC = S.lipColor || mix(S.skin, '#b2453e', .32), lipA = S.lipAmt;
  const L = [-mw, cl], R = [mw, cr2];
  const midY = (cl + cr2) / 2;
  const upperLip = `M${f(L[0])},${f(L[1])}C${f(-mw * .55)},${f(midY - lf * .75)} ${f(-mw * .2)},${f(midY - lf * 1.25)} 0,${f(midY - lf * .75)}C${f(mw * .2)},${f(midY - lf * 1.25)} ${f(mw * .55)},${f(midY - lf * .75)} ${f(R[0])},${f(R[1])}`;
  const line = `M${f(L[0])},${f(L[1])}C${f(-mw * .45)},${f(midY + 1.5 - (cl + cr2) * .15)} ${f(mw * .45)},${f(midY + 1.5 - (cl + cr2) * .15)} ${f(R[0])},${f(R[1])}`;
  const lowB = midY + op + lf * 1.7;
  let g = `<g transform="translate(0,${f(y)})">`;
  if (op > 0) {
    const mouthShape = `M${f(L[0])},${f(L[1])}C${f(-mw * .45)},${f(midY - 2)} ${f(mw * .45)},${f(midY - 2)} ${f(R[0])},${f(R[1])}C${f(mw * .6)},${f(midY + op * 1.2)} ${f(-mw * .6)},${f(midY + op * 1.2)} ${f(L[0])},${f(L[1])}Z`;
    g += `<clipPath id="mclip"><path d="${mouthShape}"/></clipPath><path d="${mouthShape}" fill="#3b1420"/>`;
    g += `<g clip-path="url(#mclip)">`;
    if (teeth) g += `<rect x="${-mw}" y="${f(midY - 6)}" width="${mw * 2}" height="${f(teeth === 2 ? op + 4 : 6.5)}" fill="#f7f1e6"/>` + (teeth === 2 ? `<path d="M${-mw},${f(midY + op * .45)}H${mw}" stroke="${INK}" stroke-width="1" opacity=".6"/>` : '');
    g += `<ellipse cx="0" cy="${f(midY + op * 1.1)}" rx="${f(mw * .5)}" ry="${f(op * .45)}" fill="#c4505c"/></g>`;
    g += `<path d="${mouthShape}" fill="none" stroke="${INK}" stroke-width="${f(ink * .9)}" stroke-linejoin="round"/>`;
  }
  // lips
  g += `<path d="${upperLip}C${f(mw * .5)},${f(midY + 1)} ${f(-mw * .5)},${f(midY + 1)} ${f(L[0])},${f(L[1])}Z" fill="${lipC}" opacity="${f(.45 + lipA * .55)}"/>`;
  g += `<path d="M${f(L[0] * .88)},${f(L[1] + 1 + op * .5)}C${f(-mw * .5)},${f(lowB + 2)} ${f(mw * .5)},${f(lowB + 2)} ${f(R[0] * .88)},${f(R[1] + 1 + op * .5)}C${f(mw * .4)},${f(midY + op + 2)} ${f(-mw * .4)},${f(midY + op + 2)} ${f(L[0] * .88)},${f(L[1] + 1 + op * .5)}Z" fill="${lipC}" opacity="${f(.4 + lipA * .55)}"/>`;
  g += `<ellipse cx="-4" cy="${f(midY + op + lf * .9)}" rx="${f(mw * .3)}" ry="${f(lf * .35 + .8)}" fill="#fff" opacity="${f(.18 + lipA * .3)}"/>`;
  if (!op) g += `<path d="${line}" fill="none" stroke="${INK}" stroke-width="${f(ink * .85)}" stroke-linecap="round"/>`;
  g += `<path d="M${f(-mw * .45)},${f(lowB + 4)}Q0,${f(lowB + 7)} ${f(mw * .45)},${f(lowB + 4)}" fill="none" stroke="${INK}" stroke-width="${f(ink * .4)}" opacity=".5" stroke-linecap="round"/>`;
  if (cl < -2) g += `<path d="M${f(-mw - 7)},${f(cl - 10)}Q${f(-mw - 11)},${f(cl - 1)} ${f(-mw - 5)},${f(cl + 5)}" fill="none" stroke="${INK}" stroke-width="${f(ink * .45)}" opacity=".55"/>`;
  if (cr2 < -2) g += `<path d="M${f(mw + 7)},${f(cr2 - 10)}Q${f(mw + 11)},${f(cr2 - 1)} ${f(mw + 5)},${f(cr2 + 5)}" fill="none" stroke="${INK}" stroke-width="${f(ink * .45)}" opacity=".55"/>`;
  if (S.tusks) { const tc = '#f2e6c8', tl = 8 + S.tusks * 9; for (const s of [-1, 1]) g += `<path d="M${f(s * mw * .62 - 5)},${f(midY + op + 4)}Q${f(s * mw * .7 - 4)},${f(midY - tl * .6)} ${f(s * (mw * .72 + 3))},${f(midY - tl)}Q${f(s * mw * .76 + 3)},${f(midY - tl * .4)} ${f(s * mw * .62 + 5)},${f(midY + op + 4)}Z" fill="${tc}" stroke="${INK}" stroke-width="${f(ink * .7)}" stroke-linejoin="round"/>`; }
  if (S.fangs && op) g += `<path d="M${f(-mw * .5)},${f(midY - 3)}l3,8l3,-8zM${f(mw * .5 - 6)},${f(midY - 3)}l3,8l3,-8z" fill="#fff" stroke="${INK}" stroke-width=".8"/>`;
  if (S.pierceLip === 'ring') g += `<path d="M${f(mw * .45)},${f(lowB - 2)}a4,4 0 1,0 6,3" fill="none" stroke="${S.metal}" stroke-width="2"/>`;
  if (S.pierceLip === 'stud') g += `<circle cx="0" cy="${f(lowB + 5)}" r="2" fill="${S.metal}" stroke="${INK}" stroke-width=".7"/>`;
  return g + '</g>';
}

/* ---------- ears ---------- */
function earSvg(S, G) {
  const t = S.ears, k = S.earSize, sk = S.skin, ink = S.inkW;
  const x = G.hw * (G.ck > 1 ? 1 : .985) - 4;
  let d, inner;
  if (t === 'pointed') { d = `M0,-20C10,-30 22,-44 30,-56C30,-34 24,-6 16,12C12,24 6,30 0,30Z`; inner = `M4,-12C12,-22 20,-34 24,-44M8,18C12,8 14,-2 10,-10`; }
  else if (t === 'long') { d = `M0,-22C18,-34 50,-62 74,-86C66,-52 42,-12 20,12C12,24 6,30 0,30Z`; inner = `M6,-14C22,-28 44,-50 62,-72M10,16C18,4 22,-6 16,-12`; }
  else if (t === 'fins') { d = `M0,-24L30,-42L22,-22L40,-24L26,-4L38,4L20,14L22,26L0,30Z`; inner = `M6,-16L24,-34M8,0L30,-14M8,16L26,8`; }
  else if (t === 'round') { d = `M0,-14C14,-26 26,-8 20,8C16,22 8,26 0,24Z`; inner = `M5,-4C12,-10 16,0 12,8`; }
  else { d = `M0,-20C14,-30 24,-10 20,6C17,20 9,28 0,28Z`; inner = `M5,-10C14,-18 18,-4 13,6C11,12 8,14 6,12`; }
  let g = '';
  for (const s of [1, -1]) {
    g += `<g transform="translate(${f(s * x)},${f(10 + S.earY)}) scale(${f(s * k)},${f(k)})">`;
    g += `<path d="${d}" fill="${sk}" stroke="${INK}" stroke-width="${f(ink / k)}" stroke-linejoin="round"/>`;
    g += `<path d="${d}" fill="${shadeC(sk, .5)}" opacity="${s > 0 ? .45 : .2}" transform="translate(3,2) scale(.82)"/>`;
    g += `<path d="${inner}" fill="none" stroke="${INK}" stroke-width="${f(ink * .55 / k)}" stroke-linecap="round" opacity=".8"/>`;
    const ear = S.earring;
    if (ear === 'studs' || ear === 'stack') g += `<circle cx="6" cy="22" r="2.6" fill="${S.metal}" stroke="${INK}" stroke-width=".8"/>`;
    if (ear === 'stack') g += `<circle cx="14" cy="10" r="2" fill="${S.metal}" stroke="${INK}" stroke-width=".7"/><circle cx="18" cy="-2" r="2" fill="${S.metal}" stroke="${INK}" stroke-width=".7"/><path d="M${t === 'long' ? 34 : 16},${t === 'long' ? -30 : -18}a5,5 0 1,1 4,8" fill="none" stroke="${S.metal}" stroke-width="2"/>`;
    if (ear === 'hoops') g += `<circle cx="5" cy="35" r="10" fill="none" stroke="${INK}" stroke-width="4"/><circle cx="5" cy="35" r="10" fill="none" stroke="${S.metal}" stroke-width="2.2"/>`;
    if (ear === 'drop' && s > 0) g += `<path d="M5,24L5,38" stroke="${S.metal}" stroke-width="1.5"/><path d="M5,38L10,48L5,60L0,48Z" fill="${S.magic}" stroke="${INK}" stroke-width="1"/>`;
    if (ear === 'cuff' && t === 'long') g += `<path d="M38,-40l8,10M46,-50l8,10" stroke="${S.metal}" stroke-width="4" stroke-linecap="round"/>`;
    else if (ear === 'cuff') g += `<path d="M16,-12l7,4" stroke="${S.metal}" stroke-width="4" stroke-linecap="round"/>`;
    g += '</g>';
  }
  return g;
}

/* ---------- facial hair ---------- */
function beardSvg(S, G, layer) {
  const b = S.beard, col = S.beardColor, ink = S.inkW; if (b === 'none') return '';
  const hw = G.hw, cl = G.cl, len = S.beardLen, sh = shadeC(col, .45);
  const mY = 82 + S.mouthY, mw = 24 * S.mouthW;
  const must = `M-3,${f(mY - 14)}C-14,${f(mY - 18)} ${f(-mw - 8)},${f(mY - 14)} ${f(-mw - 10)},${f(mY + 4)}C${f(-mw)},${f(mY - 5)} -12,${f(mY - 6)} 0,${f(mY - 8)}C12,${f(mY - 6)} ${f(mw)},${f(mY - 5)} ${f(mw + 10)},${f(mY + 4)}C${f(mw + 8)},${f(mY - 14)} 14,${f(mY - 18)} 3,${f(mY - 14)}Z`;
  if (layer === 'must') {
    if (!['mustache', 'goatee', 'full', 'braided', 'viking'].includes(b)) return '';
    return `<path d="${must}" fill="${col}" stroke="${INK}" stroke-width="${f(ink * .75)}" stroke-linejoin="round"/><path d="M-10,${f(mY - 12)}Q${f(-mw)},${f(mY - 12)} ${f(-mw - 6)},${f(mY - 2)}M10,${f(mY - 12)}Q${f(mw)},${f(mY - 12)} ${f(mw + 6)},${f(mY - 2)}" fill="none" stroke="${hiC(col, .35)}" stroke-width="1.4" opacity=".7"/>`;
  }
  let g = '';
  if (b === 'stubble') return '';
  if (b === 'goatee' || b === 'mustache') {
    if (b === 'goatee') { const by = 128 + cl + len * 18; g += `<path d="M${f(-mw * .8)},${f(mY + 10)}C${f(-mw)},${f(by - 10)} -12,${f(by)} 0,${f(by + 4)}C12,${f(by)} ${f(mw)},${f(by - 10)} ${f(mw * .8)},${f(mY + 10)}C10,${f(mY + 16)} -10,${f(mY + 16)} ${f(-mw * .8)},${f(mY + 10)}Z" fill="${col}" stroke="${INK}" stroke-width="${f(ink * .8)}" stroke-linejoin="round"/>`; }
    return g;
  }
  if (b === 'chinstrap') {
    const o = G.pts.filter(p => p[1] > 0), inn = o.map(p => [p[0] * .84, p[1] - 10 + (p[1] > 100 ? -2 : 0)]);
    const pts = o.concat(o.slice().reverse().map(p => [-p[0], p[1]])), ip = inn.concat(inn.slice().reverse().map(p => [-p[0], p[1]]));
    return `<path d="${poly(pts)}${poly(ip.reverse())}" fill="${col}" fill-rule="evenodd" stroke="${INK}" stroke-width="${f(ink * .7)}"/>`;
  }
  // full / braided / viking: jaw outline pushed down by length, cut along the cheek line
  const drop = 16 + len * 60;
  const o = G.pts.filter(p => p[1] > -4).map(p => { const r = Math.abs(p[0]) / hw; return [p[0] * (1 + len * .06), p[1] + drop * Math.max(0, 1 - r * 1.05) * Math.min(1, (p[1] + 6) / 90) + 4]; });
  const R = rng(S.seed + 5);
  const outerR = o.map(p => [p[0] + (p[1] > 70 ? R() * 3 : 0), p[1] + (p[1] > 70 ? R() * 7 - 2 : 0)]);
  const outerL = outerR.slice().reverse().map(p => [-p[0], p[1]]);
  const cheek = []; const s0 = [-hw * .97, -2], c1 = [-hw * .9, 34], c2 = [-mw - 30, mY - 26], e0 = [-mw - 7, mY - 13];
  for (let i = 1; i <= 8; i++) cheek.push(bez(s0, c1, c2, e0, i / 8));
  const lip = [[-mw * .5, mY - 17], [0, mY - 16], [mw * .5, mY - 17]];
  const cheekR = cheek.slice().reverse().map(p => [-p[0], p[1]]);
  const edge = outerR.concat(outerL, cheek, lip, cheekR);
  g += `<path d="${smoothClosed(edge)}" fill="${col}" stroke="${INK}" stroke-width="${f(ink)}" stroke-linejoin="round"/>`;
  // mouth hole so lips read
  g += `<ellipse cx="0" cy="${f(mY + 4)}" rx="${f(mw + 2)}" ry="${f(8 + S.lips * 2)}" fill="${sh}"/>`;
  // shading + strands
  g += `<path d="${smoothClosed(edge.map(p => [p[0] * .7 + 18, p[1] * .9 + 16]))}" fill="${sh}" opacity=".5"/>`;
  for (let i = 0; i < 26; i++) { const x = (R() - .5) * hw * 1.5, y = 60 + R() * (drop + 50); g += `<path d="M${f(x)},${f(y)}q${f(x * .05)},8 ${f(x * .02 - 2)},14" stroke="${INK}" stroke-width="1" opacity=".35" fill="none"/>`; }
  for (let i = 0; i < 10; i++) { const x = (R() - .5) * hw * 1.2, y = 70 + R() * drop; g += `<path d="M${f(x)},${f(y)}q-3,7 -1,13" stroke="${hiC(col, .4)}" stroke-width="1.3" opacity=".6" fill="none"/>`; }
  if (b === 'braided' || b === 'viking') {
    const by = 128 + cl + drop * .8, bl = 50 + len * 70, xs = b === 'viking' ? [-22, 22] : [0];
    for (const x of xs) g += braidSvg([x, by - 14], [x * 1.1, by + bl], 22, col, ink, S.metal, true);
  }
  return g;
}
function braidSvg(p0, p1, w, col, ink, metal, beads) {
  const n = Math.max(4, Math.round(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / 16)); let g = '';
  for (let i = 0; i < n; i++) {
    const t = i / n, x = p0[0] + (p1[0] - p0[0]) * t, y = p0[1] + (p1[1] - p0[1]) * t, ww = w * (1 - t * .35), s = i % 2 ? 1 : -1;
    const l = lock([[x + s * ww * .45, y - 4], [x, y + 8], [x - s * ww * .3, y + 22]], ww * .75, { swell: 1, tp: .6 });
    g += `<path d="${l.d}" fill="${i % 2 ? col : shadeC(col, .15)}" stroke="${INK}" stroke-width="${f(ink * .7)}" stroke-linejoin="round"/>`;
  }
  const tx = p1[0], ty = p1[1];
  g += `<path d="${lock([[tx, ty - 2], [tx + 3, ty + 12], [tx - 2, ty + 26]], w * .7, { tp: .9 }).d}" fill="${col}" stroke="${INK}" stroke-width="${f(ink * .7)}"/>`;
  if (beads) g += `<rect x="${f(tx - w * .42)}" y="${f(ty - 8)}" width="${f(w * .84)}" height="9" rx="2" fill="${metal}" stroke="${INK}" stroke-width="${f(ink * .7)}"/><path d="M${f(tx - w * .3)},${f(ty - 4)}h${f(w * .6)}" stroke="${INK}" stroke-width=".8" opacity=".5"/>`;
  return g;
}

/* ---------- body / clothing ---------- */
function bodyGeo(S) {
  const sw = 170 * S.build, nw = 31 * S.neckW * (S.faceW * .6 + .4);
  return { sw, nw };
}
function torso(B, e = 0, top = 'crew', drop = 0) {
  const { sw, nw } = B, Nx = nw + 12 + e * .5, Ny = 494 - e * .6;
  const necks = { crew: [528, nw * .8, 528, Nx - 4, 510], scoop: [566, nw * 1.3, 566, Nx + 10, 530], v: [596, 14, 574, Nx + 2, 520], deepv: [770, 30, 700, Nx + 6, 560], tank: [590, nw * 1.8, 590, Nx + 26, 540], high: [492 - e * .6, nw * .8, 492, Nx - 2, 490] };
  const nk = necks[top] || necks.crew, sx = sw + e;
  return sym([0, nk[0] + drop], [
    [nk[1], nk[2] + drop, nk[3], nk[4], Nx, Ny],
    [nw + 36, 512 - e, sw * .42, 518 - e, sw * .62, 532 - e],
    [sw * .88 + e, 543 - e * .7, sx, 572, sx + 4, 630],
    [sx + 8, 690, sx + 6, 740, sx + 3, 790],
    [sx * .6, 790, sx * .3, 790, 0, 790],
  ]);
}
const PATTERN_IDS = { plaid: 'plaid', denim: 'denim', camo: 'camo', quilt: 'quilt', knit: 'knit', chain: 'chain' };
function clothFill(kind, color) { return PATTERN_IDS[kind] ? `url(#${PATTERN_IDS[kind]})` : color; }
function shadeOverlay(d, clipId, B, k = 1) {
  return `<clipPath id="${clipId}"><path d="${d}"/></clipPath><g clip-path="url(#${clipId})"><ellipse cx="${f(B.sw * 1.05)}" cy="660" rx="${f(B.sw * .5)}" ry="210" fill="#2a1648" opacity="${.28 * k}"/><ellipse cx="${f(B.sw * 1.05)}" cy="660" rx="${f(B.sw * .5)}" ry="210" fill="url(#ht)" opacity="${.5 * k}"/><ellipse cx="0" cy="512" rx="${f(B.nw + 60)}" ry="34" fill="#2a1648" opacity="${.3 * k}"/><ellipse cx="${f(-B.sw * .55)}" cy="580" rx="${f(B.sw * .3)}" ry="50" fill="#fff" opacity="${.1 * k}"/><path d="M${f(B.sw - 28)},640C${f(B.sw - 34)},700 ${f(B.sw - 30)},740 ${f(B.sw - 26)},800M${f(-B.sw + 28)},640C${f(-B.sw + 34)},700 ${f(-B.sw + 30)},740 ${f(-B.sw + 26)},800" stroke="${INK}" stroke-width="2" fill="none" opacity=".55"/></g>`;
}
function garment(S, B, id, e, nk, color, pattern, extra = '') {
  const d = torso(B, e, nk);
  return `<path d="${d}" fill="${clothFill(pattern, color)}" stroke="${INK}" stroke-width="${f(S.inkW * 1.15)}" stroke-linejoin="round"/>` + (pattern && pattern !== 'none' ? `<path d="${d}" fill="${color}" opacity=".0"/>` : '') + shadeOverlay(d, id, B) + extra;
}
function topSvg(S, B) {
  const t = S.top, c = S.cTop, ink = S.inkW, nw = B.nw; let g = '', back = '', over = '';
  if (t === 'none') return { g, back, over };
  if (t === 'tank') {
    const d = `M${f(-B.sw * .52)},560C${f(-B.sw * .5)},620 ${f(-B.sw * .62)},700 ${f(-B.sw * .62)},790L${f(B.sw * .62)},790C${f(B.sw * .62)},700 ${f(B.sw * .5)},620 ${f(B.sw * .52)},560L${f(nw + 34)},506L${f(nw + 18)},506C${f(nw + 16)},560 ${f(-nw - 16)},560 ${f(-nw - 18)},506L${f(-nw - 34)},506Z`;
    g += `<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="${f(ink * 1.1)}" stroke-linejoin="round"/>` + shadeOverlay(d, 'tk', B);
    g += `<path d="M${f(-nw - 14)},512C${f(-nw - 10)},566 ${f(nw + 10)},566 ${f(nw + 14)},512" fill="none" stroke="${shadeC(c, .4)}" stroke-width="3"/>`;
    return { g, back, over };
  }
  const nk = { tee: 'crew', vneck: 'v', turtleneck: 'high', hoodie: 'crew', henley: 'crew', shirt: 'v', sweater: 'crew', bodysuit: 'high' }[t] || 'crew';
  const pat = t === 'sweater' ? 'knit' : (S.topPattern || 'none');
  g += garment(S, B, 'tp', t === 'hoodie' || t === 'sweater' ? 6 : 2, nk, c, pat);
  if (nk === 'crew') g += `<path d="M${f(-nw - 14)},498C${f(-nw * .8)},532 ${f(nw * .8)},532 ${f(nw + 14)},498" fill="none" stroke="${shadeC(c, .45)}" stroke-width="${t === 'sweater' ? 7 : 4}" stroke-linecap="round"/>`;
  if (t === 'henley') g += `<path d="M0,530V600" stroke="${INK}" stroke-width="1.6"/>` + [548, 570, 592].map(y => `<circle cx="5" cy="${y}" r="2.5" fill="${hiC(c, .5)}" stroke="${INK}" stroke-width=".8"/>`).join('');
  if (t === 'turtleneck' || t === 'bodysuit') {
    const tube = `M${f(-nw - 4)},${430}C${f(-nw - 6)},470 ${f(-nw - 10)},492 ${f(-nw - 16)},506C${f(-nw * .6)},522 ${f(nw * .6)},522 ${f(nw + 16)},506C${f(nw + 10)},492 ${f(nw + 6)},470 ${f(nw + 4)},430C${f(nw * .5)},440 ${f(-nw * .5)},440 ${f(-nw - 4)},430Z`;
    over += `<path d="${tube}" fill="${c}" stroke="${INK}" stroke-width="${f(ink * 1.1)}"/>`;
    for (let i = 0; i < 4; i++) over += `<path d="M${f(-nw - 4 - i * 2)},${448 + i * 16}C${f(-nw * .4)},${458 + i * 16} ${f(nw * .4)},${458 + i * 16} ${f(nw + 4 + i * 2)},${448 + i * 16}" fill="none" stroke="${shadeC(c, .5)}" stroke-width="2" opacity=".7"/>`;
    over += `<path d="${tube}" fill="#2a1648" opacity=".22" transform="translate(10,0) scale(1)"/>`;
  }
  if (t === 'shirt') {
    over += `<path d="M${f(-nw - 10)},492L${f(-nw - 30)},540L-6,590L0,560ZM${f(nw + 10)},492L${f(nw + 30)},540L6,590L0,560Z" fill="${hiC(c, .1)}" stroke="${INK}" stroke-width="${f(ink * .9)}" stroke-linejoin="round"/>`;
    over += [620, 670, 720].map(y => `<circle cx="0" cy="${y}" r="3" fill="${hiC(c, .5)}" stroke="${INK}" stroke-width=".8"/>`).join('');
  }
  if (t === 'hoodie') {
    const hc = S.hoodUp ? '' : `M${f(-nw - 46)},530C${f(-nw - 64)},480 ${f(-nw - 30)},452 0,452C${f(nw + 30)},452 ${f(nw + 64)},480 ${f(nw + 46)},530C${f(nw + 30)},508 ${f(-nw - 30)},508 ${f(-nw - 46)},530Z`;
    if (hc) back += `<path d="${hc}" fill="${shadeC(c, .2)}" stroke="${INK}" stroke-width="${f(ink * 1.1)}"/><path d="M${f(-nw - 30)},480C${f(-nw)},466 ${f(nw)},466 ${f(nw + 30)},480" fill="none" stroke="${INK}" stroke-width="1.5" opacity=".5"/>`;
    over += `<path d="M${f(-nw - 26)},508C${f(-nw * .6)},548 ${f(nw * .6)},548 ${f(nw + 26)},508C${f(nw + 18)},528 ${f(nw * .4)},538 0,540C${f(-nw * .4)},538 ${f(-nw - 18)},528 ${f(-nw - 26)},508Z" fill="${shadeC(c, .12)}" stroke="${INK}" stroke-width="${f(ink)}"/>`;
    over += `<path d="M-12,536C-14,580 -10,610 -14,640M12,536C14,580 10,610 15,636" fill="none" stroke="${hiC(c, .5)}" stroke-width="3.5" stroke-linecap="round"/><rect x="-17" y="636" width="6" height="10" rx="2" fill="${S.metal}"/><rect x="12" y="632" width="6" height="10" rx="2" fill="${S.metal}"/>`;
  }
  return { g, back, over };
}
function outerSvg(S, B) {
  const t = S.outer, c = S.cOuter, c2 = S.cTrim, ink = S.inkW, nw = B.nw, sw = B.sw; let g = '', back = '', over = '';
  if (t === 'none') return { g, back, over };
  const open = S.open && !['puffer', 'track'].includes(t) || (S.open && t === 'track');
  const nk = open ? (t === 'robe' ? 'v' : 'deepv') : 'crew';
  const e = { puffer: 16, longcoat: 9, robe: 8, leather: 7, bomber: 9, varsity: 9 }[t] || 7;
  const pat = { flannel: 'plaid', denim: 'denim', puffer: 'quilt' }[t];
  const cc = t === 'flannel' ? c : c;
  const d = torso(B, e, nk);
  g += `<path d="${d}" fill="${pat ? `url(#${pat})` : cc}" stroke="${INK}" stroke-width="${f(ink * 1.2)}" stroke-linejoin="round"/>` + shadeOverlay(d, 'ot', B, 1.1);
  // sleeves contrast for varsity
  if (t === 'varsity') { for (const s of [-1, 1]) g += `<path d="M${f(s * (sw * .62))},532C${f(s * (sw * .9 + e))},543 ${f(s * (sw + e))},572 ${f(s * (sw + e + 4))},630C${f(s * (sw + e + 8))},690 ${f(s * (sw + e + 6))},740 ${f(s * (sw + e + 3))},790L${f(s * (sw - 34))},790C${f(s * (sw - 40))},700 ${f(s * (sw - 52))},600 ${f(s * (sw * .62))},532Z" fill="${c2}" stroke="${INK}" stroke-width="${f(ink)}"/>`; }
  if (t === 'track') for (const s of [-1, 1]) g += `<path d="M${f(s * sw * .7)},530C${f(s * (sw + 4))},556 ${f(s * (sw + 12))},620 ${f(s * (sw + 12))},790" fill="none" stroke="${c2}" stroke-width="9"/><path d="M${f(s * sw * .7)},530C${f(s * (sw + 4))},556 ${f(s * (sw + 12))},620 ${f(s * (sw + 12))},790" fill="none" stroke="${hiC(c, .7)}" stroke-width="2.5" transform="translate(${s * -7},2)"/>`;
  if (t === 'puffer') for (let y = 560; y < 790; y += 38) g += `<path d="M${f(-sw - 20)},${y}C${f(-sw * .5)},${y + 12} ${f(sw * .5)},${y + 12} ${f(sw + 20)},${y}" fill="none" stroke="${INK}" stroke-width="2" opacity=".55"/><path d="M${f(-sw)},${y - 14}C${f(-sw * .5)},${y - 4} ${f(sw * .5)},${y - 4} ${f(sw)},${y - 14}" fill="none" stroke="#fff" stroke-width="3" opacity=".18"/>`;
  if (t === 'robe') { // trim band along V and runes
    const band = `M${f(-nw - 14)},494L-6,${open ? 620 : 560}L-6,790M${f(nw + 14)},494L6,${open ? 620 : 560}L6,790`;
    over += `<path d="${band}" fill="none" stroke="${INK}" stroke-width="22" stroke-linejoin="round"/><path d="${band}" fill="none" stroke="${c2}" stroke-width="17" stroke-linejoin="round"/>`;
    for (let i = 0; i < 9; i++) { const y = 520 + i * 30, x = y < (open ? 620 : 560) ? (nw + 14) * (1 - (y - 494) / ((open ? 620 : 560) - 494)) + 6 : 6; over += `<path d="M${f(x - 4)},${y}l4,-5l4,5l-4,5z" fill="${S.magic}" opacity=".8"/><path d="M${f(-x - 4)},${y}l4,-5l4,5l-4,5z" fill="${S.magic}" opacity=".8"/>`; }
  }
  // collars
  if (t === 'bomber' || t === 'varsity' || t === 'track' || t === 'puffer') {
    const col = t === 'varsity' ? c2 : (t === 'bomber' ? shadeC(c, .25) : c);
    const stand = `M${f(-nw - 12)},${t === 'puffer' ? 452 : 474}C${f(-nw * .5)},${t === 'puffer' ? 462 : 484} ${f(nw * .5)},${t === 'puffer' ? 462 : 484} ${f(nw + 12)},${t === 'puffer' ? 452 : 474}L${f(nw + 22)},508C${f(nw * .6)},${open ? 540 : 528} ${f(-nw * .6)},${open ? 540 : 528} ${f(-nw - 22)},508Z`;
    if (!open || t === 'puffer') over += `<path d="${stand}" fill="${col}" stroke="${INK}" stroke-width="${f(ink)}" stroke-linejoin="round"/>` + (t !== 'puffer' ? [0, 1, 2].map(i => `<path d="M${f(-nw - 14 - i)},${484 + i * 8}C${f(-nw * .5)},${494 + i * 9} ${f(nw * .5)},${494 + i * 9} ${f(nw + 14 + i)},${484 + i * 8}" fill="none" stroke="${t === 'varsity' ? c : INK}" stroke-width="${t === 'varsity' ? 3 : 1}" opacity=".6"/>`).join('') : '');
    else back += `<path d="M${f(-nw - 16)},470C${f(-nw * .4)},460 ${f(nw * .4)},460 ${f(nw + 16)},470L${f(nw + 26)},508L${f(-nw - 26)},508Z" fill="${col}" stroke="${INK}" stroke-width="${f(ink)}"/>`;
    if (!open) over += `<path d="M0,${t === 'puffer' ? 460 : 486}V790" stroke="${INK}" stroke-width="2.4"/><path d="M0,${t === 'puffer' ? 460 : 486}V790" stroke="${S.metal}" stroke-width="1.2" stroke-dasharray="2 2"/><rect x="-4" y="${t === 'puffer' ? 470 : 520}" width="8" height="14" rx="2" fill="${S.metal}" stroke="${INK}" stroke-width="1"/>`;
    if (t === 'varsity') { const letter = (S.name || 'X').trim().charAt(0).toUpperCase() || 'X'; over += `<g transform="translate(${f(-sw * .45)},640)"><text x="0" y="0" text-anchor="middle" font-family="Georgia,serif" font-weight="900" font-size="64" fill="${c2}" stroke="${INK}" stroke-width="7" paint-order="stroke" stroke-linejoin="round">${letter}</text><text x="0" y="0" text-anchor="middle" font-family="Georgia,serif" font-weight="900" font-size="64" fill="${c2}" stroke="${hiC(c, .6)}" stroke-width="2" paint-order="stroke">${letter}</text></g>`; }
    if (t === 'bomber') over += `<path d="M${f(-sw + 6)},600l26,-6l4,24l-26,6z" fill="${shadeC(c, .2)}" stroke="${INK}" stroke-width="1.2"/><path d="M${f(-sw + 10)},606l18,-4" stroke="${S.metal}" stroke-width="2"/>`;
  }
  if (t === 'leather' || t === 'denim' || t === 'flannel' || t === 'blazer') {
    if (open) for (const s of [-1, 1]) {
      const lap = t === 'leather' ? `M${f(s * (nw + 14))},494C${f(s * (nw + 40))},500 ${f(s * (nw + 60))},540 ${f(s * (nw + 76))},580L${f(s * (nw + 46))},596L${f(s * (nw + 64))},620L${f(s * 36)},700L${f(s * 12)},${720}L${f(s * (nw + 4))},560Z`
        : t === 'blazer' ? `M${f(s * (nw + 14))},494C${f(s * (nw + 30))},520 ${f(s * (nw + 54))},556 ${f(s * (nw + 62))},582L${f(s * (nw + 40))},592L${f(s * (nw + 46))},604L${f(s * 26)},${710}L${f(s * (nw + 4))},560Z`
          : `M${f(s * (nw + 12))},486L${f(s * (nw + 56))},520L${f(s * (nw + 30))},572L${f(s * (nw + 2))},${540}Z`;
      over += `<path d="${lap}" fill="${t === 'flannel' ? 'url(#plaid)' : hiC(c, t === 'denim' ? .12 : .06)}" stroke="${INK}" stroke-width="${f(ink)}" stroke-linejoin="round"/>`;
      if (t === 'leather') over += `<circle cx="${f(s * (nw + 56))}" cy="568" r="3" fill="${S.metal}" stroke="${INK}" stroke-width=".8"/><path d="M${f(s * (nw + 28))},560l${s * 10},70" stroke="#fff" stroke-width="3" opacity=".25"/>`;
    }
    else over += `<path d="M${f(-nw - 14)},488L${f(-nw - 44)},530L-4,560L0,530ZM${f(nw + 14)},488L${f(nw + 44)},530L4,560L0,530Z" fill="${hiC(c, .08)}" stroke="${INK}" stroke-width="${f(ink)}" stroke-linejoin="round"/>` + [590, 640, 690, 740].map(y => `<circle cx="0" cy="${y}" r="3.5" fill="${S.metal}" stroke="${INK}" stroke-width=".9"/>`).join('');
    if (t === 'denim') for (const s of [-1, 1]) over += `<path d="M${f(s * (sw * .32))},606h${f(s * 52)}v14l${f(-s * 26)},10l${f(-s * 26)},-10z" fill="url(#denim)" stroke="${INK}" stroke-width="1.4"/><path d="M${f(s * (sw * .32 + 4))},610h${f(s * 44)}" stroke="#e4b560" stroke-width="1" stroke-dasharray="3 2"/><circle cx="${f(s * (sw * .32 + 26))}" cy="622" r="2.5" fill="${S.metal}"/>`;
    if (t === 'denim' && S.pins) over += `<circle cx="${f(-sw * .5)}" cy="570" r="9" fill="${S.magic}" stroke="${INK}" stroke-width="1.5"/><path d="M${f(-sw * .5 - 5)},570l5,-5l5,5l-5,5z" fill="#fff"/><rect x="${f(-sw * .62)}" y="590" width="20" height="13" rx="3" fill="#e9b949" stroke="${INK}" stroke-width="1.3" transform="rotate(-12 ${f(-sw * .6)} 596)"/>`;
  }
  if (t === 'longcoat') {
    for (const s of [-1, 1]) back += `<path d="M${f(s * (nw + 6))},500C${f(s * (nw + 2))},460 ${f(s * (nw + 14))},420 ${f(s * (nw + 46))},392C${f(s * (nw + 56))},430 ${f(s * (nw + 70))},480 ${f(s * (nw + 80))},520Z" fill="${shadeC(c, .3)}" stroke="${INK}" stroke-width="${f(ink)}" stroke-linejoin="round"/>`;
    if (open) for (const s of [-1, 1]) over += `<path d="M${f(s * (nw + 14))},492C${f(s * (nw + 40))},510 ${f(s * (nw + 70))},540 ${f(s * (nw + 84))},560L${f(s * (nw + 56))},600L${f(s * 30)},720L${f(s * 10)},740L${f(s * (nw + 2))},560Z" fill="${hiC(c, .06)}" stroke="${INK}" stroke-width="${f(ink)}" stroke-linejoin="round"/>`;
    else over += [600, 660, 720].map(y => `<circle cx="-22" cy="${y}" r="4" fill="${S.metal}" stroke="${INK}"/><circle cx="22" cy="${y}" r="4" fill="${S.metal}" stroke="${INK}"/>`).join('') + `<path d="M${f(-nw - 14)},490L0,560L${f(nw + 14)},490" fill="none" stroke="${INK}" stroke-width="${f(ink)}"/>`;
  }
  if (t === 'robe' && S.cowl) back += `<path d="M${f(-nw - 60)},540C${f(-nw - 70)},470 ${f(-nw - 30)},440 0,440C${f(nw + 30)},440 ${f(nw + 70)},470 ${f(nw + 60)},540Z" fill="${shadeC(c, .25)}" stroke="${INK}" stroke-width="${f(ink)}"/>`;
  return { g, back, over };
}
function armorSvg(S, B) {
  const ink = S.inkW, m = S.metal, sw = B.sw, nw = B.nw, c2 = S.cTrim; let g = '';
  const pl = S.pauldron;
  if (pl !== 'none') for (const s of (pl === 'one' ? [-1] : [-1, 1])) {
    const leather = S.armorMat === 'leather', col = leather ? '#6b4630' : m, dk = shadeC(col, .35), hl = hiC(col, .55);
    g += `<g transform="scale(${s},1)">`;
    const plates = [
      `M${f(sw * .66)},606C${f(sw * .72)},590 ${f(sw + 14)},596 ${f(sw + 30)},630L${f(sw + 26)},652C${f(sw + 8)},626 ${f(sw * .76)},620 ${f(sw * .68)},626Z`,
      `M${f(sw * .58)},580C${f(sw * .66)},560 ${f(sw + 16)},566 ${f(sw + 34)},604L${f(sw + 30)},626C${f(sw + 10)},598 ${f(sw * .7)},592 ${f(sw * .6)},600Z`,
      `M${f(sw * .4)},548C${f(sw * .5)},500 ${f(sw + 14)},500 ${f(sw + 36)},576L${f(sw + 32)},598C${f(sw + 8)},566 ${f(sw * .6)},560 ${f(sw * .42)},566Z`,
    ];
    plates.forEach((d, i) => {
      g += `<path d="${d}" fill="${col}" stroke="${INK}" stroke-width="${f(ink * 1.1)}" stroke-linejoin="round"/>`;
      g += `<path d="${d}" fill="${dk}" opacity=".55" transform="translate(${f(sw * .32)},${i === 2 ? 14 : 8}) scale(.7,1)" clip-path="url(#pc${i})"/>`;
    });
    g += `<path d="M${f(sw * .5)},532C${f(sw * .64)},510 ${f(sw + 4)},512 ${f(sw + 24)},560" fill="none" stroke="${hl}" stroke-width="${leather ? 3 : 5}" stroke-linecap="round" opacity="${leather ? .5 : .85}"/>`;
    g += `<path d="M${f(sw * .66)},590C${f(sw * .76)},578 ${f(sw + 6)},582 ${f(sw + 22)},606" fill="none" stroke="${hl}" stroke-width="3" stroke-linecap="round" opacity="${leather ? .4 : .7}"/>`;
    if (!leather) for (const [x, y] of [[sw * .5, 548], [sw * .78, 530], [sw + 16, 560]]) g += `<circle cx="${f(x)}" cy="${y}" r="3" fill="${hl}" stroke="${INK}" stroke-width="1"/>`;
    else g += `<path d="M${f(sw * .46)},556C${f(sw * .6)},540 ${f(sw + 4)},544 ${f(sw + 26)},584" fill="none" stroke="#e4b560" stroke-width="1.2" stroke-dasharray="4 3" opacity=".8"/>`;
    g += `<path d="M${f(sw * .44)},556C${f(sw * .3)},560 ${f(sw * .2)},566 ${f(sw * .12)},572" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M${f(sw * .44)},556C${f(sw * .3)},560 ${f(sw * .2)},566 ${f(sw * .12)},572" stroke="#5a3a26" stroke-width="4" stroke-linecap="round"/>`;
    g += '</g>';
  }
  if (S.gorget) g += `<path d="M${f(-nw - 26)},500C${f(-nw - 20)},540 ${f(nw + 20)},540 ${f(nw + 26)},500L${f(nw + 40)},520C${f(nw + 30)},566 ${f(-nw - 30)},566 ${f(-nw - 40)},520Z" fill="${m}" stroke="${INK}" stroke-width="${f(ink)}"/><path d="M${f(-nw - 16)},520C${f(-nw)},540 ${f(nw)},540 ${f(nw + 16)},520" fill="none" stroke="#fff" stroke-width="2.5" opacity=".5"/>`;
  if (S.harness) {
    const r = [0, 640];
    for (const s of [-1, 1]) g += `<path d="M${f(s * (sw * .55))},530L${f(s * 14)},${r[1] - 8}" stroke="${INK}" stroke-width="17" stroke-linecap="round"/><path d="M${f(s * (sw * .55))},530L${f(s * 14)},${r[1] - 8}" stroke="#5a3a26" stroke-width="12" stroke-linecap="round"/><path d="M${f(s * (sw * .55))},530L${f(s * 14)},${r[1] - 8}" stroke="#e4b560" stroke-width="1" stroke-dasharray="3 3" opacity=".6"/>`;
    g += `<path d="M-14,${r[1] + 4}L-30,790M14,${r[1] + 4}L30,790" stroke="${INK}" stroke-width="16"/><path d="M-14,${r[1] + 4}L-30,790M14,${r[1] + 4}L30,790" stroke="#5a3a26" stroke-width="11"/>`;
    g += `<circle cx="0" cy="${r[1]}" r="16" fill="none" stroke="${INK}" stroke-width="9"/><circle cx="0" cy="${r[1]}" r="16" fill="none" stroke="${m}" stroke-width="5"/>`;
  }
  if (S.bandolier) {
    g += `<path d="M${f(sw * .6)},528L${f(-sw * .7)},790" stroke="${INK}" stroke-width="30" stroke-linecap="round"/><path d="M${f(sw * .6)},528L${f(-sw * .7)},790" stroke="#4b3022" stroke-width="24" stroke-linecap="round"/>`;
    for (let i = 0; i < 4; i++) { const t = .25 + i * .18, x = sw * .6 + (-sw * 1.3) * t, y = 528 + 262 * t; g += `<g transform="translate(${f(x)},${f(y)}) rotate(-27)"><rect x="-9" y="-16" width="18" height="30" rx="3" fill="${i % 2 ? S.magic : '#7a2430'}" stroke="${INK}" stroke-width="1.6"/><rect x="-6" y="-21" width="12" height="7" fill="${m}" stroke="${INK}" stroke-width="1.2"/><rect x="-5" y="-10" width="3" height="16" fill="#fff" opacity=".4"/></g>`; }
  }
  if (S.stole) for (const s of [-1, 1]) {
    g += `<path d="M${f(s * (nw + 18))},496C${f(s * (nw + 30))},560 ${f(s * (nw + 26))},680 ${f(s * (nw + 22))},790L${f(s * (nw + 56))},790C${f(s * (nw + 58))},680 ${f(s * (nw + 60))},560 ${f(s * (nw + 44))},500Z" fill="${c2}" stroke="${INK}" stroke-width="${f(ink)}"/>`;
    g += `<g transform="translate(${f(s * (nw + 38))},700)"><path d="M0,-14V14M-10,-4H10" stroke="${S.metal}" stroke-width="4"/><circle r="5" fill="none" stroke="${S.metal}" stroke-width="2"/></g>`;
  }
  if (S.sash) g += `<path d="M${f(-sw * .55)},532C${f(-sw * .2)},600 ${f(sw * .2)},700 ${f(sw * .5)},790L${f(sw * .78)},790C${f(sw * .4)},690 0,590 ${f(-sw * .3)},520Z" fill="${c2}" stroke="${INK}" stroke-width="${f(ink)}"/><path d="M${f(-sw * .4)},540C${f(-sw * .1)},610 ${f(sw * .25)},700 ${f(sw * .6)},790" fill="none" stroke="#2a1648" stroke-width="3" opacity=".3"/>`;
  return g;
}
function neckwearSvg(S, B) {
  const nw = B.nw, ink = S.inkW, m = S.metal; let g = '';
  const n = S.necklace;
  if (n === 'chain' || n === 'pendant' || n === 'symbol' || n === 'tags' || n === 'crystal') {
    const yb = n === 'chain' ? 556 : 586;
    g += `<path d="M${f(-nw - 4)},498C${f(-nw)},${yb - 10} -10,${yb} 0,${yb}C10,${yb} ${f(nw)},${yb - 10} ${f(nw + 4)},498" fill="none" stroke="${INK}" stroke-width="4.4"/><path d="M${f(-nw - 4)},498C${f(-nw)},${yb - 10} -10,${yb} 0,${yb}C10,${yb} ${f(nw)},${yb - 10} ${f(nw + 4)},498" fill="none" stroke="${m}" stroke-width="2.4" stroke-dasharray="4 1.5"/>`;
    if (n === 'pendant' || n === 'crystal') g += `<path d="M0,${yb}l9,12l-9,20l-9,-20z" fill="${S.magic}" stroke="${INK}" stroke-width="1.6"/><path d="M0,${yb + 4}l4,8l-4,8z" fill="#fff" opacity=".6"/>` + (S.aura !== 'none' ? `<circle cx="0" cy="${yb + 14}" r="14" fill="${S.magic}" opacity=".35" filter="url(#glow)"/>` : '');
    if (n === 'symbol') g += `<g transform="translate(0,${yb + 16})"><circle r="13" fill="${m}" stroke="${INK}" stroke-width="1.6"/>${Array.from({ length: 8 }, (_, i) => `<path d="M0,-9L2,-3L-2,-3Z" fill="${INK}" transform="rotate(${i * 45})"/>`).join('')}<circle r="4" fill="${S.magic}"/></g>`;
    if (n === 'tags') g += `<rect x="-9" y="${yb}" width="16" height="24" rx="4" fill="${m}" stroke="${INK}" stroke-width="1.4" transform="rotate(-8 0 ${yb})"/><rect x="-4" y="${yb + 2}" width="16" height="24" rx="4" fill="${hiC(m, .2)}" stroke="${INK}" stroke-width="1.4" transform="rotate(10 0 ${yb})"/>`;
  }
  if (n === 'choker') g += `<path d="M${f(-nw - 1)},466C${f(-nw * .5)},476 ${f(nw * .5)},476 ${f(nw + 1)},466" fill="none" stroke="${INK}" stroke-width="9"/><path d="M${f(-nw - 1)},466C${f(-nw * .5)},476 ${f(nw * .5)},476 ${f(nw + 1)},466" fill="none" stroke="#2c2b36" stroke-width="6"/><circle cx="0" cy="478" r="4" fill="${m}" stroke="${INK}"/>`;
  if (n === 'beads') for (let i = 0; i < 15; i++) { const t = i / 14, x = -nw - 6 + (2 * nw + 12) * t, y = 500 + Math.sin(Math.PI * t) * 64; g += `<circle cx="${f(x)}" cy="${f(y)}" r="5" fill="${i % 3 ? '#6b4630' : S.magic}" stroke="${INK}" stroke-width="1.2"/>`; }
  if (S.cape === 'scarf') {
    const c = S.cTrim;
    g += `<path d="M${f(-nw - 26)},476C${f(-nw - 40)},510 ${f(-nw)},532 0,532C${f(nw + 10)},532 ${f(nw + 44)},512 ${f(nw + 30)},470C${f(nw)},486 ${f(-nw)},486 ${f(-nw - 26)},476Z" fill="${c}" stroke="${INK}" stroke-width="${f(ink * 1.1)}"/>`;
    g += `<path d="M${f(nw * .3)},520C${f(nw * .6)},580 ${f(nw * .4)},650 ${f(nw * .7)},720L${f(nw + 40)},716C${f(nw + 30)},640 ${f(nw + 34)},570 ${f(nw + 22)},510Z" fill="${c}" stroke="${INK}" stroke-width="${f(ink * 1.1)}"/>`;
    g += `<path d="M${f(nw * .7)},700l4,22M${f(nw + 10)},702l2,22M${f(nw + 26)},700l2,22" stroke="${INK}" stroke-width="2"/><path d="M${f(-nw - 20)},490C${f(-nw)},508 ${f(nw)},508 ${f(nw + 22)},488" fill="none" stroke="#2a1648" stroke-width="3" opacity=".3"/>`;
  }
  if (S.cape === 'mantle') g += `<path d="${scallop(Array.from({ length: 15 }, (_, i) => { const a = Math.PI * (1 - i / 14); return [Math.cos(a) * (B.sw * .82), 520 - Math.sin(a) * 40 + (i % 2) * 6]; }).concat([[B.sw * .6, 590], [0, 560], [-B.sw * .6, 590]]), 7)}" fill="#cbb79b" stroke="${INK}" stroke-width="${f(ink)}"/><path d="${scallop(Array.from({ length: 15 }, (_, i) => { const a = Math.PI * (1 - i / 14); return [Math.cos(a) * (B.sw * .7), 540 - Math.sin(a) * 26]; }).concat([[0, 570]]), 5)}" fill="#e6d8c2" opacity=".6"/>`;
  if (S.cape === 'cape') g += `<path d="M${f(-B.sw * .55)},530L-24,520M${f(B.sw * .55)},530L24,520" stroke="${INK}" stroke-width="5"/><path d="M-24,520Q0,534 24,520" fill="none" stroke="${m}" stroke-width="3"/><circle cx="-26" cy="520" r="9" fill="${m}" stroke="${INK}" stroke-width="1.6"/><circle cx="26" cy="520" r="9" fill="${m}" stroke="${INK}" stroke-width="1.6"/><circle cx="-26" cy="520" r="3.5" fill="${S.magic}"/><circle cx="26" cy="520" r="3.5" fill="${S.magic}"/>`;
  return g;
}
function capeBack(S, B) {
  if (S.cape !== 'cape') return '';
  const c = S.cTrim, sw = B.sw;
  return `<path d="M${f(-sw * .7)},520C${f(-sw * 1.25)},560 ${f(-sw * 1.35)},700 ${f(-sw * 1.4)},790L${f(sw * 1.4)},790C${f(sw * 1.35)},700 ${f(sw * 1.25)},560 ${f(sw * .7)},520C${f(sw * .3)},500 ${f(-sw * .3)},500 ${f(-sw * .7)},520Z" fill="${shadeC(c, .25)}" stroke="${INK}" stroke-width="${f(S.inkW * 1.1)}"/><path d="M${f(-sw * 1.1)},620C${f(-sw * 1.2)},690 ${f(-sw * 1.22)},740 ${f(-sw * 1.25)},790M${f(sw * 1.1)},620C${f(sw * 1.2)},690 ${f(sw * 1.22)},740 ${f(sw * 1.25)},790" stroke="${INK}" stroke-width="2" fill="none" opacity=".5"/>`;
}

/* ---------- gear, horns, wings, aura ---------- */
function gearBack(S) {
  const t = S.backGear, ink = S.inkW, m = S.metal, c2 = S.cTrim; if (t === 'none') return '';
  const st = `stroke="${INK}" stroke-width="${f(ink * 1.1)}" stroke-linejoin="round"`;
  let g = '';
  if (t === 'sword' || t === 'greatsword') {
    const k = t === 'greatsword' ? 1.35 : 1;
    g += `<g transform="translate(452,452) rotate(32) scale(${k})"><rect x="-8" y="0" width="16" height="200" fill="${hiC(m, .2)}" ${st}/><path d="M0,0V200" stroke="#fff" stroke-width="2" opacity=".5"/><rect x="-34" y="-10" width="68" height="13" rx="4" fill="${m}" ${st}/><rect x="-6" y="-66" width="12" height="56" rx="3" fill="#3b2a22" ${st}/>${[0, 1, 2, 3].map(i => `<path d="M-6,${-58 + i * 13}l12,6" stroke="${c2}" stroke-width="3"/>`).join('')}<circle cx="0" cy="-74" r="10" fill="${m}" ${st}/><circle cx="0" cy="-74" r="4" fill="${S.magic}"/></g>`;
  }
  if (t === 'axe') g += `<g transform="translate(444,470) rotate(28)"><rect x="-6" y="-120" width="12" height="260" rx="4" fill="#6b4630" ${st}/><path d="M6,-110C40,-130 70,-120 78,-90C66,-80 60,-60 66,-38C40,-46 22,-58 6,-58Z" fill="${m}" ${st}/><path d="M20,-104C44,-112 60,-104 66,-90" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/><path d="M-6,-100C-26,-104 -34,-92 -36,-80C-28,-76 -18,-72 -6,-72Z" fill="${m}" ${st}/></g>`;
  if (t === 'staff') g += `<g><path d="M118,800L178,150" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M118,800L178,150" stroke="#6b4630" stroke-width="10" stroke-linecap="round"/><path d="M168,190C150,160 160,120 180,112C200,120 206,160 190,190" fill="none" stroke="${INK}" stroke-width="9"/><path d="M168,190C150,160 160,120 180,112C200,120 206,160 190,190" fill="none" stroke="#6b4630" stroke-width="5"/><circle cx="180" cy="150" r="24" fill="${S.magic}" opacity=".5" filter="url(#glow)"/><circle cx="180" cy="150" r="16" fill="${S.magic}" ${st}/><circle cx="174" cy="144" r="5" fill="#fff"/></g>`;
  if (t === 'spear') g += `<g><path d="M480,800L470,180" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M480,800L470,180" stroke="#6b4630" stroke-width="8"/><path d="M470,190C450,160 458,120 470,92C482,120 490,160 470,190Z" fill="${hiC(m, .1)}" ${st}/><path d="M470,186V100" stroke="#fff" stroke-width="2" opacity=".6"/><path d="M462,206l16,0l-3,14l-10,0z" fill="${c2}" ${st}/></g>`;
  if (t === 'bow') g += `<g><path d="M108,800C40,620 70,380 196,250" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M108,800C40,620 70,380 196,250" fill="none" stroke="#7a4a2c" stroke-width="10" stroke-linecap="round"/><path d="M196,250L130,800" stroke="#e6dcc8" stroke-width="1.6"/>${[0, 1, 2].map(i => `<g transform="translate(${452 + i * 14},${470 - i * 6}) rotate(${18 + i * 5})"><path d="M0,0V-110" stroke="${INK}" stroke-width="5"/><path d="M0,0V-110" stroke="#c9b28e" stroke-width="3"/><path d="M0,-110l-7,-10l0,-18l7,8l7,-8l0,18z" fill="${i === 1 ? S.magic : '#ece6da'}" ${st}/></g>`).join('')}<rect x="436" y="460" width="52" height="40" rx="6" fill="#6b4630" ${st} transform="rotate(22 460 480)"/></g>`;
  if (t === 'daggers') for (const s of [-1, 1]) g += `<g transform="translate(${300 + s * 128},${484}) rotate(${s * 24})"><rect x="-4" y="-56" width="8" height="34" rx="2" fill="#2c2b36" ${st}/><rect x="-16" y="-24" width="32" height="8" rx="3" fill="${m}" ${st}/><circle cx="0" cy="-62" r="6" fill="${m}" ${st}/></g>`;
  if (t === 'lute') g += `<g transform="translate(450,470) rotate(30)"><rect x="-9" y="-150" width="18" height="170" fill="#4a2c1c" ${st}/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M-9,${-130 + i * 22}h18" stroke="${m}" stroke-width="1.5"/>`).join('')}<path d="M-14,-150l-6,-46l40,0l-6,46z" fill="#3b2418" ${st}/>${[0, 1, 2].map(i => `<circle cx="-18" cy="${-186 + i * 13}" r="4" fill="${m}" ${st}/><circle cx="18" cy="${-186 + i * 13}" r="4" fill="${m}" ${st}/>`).join('')}<path d="M-3,-150V30M3,-150V30" stroke="#f0e6d0" stroke-width=".8"/></g><path d="M400,470L470,560" stroke="${c2}" stroke-width="10"/>`;
  if (t === 'shield') g += `<g transform="translate(150,520)"><circle r="110" fill="${c2}" ${st}/><circle r="110" fill="none" stroke="${m}" stroke-width="12"/><circle r="110" fill="none" stroke="${INK}" stroke-width="${f(ink)}"/><circle r="96" fill="none" stroke="${INK}" stroke-width="${f(ink * .7)}"/><path d="M-70,-60A92,92 0 0,1 40,-86" stroke="#fff" stroke-width="5" fill="none" opacity=".35"/></g>`;
  if (t === 'guitar') g += `<g transform="translate(458,470) rotate(24)"><rect x="-30" y="-40" width="60" height="140" rx="20" fill="#16151c" ${st}/><rect x="-9" y="-170" width="18" height="140" fill="#16151c" ${st}/><path d="M-12,-170l-4,-40h32l-4,40z" fill="#16151c" ${st}/><path d="M-26,-30h52" stroke="${c2}" stroke-width="4"/></g><path d="M406,470L480,560" stroke="${c2}" stroke-width="10"/>`;
  return g;
}
function hornsSvg(S, layer) {
  const t = S.horns, c = S.hornColor, ink = S.inkW, k = S.hornSize; if (t === 'none') return '';
  const st = `stroke="${INK}" stroke-width="${f(ink * 1.05)}" stroke-linejoin="round"`;
  let g = '';
  for (const s of [-1, 1]) {
    let d, rid = '';
    if (t === 'nubs') d = `M-12,0C-14,-16 -6,-30 4,-34C8,-22 12,-10 12,0Z`;
    else if (t === 'swept') d = `M-14,0C-10,-30 10,-64 52,-92C34,-60 22,-30 14,0Z`;
    else if (t === 'demon') d = `M-14,0C-16,-40 -8,-86 14,-126C10,-80 16,-40 16,0Z`;
    else if (t === 'ram') { d = `M-14,2C-24,-40 14,-70 52,-56C84,-40 84,8 56,22C34,30 22,10 34,-4C40,-12 54,-8 54,4C64,-16 52,-36 34,-38C10,-40 0,-16 14,4Z`; }
    else if (t === 'ridge') d = `M-10,0L-4,-26L4,-12L10,-40L16,-18L24,-46L26,0Z`;
    else if (t === 'antlers') d = `M-4,0C-6,-30 -2,-50 6,-70L-14,-92L-8,-96L10,-78C14,-90 14,-104 10,-118L16,-120C22,-104 22,-84 16,-66L40,-86L44,-80L16,-50C12,-30 10,-14 10,0Z`;
    else if (t === 'unicorn' && s > 0) continue;
    if (t === 'unicorn') { g += `<g transform="translate(0,-122) scale(${k})"><path d="M-10,0L0,-90L10,0Z" fill="${c}" ${st}/>${[0, 1, 2, 3].map(i => `<path d="M${-8 + i * 2},${-10 - i * 18}l${16 - i * 4},-6" stroke="${INK}" stroke-width="1.2"/>`).join('')}</g>`; continue; }
    const x = s * (t === 'antlers' ? 54 : t === 'ridge' ? 26 : 46), y = t === 'ridge' ? -132 : -112, rot = s * (t === 'antlers' ? 18 : t === 'ridge' ? 8 : 12);
    g += `<g transform="translate(${x},${y}) rotate(${rot}) scale(${f(s * k)},${f(k)})"><path d="${d}" fill="${c}" ${st}/><path d="${d}" fill="#2a1648" opacity=".25" transform="translate(5,0) scale(.7,1)"/>`;
    if (t === 'swept' || t === 'demon') for (let i = 1; i < 5; i++) g += `<path d="M-12,${-i * (t === 'demon' ? 22 : 15)}q14,4 26,-2" fill="none" stroke="${INK}" stroke-width="1.2" opacity=".6"/>`;
    if (t === 'ram') for (let i = 0; i < 5; i++) g += `<path d="M${-6 + i * 12},${-40 - (i < 3 ? i * 6 : 12 - i * 2)}l4,12" stroke="${INK}" stroke-width="1.3" opacity=".6"/>`;
    g += `<path d="${d}" fill="none" stroke="#fff" stroke-width="2" opacity=".25" transform="translate(-3,0) scale(.85,.95)"/></g>`;
  }
  return g;
}
function wingsSvg(S) {
  const t = S.wings; if (t === 'none') return '';
  const c = S.wingColor, ink = S.inkW; let g = '';
  for (const s of [-1, 1]) {
    g += `<g transform="translate(${300 + s * 120},520) scale(${s},1)">`;
    if (t === 'feather') {
      for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) {
        const a = -20 - i * 14 - r * 4, len = 140 + r * 40 - i * 6, x0 = 20 + i * 10, y0 = -30 - i * 18;
        const p = lock([[x0, y0], [x0 + Math.cos(a * Math.PI / 180) * len * .5 + 20, y0 + Math.sin(a * Math.PI / 180) * len * .5 + 10 - r * 10], [x0 + Math.cos(a * Math.PI / 180) * len + 40, y0 + Math.sin(a * Math.PI / 180) * len + 30 - r * 20]], 30 - r * 4, { swell: 1, tp: .8 });
        g += `<path d="${p.d}" fill="${mix(c, '#2a1648', r * .14)}" stroke="${INK}" stroke-width="${f(ink * .8)}"/>`;
      }
    } else if (t === 'bat') {
      g += `<path d="M10,0L70,-200L250,-130C230,-100 230,-80 236,-50C200,-70 180,-60 170,-30C150,-50 120,-50 100,-20C80,-30 50,-10 10,0Z" fill="${c}" stroke="${INK}" stroke-width="${f(ink * 1.1)}" stroke-linejoin="round"/><path d="M70,-200L236,-50M70,-200L170,-30M70,-200L100,-20" stroke="${INK}" stroke-width="2.4" fill="none"/><path d="M60,-180L30,-10" stroke="#2a1648" stroke-width="22" opacity=".25"/>`;
    } else if (t === 'energy') {
      g += `<path d="M10,0C60,-160 180,-220 270,-200C210,-160 190,-120 200,-80C150,-100 110,-60 10,0Z" fill="${S.magic}" opacity=".35" filter="url(#glow)"/><path d="M10,0C60,-160 180,-220 270,-200C210,-160 190,-120 200,-80C150,-100 110,-60 10,0Z" fill="none" stroke="${S.magic}" stroke-width="3"/><path d="M20,-10C80,-140 170,-180 240,-180M40,-20C100,-110 150,-130 200,-120" fill="none" stroke="#fff" stroke-width="1.6" opacity=".7"/>`;
    }
    g += '</g>';
  }
  return g;
}
function auraSvg(S, layer, B) {
  const t = S.aura, c = S.magic, R = rng(S.seed + 99); if (t === 'none') return '';
  let g = '';
  if (layer === 'back') {
    g += `<ellipse cx="300" cy="420" rx="250" ry="330" fill="url(#auraG)" opacity="${f(.55 * S.auraAmt + .2)}"/>`;
    if (t === 'flames') for (let i = 0; i < 16; i++) { const x = 70 + i * 31 + R() * 10, h = 120 + R() * 180; g += `<path d="${lock([[x, 800], [x + (R() - .5) * 40, 800 - h * .5], [x + (R() - .5) * 60, 800 - h - 140]], 46, { tp: 1.2 }).d}" fill="${c}" opacity="${f(.25 + R() * .3)}"/>`; }
    if (t === 'shadow') for (let i = 0; i < 14; i++) { const x = 40 + i * 40, h = 160 + R() * 240, x2 = x + (R() - .5) * 120; g += `<path d="${lock([[x, 800], [x + (R() - .5) * 90, 800 - h * .5], [x2, 800 - h - 60], [x2 + (R() - .5) * 60, 800 - h - 120]], 54, { tp: 1 }).d}" fill="${mix(c, '#07030c', .84)}" opacity="${f(.5 + R() * .3)}"/>`; }
    if (t === 'runes') { g += `<g transform="translate(300,330)"><circle r="238" fill="none" stroke="${c}" stroke-width="2.4" opacity=".8"/><circle r="214" fill="none" stroke="${c}" stroke-width="1.2" opacity=".6" stroke-dasharray="4 6"/>`; for (let i = 0; i < 18; i++) g += `<path d="M0,-226l4,-8l4,8m-4,-8v10" transform="rotate(${i * 20})" stroke="${c}" stroke-width="2" fill="none"/>`; g += '</g>'; }
    if (t === 'electric') for (let i = 0; i < 5; i++) { let x = 80 + R() * 440, y = 80 + R() * 200, d = `M${f(x)},${f(y)}`; for (let k = 0; k < 6; k++) { x += (R() - .5) * 70; y += 30 + R() * 30; d += `L${f(x)},${f(y)}`; } g += `<path d="${d}" fill="none" stroke="${c}" stroke-width="4" opacity=".6" filter="url(#glow)"/><path d="${d}" fill="none" stroke="#fff" stroke-width="1.4"/>`; }
    if (S.halo) g += '';
    return g;
  }
  // front particles
  const n = Math.round(10 + S.auraAmt * 18);
  for (let i = 0; i < n; i++) {
    const a = R() * Math.PI * 2, r = 170 + R() * 120, x = 300 + Math.cos(a) * r * 1.05, y = 400 + Math.sin(a) * r * 1.2, s = 3 + R() * 7;
    if (y > 760 || y < 20) continue;
    if (t === 'sparks' || t === 'glow' || t === 'runes' || t === 'electric') g += `<path d="M${f(x)},${f(y - s)}L${f(x + s * .3)},${f(y - s * .3)}L${f(x + s)},${f(y)}L${f(x + s * .3)},${f(y + s * .3)}L${f(x)},${f(y + s)}L${f(x - s * .3)},${f(y + s * .3)}L${f(x - s)},${f(y)}L${f(x - s * .3)},${f(y - s * .3)}Z" fill="${i % 3 ? c : '#fff'}" class="tw" style="animation-delay:${f(R() * 2)}s"/>`;
    if (t === 'flames') g += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(s * .5)}" fill="${i % 2 ? c : '#ffd25e'}" class="tw" style="animation-delay:${f(R() * 2)}s"/>`;
    if (t === 'frost') g += `<g transform="translate(${f(x)},${f(y)}) rotate(${f(R() * 60)})" class="tw" style="animation-delay:${f(R() * 2)}s">${[0, 60, 120].map(r => `<path d="M0,${-s * 1.4}V${s * 1.4}" transform="rotate(${r})" stroke="${i % 2 ? c : '#fff'}" stroke-width="1.8"/>`).join('')}</g>`;
    if (t === 'leaves') g += `<path d="M${f(x)},${f(y)}q${f(s * 1.4)},${f(-s * 1.4)} ${f(s * 2.6)},0q${f(-s * 1.4)},${f(s * 1.4)} ${f(-s * 2.6)},0z" fill="${i % 2 ? c : '#3f9a4c'}" stroke="${INK}" stroke-width=".8" transform="rotate(${f(R() * 360)} ${f(x)} ${f(y)})"/>`;
    if (t === 'shadow') g += i % 2 ? `<path d="M${f(x)},${f(y)}c${f(s)},${f(-s)} ${f(s * 2.4)},${f(s * .4)} ${f(s * 1.2)},${f(s * 1.6)}c${f(-s * .8)},${f(s * .8)} ${f(-s * 1.8)},0 ${f(-s * 1.2)},${f(-s)}" fill="none" stroke="${mix(c, '#0d0614', .6)}" stroke-width="2.2" opacity=".85"/>` : `<circle cx="${f(x)}" cy="${f(y)}" r="${f(s * .35)}" fill="${c}" class="tw" style="animation-delay:${f(R() * 2)}s"/>`;
    if (t === 'notes') g += `<g transform="translate(${f(x)},${f(y)}) rotate(${f(R() * 30 - 15)})" class="tw" style="animation-delay:${f(R() * 2)}s"><ellipse cx="0" cy="0" rx="${f(s * .8)}" ry="${f(s * .6)}" fill="${c}" stroke="${INK}" stroke-width="1"/><path d="M${f(s * .7)},0V${f(-s * 3)}l${f(s)},${f(s * .6)}" stroke="${INK}" stroke-width="1.6" fill="none"/></g>`;
  }
  return g;
}
function floatSvg(S) {
  const t = S.floatItem, c = S.magic, m = S.metal, ink = S.inkW; if (t === 'none') return '';
  const st = `stroke="${INK}" stroke-width="${f(ink)}" stroke-linejoin="round"`;
  let g = `<g class="bob" transform="translate(500,640)"><ellipse cx="0" cy="0" rx="58" ry="58" fill="${c}" opacity=".3" filter="url(#glow)"/>`;
  if (t === 'tome') g += `<g transform="rotate(-12)"><path d="M-54,-6L0,4L54,-6L54,30L0,40L-54,30Z" fill="${S.cTrim}" ${st}/><path d="M-50,-12L0,-2L0,34L-50,24Z" fill="#f3ead6" ${st}/><path d="M50,-12L0,-2L0,34L50,24Z" fill="#efe2c8" ${st}/>${[0, 1, 2].map(i => `<path d="M-42,${-4 + i * 8}L-8,${2 + i * 8}M8,${2 + i * 8}L42,${-4 + i * 8}" stroke="${c}" stroke-width="1.6"/>`).join('')}</g>`;
  if (t === 'orb') g += `<circle r="30" fill="${c}" ${st}/><circle r="30" fill="url(#orbG)"/><circle cx="-10" cy="-10" r="8" fill="#fff" opacity=".8"/><path d="M-20,30C-10,40 10,40 20,30" stroke="${m}" stroke-width="5" fill="none"/>`;
  if (t === 'cards') for (let i = 0; i < 3; i++) g += `<g transform="rotate(${-20 + i * 20}) translate(0,-6)"><rect x="-17" y="-28" width="34" height="52" rx="4" fill="#f3ead6" ${st}/><rect x="-12" y="-23" width="24" height="42" rx="2" fill="none" stroke="${c}" stroke-width="1.5"/><path d="M0,-12l6,9l-6,9l-6,-9z" fill="${i === 1 ? c : S.cTrim}"/></g>`;
  if (t === 'symbol') g += `<circle r="28" fill="${m}" ${st}/>${Array.from({ length: 12 }, (_, i) => `<path d="M0,-40L5,-28L-5,-28Z" fill="${m}" ${st} transform="rotate(${i * 30})"/>`).join('')}<circle r="12" fill="${c}" ${st}/>`;
  if (t === 'crystal') g += `<path d="M0,-44L20,-10L10,36L-10,36L-20,-10Z" fill="${c}" ${st}/><path d="M0,-44L6,-10L0,36M-20,-10L20,-10" stroke="#fff" stroke-width="1.5" opacity=".7" fill="none"/>`;
  if (t === 'phone') g += `<rect x="-22" y="-40" width="44" height="80" rx="8" fill="#16151c" ${st}/><rect x="-18" y="-34" width="36" height="66" rx="4" fill="${c}"/><path d="M0,-18l10,18l-10,18l-10,-18z" fill="none" stroke="#fff" stroke-width="2"/><circle r="5" fill="#fff"/>`;
  if (t === 'flame') g += `<path d="${lock([[0, 30], [10, 0], [-6, -50]], 46, { tp: 1.1 }).d}" fill="${c}" ${st}/><path d="${lock([[0, 28], [6, 6], [-2, -24]], 22, { tp: 1.1 }).d}" fill="#fff" opacity=".8"/>`;
  return g + '</g>';
}
function headwearSvg(S, layer) {
  const t = S.headwear, c = S.cHat, ink = S.inkW, m = S.metal; if (t === 'none') return '';
  const st = `stroke="${INK}" stroke-width="${f(ink * 1.1)}" stroke-linejoin="round"`;
  if (t === 'hood') {
    if (layer === 'back') return `<path d="M-128,250C-150,120 -150,-60 -110,-140C-70,-200 70,-200 110,-140C150,-60 150,120 128,250Z" fill="${shadeC(S.cOuter !== undefined && S.outer !== 'none' ? S.cOuter : S.cTop, .3)}" ${st}/>`;
    const hc = S.outer !== 'none' ? S.cOuter : S.cTop;
    return `<path d="M-118,160C-132,40 -128,-90 -90,-150C-50,-196 50,-196 90,-150C128,-90 132,40 118,160L98,150C104,40 100,-80 70,-130C40,-160 -40,-160 -70,-130C-100,-80 -104,40 -98,150Z" fill="${hc}" ${st}/><path d="M-100,-100C-60,-170 60,-170 100,-100" fill="none" stroke="#fff" stroke-width="4" opacity=".15"/><path d="M90,-120C108,-60 112,40 108,150" fill="none" stroke="#2a1648" stroke-width="10" opacity=".3"/>`;
  }
  if (layer === 'back') return '';
  if (t === 'beanie') return `<path d="M-98,-60C-104,-150 -60,-196 0,-198C60,-196 104,-150 98,-60Z" fill="${c}" ${st}/><rect x="-104" y="-78" width="208" height="34" rx="12" fill="${shadeC(c, .15)}" ${st}/>${Array.from({ length: 13 }, (_, i) => `<path d="M${-92 + i * 15.5},-74v26" stroke="${INK}" stroke-width="1.2" opacity=".5"/>`).join('')}<path d="M-60,-120C-40,-170 20,-180 50,-160" stroke="#fff" stroke-width="5" opacity=".2" fill="none"/>`;
  if (t === 'cap') return `<path d="M-100,-66C-104,-150 -56,-186 0,-186C56,-186 104,-150 100,-66C60,-84 -60,-84 -100,-66Z" fill="${c}" ${st}/><path d="M-40,-80L-30,-110L30,-110L40,-80Z" fill="none" stroke="${INK}" stroke-width="1.5" opacity=".5"/><rect x="-22" y="-104" width="44" height="18" rx="3" fill="${shadeC(c, .25)}" ${st}/><path d="M-14,-98h28" stroke="${m}" stroke-width="3"/><circle cx="0" cy="-184" r="6" fill="${c}" ${st}/>`;
  if (t === 'headband') return `<path d="M-96,-78C-60,-96 60,-96 96,-78L96,-58C60,-76 -60,-76 -96,-58Z" fill="${c}" ${st}/><path d="M90,-70C116,-60 126,-30 120,0L108,-4C112,-30 104,-50 90,-56Z" fill="${c}" ${st}/>`;
  if (t === 'bandana') return `<path d="M-100,-62C-104,-150 -56,-178 0,-178C56,-178 104,-150 100,-62C60,-80 -60,-80 -100,-62Z" fill="${c}" ${st}/>${[[-50, -130], [20, -150], [60, -110], [-10, -100], [-70, -96]].map(([x, y]) => `<path d="M${x},${y}l6,-6l6,6l-6,6z" fill="#fff" opacity=".7"/>`).join('')}<path d="M96,-66l30,10l-8,24l-24,-18z" fill="${c}" ${st}/>`;
  if (t === 'circlet') return `<path d="M-94,-70C-60,-90 60,-90 94,-70" fill="none" stroke="${INK}" stroke-width="9"/><path d="M-94,-70C-60,-90 60,-90 94,-70" fill="none" stroke="${m}" stroke-width="5"/><path d="M0,-98l12,14l-12,16l-12,-16z" fill="${S.magic}" ${st}/><path d="M-3,-94l4,8" stroke="#fff" stroke-width="2"/>`;
  if (t === 'crown') return `<path d="M-74,-120L-80,-176L-44,-146L-20,-190L0,-150L20,-190L44,-146L80,-176L74,-120C40,-134 -40,-134 -74,-120Z" fill="${m}" ${st}/><circle cx="0" cy="-138" r="7" fill="${S.magic}" ${st}/><circle cx="-44" cy="-134" r="5" fill="#c23b32" ${st}/><circle cx="44" cy="-134" r="5" fill="#c23b32" ${st}/>`;
  if (t === 'headphones') return `<path d="M-104,-10C-120,-150 120,-150 104,-10" fill="none" stroke="${INK}" stroke-width="16"/><path d="M-104,-10C-120,-150 120,-150 104,-10" fill="none" stroke="${c}" stroke-width="10"/><rect x="-124" y="-30" width="34" height="62" rx="14" fill="${c}" ${st}/><rect x="90" y="-30" width="34" height="62" rx="14" fill="${c}" ${st}/><rect x="-118" y="-20" width="8" height="40" rx="4" fill="${S.magic}"/><rect x="110" y="-20" width="8" height="40" rx="4" fill="${S.magic}"/>`;
  if (t === 'witchhat') return `<path d="M-140,-96C-60,-120 60,-120 140,-96C120,-80 60,-76 0,-78C-60,-76 -120,-80 -140,-96Z" fill="${c}" ${st}/><path d="M-70,-104C-60,-170 -30,-230 30,-280C10,-230 50,-180 70,-104Z" fill="${c}" ${st}/><path d="M-68,-110C-40,-120 40,-120 68,-110L66,-96C40,-104 -40,-104 -66,-96Z" fill="${S.cTrim}" ${st}/>`;
  return '';
}
function glassesSvg(S) {
  const t = S.glasses; if (t === 'none') return '';
  const es = 36 * S.eyeSpace, y = S.eyeY, m = S.metal, st = `stroke="${INK}" stroke-width="${f(S.inkW * .9)}"`;
  if (t === 'round') return `<circle cx="${-es}" cy="${y}" r="22" fill="#cfe8f2" fill-opacity=".18" stroke="${m}" stroke-width="4"/><circle cx="${es}" cy="${y}" r="22" fill="#cfe8f2" fill-opacity=".18" stroke="${m}" stroke-width="4"/><circle cx="${-es}" cy="${y}" r="24" fill="none" ${st}/><circle cx="${es}" cy="${y}" r="24" fill="none" ${st}/><path d="M${-es + 22},${y - 4}Q0,${y - 14} ${es - 22},${y - 4}" fill="none" stroke="${m}" stroke-width="3"/><path d="M${-es - 22},${y - 4}L-96,${y - 8}M${es + 22},${y - 4}L96,${y - 8}" stroke="${m}" stroke-width="3"/><path d="M${-es - 10},${y - 10}l8,-6M${es - 10},${y - 10}l8,-6" stroke="#fff" stroke-width="2.5" opacity=".8"/>`;
  if (t === 'rect') return [-1, 1].map(s => `<rect x="${s * es - 24}" y="${y - 15}" width="48" height="30" rx="6" fill="#cfe8f2" fill-opacity=".15" stroke="${INK}" stroke-width="6"/><path d="M${s * es - 14},${y - 8}l8,-4" stroke="#fff" stroke-width="2" opacity=".8"/>`).join('') + `<path d="M${-es + 24},${y - 4}H${es - 24}M${-es - 24},${y - 6}L-96,${y - 8}M${es + 24},${y - 6}L96,${y - 8}" stroke="${INK}" stroke-width="4"/>`;
  if (t === 'shades') return [-1, 1].map(s => `<path d="M${s * es - 26},${y - 14}H${s * es + 26}C${s * es + 26},${y + 8} ${s * es + 16},${y + 18} ${s * es},${y + 18}C${s * es - 16},${y + 18} ${s * es - 26},${y + 8} ${s * es - 26},${y - 14}Z" fill="#14101c" ${st}/><path d="M${s * es - 16},${y - 8}l14,0" stroke="${S.magic}" stroke-width="3" opacity=".8"/>`).join('') + `<path d="M${-es + 26},${y - 12}H${es - 26}M${-es - 26},${y - 12}L-96,${y - 10}M${es + 26},${y - 12}L96,${y - 10}" stroke="${INK}" stroke-width="4"/>`;
  if (t === 'visor') return `<path d="M-98,${y - 18}C-40,${y - 26} 40,${y - 26} 98,${y - 18}L94,${y + 12}C40,${y + 18} -40,${y + 18} -94,${y + 12}Z" fill="${S.magic}" fill-opacity=".55" stroke="${INK}" stroke-width="${f(S.inkW * 1.1)}"/><path d="M-80,${y - 8}C-30,${y - 14} 30,${y - 14} 80,${y - 8}" stroke="#fff" stroke-width="3" opacity=".7" fill="none"/>`;
  if (t === 'monocle') return `<circle cx="${es}" cy="${y}" r="21" fill="#cfe8f2" fill-opacity=".2" stroke="${m}" stroke-width="4"/><circle cx="${es}" cy="${y}" r="23" fill="none" ${st}/><path d="M${es + 14},${y + 16}C${es + 30},${y + 70} ${es + 10},${y + 120} ${es + 30},${y + 180}" fill="none" stroke="${m}" stroke-width="1.5"/>`;
  return '';
}
function maskSvg(S, G) {
  const t = S.mask; if (t === 'none') return '';
  const c = S.cMask, hw = G.hw, st = `stroke="${INK}" stroke-width="${f(S.inkW * 1.1)}" stroke-linejoin="round"`;
  if (t === 'bandana') return `<path d="M${f(-hw * 1.01)},44C${f(-hw * .5)},36 ${f(hw * .5)},36 ${f(hw * 1.01)},44C${f(hw * .9)},120 30,${f(168 + G.cl)} 0,${f(172 + G.cl)}C-30,${f(168 + G.cl)} ${f(-hw * .9)},120 ${f(-hw * 1.01)},44Z" fill="${c}" ${st}/><path d="M-30,60C-20,90 -26,130 -14,160M30,60C26,100 30,130 16,160" stroke="#2a1648" stroke-width="3" fill="none" opacity=".3"/><path d="M${f(-hw * .9)},50C${f(-hw * .4)},44 ${f(hw * .4)},44 ${f(hw * .9)},50" stroke="#fff" stroke-width="3" fill="none" opacity=".25"/>`;
  if (t === 'domino') { const es = 36 * S.eyeSpace, y = S.eyeY; return `<path d="M-96,${y - 6}C-80,${y - 32} -20,${y - 30} 0,${y - 12}C20,${y - 30} 80,${y - 32} 96,${y - 6}C90,${y + 22} 30,${y + 28} 0,${y + 10}C-30,${y + 28} -90,${y + 22} -96,${y - 6}Z" fill="${c}" ${st}/><ellipse cx="${-es}" cy="${y}" rx="16" ry="10" fill="#000" opacity="0"/>`; }
  if (t === 'respirator') return `<path d="M-50,50C-40,40 40,40 50,50L44,110C30,128 -30,128 -44,110Z" fill="#2c2b36" ${st}/><circle cx="-34" cy="96" r="14" fill="${S.metal}" ${st}/><circle cx="34" cy="96" r="14" fill="${S.metal}" ${st}/><path d="M-50,56L-${f(hw)},20M50,56L${f(hw)},20" stroke="${INK}" stroke-width="5"/>`;
  return '';
}

/* ---------- marks on the face (inside face clip) ---------- */
function marksSvg(S, G) {
  const R = rng(S.seed + 3), hw = G.hw, es = 36 * S.eyeSpace; let g = '';
  if (S.freckles > 0) { const n = Math.round(S.freckles * 60); for (let i = 0; i < n; i++) { const side = R() < .5 ? -1 : 1, x = side * (8 + R() * 56), y = 20 + R() * 34 - Math.abs(x) * .1; g += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(.8 + R() * 1.4)}" fill="${S.glowFreckles ? S.magic : shadeC(S.skin, .55)}" opacity="${S.glowFreckles ? .95 : .6}"/>`; } }
  if (S.blush > 0) g += `<ellipse cx="${-es - 4}" cy="34" rx="24" ry="12" fill="#ff5a7a" opacity="${f(S.blush * .45)}" filter="url(#soft)"/><ellipse cx="${es + 4}" cy="34" rx="24" ry="12" fill="#ff5a7a" opacity="${f(S.blush * .45)}" filter="url(#soft)"/>`;
  if (S.shadowAmt > 0) for (const s of [-1, 1]) g += `<path d="M${s * (es - 22)},${S.eyeY - 6}C${s * (es - 16)},${S.eyeY - 28} ${s * (es + 20)},${S.eyeY - 28} ${s * (es + 26)},${S.eyeY - 4}Z" fill="${S.shadowColor}" opacity="${f(S.shadowAmt * .7)}" filter="url(#soft)"/>`;
  if (S.stubble > 0 || S.beard === 'stubble') g += `<path d="M${f(-hw)},10C${f(-hw * .9)},70 -40,${f(80 + S.mouthY)} 0,${f(70 + S.mouthY)}C40,${f(80 + S.mouthY)} ${f(hw * .9)},70 ${f(hw)},10L${f(hw)},200L${f(-hw)},200Z" fill="url(#stub)" opacity="${f(Math.max(S.stubble, S.beard === 'stubble' ? .8 : 0))}"/>`;
  const p = S.paint;
  if (p === 'stripes') for (const s of [-1, 1]) for (let i = 0; i < 3; i++) g += `<path d="M${s * (es - 14 + i * 9)},${20 + i * 2}l${s * 6},26" stroke="${S.paintColor}" stroke-width="5" stroke-linecap="round"/>`;
  if (p === 'band') g += `<path d="M${f(-hw)},${S.eyeY - 16}C-40,${S.eyeY - 22} 40,${S.eyeY - 22} ${f(hw)},${S.eyeY - 16}L${f(hw)},${S.eyeY + 16}C40,${S.eyeY + 22} -40,${S.eyeY + 22} ${f(-hw)},${S.eyeY + 16}Z" fill="${S.paintColor}" opacity=".85"/>`;
  if (p === 'tears') for (const s of [-1, 1]) g += `<path d="M${s * es},${S.eyeY + 12}C${s * (es - 2)},40 ${s * (es + 3)},60 ${s * es},90" stroke="${S.paintColor}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
  if (p === 'chin') g += `<path d="M0,${100 + S.mouthY}V${f(128 + G.cl)}M-14,${104 + S.mouthY}V${f(124 + G.cl)}M14,${104 + S.mouthY}V${f(124 + G.cl)}" stroke="${S.paintColor}" stroke-width="4" stroke-linecap="round"/>`;
  if (p === 'rune') g += `<g transform="translate(0,-70)" filter="url(#glowS)"><path d="M0,-16L12,0L0,16L-12,0Z M0,-16V16M-12,0H12" fill="none" stroke="${S.magic}" stroke-width="2.6"/></g>`;
  if (p === 'eldritch') for (const s of [-1, 1]) g += `<path d="M${s * (es + 18)},${S.eyeY + 4}c${s * 10},14 ${s * 4},30 ${s * 16},44c${s * 6},8 ${s * 2},18 ${s * 8},26M${s * (es + 26)},${S.eyeY + 30}l${s * 12},-6" stroke="${S.magic}" stroke-width="2.4" fill="none" filter="url(#glowS)"/>`;
  if (S.raceMark === 'scales' || S.race === 'dragonborn' && S.raceMark === 'auto') {
    const sc = shadeC(S.skin, .25), hl = hiC(S.skin, .3);
    const spots = [[-hw * .72, -80, 5, 4], [hw * .72, -80, 5, 4], [-hw * .8, 30, 4, 5], [hw * .8, 30, 4, 5], [0, -112, 7, 3], [-hw * .6, 96, 3, 2], [hw * .6, 96, 3, 2]];
    for (const [cx, cy, cols, rows] of spots) for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = cx + (c - cols / 2) * 12 + (r % 2) * 6, y = cy + r * 9; g += `<path d="M${f(x - 6)},${f(y)}Q${f(x)},${f(y + 10)} ${f(x + 6)},${f(y)}" fill="${sc}" stroke="${INK}" stroke-width=".9" opacity=".8"/><path d="M${f(x - 3)},${f(y + 2)}Q${f(x)},${f(y + 5)} ${f(x + 3)},${f(y + 2)}" stroke="${hl}" stroke-width="1" fill="none"/>`; }
  }
  if (S.raceMark === 'stone' || S.race === 'goliath' && S.raceMark === 'auto') {
    const c = shadeC(S.skin, .55);
    g += `<path d="M${f(-hw * .9)},-80L-40,-60L-30,-96M-40,-60L-56,-20M${f(hw * .6)},-100L40,-70L60,-40L${f(hw * .8)},-30M${f(es + 16)},20L${f(es + 30)},60L${f(es + 10)},90M${f(-es - 20)},30L${f(-es - 36)},70" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
    for (const [x, y] of [[-40, -60], [40, -70], [es + 30, 60], [-es - 36, 70]]) g += `<circle cx="${f(x)}" cy="${y}" r="3.5" fill="${c}"/>`;
  }
  if (S.raceMark === 'tattoo') g += `<path d="M${f(-hw * .7)},-20C${f(-hw * .5)},10 ${f(-hw * .7)},40 ${f(-hw * .5)},70M${f(-hw * .6)},-10l-10,8M${f(-hw * .6)},20l-12,6M${f(-hw * .58)},50l-12,4" stroke="${INK}" stroke-width="3" fill="none" opacity=".85"/>`;
  if (S.raceMark === 'glowlines') g += `<path d="M0,-130V-90M${-es},${S.eyeY + 14}l-10,30l10,24M${es},${S.eyeY + 14}l10,30l-10,24" stroke="${S.magic}" stroke-width="2.4" fill="none" filter="url(#glowS)"/>`;
  if (S.beautyMark) g += `<circle cx="${f(es * .6)}" cy="${60 + S.mouthY}" r="2.3" fill="${INK}"/>`;
  return g;
}
function scarSvg(S, G) {
  const t = S.scar, es = 36 * S.eyeSpace, c = mix(S.skin, '#ffffff', .35), c2 = mix(S.skin, '#b04a4a', .3); if (t === 'none') return '';
  const line = (d) => `<path d="${d}" stroke="${c2}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${c}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  if (t === 'eye') return line(`M${es - 6},${S.eyeY - 44}L${es + 10},${S.eyeY + 40}`) + [0, 1, 2, 3].map(i => `<path d="M${es - 8 + i * 4},${S.eyeY - 34 + i * 20}l8,-2" stroke="${INK}" stroke-width="1" opacity=".4"/>`).join('');
  if (t === 'cheek') return line(`M${-es - 30},30L${-es + 4},56`);
  if (t === 'lip') return line(`M8,${70 + S.mouthY}L18,${96 + S.mouthY}`);
  if (t === 'nose') return line(`M-14,14L14,4`);
  if (t === 'brow') return line(`M${es + 6},${S.eyeY - 46}L${es + 14},${S.eyeY - 22}`);
  return '';
}

/* ---------- backgrounds ---------- */
function bgSvg(S) {
  const a = S.bgA, b = S.bgB, R = rng(S.seed + 1234 + S.city.length); let g = '';
  g += `<rect width="600" height="750" fill="${a}"/>`;
  if (S.bg === 'studio') g += `<rect width="600" height="750" fill="url(#bgG)"/><circle cx="300" cy="330" r="360" fill="url(#dotsBig)" opacity=".35"/>`;
  if (S.bg === 'city') {
    g += `<rect width="600" height="750" fill="url(#skyG)"/><circle cx="470" cy="150" r="44" fill="${hiC(b, .7)}" opacity=".85"/><circle cx="470" cy="150" r="44" fill="url(#dotsBig)" opacity=".4"/>`;
    for (let layer = 0; layer < 2; layer++) { let x = -10; while (x < 610) { const w = 36 + R() * 60, h = 180 + R() * 260 - layer * 90, y = 750 - h; const col = mix(a, '#05030a', .35 + layer * .3); g += `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${col}"/>`; if (layer) { for (let wy = y + 12; wy < 740; wy += 16) for (let wx = x + 6; wx < x + w - 8; wx += 12) if (R() < .32) g += `<rect x="${f(wx)}" y="${f(wy)}" width="5" height="7" fill="${b}" opacity="${f(.4 + R() * .5)}"/>`; } if (R() < .3) g += `<path d="M${f(x + w / 2)},${f(y)}v-${f(20 + R() * 40)}" stroke="${col}" stroke-width="3"/>`; x += w + 2; } }
    g += `<rect width="600" height="750" fill="url(#hazeG)"/>`;
  }
  if (S.bg === 'burst') { for (let i = 0; i < 48; i++) { const a1 = i / 48 * Math.PI * 2, a2 = a1 + Math.PI / 80; g += `<path d="M300,330L${f(300 + Math.cos(a1) * 900)},${f(330 + Math.sin(a1) * 900)}L${f(300 + Math.cos(a2) * 900)},${f(330 + Math.sin(a2) * 900)}Z" fill="${b}" opacity=".55"/>`; } g += `<circle cx="300" cy="330" r="330" fill="url(#bgG)"/>`; }
  if (S.bg === 'portal') { g += `<rect width="600" height="750" fill="url(#bgG)"/>`; for (let i = 0; i < 9; i++) g += `<ellipse cx="300" cy="330" rx="${300 - i * 28}" ry="${330 - i * 30}" fill="none" stroke="${b}" stroke-width="${f(2 + R() * 5)}" stroke-dasharray="${f(20 + R() * 80)} ${f(10 + R() * 40)}" opacity="${f(.25 + i * .06)}" transform="rotate(${f(R() * 360)} 300 330)"/>`; }
  if (S.bg === 'paper') g += `<rect width="600" height="750" fill="url(#dotsBig)" opacity=".15"/>`;
  return g;
}

/* ---------- full render ---------- */
function render(S, opts = {}) {
  const G = faceGeo(S), B = bodyGeo(S), H = hairStyle(S);
  const ink = S.inkW, sk = S.skin, skSh = shadeC(sk, .42), hc = S.hairColor, hcD = shadeC(hc, .35), hcH = hiC(hc, .45);
  const hs = S.headScale, hy = S.headY;
  const headT = `translate(300,${f(300 + hy)}) rotate(${f(S.tilt)}) scale(${f(hs)})`;
  const hairT = `scale(${f(S.faceW * .96 + .04)},1)`;
  const hairFill = S.ombre ? 'url(#hairG)' : hc, hairFillD = S.ombre ? 'url(#hairGD)' : hcD;
  const hstroke = `stroke="${INK}" stroke-width="${f(ink * 1.05)}" stroke-linejoin="round"`;
  const lockSet = (arr, fill, hi = true) => arr.map(l => `<path d="${l.d}" fill="${fill}" ${hstroke}/>` + l.s.map(s => `<path d="${s}" fill="none" stroke="${hcD}" stroke-width="1.4" opacity=".7"/>`).join('') + (hi && l.h ? `<path d="${l.h}" fill="none" stroke="${hcH}" stroke-width="${f(l.hw)}" stroke-linecap="round" opacity=".75"/>` : '')).join('');
  const locBands = arr => H.locBands ? arr.map(l => { let s = ''; for (let i = 2; i < l.c.length - 1; i += 2) { const c = l.c[i], n = l.N[i], w = l.W[i]; s += `<path d="M${f(c[0] - n[0] * w)},${f(c[1] - n[1] * w)}Q${f(c[0] + 2)},${f(c[1] + 3)} ${f(c[0] + n[0] * w)},${f(c[1] + n[1] * w)}" stroke="${INK}" stroke-width="1" opacity=".55" fill="none"/>`; } return s; }).join('') : '';
  const iris = (id, c) => `<radialGradient id="${id}" cx=".5" cy=".6" r=".6"><stop offset="0" stop-color="${hiC(c, .55)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${shadeC(c, .55)}"/></radialGradient>`;
  const t2 = S.ombre ? S.hairColor2 : hc;
  // ---- defs
  let defs = `<defs>
  ${iris('irisR', S.eyeColor)}${iris('irisL', S.hetero ? S.eyeColor2 : S.eyeColor)}
  <linearGradient id="hairG" gradientUnits="userSpaceOnUse" x1="0" y1="-60" x2="0" y2="260"><stop offset="0" stop-color="${hc}"/><stop offset=".55" stop-color="${mix(hc, t2, .5)}"/><stop offset="1" stop-color="${t2}"/></linearGradient>
  <linearGradient id="hairGD" gradientUnits="userSpaceOnUse" x1="0" y1="-60" x2="0" y2="260"><stop offset="0" stop-color="${hcD}"/><stop offset="1" stop-color="${shadeC(t2, .35)}"/></linearGradient>
  <radialGradient id="bgG" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="${hiC(S.bgA, .25)}"/><stop offset=".6" stop-color="${S.bgA}"/><stop offset="1" stop-color="${shadeC(S.bgA, .5)}"/></radialGradient>
  <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shadeC(S.bgA, .4)}"/><stop offset="1" stop-color="${mix(S.bgA, S.bgB, .35)}"/></linearGradient>
  <linearGradient id="hazeG" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="${S.bgB}" stop-opacity="0"/><stop offset="1" stop-color="${S.bgB}" stop-opacity=".35"/></linearGradient>
  <radialGradient id="auraG"><stop offset="0" stop-color="${S.magic}" stop-opacity=".75"/><stop offset=".6" stop-color="${S.magic}" stop-opacity=".2"/><stop offset="1" stop-color="${S.magic}" stop-opacity="0"/></radialGradient>
  <radialGradient id="orbG" cx=".35" cy=".35"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>
  <pattern id="ht" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="3.5" cy="3.5" r="${f(1.3 * S.halftone + .2)}" fill="#1b1226"/></pattern>
  <pattern id="dotsBig" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(20)"><circle cx="7" cy="7" r="3" fill="${shadeC(S.bgA, .6)}"/></pattern>
  <pattern id="stub" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(15)"><circle cx="1.5" cy="1.5" r=".9" fill="${shadeC(S.beardColor, .2)}"/><circle cx="4" cy="3.6" r=".7" fill="${shadeC(S.beardColor, .2)}"/></pattern>
  <pattern id="stip" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".9" fill="${hcD}"/><circle cx="3" cy="3" r=".7" fill="${hcH}" opacity=".6"/></pattern>
  <pattern id="plaid" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="${S.cOuter}"/><rect width="40" height="12" y="14" fill="${S.cTrim}" opacity=".55"/><rect width="12" height="40" x="14" fill="${S.cTrim}" opacity=".55"/><rect width="40" height="2" y="31" fill="${INK}" opacity=".45"/><rect width="2" height="40" x="31" fill="${INK}" opacity=".45"/><rect width="40" height="1" y="6" fill="#fff" opacity=".25"/></pattern>
  <pattern id="denim" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="${S.cOuter}"/><rect width="2" height="6" fill="#fff" opacity=".12"/></pattern>
  <pattern id="quilt" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="${S.cOuter}"/></pattern>
  <pattern id="knit" width="10" height="12" patternUnits="userSpaceOnUse"><rect width="10" height="12" fill="${S.cTop}"/><path d="M0,0L5,6L10,0M0,6L5,12L10,6" fill="none" stroke="${shadeC(S.cTop, .3)}" stroke-width="1.4"/></pattern>
  <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
  <filter id="glowS" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
  <filter id="misreg" x="-5%" y="-5%" width="110%" height="110%"><feOffset in="SourceGraphic" dx="${f(S.misreg * 4)}" dy="${f(S.misreg * 1.5)}" result="o1"/><feColorMatrix in="o1" type="matrix" values="0 0 0 0 0  0 0 0 0 .75  0 0 0 0 1  0 0 0 .5 0" result="c1"/><feOffset in="SourceGraphic" dx="${f(-S.misreg * 3)}" dy="${f(-S.misreg)}" result="o2"/><feColorMatrix in="o2" type="matrix" values="0 0 0 0 1  0 0 0 0 .2  0 0 0 0 .6  0 0 0 .4 0" result="c2"/><feMerge><feMergeNode in="c1"/><feMergeNode in="c2"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .07  0 0 0 0 .12  0 0 0 .55 0"/></filter>
  <clipPath id="faceClip"><path d="${G.d}"/></clipPath>
  <clipPath id="neckClip"><path id="neckP" d=""/></clipPath>
  </defs>`;
  // ---- neck
  const nw = B.nw, chinY = 300 + hy + (128 + G.cl) * hs;
  const neck = `M${f(300 - nw)},${f(chinY - 70)}C${f(300 - nw)},${f(chinY + 10)} ${f(300 - nw - 2)},470 ${f(300 - nw - 10)},515L${f(300 + nw + 10)},515C${f(300 + nw + 2)},470 ${f(300 + nw)},${f(chinY + 10)} ${f(300 + nw)},${f(chinY - 70)}Z`;
  // ---- assemble
  const top = topSvg(S, B), outer = outerSvg(S, B);
  let out = defs + `<g id="bg">${bgSvg(S)}</g>`;
  let ch = '';
  ch += `<g class="aura">${auraSvg(S, 'back', B)}</g>`;
  ch += `<g class="breathe-slow">${wingsSvg(S)}</g>`;
  ch += gearBack(S);
  ch += capeBack(S, B);
  // halo + back hair + buns + hood back
  let hb = '';
  if (S.halo) hb += `<g class="tw2"><ellipse cx="0" cy="-196" rx="78" ry="18" fill="none" stroke="${S.magic}" stroke-width="12" opacity=".45" filter="url(#glow)"/><ellipse cx="0" cy="-196" rx="78" ry="18" fill="none" stroke="${INK}" stroke-width="9"/><ellipse cx="0" cy="-196" rx="78" ry="18" fill="none" stroke="${hiC(S.magic, .4)}" stroke-width="5"/></g>`;
  hb += headwearSvg(S, 'back');
  hb += `<g transform="${hairT}">`;
  if (H.backCloud) hb += `<path d="${H.backCloud}" fill="${hairFillD}" ${hstroke}/>` + H.lines.map(l => `<path d="${l}" fill="none" stroke="${hcH}" stroke-width="1.5" opacity=".45"/>`).join('');
  hb += lockSet(H.back, hairFillD, false) + locBands(H.back);
  if (H.buns) for (const [x, y, r] of H.buns) { hb += `<circle cx="${x}" cy="${y}" r="${f(r)}" fill="${hairFill}" ${hstroke}/><path d="M${x},${y}m-${f(r * .6)},0a${f(r * .6)},${f(r * .6)} 0 1,1 ${f(r * .9)},${f(r * .4)}a${f(r * .4)},${f(r * .4)} 0 1,1 -${f(r * .5)},-${f(r * .5)}" fill="none" stroke="${hcD}" stroke-width="2"/><path d="M${x - r * .5},${y - r * .5}a${f(r * .7)},${f(r * .7)} 0 0,1 ${f(r * .7)},-${f(r * .2)}" stroke="${hcH}" stroke-width="3" fill="none" opacity=".8"/>`; }
  if (H.tie) hb += `<ellipse cx="${H.tie[0] + 4}" cy="${H.tie[1] - 2}" rx="9" ry="13" fill="${S.cTrim}" ${hstroke} transform="rotate(-30 ${H.tie[0]} ${H.tie[1]})"/>`;
  hb += '</g>';
  ch += `<g transform="${headT}">${hb}</g>`;
  // body
  let body = '';
  const torsoSkin = torso(B, 0, 'crew', -40);
  body += `<g transform="translate(300,0)"><path d="${torsoSkin}" fill="${sk}" stroke="${INK}" stroke-width="${f(ink * 1.1)}"/>${shadeOverlay(torsoSkin, 'sk', B)}<path d="M${f(-nw - 30)},560C-30,575 -10,578 0,570C10,578 30,575 ${f(nw + 30)},560" fill="none" stroke="${INK}" stroke-width="1.6" opacity=".5"/></g>`;
  body += `<g transform="translate(300,0)">${top.back}${outer.back}</g>`;
  body += `<path d="${neck}" fill="${sk}" stroke="${INK}" stroke-width="${f(ink * 1.05)}"/>`;
  body += `<clipPath id="nkc"><path d="${neck}"/></clipPath><g clip-path="url(#nkc)"><ellipse cx="${f(305 + S.tilt * 2)}" cy="${f(chinY - 4)}" rx="${f(nw + 26)}" ry="40" fill="${skSh}" opacity=".85"/><ellipse cx="${f(305 + S.tilt * 2)}" cy="${f(chinY - 4)}" rx="${f(nw + 26)}" ry="40" fill="url(#ht)" opacity=".22"/><rect x="${f(300 + nw * .35)}" y="${f(chinY - 80)}" width="${f(nw)}" height="200" fill="${skSh}" opacity=".45"/><path d="M${f(300 - nw * .35)},${f(chinY + 50)}l6,20M${f(300 + nw * .35)},${f(chinY + 50)}l-6,20" stroke="${INK}" stroke-width="1.3" opacity=".45"/></g>`;
  body += `<g transform="translate(300,0)">${top.g}${outer.g}${top.over}${outer.over}${armorSvg(S, B)}${neckwearSvg(S, B)}</g>`;
  ch += `<g class="breathe">${body}</g>`;
  // shoulder hair, in front of clothes
  if (H.sh.length || H.braids) {
    let sh = `<g transform="${hairT}">${lockSet(H.sh, hairFill)}${locBands(H.sh)}`;
    if (H.braids) for (const [x0, y0, x1, y1] of H.braids) sh += braidSvg([x0, y0], [x1, y1], 34, hc, ink, S.cTrim, true);
    sh += '</g>';
    ch += `<g transform="${headT}">${sh}</g>`;
  }
  // ---- head
  let hd = '';
  const earsOver = S.ears === 'long' || S.ears === 'fins';
  if (!earsOver) hd += earSvg(S, G);
  hd += `<path d="${G.d}" fill="${sk}" stroke="${INK}" stroke-width="${f(ink * 1.15)}" stroke-linejoin="round"/>`;
  // shading inside face
  let fs = '';
  const shd = `M${f(G.hw * .5)},-150C${f(G.hw * .78)},-90 ${f(G.hw * .66)},-30 ${f(G.hw * .7)},20C${f(G.hw * .74)},70 ${f(G.hw * .4)},110 ${f(G.hw * .1)},170L${f(G.hw * 1.4)},170L${f(G.hw * 1.4)},-150Z`;
  fs += `<path d="${shd}" fill="${skSh}" opacity=".6"/><path d="${shd}" fill="url(#ht)" opacity=".42"/>`;
  fs += `<ellipse cx="14" cy="${f(150 + G.cl)}" rx="${f(G.hw * .95)}" ry="40" fill="${skSh}" opacity=".5"/>`;
  fs += `<path d="M${f(G.hw * .55)},30C${f(G.hw * .7)},60 ${f(G.hw * .62)},84 ${f(G.hw * .5)},100" stroke="${skSh}" stroke-width="10" fill="none" opacity=".5" filter="url(#soft)"/>`;
  for (const s of [-1, 1]) fs += `<ellipse cx="${f(s * 36 * S.eyeSpace)}" cy="${f(S.eyeY - 4)}" rx="25" ry="15" fill="${skSh}" opacity=".18"/>`;
  fs += `<ellipse cx="${f(-G.hw * .4)}" cy="-74" rx="26" ry="14" fill="#fff" opacity=".16" filter="url(#soft)"/><ellipse cx="${f(-36 * S.eyeSpace - 8)}" cy="30" rx="14" ry="7" fill="#fff" opacity=".16" filter="url(#soft)"/><path d="M-6,4C-5,20 -6,34 -9,44" stroke="#fff" stroke-width="3" opacity=".22" fill="none" stroke-linecap="round"/>`;
  fs += `<path d="M${f(G.hw * .62)},18C${f(G.hw * .74)},30 ${f(G.hw * .78)},44 ${f(G.hw * .74)},58" stroke="${INK}" stroke-width="${f(ink * .45)}" fill="none" opacity=".45" stroke-linecap="round"/>`;
  fs += marksSvg(S, G);
  // hair cast shadow
  fs += `<g transform="translate(6,10) ${hairT}" opacity=".45">${H.cap ? `<path d="${H.cap}" fill="${skSh}"/>` : ''}${H.front.map(l => `<path d="${l.d}" fill="${skSh}"/>`).join('')}</g>`;
  if (S.rim > 0) fs += `<linearGradient id="rimG" gradientUnits="userSpaceOnUse" x1="${f(-G.hw)}" y1="-60" x2="${f(-G.hw * .25)}" y2="40"><stop offset="0" stop-color="${S.rimColor}"/><stop offset="1" stop-color="${S.rimColor}" stop-opacity="0"/></linearGradient><path d="${G.d}" fill="none" stroke="url(#rimG)" stroke-width="${f(3 + 6 * S.rim)}" opacity=".9" transform="translate(5,1)"/>`;
  hd += `<clipPath id="leftHalf"><rect x="-200" y="-300" width="160" height="600"/></clipPath>`;
  hd += `<g clip-path="url(#faceClip)">${fs}</g>`;
  if (S.raceGlow || S.race === 'aasimar' && S.eyeGlow) hd += '';
  hd += scarSvg(S, G);
  // eyes
  const es = 36 * S.eyeSpace;
  for (const s of [1, -1]) hd += `<g transform="translate(${f(s * es)},${f(S.eyeY)}) scale(${s},1) rotate(${f(-S.eyeTilt)})">${eyeSvg(S, s, 'ec' + (s > 0 ? 'R' : 'L'))}</g>`;
  for (const s of [1, -1]) hd += `<g transform="scale(${s},1)">${browSvg(S)}</g>`;
  hd += noseSvg(S);
  hd += beardSvg(S, G, 'full');
  hd += mouthSvg(S, G);
  hd += beardSvg(S, G, 'must');
  if (S.pierceBrow) hd += `<path d="M${f(es + 10)},${f(-34 + S.browY)}a5,5 0 1,1 6,8" fill="none" stroke="${S.metal}" stroke-width="2.2"/>`;
  hd += maskSvg(S, G);
  if (earsOver) hd += earSvg(S, G);
  // front hair
  let hf = `<g transform="${hairT}">`;
  if (H.cap) hf += `<path d="${H.cap}" fill="${H.capDark ? hairFillD : hairFill}" ${hstroke} opacity="${H.capOp}"/>` + (H.stipple ? `<path d="${H.cap}" fill="url(#stip)" opacity=".7"/>` : '');
  if (H.cap && !H.stipple) hf += `<path d="M-54,-118C-30,-142 30,-146 58,-124" fill="none" stroke="${hcH}" stroke-width="6" stroke-linecap="round" opacity=".55"/><path d="M-70,-96C-62,-110 -50,-120 -40,-126" fill="none" stroke="${hcH}" stroke-width="3" stroke-linecap="round" opacity=".5"/>`;
  if (H.cap && !H.stipple && !H.sleek) for (let i = -4; i <= 4; i++) hf += `<path d="M${i * 18},${f(-88 + (i / 4) ** 2 * 30)}C${i * 20},-118 ${i * 13},-138 ${i * 5},-148" fill="none" stroke="${hcH}" stroke-width="1.3" opacity=".35"/>`;
  if (H.sleek) for (let i = -3; i <= 3; i++) hf += `<path d="M${i * 22},${-90 + Math.abs(i) * 4}C${i * 24},-120 ${i * 14},-140 ${i * 4},-150" fill="none" stroke="${hcD}" stroke-width="1.5" opacity=".7"/>`;
  if (H.part) hf += `<path d="M0,-146L1,-112" stroke="${INK}" stroke-width="1.8"/>`;
  if (H.rows) for (let i = -4; i <= 4; i++) { const x0 = i * 19, y0 = -88 + (x0 / 90) ** 2 * 36; hf += `<path d="M${x0},${f(y0)}C${f(x0 * 1.05)},-120 ${f(x0 * .7)},-138 ${f(x0 * .4)},-150" fill="none" stroke="${hcD}" stroke-width="5" stroke-dasharray="5 3"/>`; }
  hf += lockSet(H.front, hairFill) + locBands(H.front);
  for (const [x, y, r] of H.coils) hf += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${hairFill}" ${hstroke}/><path d="M${f(x - r * .5)},${f(y + r * .1)}a${f(r * .45)},${f(r * .45)} 0 1,1 ${f(r * .7)},${f(r * .35)}" fill="none" stroke="${hcD}" stroke-width="1.6"/><path d="M${f(x - r * .55)},${f(y - r * .35)}a${f(r * .6)},${f(r * .6)} 0 0,1 ${f(r * .5)},-${f(r * .3)}" fill="none" stroke="${hcH}" stroke-width="2" opacity=".8"/>`;
  if (H.knot) { const [x, y, r] = H.knot; hf += `<circle cx="${x}" cy="${f(y)}" r="${f(r)}" fill="${hairFill}" ${hstroke}/><path d="M${x - r * .6},${f(y)}a${f(r * .6)},${f(r * .5)} 0 1,1 ${f(r * 1.1)},2" fill="none" stroke="${hcD}" stroke-width="2"/><rect x="${x - r * .9}" y="${f(y + r * .55)}" width="${f(r * 1.8)}" height="7" rx="3" fill="${S.cTrim}" ${hstroke}/>`; }
  hf += '</g>';
  hd += hf;
  hd += hornsSvg(S);
  hd += headwearSvg(S, 'front');
  hd += glassesSvg(S);
  ch += `<g transform="${headT}" class="headbob">${hd}</g>`;
  ch += `<g class="aura">${auraSvg(S, 'front', B)}</g>`;
  ch += floatSvg(S);
  out += `<g filter="${S.misreg > 0 ? 'url(#misreg)' : ''}">${ch}</g>`;
  if (S.grain > 0) out += `<rect width="600" height="750" filter="url(#grain)" opacity="${f(S.grain)}" style="mix-blend-mode:multiply"/>`;
  // captions
  if (S.captions && !opts.noCaptions) {
    const cityLabel = (S.cityLabel || S.city).toUpperCase();
    const time = opts.time || '';
    out += `<g font-family="'Bangers','Impact','Arial Black',sans-serif"><g transform="translate(22,24) rotate(-1.5)"><rect width="${f(Math.max(180, cityLabel.length * 12.5 + 60))}" height="${time ? 58 : 38}" fill="#ffe46b" stroke="${INK}" stroke-width="3"/><text x="12" y="27" font-size="22" fill="${INK}" letter-spacing="1">${esc(cityLabel)}</text>${time ? `<text x="12" y="49" font-family="Inter,system-ui,sans-serif" font-weight="800" font-size="13" fill="${INK}">${esc(time)}</text>` : ''}</g>`;
    const nm = (S.name || 'Unnamed').toUpperCase(), sub = `${RACES[S.race].n} ${cap(S.cls)}`.toUpperCase();
    const w = Math.max(220, nm.length * 24 + 50);
    out += `<g transform="translate(${f(578 - w)},654) rotate(1.2)"><rect x="6" y="6" width="${w}" height="78" fill="${INK}"/><rect width="${w}" height="78" fill="#fff" stroke="${INK}" stroke-width="3"/><text x="18" y="44" font-size="40" fill="${INK}" letter-spacing="1.5">${esc(nm)}</text><text x="20" y="66" font-family="Inter,system-ui,sans-serif" font-weight="800" font-size="13" letter-spacing="2" fill="${S.accentUI || '#c23b32'}">${esc(sub)}</text></g></g>`;
  }
  out += `<rect x="1.5" y="1.5" width="597" height="747" fill="none" stroke="${INK}" stroke-width="5"/>`;
  return out;
}
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function cap(s) { return s ? s[0].toUpperCase() + s.slice(1) : ''; }
