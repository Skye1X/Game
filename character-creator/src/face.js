/* Interlinked Expectations: layered comic portrait renderer (pure SVG, no WebGL).
   Everything here is original, procedural line art. */
'use strict';
const INK = '#2e1c26';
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
  const hw = 83 * S.faceW, ck = S.cheek, jw = S.jaw, cw = S.chinW, cl = S.chinL;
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
  const s = S.eyeSize, w = 44 * s, ht = ht0 * 1.38 * s * S.eyeOpen, hb = hb0 * 1.3 * s * S.eyeOpen, lf = lift * s;
  const up = `M${f(-w / 2)},0C${f(-w / 2 + w * .22 + pk * .3)},${f(-ht * 1.05)} ${f(w / 2 - w * .26 + pk)},${f(-ht * 1.02 + lf * .3)} ${f(w / 2)},${f(lf)}`;
  const lo = `C${f(w / 2 - w * .25)},${f(hb * .95 + lf * .3)} ${f(-w / 2 + w * .28)},${f(hb)} ${f(-w / 2)},0Z`;
  const shape = up + lo, irisC = (side > 0 || !S.hetero) ? S.eyeColor : S.eyeColor2;
  const ir = 13.2 * s * S.irisSize, gx = S.gaze * 5 * side, gy = -ht * .14;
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
    g += `<path d="M${f(gx - ir * .75)},${f(gy + ir * .35)}A${f(ir * .8)},${f(ir * .6)} 0 0,0 ${f(gx + ir * .75)},${f(gy + ir * .35)}A${f(ir * .9)},${f(ir * .45)} 0 0,1 ${f(gx - ir * .75)},${f(gy + ir * .35)}Z" fill="${hiC(irisC, .7)}" opacity=".55"/>`; // light pooling in the iris
    g += `<path d="M${f(-w)},${f(-ht * 1.4)}C${f(-w / 3)},${f(-ht * .1)} ${f(w / 3)},${f(-ht * .1)} ${f(w)},${f(-ht * 1.4)}Z" fill="${shadeC(irisC, .7)}" opacity=".38"/>`; // lid shadow
    g += `<ellipse cx="${f(gx - ir * .36)}" cy="${f(gy - ir * .4)}" rx="${f(ir * .22)}" ry="${f(ir * .18)}" fill="#fff" opacity=".9"/><circle cx="${f(gx + ir * .42)}" cy="${f(gy + ir * .3)}" r="${f(ir * .09)}" fill="#fff" opacity=".6"/>`;
    g += `</g>`;
  }
  // upper lid ink with lash flick, lower lid partial
  const lash = S.lashes;
  // tapered lash line: thin at the inner corner, heavy toward the outer corner, with a few flicked lashes
  const lashD = `M${f(-w / 2)},0C${f(-w / 2 + w * .22 + pk * .3)},${f(-ht * 1.05)} ${f(w / 2 - w * .26 + pk)},${f(-ht * 1.02 + lf * .3)} ${f(w / 2 + 2)},${f(lf)}C${f(w / 2 - w * .28 + pk)},${f(-ht * 1.02 + lf * .3 - 2.2 - lash * 2.2)} ${f(-w / 2 + w * .2 + pk * .3)},${f(-ht * 1.05 - 1.6 - lash)} ${f(-w / 2)},0Z`;
  g += `<path d="${lashD}" fill="${INK}" stroke="${INK}" stroke-width="${f(ink * .7)}" stroke-linejoin="round"/>`;
  if (lash > .4) { const L = lash; g += `<path d="M${f(w / 2 - 3)},${f(lf - ht * .35)}Q${f(w / 2 + 5)},${f(lf - 3)} ${f(w / 2 + 7 + L * 5)},${f(lf - 6 - L * 3)}M${f(w * .36)},${f(-ht * .62)}Q${f(w * .44 + 2)},${f(-ht * .8)} ${f(w * .48 + 3 + L * 2)},${f(-ht * .85 - L * 2)}" fill="none" stroke="${INK}" stroke-width="${f(ink * .75)}" stroke-linecap="round"/>`; }
  if (S.liner > 0) g += `<path d="M${f(w / 2 - 8)},${f(lf - ht * .5)}L${f(w / 2 + 6 + S.liner * 12)},${f(lf - 4 - S.liner * 7)}L${f(w / 2 - 2)},${f(lf + 1)}Z" fill="${INK}"/>`;
  g += `<path d="M${f(w / 2 - 1)},${f(lf + 1)}C${f(w / 2 - w * .25)},${f(hb * .95 + lf * .3)} ${f(-w / 2 + w * .32)},${f(hb)} ${f(-w / 2 + 6)},${f(hb * .5)}" fill="none" stroke="${mix(INK, S.skin, .3)}" stroke-width="${f(ink * .6)}" stroke-linecap="round" opacity=".75"/>`;
  g += `<path d="M${f(-w * .42)},${f(-ht * .7 - 6)}C${f(-w * .1)},${f(-ht - 9 - crease * 2)} ${f(w * .3)},${f(-ht - 8 - crease)} ${f(w * .5 + 2)},${f(lf - ht * .5 - 2)}" fill="none" stroke="${mix(INK, S.skin, .35)}" stroke-width="${f(ink * .7)}" opacity=".7" stroke-linecap="round"/>`;
  if (crease > 1) g += `<path d="M${f(-w * .3)},${f(-ht - 4 - crease)}C${f(-w * .05)},${f(-ht - 7 - crease * 2)} ${f(w * .3)},${f(-ht - 6 - crease)} ${f(w * .5)},${f(lf - ht * .7)}" fill="none" stroke="${INK}" stroke-width="${f(ink * .45)}" opacity=".6" stroke-linecap="round"/>`;

  // blink lid (animated)
  g += `<path class="lid" opacity="0" d="${up}C${f(w / 2 - w * .25)},${f(hb * .2)} ${f(-w / 2 + w * .28)},${f(hb * .3)} ${f(-w / 2)},0Z" fill="${S.skin}" stroke="${INK}" stroke-width="${ink}"/>`;
  return g;
}
function browSvg(S) {
  const t = S.browThick, a = S.browArch, ex = S.browExp, by = -24 + S.browY - S.eyeSize * 2;
  const inY = by + ex * 6, pkY = by - a - 2 - ex * 1.5, outY = by + 3 - ex * .8, x0 = 13 * S.eyeSpace + 4, x1 = 62 * S.eyeSpace;
  let d;
  if (S.browStyle === 'straight') d = `M${x0},${f(inY - t * .9)}C${f(x0 + (x1 - x0) * .3)},${f(pkY - t * 1.1 + a * .6)} ${f(x1 - 14)},${f(pkY - t * .7 + a * .7)} ${x1},${f(outY + 1)}C${f(x1 - 12)},${f(pkY + t * .1 + a * .8)} ${f(x0 + (x1 - x0) * .3)},${f(pkY + t * .4 + a * .6)} ${x0},${f(inY + t * .45)}Z`;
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
  const k = S.noseSize, ns = S.nose, ink = S.inkW, sk = S.skin, sh = shadeC(sk, .42), ln = mix(INK, sk, .3);
  const tipY = 58 * k + S.noseY, wide = { button: .8, straight: 1, roman: 1, wide: 1.3, upturned: .9, pointed: .8, broad: 1.4, snout: 1.2 }[ns] || 1;
  const nw = 12.5 * wide * k, up = ns === 'upturned' ? -4 : 0, drop = ns === 'pointed' ? 5 : 0, hump = ns === 'roman' ? 5 : 0;
  let g = '';
  // bridge: a soft shadow plane on the shadow side from the brow down to the tip
  g += `<path d="M7,-22C${f(10 + hump)},${f(tipY * .3)} ${f(nw * .75)},${f(tipY * .7)} ${f(nw * 1.05)},${f(tipY + 2)}L${f(nw * .2)},${f(tipY + 4)}C${f(nw * .3)},${f(tipY * .6)} 4,${f(tipY * .3)} 1,-20Z" fill="${sh}" opacity=".4" filter="url(#soft2)"/>`;
  g += `<path d="M8,${f(tipY * .3)}C${f(9 + hump)},${f(tipY * .55)} ${f(nw * .6)},${f(tipY * .78)} ${f(nw * .72)},${f(tipY - 6)}" fill="none" stroke="${ln}" stroke-width="${f(ink * .55)}" stroke-linecap="round" opacity=".55"/>`;
  g += `<path d="M-4,${f(tipY * .1)}C-4,${f(tipY * .4)} -4,${f(tipY * .7)} -5,${f(tipY - 10)}" fill="none" stroke="#fff" stroke-width="4" opacity=".16" stroke-linecap="round" filter="url(#soft2)"/>`;
  // ball of the nose, wings and nostrils
  g += `<path d="M${f(-nw)},${f(tipY - 5 + up)}C${f(-nw * 1.3)},${f(tipY + 3 + up)} ${f(-nw * .9)},${f(tipY + 9 + up)} ${f(-nw * .45)},${f(tipY + 7 + up)}" fill="none" stroke="${ln}" stroke-width="${f(ink * .7)}" stroke-linecap="round"/>`;
  g += `<path d="M${f(nw)},${f(tipY - 5 + up)}C${f(nw * 1.3)},${f(tipY + 3 + up)} ${f(nw * .9)},${f(tipY + 9 + up)} ${f(nw * .45)},${f(tipY + 7 + up)}" fill="none" stroke="${ln}" stroke-width="${f(ink * .8)}" stroke-linecap="round"/>`;
  g += `<path d="M${f(-nw * .45)},${f(tipY + 7 + up)}Q0,${f(tipY + 11 + drop + up)} ${f(nw * .45)},${f(tipY + 7 + up)}" fill="none" stroke="${ln}" stroke-width="${f(ink * .45)}" opacity=".6"/>`;
  for (const s of [-1, 1]) g += `<ellipse cx="${f(s * nw * .48)}" cy="${f(tipY + 6 + up)}" rx="${f(2.6 * wide * k)}" ry="1.6" fill="${shadeC(sk, .7)}" opacity=".75" transform="rotate(${s * 12} ${f(s * nw * .48)} ${f(tipY + 6 + up)})"/>`;
  g += `<ellipse cx="3" cy="${f(tipY + 15 + up)}" rx="${f(nw * .9)}" ry="4" fill="${sh}" opacity=".35" filter="url(#soft2)"/>`;
  g += `<ellipse cx="${f(-nw * .2)}" cy="${f(tipY - 1 + up)}" rx="${f(nw * .3)}" ry="2.6" fill="#fff" opacity=".4"/>`;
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
  const [cl, cr2, op, teeth] = MOUTHS[S.mouth] || MOUTHS.neutral, mw = 26 * S.mouthW, lf = 6 * S.lips, y = 90 + S.mouthY, ink = S.inkW;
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
  g += `<path d="${upperLip}C${f(mw * .5)},${f(midY + 1)} ${f(-mw * .5)},${f(midY + 1)} ${f(L[0])},${f(L[1])}Z" fill="${shadeC(lipC, .12)}" opacity="${f(.55 + lipA * .45)}"/>`;
  g += `<path d="M${f(L[0] * .88)},${f(L[1] + 1 + op * .5)}C${f(-mw * .5)},${f(lowB + 2)} ${f(mw * .5)},${f(lowB + 2)} ${f(R[0] * .88)},${f(R[1] + 1 + op * .5)}C${f(mw * .4)},${f(midY + op + 2)} ${f(-mw * .4)},${f(midY + op + 2)} ${f(L[0] * .88)},${f(L[1] + 1 + op * .5)}Z" fill="${lipC}" opacity="${f(.5 + lipA * .45)}"/>`;
  g += `<ellipse cx="-4" cy="${f(midY + op + lf * .9)}" rx="${f(mw * .3)}" ry="${f(lf * .35 + .8)}" fill="#fff" opacity="${f(.18 + lipA * .3)}"/>`;
  if (!op) g += `<path d="${line}" fill="none" stroke="${mix(shadeC(lipC, .5), INK, .5)}" stroke-width="${f(ink * .85)}" stroke-linecap="round"/>`;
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
  const es = 39 * S.eyeSpace, y = S.eyeY, m = S.metal, st = `stroke="${INK}" stroke-width="${f(S.inkW * .9)}"`;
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
  if (t === 'domino') { const es = 39 * S.eyeSpace, y = S.eyeY; return `<path d="M-96,${y - 6}C-80,${y - 32} -20,${y - 30} 0,${y - 12}C20,${y - 30} 80,${y - 32} 96,${y - 6}C90,${y + 22} 30,${y + 28} 0,${y + 10}C-30,${y + 28} -90,${y + 22} -96,${y - 6}Z" fill="${c}" ${st}/><ellipse cx="${-es}" cy="${y}" rx="16" ry="10" fill="#000" opacity="0"/>`; }
  if (t === 'respirator') return `<path d="M-50,50C-40,40 40,40 50,50L44,110C30,128 -30,128 -44,110Z" fill="#2c2b36" ${st}/><circle cx="-34" cy="96" r="14" fill="${S.metal}" ${st}/><circle cx="34" cy="96" r="14" fill="${S.metal}" ${st}/><path d="M-50,56L-${f(hw)},20M50,56L${f(hw)},20" stroke="${INK}" stroke-width="5"/>`;
  return '';
}

/* ---------- marks on the face (inside face clip) ---------- */
function marksSvg(S, G) {
  const R = rng(S.seed + 3), hw = G.hw, es = 39 * S.eyeSpace; let g = '';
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
  const t = S.scar, es = 39 * S.eyeSpace, c = mix(S.skin, '#ffffff', .35), c2 = mix(S.skin, '#b04a4a', .3); if (t === 'none') return '';
  const line = (d) => `<path d="${d}" stroke="${c2}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${c}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  if (t === 'eye') return line(`M${es - 6},${S.eyeY - 44}L${es + 10},${S.eyeY + 40}`) + [0, 1, 2, 3].map(i => `<path d="M${es - 8 + i * 4},${S.eyeY - 34 + i * 20}l8,-2" stroke="${INK}" stroke-width="1" opacity=".4"/>`).join('');
  if (t === 'cheek') return line(`M${-es - 30},30L${-es + 4},56`);
  if (t === 'lip') return line(`M8,${70 + S.mouthY}L18,${96 + S.mouthY}`);
  if (t === 'nose') return line(`M-14,14L14,4`);
  if (t === 'brow') return line(`M${es + 6},${S.eyeY - 46}L${es + 14},${S.eyeY - 22}`);
  return '';
}

function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function cap(s) { return s ? s[0].toUpperCase() + s.slice(1) : ''; }
