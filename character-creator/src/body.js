/* Interlinked Expectations: demigod full-body renderer. Original procedural art, soft cel shading. */
'use strict';
const HU = 262; // one head (crown to chin) in world units

/* ---------- divine houses and classes ---------- */
const HOUSES = {
  zeus: { n: 'Zeus', t: 'Sky and storms', c: '#5d9bff', c2: '#ffd25e', eye: '#3f7fb5', aura: 'electric', magic: '#9fe6ff', pow: 'calls lightning, rides strong winds, and can feel a storm coming hours early' },
  hera: { n: 'Hera', t: 'Queen of the gods, family and vows', c: '#1f8f8a', c2: '#d8b45a', eye: '#2fbfa0', aura: 'glow', magic: '#ffe08a', pow: 'is blessed rather than born of Hera: commands loyalty, senses broken promises, and can bind an oath with power' },
  poseidon: { n: 'Poseidon', t: 'Seas, earthquakes and horses', c: '#1d7f9e', c2: '#7cf3ff', eye: '#2aa6a0', aura: 'water', magic: '#5fe3ff', pow: 'bends water, breathes underwater, talks to horses and sea creatures, and can make the ground shudder' },
  demeter: { n: 'Demeter', t: 'Harvest and growing things', c: '#5f8a3a', c2: '#e9b949', eye: '#6b8a2c', aura: 'petals', magic: '#a6ff7a', pow: 'grows plants on command, makes roots and vines grab, and always knows the season' },
  ares: { n: 'Ares', t: 'War and courage', c: '#a3262d', c2: '#c9a24a', eye: '#7a2420', aura: 'flames', magic: '#ff5a3d', pow: 'reads any fight instantly, never panics in battle, and makes weapons feel weightless' },
  athena: { n: 'Athena', t: 'Wisdom and strategy', c: '#6f7a86', c2: '#c9ccd2', eye: '#8a97a3', aura: 'glow', magic: '#dfe8ff', pow: 'plans ten moves ahead, learns any skill fast, and can sense the weak point in any plan or wall' },
  apollo: { n: 'Apollo', t: 'Sun, music, healing and prophecy', c: '#e0a020', c2: '#fff1a8', eye: '#c98a1e', aura: 'sun', magic: '#ffd25e', pow: 'heals small wounds with a song, never misses a shot, and glows with sunlight when angry' },
  artemis: { n: 'Artemis', t: 'The hunt and the moon', c: '#8a97b8', c2: '#e8eefc', eye: '#b8c4dd', aura: 'moon', magic: '#dfe8ff', pow: 'is a sworn hunter of Artemis rather than her child: tracks anything, sees in moonlight, and runs with wolves' },
  hephaestus: { n: 'Hephaestus', t: 'Forges, fire and invention', c: '#a1532a', c2: '#ff9a3d', eye: '#6b3f22', aura: 'embers', magic: '#ff8a3d', pow: 'fixes or builds almost anything, shrugs off heat, and in rare cases can call fire' },
  aphrodite: { n: 'Aphrodite', t: 'Love and beauty', c: '#d9608c', c2: '#ffd1e0', eye: '#e055a0', aura: 'charm', magic: '#ff9ac8', pow: 'can charmspeak, reads what people want at a glance, and always looks put together' },
  hermes: { n: 'Hermes', t: 'Travel, messages, thieves and luck', c: '#d07a2a', c2: '#e8e0cf', eye: '#8c6a2c', aura: 'wind', magic: '#e8f6ff', pow: 'runs faster than anyone, opens any lock, and always finds the shortcut' },
  dionysus: { n: 'Dionysus', t: 'Wine, festivals and madness', c: '#6b3a8a', c2: '#a6c94a', eye: '#7b4fc0', aura: 'vines', magic: '#c58aff', pow: 'grows grapevines from nothing, can tip people into madness, and is never poisoned' },
};
const CLASSES = {
  hoplite: { n: 'Hoplite', t: 'Shield-and-spear front liner who holds the line for everyone else.' },
  myrmidon: { n: 'Myrmidon', t: 'Blade duelist, fast and aggressive, fights up close with swords.' },
  toxotes: { n: 'Toxotes', t: 'Archer who wins fights before the enemy gets close.' },
  peltast: { n: 'Peltast', t: 'Skirmisher and scout: javelins, speed, stealth and dirty tricks.' },
  oracle: { n: 'Oracle', t: 'Seer who reads omens and dreams and bends fate a little.' },
  theurge: { n: 'Theurge', t: 'Channels divine power directly into magic through a focus.' },
  lyrist: { n: 'Lyrist', t: 'Musician whose songs inspire allies, soothe monsters and break spells.' },
  asklepian: { n: 'Asklepian', t: 'Field medic and healer who keeps the team standing.' },
  daedalean: { n: 'Daedalean', t: 'Inventor and artificer with gadgets, traps and a bronze automaton.' },
  beastwarden: { n: 'Beastwarden', t: 'Bonds with mythic creatures and fights beside a companion.' },
};

/* lineage symbols, drawn in a box about 40 units across centred on 0,0 */
function symbolSvg(k, col, ink = INK) {
  const st = `fill="${col}" stroke="${ink}" stroke-width="2" stroke-linejoin="round"`;
  switch (k) {
    case 'zeus': return `<path d="M6,-20L-10,4L0,4L-6,20L12,-6L2,-6L10,-20Z" ${st}/>`;
    case 'hera': return `<path d="M0,20C-2,6 -14,-4 -10,-14C-6,-22 6,-22 10,-14C14,-4 2,6 0,20Z" ${st}/><ellipse cx="0" cy="-10" rx="5" ry="6" fill="${ink}"/><circle cx="0" cy="-10" r="2.5" fill="#2fbfa0"/>`;
    case 'poseidon': return `<path d="M-1.5,20V-8M-12,-18V-6C-12,0 -6,2 0,2C6,2 12,0 12,-6V-18M0,-20V2" fill="none" stroke="${ink}" stroke-width="6" stroke-linecap="round"/><path d="M-1.5,20V-8M-12,-18V-6C-12,0 -6,2 0,2C6,2 12,0 12,-6V-18M0,-20V2" fill="none" stroke="${col}" stroke-width="3" stroke-linecap="round"/>`;
    case 'demeter': return `<path d="M0,20V-18" stroke="${ink}" stroke-width="2.5"/>${[-14, -6, 2].map(y => `<path d="M0,${y}c-8,-2 -10,-8 -8,-12c5,1 8,5 8,12zM0,${y}c8,-2 10,-8 8,-12c-5,1 -8,5 -8,12z" ${st}/>`).join('')}`;
    case 'ares': return `<path d="M0,-20L7,-6L3,-4V20H-3V-4L-7,-6Z" ${st}/><path d="M-10,4H10" stroke="${ink}" stroke-width="3"/>`;
    case 'athena': return `<path d="M-12,18C-14,4 -14,-10 -10,-18L-4,-12H4L10,-18C14,-10 14,4 12,18Z" ${st}/><circle cx="-5" cy="-4" r="4.5" fill="#fff" stroke="${ink}" stroke-width="1.5"/><circle cx="5" cy="-4" r="4.5" fill="#fff" stroke="${ink}" stroke-width="1.5"/><circle cx="-5" cy="-4" r="2" fill="${ink}"/><circle cx="5" cy="-4" r="2" fill="${ink}"/><path d="M-2,2L0,6L2,2Z" fill="${ink}"/>`;
    case 'apollo': return `${Array.from({ length: 12 }, (_, i) => `<path d="M0,-20L3,-12H-3Z" ${st} transform="rotate(${i * 30})"/>`).join('')}<circle r="10" ${st}/>`;
    case 'artemis': return `<path d="M4,-18A18,18 0 1,0 4,18A13,13 0 1,1 4,-18Z" ${st}/>`;
    case 'hephaestus': return `<path d="M-14,-14H8V-4H-14Z" ${st}/><path d="M8,-12L14,-9L8,-6Z" ${st}/><path d="M-4,-4V20H2V-4Z" ${st}/>`;
    case 'aphrodite': return `<path d="M0,16L-16,0C-18,-10 -10,-18 0,-18C10,-18 18,-10 16,0Z" ${st}/>${[-10, -5, 0, 5, 10].map(x => `<path d="M0,14L${x},-14" stroke="${ink}" stroke-width="1.3"/>`).join('')}`;
    case 'hermes': return `<path d="M0,-18V20" stroke="${ink}" stroke-width="3"/><path d="M0,-14C-10,-20 -18,-14 -18,-8C-10,-12 -6,-10 0,-6ZM0,-14C10,-20 18,-14 18,-8C10,-12 6,-10 0,-6Z" ${st}/><path d="M0,-2C-8,2 -8,8 0,10C8,12 8,18 0,20M0,-2C8,2 8,8 0,10C-8,12 -8,18 0,20" fill="none" stroke="${col}" stroke-width="2.4"/>`;
    case 'dionysus': return `${[[0, -8], [-7, -2], [7, -2], [-4, 6], [4, 6], [0, 13], [-10, -10], [10, -10]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" ${st}/>`).join('')}<path d="M0,-14C2,-18 6,-20 10,-20" stroke="${ink}" stroke-width="2" fill="none"/>`;
  }
  return '';
}

/* ---------- limbs ---------- */
// ribbon along a Catmull-Rom centreline; ws = half-widths spread evenly along it; t0..t1 = part to draw
// width profile: array (even samples) or {M:[[t,w]..], L:[[t,w]..]}: keyed half widths for the medial (inner) and lateral (outer) sides
function profAt(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [t0, w0] = keys[i - 1], [t1, w1] = keys[i], u = (t - t0) / (t1 - t0 || 1), k = u * u * (3 - 2 * u); return w0 + (w1 - w0) * k; }
  return keys[keys.length - 1][1];
}
function limb(pts, ws, o = {}) {
  const c = cr(pts, 12), n = c.length, Lp = [], Rp = [], W = [], N = [];
  const t0 = o.t0 || 0, t1 = o.t1 ?? 1, e = o.e || 0, keyed = !Array.isArray(ws);
  const wAt = t => { const k = t * (ws.length - 1), i = Math.min(ws.length - 2, Math.floor(k)), u = k - i; return ws[i] + (ws[i + 1] - ws[i]) * u; };
  const idx = [];
  for (let i = 0; i < n; i++) { const t = i / (n - 1); if (t >= t0 - 1e-6 && t <= t1 + 1e-6) idx.push(i); }
  for (const i of idx) {
    const t = i / (n - 1), a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
    const wm = (keyed ? profAt(ws.M, t) : wAt(t)) + e, wl = (keyed ? profAt(ws.L, t) : wAt(t)) + e;
    W.push((wm + wl) / 2); N.push([-dy, dx]);
    Lp.push([c[i][0] - dy * wm, c[i][1] + dx * wm]); Rp.push([c[i][0] + dy * wl, c[i][1] - dx * wl]);
  }
  const C = idx.map(i => c[i]);
  const band = [], bandIn = [], bk = o.band ?? .3;
  for (let i = 0; i < C.length; i++) { band.push(Rp[i]); bandIn.push(P(C[i], Rp[i], 1 - bk * 2)); }
  const lit = [], litIn = [];
  for (let i = 0; i < C.length; i++) { lit.push(Lp[i]); litIn.push(P(C[i], Lp[i], .55)); }
  let pts2 = Lp.concat(Rp.slice().reverse());
  if (o.cap && idx[0] === 0 && C.length > 1) { // rounded dome over the start (shoulder cap)
    const T = [C[1][0] - C[0][0], C[1][1] - C[0][1]], tl = Math.hypot(...T) || 1, tx = T[0] / tl, ty = T[1] / tl, r = W[0] * o.cap;
    const tip = [C[0][0] - tx * r, C[0][1] - ty * r];
    pts2 = pts2.concat([P(Rp[0], tip, .55).map((v, i) => v - (i ? ty : tx) * r * .25 + (i ? 0 : 0)), tip, P(Lp[0], tip, .55).map((v, i) => v - (i ? ty : tx) * r * .25)]);
  }
  return { d: o.sharp ? poly(pts2) : smoothClosed(pts2), sh: smoothClosed(band.concat(bandIn.reverse())), lit: smoothClosed(lit.concat(litIn.reverse())), outer: smoothOpen(Rp), inner: smoothOpen(Lp), c: C, W, N, Lp, Rp };
}
const lerp = (a, b, t) => a + (b - a) * t;
const P = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

function bodyGeo(S) {
  const hs = S.headScale, nw = 29 * S.neckW, chinY = 128 * hs, tl = S.torsoLen;
  const yN = chinY + 48 * S.neckLen, yS = yN + 16, sw = 158 * S.shoulders;
  const yA = yS + 82 * tl, yC = yS + 152 * tl, yW = yS + 352 * tl, yH = yW + 128 * tl, yX = yH + 118 * tl;
  const cw = 114 * S.chest, ww = 88 * S.waist, hw = 116 * S.hips;
  const legL = HU * (S.height - 3.85) * S.legLen;
  const yK = yX + legL * .48, yAk = yX + legL * .94, ySole = yX + legL;
  const m = .82 + .36 * S.muscle, st = S.stance;
  // arms
  // relaxed pose: each side gets its own arm and leg so the figure can stand in contrapposto
  const pz = S.pose ?? .6, J = [sw - 26, yS + 36], ua = HU * 1.18 * S.armLen, fa = HU * 1.02 * S.armLen;
  const armFor = (deg, bend) => { const a1 = deg * Math.PI / 180, a2 = a1 - bend, E = [J[0] + Math.sin(a1) * ua, J[1] + Math.cos(a1) * ua], Wr = [E[0] + Math.sin(a2) * fa, E[1] + Math.cos(a2) * fa]; return { J, E, Wr, armPts: [J, P(J, E, .5), E, P(E, Wr, .45), Wr] }; };
  const armR = armFor(S.armAngle, .09), armL = armFor(S.armAngle + pz * 4, .09 + pz * .32);
  const { E, Wr, armPts } = armR;
  const aw = S.armThick * m;
  const mu = S.muscle, at = S.armThick;
  // anatomical arm: deltoid cap, biceps/triceps, narrow elbow, forearm swell, slim wrist
  const armW = {
    L: [[0, 37 * aw], [.09, 44 * aw * (1 + .12 * mu)], [.24, 34 * aw], [.36, 32 * aw * (1 + .1 * mu)], [.5, 21 * at + 2], [.6, 27 * aw * (1 + .08 * mu)], [.86, 16 * at + 2], [1, 13 * at + 2]],
    M: [[0, 33 * aw], [.14, 27 * aw], [.3, 30 * aw * (1 + .16 * mu)], [.48, 20 * at + 2], [.6, 24 * aw], [.86, 14 * at + 2], [1, 12 * at + 2]],
  };
  // legs
  const Hj = [hw * .5, yX - 80];
  const legFor = (kx, ax, ky = 0) => { const K = [kx, yK + ky], Ak = [ax, yAk]; return { Hj, K, Ak, legPts: [Hj, P(Hj, K, .45), K, P(K, Ak, .4), Ak] }; };
  const legRt = legFor(Math.max(hw * .3, hw * .42 + st * 20 - pz * 10), Math.max(hw * .16, hw * .34 + st * 30 - pz * 44)), legLt = legFor(hw * .44 + st * 22 + pz * 6, hw * .46 + st * 36 + pz * 120, -pz * 14);
  const { K, Ak, legPts } = legRt;
  const lt = S.thigh * (.9 + .2 * S.muscle);
  const ca = S.calf, cm = ca * (.9 + .2 * mu);
  // anatomical leg: full hip and outer thigh, tapered knee, calf swell (inner lower than outer), fine ankle
  const legW = {
    L: [[0, hw * .5], [.1, hw * .56], [.3, 62 * lt], [.47, 36 * ca + 2], [.57, 42 * cm], [.78, 27 * ca + 2], [.95, 17 * ca + 2], [1, 17 * ca + 2]],
    M: [[0, hw * .5], [.12, 50 * lt], [.36, 44 * lt], [.48, 37 * ca + 2], [.6, 45 * cm], [.82, 25 * ca + 2], [.95, 17 * ca + 2], [1, 17 * ca + 2]],
  };
  // looser envelope for trousers, sleeves and armor pieces
  const legWP = { L: [[0, hw * .62 + 4], [.12, hw * .66 + 2], [.35, 64 * lt], [.55, 46 * cm + 2], [.8, 37 * ca + 2], [1, 34 * ca + 2]], M: [[0, hw * .52], [.14, 66 * lt], [.4, 52 * lt], [.6, 48 * cm], [.82, 34 * ca + 2], [1, 33 * ca + 2]] };
  return { hs, nw, chinY, yN, yS, yA, yC, yW, yH, yX, yK, yAk, ySole, sw, cw, ww, hw, m, J, E, Wr, armPts, armW, legPts, legW, legWP, Hj, K, Ak, legL, sides: { 1: Object.assign({}, armR, legRt), '-1': Object.assign({}, armL, legLt) } };
}
const sideB = (B, s) => Object.assign({}, B, B.sides[s < 0 ? '-1' : 1]);
function torsoPath(B, e = 0, o = {}) { const [P0, segs] = torsoSegs(B, e, o); return sym(P0, segs); }
function torsoSegs(B, e = 0, o = {}) {
  const { nw, yN, yS, yA, yC, yW, yH, yX, sw, cw, ww, hw } = B, bust = o.bust || 0;
  return [[0, yN - 6 - e * .4], [
    [nw * .7, yN - 6 - e * .4, nw + 2 + e * .3, yN - 4 - e * .5, nw + 6 + e * .4, yN - e * .5],
    [nw + 26, yN + 2 - e * .8, sw * .6, yS - 4 - e, sw * .86 + e * .3, yS + 6 - e * .8],
    [sw * .98 + e, yS + 10 - e * .5, sw + 6 + e, yS + 26, sw + 4 + e, yS + 46],
    [sw + e, yS + 72, cw + 6 + e, yA - 12, cw + e, yA],
    [cw + 3 + e + bust * 6, yA + 34, cw + 2 + e + bust * 8, yC - 20, cw + e + bust * 4, yC + bust * 6],
    [cw - 4 + e, yC + 86, ww + e, yW - 96, ww + e, yW],
    [ww + 2 + e, yW + 54, hw + e, yH - 56, hw + e, yH],
    [hw + 1 + e, yH + 54, hw * .96 + e, yX - 24, hw * .92 + e, yX + 10 + e],
    [hw * .5, yX + 22 + e, 14, yX + 14 + e, 0, yX + 18 + e],
  ]];
}
/* ---------- one continuous body silhouette ----------
   Neck and trapezius flow into the deltoid, down the outer arm, back up the inner arm into the armpit,
   down the ribs, waist and hip into the outer thigh, down to the ankle and up the inner leg to the crotch,
   then the same on the other side (each side keeps its own pose). */
function bodyOutline(B, S) {
  const [P0, segs] = torsoSegs(B, 0, { bust: S.bust }), T = sampleSym(P0, segs, 12);
  const torsoX = y => { let best = 0; for (let i = 1; i < T.length; i++) { const a = T[i - 1], b = T[i]; if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) best = Math.max(best, a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])); } return best; };
  const parts = {};
  const half = sd => {
    const Bs = sideB(B, sd), arm = limb(Bs.armPts, B.armW), leg = limb(Bs.legPts, B.legW, { band: .3 });
    parts[sd] = { arm, leg, Bs };
    const out = [];
    // neck and trapezius slope
    // deltoid: an elliptical cap around the shoulder joint that the trapezius slope runs into
    const C0 = arm.c[0], rx = Math.hypot(arm.Rp[0][0] - C0[0], arm.Rp[0][1] - C0[1]), ry = rx * .8;
    for (const p of T) { if (p[1] > B.yS + 8 || p[0] > C0[0] - rx * .45) break; out.push(p); }
    for (let k = 0; k <= 5; k++) { const a = (-125 + k * 21) * Math.PI / 180; out.push([C0[0] + Math.cos(a) * rx, C0[1] + Math.sin(a) * ry]); }
    // outer arm to the wrist, then up the inner arm until it meets the ribcage
    out.push(...arm.Rp);
    const inner = arm.Lp.slice().reverse(); let pitY = B.yA;
    for (const p of inner) { if (p[1] < B.yA - 6 || p[0] < torsoX(p[1]) + 3) { pitY = Math.max(p[1], B.yA - 6); break; } out.push(p); }
    out.push([torsoX(pitY + 6) + 1, pitY + 8]);
    // ribs, waist and hip
    for (const p of T) if (p[1] > pitY + 12 && p[1] < B.yH + 8 && p[0] > 4) out.push(p);
    // outer thigh to ankle, up the inner leg to the crotch
    for (const p of leg.Rp) if (p[1] > B.yH + 30) out.push(p);
    const lin = leg.Lp.slice().reverse();
    for (const p of lin) { if (p[1] < B.yX + 6) break; out.push(p); }
    out.push([4, B.yX + 14]);
    return out;
  };
  const R = half(1), L = half(-1).map(p => [-p[0], p[1]]).reverse();
  const pts = R.concat(L.slice(0, -1));
  return { d: smoothClosed(pts), parts, T };
}
function handSvg(B, S, side, col, inkW, fist) {
  B = sideB(B, side);
  const W = B.Wr, E = B.E, ang = Math.atan2(W[0] - E[0], W[1] - E[1]) * 180 / Math.PI, k = S.handSize * 1.9;
  const d = fist
    ? `M-15,-6C-18,8 -18,22 -14,32C-8,40 8,40 14,32C18,22 18,8 15,-6Z`
    : `M-13,-6C-16,8 -17,20 -16,30C-16,42 -14,54 -11,63C-9,68 -5,68 -4,63L-3,57C-2,67 3,70 5,64L6,58C7,66 12,66 13,60C14,50 15,40 15,30C16,18 15,6 13,-6Z`;
  const thumb = `M-13,2C-21,10 -25,22 -22,33C-20,38 -15,37 -14,32C-14,24 -12,16 -9,12Z`;
  let g = `<g transform="translate(${f(side * W[0])},${f(W[1])}) rotate(${f(-side * ang)}) scale(${f(side * k)},${f(k)})">`;
  g += `<path d="${thumb}" fill="${col}" stroke="${INK}" stroke-width="${f(inkW / k)}" stroke-linejoin="round"/>`;
  g += `<path d="${d}" fill="${col}" stroke="${INK}" stroke-width="${f(inkW / k)}" stroke-linejoin="round"/>`;
  g += `<path d="M6,4C12,20 13,40 7,60" fill="none" stroke="${shadeC(col, .45)}" stroke-width="7" opacity=".45"/>`;
  if (!fist) g += `<path d="M-4,40V60M1.5,42V62M7,40V58M-10,28Q0,32 12,27" stroke="${INK}" stroke-width="${f(inkW * .4 / k)}" opacity=".5" fill="none" stroke-linecap="round"/>`;
  else g += `<path d="M-12,14H12M-12,24H12" stroke="${INK}" stroke-width="${f(inkW * .4 / k)}" opacity=".5"/>`;
  return g + '</g>';
}
function footSvg(B, S, side, shoe, col, inkW) {
  B = sideB(B, side);
  const A = B.Ak, k = S.footSize * 1.25, y = A[1];
  const bare = `M-13,0C-14,20 -16,40 -22,54C-26,62 -24,72 -12,74C-4,76 6,76 14,74C26,72 28,64 24,56C18,40 15,20 14,0Z`;
  let g = `<g transform="translate(${f(side * A[0])},${f(y)}) rotate(${f(side < 0 ? (S.pose ?? .6) * 14 : 0)}) scale(${f(side * k)},${f(k)})">`;
  if (shoe === 'none') {
    g += `<path d="${bare}" fill="${S.skin}" stroke="${INK}" stroke-width="${f(inkW)}" stroke-linejoin="round"/><path d="M-14,66q3,5 7,6M-5,68q3,5 7,6M4,68q3,5 6,5M12,66q3,4 6,4" fill="none" stroke="${INK}" stroke-width=".9" opacity=".45"/><path d="M6,8C12,24 16,40 20,58" fill="none" stroke="${shadeC(S.skin, .45)}" stroke-width="7" opacity=".35"/>`;
  } else if (shoe === 'sandals' || shoe === 'gladiator') {
    g += `<path d="${bare}" fill="${S.skin}" stroke="${INK}" stroke-width="${f(inkW)}" stroke-linejoin="round"/>`;
    g += `<path d="M-26,70C-12,76 14,76 28,68L28,74C14,80 -12,80 -26,76Z" fill="${shadeC(col, .2)}" stroke="${INK}" stroke-width="${f(inkW * .8)}"/>`;
    g += `<path d="M-20,46L18,30M-22,56L22,44M-16,20L16,14" stroke="${col}" stroke-width="5" stroke-linecap="round"/>`;
    if (shoe === 'gladiator') for (let i = 1; i < 7; i++) g += `<path d="M-18,${-i * 26}L18,${-i * 26 + 14}M-18,${-i * 26 + 14}L18,${-i * 26}" stroke="${col}" stroke-width="4" stroke-linecap="round"/>`;
  } else {
    const boot = shoe === 'boots' || shoe === 'hightops' || shoe === 'winged';
    const top = shoe === 'boots' ? -110 : shoe === 'hightops' || shoe === 'winged' ? -40 : 0;
    const d = `M-19,${top}C-21,${top + 30} -22,30 -28,52C-32,66 -24,80 0,80C24,80 34,70 32,56C26,32 22,${top + 30} 20,${top}Z`;
    g += `<path d="${d}" fill="${col}" stroke="${INK}" stroke-width="${f(inkW)}" stroke-linejoin="round"/>`;
    g += `<path d="M-30,66C-16,74 18,74 33,64L33,72C20,84 -20,86 -30,74Z" fill="${shoe === 'boots' ? shadeC(col, .45) : '#f3eee4'}" stroke="${INK}" stroke-width="${f(inkW * .8)}"/>`;
    g += `<path d="M8,${top + 10}C14,20 20,40 26,58" fill="none" stroke="${shadeC(col, .4)}" stroke-width="9" opacity=".5"/>`;
    if (shoe !== 'boots') g += `<path d="M-10,${top + 14}L8,${top + 20}M-12,${top + 26}L10,${top + 32}M-14,${top + 38}L12,${top + 44}" stroke="#f3eee4" stroke-width="2.4" stroke-linecap="round"/>`;
    if (shoe === 'winged') g += `<g transform="translate(-20,${top + 14})">${[0, 1, 2].map(i => `<path d="${lock([[0, i * 8], [-20, i * 8 - 10], [-44 + i * 6, i * 8 - 18 + i * 4]], 14 - i * 2, { tp: .9 }).d}" fill="#fbf7ee" stroke="${INK}" stroke-width="1.6"/>`).join('')}</g>`;
    if (shoe === 'boots') g += `<path d="M-19,${top + 20}H20" stroke="${shadeC(col, .45)}" stroke-width="3"/>`;
  }
  return g + '</g>';
}

/* ---------- clothing ---------- */
function shadeBand(d, clipId, B, k = 1, col = '#3a2140') {
  return `<clipPath id="${clipId}"><path d="${d}"/></clipPath><g clip-path="url(#${clipId})"><path d="M${f(B.cw * .45)},${f(B.yN)}C${f(B.cw * .7)},${f(B.yC)} ${f(B.ww * .55)},${f(B.yW)} ${f(B.hw * .5)},${f(B.yX + 40)}L${f(B.sw + 80)},${f(B.yX + 40)}L${f(B.sw + 80)},${f(B.yN - 40)}Z" fill="${col}" opacity="${f(.3 * k)}" filter="url(#soft2)"/><ellipse cx="0" cy="${f(B.yN + 22)}" rx="${f(B.nw + 60)}" ry="26" fill="${col}" opacity="${f(.2 * k)}" filter="url(#soft2)"/><path d="M${f(-B.sw * .95)},${f(B.yS + 10)}C${f(-B.cw * .9)},${f(B.yA)} ${f(-B.cw * .8)},${f(B.yC)} ${f(-B.ww * .9)},${f(B.yW)}" fill="none" stroke="#fff" stroke-width="16" opacity="${f(.09 * k)}" filter="url(#soft2)"/>${folds(B, col, k)}</g>`;
}
// soft fabric folds: pull lines from the armpits toward the waist, and a few bunches at the waist
function folds(B, col, k) {
  const { cw, ww, yA, yC, yW } = B; let g = '';
  for (const s of [-1, 1]) {
    g += `<path d="M${f(s * (cw - 6))},${f(yA + 10)}C${f(s * cw * .7)},${f(yC + 10)} ${f(s * ww * .55)},${f(yC + 60)} ${f(s * ww * .3)},${f(yW - 30)}" fill="none" stroke="${col}" stroke-width="5" opacity="${f(.16 * k)}" stroke-linecap="round" filter="url(#soft2)"/>`;
    g += `<path d="M${f(s * (cw - 4))},${f(yA + 16)}C${f(s * cw * .72)},${f(yC + 14)} ${f(s * ww * .6)},${f(yC + 50)} ${f(s * ww * .42)},${f(yW - 40)}" fill="none" stroke="${col}" stroke-width="1.4" opacity="${f(.35 * k)}" stroke-linecap="round"/>`;
    g += `<path d="M${f(s * ww * .95)},${f(yW - 18)}q${f(-s * 18)},-6 ${f(-s * 34)},2M${f(s * ww * .9)},${f(yW - 4)}q${f(-s * 14)},-4 ${f(-s * 26)},2" fill="none" stroke="${col}" stroke-width="1.3" opacity="${f(.32 * k)}" stroke-linecap="round"/>`;
  }
  return g;
}
const NECKS = { crew: 'crew', v: 'v', scoop: 'scoop', tank: 'tank', high: 'high', boat: 'boat', none: 'none' };
function neckClip(B, nk) { // region removed from a top: returns path in body space
  const { nw, yN, cw } = B;
  if (nk === 'crew') return `M${f(-nw - 10)},${f(yN - 30)}C${f(-nw - 8)},${f(yN + 18)} ${f(nw + 8)},${f(yN + 18)} ${f(nw + 10)},${f(yN - 30)}Z`;
  if (nk === 'v') return `M${f(-nw - 12)},${f(yN - 30)}L0,${f(yN + 70)}L${f(nw + 12)},${f(yN - 30)}Z`;
  if (nk === 'scoop') return `M${f(-nw - 26)},${f(yN - 30)}C${f(-nw - 20)},${f(yN + 60)} ${f(nw + 20)},${f(yN + 60)} ${f(nw + 26)},${f(yN - 30)}Z`;
  if (nk === 'boat') return `M${f(-nw - 60)},${f(yN - 30)}C${f(-nw - 40)},${f(yN + 22)} ${f(nw + 40)},${f(yN + 22)} ${f(nw + 60)},${f(yN - 30)}Z`;
  if (nk === 'tank') return `M${f(-nw - 22)},${f(yN - 30)}C${f(-nw - 18)},${f(yN + 70)} ${f(nw + 18)},${f(yN + 70)} ${f(nw + 22)},${f(yN - 30)}Z M${f(cw * .62)},${f(yN - 40)}C${f(cw * .58)},${f(yN + 60)} ${f(cw * .8)},${f(B.yA + 20)} ${f(B.sw + 80)},${f(B.yA + 30)}L${f(B.sw + 80)},${f(yN - 40)}Z M${f(-cw * .62)},${f(yN - 40)}C${f(-cw * .58)},${f(yN + 60)} ${f(-cw * .8)},${f(B.yA + 20)} ${f(-B.sw - 80)},${f(B.yA + 30)}L${f(-B.sw - 80)},${f(yN - 40)}Z`;
  if (nk === 'oneshoulder') return `M${f(-B.sw - 80)},${f(yN - 40)}L${f(-B.sw - 80)},${f(B.yA + 20)}C${f(-cw * .6)},${f(B.yA + 10)} ${f(-nw)},${f(yN + 40)} ${f(nw * .4)},${f(yN - 10)}L${f(nw)},${f(yN - 40)}Z`;
  return '';
}
function topSvg(S, B, uid) {
  const t = S.top; if (t === 'none') return { back: '', g: '', arms: ['', ''] };
  const c = S.cTop, ink = S.inkW;
  const conf = { tee: [4, 'crew', B.yH - 30, .28], camptee: [5, 'crew', B.yH - 20, .3], tank: [3, 'tank', B.yH - 30, 0], longsleeve: [4, 'crew', B.yH - 20, 1], hoodie: [10, 'crew', B.yH + 10, 1], henley: [4, 'v', B.yH - 20, 1], shirt: [5, 'v', B.yH, .3], chiton: [6, 'oneshoulder', B.yX + 120, 0], crop: [3, 'scoop', B.yC + 90, .22], sweater: [9, 'crew', B.yH, 1], turtleneck: [4, 'none', B.yH - 10, 1] }[t] || [4, 'crew', B.yH, .3];
  const [e, nk, hem, sl] = conf;
  const tp = torsoPath(B, e, { bust: S.bust });
  const cut = neckClip(B, nk);
  const clipD = `M${-2000},${f(B.yN - 80)}H2000V${f(hem)}H-2000Z${cut ? ' ' + cut : ''}`;
  let g = `<clipPath id="tc${uid}" clip-rule="evenodd"><path d="${clipD}" clip-rule="evenodd"/></clipPath>`;
  let body = `<path d="${tp}" fill="${c}" stroke="${INK}" stroke-width="${f(ink * 1.1)}" stroke-linejoin="round"/>` + shadeBand(tp, 'tsb' + uid, B, 1.1);
  if (t === 'chiton') { // draped tunic: diagonal folds, belt
    for (let i = 0; i < 6; i++) body += `<path d="M${f(-B.cw + i * 26)},${f(B.yA + 20)}C${f(-B.cw * .6 + i * 30)},${f(B.yW)} ${f(-B.ww + i * 34)},${f(B.yH + 40)} ${f(-B.hw * .8 + i * 38)},${f(B.yX + 120)}" fill="none" stroke="${shadeC(c, .35)}" stroke-width="2" opacity=".7"/>`;
  }
  // hem shape and folds
  body += `<path d="M${f(-B.hw - 20)},${f(hem - 3)}H${f(B.hw + 20)}" stroke="${shadeC(c, .4)}" stroke-width="5" opacity=".7"/>`;
  body += `<path d="M${f(-B.cw * .5)},${f(B.yW - 30)}q20,14 50,10M${f(B.cw * .2)},${f(B.yW + 10)}q24,10 46,2" fill="none" stroke="${shadeC(c, .35)}" stroke-width="2" opacity=".6"/>`;
  g += `<g clip-path="url(#tc${uid})">${body}</g>`;
  // hem ink line
  const hwAt = hem > B.yH ? B.hw + e : hem > B.yW ? lerp(B.ww, B.hw, (hem - B.yW) / (B.yH - B.yW)) + e : lerp(B.cw, B.ww, (hem - B.yC) / (B.yW - B.yC)) + e;
  g += `<path d="M${f(-hwAt)},${f(hem)}Q0,${f(hem + 6)} ${f(hwAt)},${f(hem)}" fill="none" stroke="${INK}" stroke-width="${f(ink * 1.05)}" stroke-linecap="round"/>`;
  // neckline trim
  if (nk === 'crew') g += `<path d="M${f(-B.nw - 9)},${f(B.yN - 4)}C${f(-B.nw - 6)},${f(B.yN + 16)} ${f(B.nw + 6)},${f(B.yN + 16)} ${f(B.nw + 9)},${f(B.yN - 4)}" fill="none" stroke="${INK}" stroke-width="${f(ink * 1.6)}"/><path d="M${f(-B.nw - 9)},${f(B.yN - 4)}C${f(-B.nw - 6)},${f(B.yN + 16)} ${f(B.nw + 6)},${f(B.yN + 16)} ${f(B.nw + 9)},${f(B.yN - 4)}" fill="none" stroke="${shadeC(c, .2)}" stroke-width="${f(ink * .8)}"/>`;
  if (t === 'turtleneck') g += `<path d="M${f(-B.nw - 2)},${f(B.chinY + 10)}C${f(-B.nw - 4)},${f(B.yN - 10)} ${f(-B.nw - 8)},${f(B.yN)} ${f(-B.nw - 12)},${f(B.yN + 4)}L${f(B.nw + 12)},${f(B.yN + 4)}C${f(B.nw + 8)},${f(B.yN)} ${f(B.nw + 4)},${f(B.yN - 10)} ${f(B.nw + 2)},${f(B.chinY + 10)}Z" fill="${c}" stroke="${INK}" stroke-width="${f(ink)}"/>`;
  if (t === 'camptee') { // original camp emblem: laurel wreath around the house symbol
    const y = B.yC - 4;
    g += `<g transform="translate(0,${f(y)}) scale(${f(Math.min(1.25, B.cw / 100))})">${laurel(48, '#fff8ea')}<g transform="scale(.9)">${symbolSvg(S.house, '#fff8ea', shadeC(c, .55))}</g><text y="64" text-anchor="middle" font-family="'Cinzel','Trajan Pro',Georgia,serif" font-weight="700" font-size="17" letter-spacing="3" fill="#fff8ea">${esc((S.campName || 'CAMP AEGIS').toUpperCase())}</text></g>`;
  }
  if (t === 'hoodie') g += `<path d="M-14,${f(B.yN + 14)}C-16,${f(B.yN + 80)} -12,${f(B.yN + 110)} -16,${f(B.yN + 140)}M14,${f(B.yN + 14)}C16,${f(B.yN + 80)} 12,${f(B.yN + 110)} 17,${f(B.yN + 136)}" fill="none" stroke="#f3eee4" stroke-width="3.5" stroke-linecap="round"/><path d="M${f(-B.ww * .8)},${f(B.yW + 20)}H${f(B.ww * .8)}L${f(B.ww * .9)},${f(B.yH - 10)}H${f(-B.ww * .9)}Z" fill="${shadeC(c, .1)}" stroke="${INK}" stroke-width="${f(ink * .8)}"/>`;
  if (t === 'henley' || t === 'shirt') g += [0, 1, 2].map(i => `<circle cx="0" cy="${f(B.yN + 60 + i * 32)}" r="3" fill="${hiC(c, .5)}" stroke="${INK}" stroke-width=".9"/>`).join('');
  if (t === 'shirt') g += `<path d="M${f(-B.nw - 6)},${f(B.yN - 10)}L${f(-B.nw - 26)},${f(B.yN + 30)}L-4,${f(B.yN + 54)}ZM${f(B.nw + 6)},${f(B.yN - 10)}L${f(B.nw + 26)},${f(B.yN + 30)}L4,${f(B.yN + 54)}Z" fill="${hiC(c, .08)}" stroke="${INK}" stroke-width="${f(ink * .9)}" stroke-linejoin="round"/>`;
  if (t === 'chiton') g += `<path d="M${f(-B.ww - 10)},${f(B.yW - 6)}Q0,${f(B.yW + 6)} ${f(B.ww + 10)},${f(B.yW - 6)}" stroke="${INK}" stroke-width="12" fill="none"/><path d="M${f(-B.ww - 10)},${f(B.yW - 6)}Q0,${f(B.yW + 6)} ${f(B.ww + 10)},${f(B.yW - 6)}" stroke="${S.metal}" stroke-width="8" fill="none"/><circle cx="${f(B.nw + 26)}" cy="${f(B.yS + 6)}" r="9" fill="${S.metal}" stroke="${INK}" stroke-width="1.5"/>`;
  // sleeves
  const arms = ['', ''];
  if (sl > 0) {
    for (const s of [0, 1]) { const lm = limb(sideB(B, s ? -1 : 1).armPts, B.armW, { e: e + 3, t1: sl, cap: .6 }); arms[s] = `<path d="${lm.d}" fill="${c}" stroke="${INK}" stroke-width="${f(ink * 1.05)}" stroke-linejoin="round"/><path d="${lm.sh}" fill="#3a2140" opacity=".22"/>` + (sl < 1 ? `<path d="${sleeveCuff(lm)}" fill="none" stroke="${INK}" stroke-width="${f(ink)}"/>` : `<path d="${sleeveCuff(lm)}" fill="none" stroke="${shadeC(c, .4)}" stroke-width="6"/>`); }
  }
  if (t === 'chiton') { const lm = limb(sideB(B, -1).armPts, B.armW, { e: e + 4, t1: .2, cap: .6 }); arms[1] = `<path d="${lm.d}" fill="${c}" stroke="${INK}" stroke-width="${f(ink)}"/>`; }
  let back = '';
  if (t === 'hoodie' && S.headwear !== 'hood') back = `<path d="M${f(-B.nw - 44)},${f(B.yN + 30)}C${f(-B.nw - 60)},${f(B.yN - 30)} ${f(-B.nw - 24)},${f(B.yN - 60)} 0,${f(B.yN - 62)}C${f(B.nw + 24)},${f(B.yN - 60)} ${f(B.nw + 60)},${f(B.yN - 30)} ${f(B.nw + 44)},${f(B.yN + 30)}Z" fill="${shadeC(c, .25)}" stroke="${INK}" stroke-width="${f(ink)}"/>`;
  return { back, g, arms };
}
function sleeveCuff(lm) { const i = lm.c.length - 1, c = lm.c[i], n = lm.N[i], w = lm.W[i]; return `M${f(c[0] - n[0] * w)},${f(c[1] - n[1] * w)}L${f(c[0] + n[0] * w)},${f(c[1] + n[1] * w)}`; }
function laurel(r, col) {
  let g = '';
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const a = (200 + i * 18) * Math.PI / 180, x = Math.cos(a) * r * s * -1, y = -Math.sin(a) * r; g += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="9" ry="4" fill="${col}" transform="rotate(${f(s * (i * 18 - 70))} ${f(x)} ${f(y)})"/>`; }
  return g;
}
function jacketSvg(S, B, uid) {
  const t = S.jacket; if (t === 'none') return { back: '', g: '', arms: ['', ''] };
  const c = S.cJacket, c2 = S.cTrim, ink = S.inkW, e = t === 'puffer' ? 18 : t === 'coat' ? 12 : 9;
  const hem = { denim: B.yH - 10, leather: B.yH - 10, bomber: B.yH - 30, varsity: B.yH - 20, puffer: B.yH, coat: B.yX + 260, windbreaker: B.yH, cardigan: B.yH + 20 }[t] || B.yH;
  const open = S.open;
  const tp = torsoPath(B, e, { bust: S.bust });
  const gap = open ? `M${f(-B.nw - 4)},${f(B.yN - 60)}L${f(-B.nw * .2)},${f(B.yC + 40)}L${f(-B.cw * .18)},${f(hem + 400)}L${f(B.cw * .18)},${f(hem + 400)}L${f(B.nw * .2)},${f(B.yC + 40)}L${f(B.nw + 4)},${f(B.yN - 60)}Z` : neckClip(B, 'crew');
  let g = `<clipPath id="jc${uid}" clip-rule="evenodd"><path d="M-2000,${f(B.yN - 80)}H2000V${f(hem)}H-2000Z ${gap}" clip-rule="evenodd"/></clipPath>`;
  let body = `<path d="${tp}" fill="${t === 'denim' ? 'url(#denim)' : c}" stroke="${INK}" stroke-width="${f(ink * 1.15)}" stroke-linejoin="round"/>` + shadeBand(tp, 'jsb' + uid, B, 1.15);
  if (t === 'puffer') for (let y = B.yA; y < hem; y += 46) body += `<path d="M${f(-B.sw - 30)},${f(y)}Q0,${f(y + 14)} ${f(B.sw + 30)},${f(y)}" fill="none" stroke="${INK}" stroke-width="1.6" opacity=".55"/>`;
  if (t === 'varsity') body += `<text x="${f(-B.cw * .5)}" y="${f(B.yC + 30)}" text-anchor="middle" font-family="Georgia,serif" font-weight="900" font-size="58" fill="${c2}" stroke="${INK}" stroke-width="6" paint-order="stroke">${esc(((S.name || 'X').trim()[0] || 'X').toUpperCase())}</text>`;
  if (t === 'denim') body += `<path d="M${f(-B.cw * .8)},${f(B.yA + 20)}h60v18l-30,10l-30,-10zM${f(B.cw * .8)},${f(B.yA + 20)}h-60v18l30,10l30,-10z" fill="url(#denim)" stroke="${INK}" stroke-width="1.4"/>`;
  g += `<g clip-path="url(#jc${uid})">${body}</g>`;
  const hw2 = hem > B.yH ? B.hw + e + (hem - B.yH) * .25 : lerp(B.ww, B.hw, clamp((hem - B.yW) / (B.yH - B.yW), 0, 1)) + e;
  g += `<path d="M${f(-hw2)},${f(hem)}Q0,${f(hem + 6)} ${f(hw2)},${f(hem)}" fill="none" stroke="${INK}" stroke-width="${f(ink * 1.1)}"/>`;
  if (t === 'coat') g += `<path d="M${f(-hw2)},${f(hem)}L${f(-B.hw - e)},${f(B.yH)}M${f(hw2)},${f(hem)}L${f(B.hw + e)},${f(B.yH)}" stroke="${INK}" stroke-width="${f(ink)}"/>`;
  if (open) for (const s of [-1, 1]) {
    const lap = t === 'leather' || t === 'coat' ? `M${f(s * (B.nw + 6))},${f(B.yN - 6)}L${f(s * (B.nw + 56))},${f(B.yN + 40)}L${f(s * (B.nw + 34))},${f(B.yN + 58)}L${f(s * (B.nw + 40))},${f(B.yN + 72)}L${f(s * B.nw * .2)},${f(B.yC + 40)}Z`
      : t === 'denim' ? `M${f(s * (B.nw + 4))},${f(B.yN - 10)}L${f(s * (B.nw + 50))},${f(B.yN + 22)}L${f(s * (B.nw + 26))},${f(B.yN + 60)}L${f(s * B.nw * .5)},${f(B.yN + 30)}Z` : '';
    if (lap) g += `<path d="${lap}" fill="${hiC(c, t === 'denim' ? .12 : .06)}" stroke="${INK}" stroke-width="${f(ink)}" stroke-linejoin="round"/>`;
    g += `<path d="M${f(s * B.nw * .2)},${f(B.yC + 40)}L${f(s * B.cw * .18)},${f(hem)}" stroke="${INK}" stroke-width="${f(ink)}"/>`;
  }
  else g += `<path d="M0,${f(B.yN + 14)}V${f(hem)}" stroke="${INK}" stroke-width="2.4"/><path d="M0,${f(B.yN + 14)}V${f(hem)}" stroke="${S.metal}" stroke-width="1.2" stroke-dasharray="2 2"/>`;
  if (['bomber', 'varsity', 'puffer', 'windbreaker'].includes(t)) g += `<path d="M${f(-B.nw - 14)},${f(B.yN - 18)}C${f(-B.nw * .5)},${f(B.yN - 8)} ${f(B.nw * .5)},${f(B.yN - 8)} ${f(B.nw + 14)},${f(B.yN - 18)}L${f(B.nw + 20)},${f(B.yN + 12)}C${f(B.nw * .5)},${f(B.yN + 26)} ${f(-B.nw * .5)},${f(B.yN + 26)} ${f(-B.nw - 20)},${f(B.yN + 12)}Z" fill="${t === 'varsity' ? c2 : shadeC(c, .2)}" stroke="${INK}" stroke-width="${f(ink)}"/>`;
  const arms = ['', ''];
  for (const s of [0, 1]) { const lm = limb(sideB(B, s ? -1 : 1).armPts, B.armW, { e: e + 5, t1: .97, cap: .6 }); arms[s] = `<path d="${lm.d}" fill="${t === 'varsity' ? c2 : t === 'denim' ? 'url(#denim)' : c}" stroke="${INK}" stroke-width="${f(ink * 1.1)}" stroke-linejoin="round"/><path d="${lm.sh}" fill="#3a2140" opacity=".24"/><path d="${sleeveCuff(lm)}" fill="none" stroke="${t === 'varsity' ? c : shadeC(c, .4)}" stroke-width="7"/>` + (t === 'puffer' ? [.3, .55, .8].map(tt => { const i = Math.round(tt * (lm.c.length - 1)), cc = lm.c[i], n = lm.N[i], w = lm.W[i]; return `<path d="M${f(cc[0] - n[0] * w)},${f(cc[1] - n[1] * w)}L${f(cc[0] + n[0] * w)},${f(cc[1] + n[1] * w)}" stroke="${INK}" stroke-width="1.5" opacity=".5"/>`; }).join('') : ''); }
  let back = '';
  if (t === 'coat') back = `<path d="M${f(-B.hw - e - 30)},${f(hem + 10)}L${f(-B.sw - e)},${f(B.yS + 60)}L${f(B.sw + e)},${f(B.yS + 60)}L${f(B.hw + e + 30)},${f(hem + 10)}Z" fill="${shadeC(c, .3)}" stroke="${INK}" stroke-width="${f(ink)}"/>`;
  return { back, g, arms };
}
function bottomsSvg(S, B, uid) {
  const t = S.bottom, c = S.cBottom, ink = S.inkW; if (t === 'none') return { g: '', legs: '' };
  const len = { jeans: .97, cargo: .97, joggers: .95, leggings: .96, shorts: .36, bermuda: .5, skirt: 0, pleated: 0, chitonskirt: 0 }[t] ?? .97;
  const e = { cargo: 9, joggers: 8, jeans: 5, leggings: 1, shorts: 9, bermuda: 9 }[t] ?? 6;
  const fill = t === 'jeans' ? 'url(#jeans)' : c;
  let legs = '', g = '';
  if (len > 0) {
    // trousers are one continuous shape too: waistband, over the hips, down each leg and back up to the crotch
    const rise = B.yW + 26, lms = {};
    for (const s of [1, -1]) lms[s] = limb(sideB(B, s).legPts, t === 'joggers' || t === 'leggings' ? B.legW : B.legWP, { e: e + (t === 'joggers' ? 5 : t === 'leggings' ? 1.5 : 0), t1: len, band: .3 });
    const [P0, segs] = torsoSegs(B, e), T = sampleSym(P0, segs, 12);
    const half = s => { const lm = lms[s], o = [[0, rise]]; for (const p of T) if (p[1] > rise && p[1] < B.yH + 8 && p[0] > 4) o.push(p); for (const p of lm.Rp) if (p[1] > B.yH + 30) o.push(p); for (const p of lm.Lp.slice().reverse()) { if (p[1] < B.yX + 8) break; o.push(p); } o.push([4, B.yX + 16 + e * .4]); return o; };
    const R = half(1), L = half(-1).map(p => [-p[0], p[1]]).reverse(), pd = smoothClosed(R.concat(L.slice(0, -1)));
    legs += `<clipPath id="pantsC"><path d="${pd}"/></clipPath><path d="${pd}" fill="${fill}"/><g clip-path="url(#pantsC)">`;
    for (const s of [1, -1]) legs += `<g transform="scale(${s},1)"><path d="${s > 0 ? lms[s].sh : lms[s].lit}" fill="#2a1648" opacity="${s > 0 ? .3 : .2}" filter="url(#soft2)"/><path d="${s > 0 ? lms[s].lit : lms[s].sh}" fill="#fff" opacity=".07" filter="url(#soft2)"/></g>`;
    legs += `<path d="M${f(-B.hw * .3)},${f(B.yX - 10)}Q0,${f(B.yX + 30)} ${f(B.hw * .3)},${f(B.yX - 10)}" fill="none" stroke="#2a1648" stroke-width="12" opacity=".12" filter="url(#soft2)"/><path d="M${f(B.hw * .4)},${f(rise)}C${f(B.hw * .9)},${f(B.yH)} ${f(B.hw * 1.1)},${f(B.yX)} ${f(B.hw * 1.3)},${f(B.yX + 40)}L900,${f(B.yX)}L900,${f(rise)}Z" fill="#2a1648" opacity=".18" filter="url(#soft)"/></g><path d="${pd}" fill="none" stroke="${INK}" stroke-width="${f(ink * 1.1)}" stroke-linejoin="round"/>`;
    for (const s of [1, -1]) {
      const lm = lms[s];
      legs += `<g transform="scale(${s},1)">`;
      const i = Math.round(lm.c.length * .45), kc = lm.c[Math.min(i, lm.c.length - 1)];
      legs += `<path d="M${f(kc[0] - 14)},${f(kc[1] - 6)}q14,8 28,0M${f(kc[0] - 10)},${f(kc[1] + 12)}q10,5 20,0" fill="none" stroke="${shadeC(c, .4)}" stroke-width="2" opacity=".6"/>`;
      { // fabric: pull folds from the crotch toward the knee, a soft fold behind the knee, and stacking above the hem
        const n = lm.c.length, at = t => { const i = Math.min(n - 1, Math.round(t * (n - 1))); return [lm.c[i], lm.W[i], lm.N[i]]; }, fc = shadeC(c, .45);
        const [c1, w1] = at(.12), [c2, w2] = at(.38), [c3, w3] = at(.62), [c4, w4] = at(.9);
        legs += `<path d="M${f(c1[0] - w1 * .7)},${f(c1[1])}C${f(c1[0] - w1 * .2)},${f(c1[1] + 50)} ${f(c2[0] + w2 * .1)},${f(c2[1] - 40)} ${f(c2[0] + w2 * .4)},${f(c2[1])}" fill="none" stroke="${fc}" stroke-width="1.6" opacity=".55" stroke-linecap="round"/>`;
        legs += `<path d="M${f(c1[0] - w1 * .6)},${f(c1[1] + 30)}C${f(c1[0] - w1 * .1)},${f(c1[1] + 70)} ${f(c2[0])},${f(c2[1] - 20)} ${f(c2[0] + w2 * .3)},${f(c2[1] + 10)}" fill="none" stroke="${fc}" stroke-width="7" opacity=".18" stroke-linecap="round" filter="url(#soft2)"/>`;
        legs += `<path d="M${f(c3[0] + w3 * .5)},${f(c3[1] - 30)}C${f(c3[0] + w3 * .3)},${f(c3[1])} ${f(c3[0] + w3 * .5)},${f(c3[1] + 30)} ${f(c3[0] + w3 * .2)},${f(c3[1] + 60)}" fill="none" stroke="${fc}" stroke-width="1.3" opacity=".45" stroke-linecap="round"/>`;
        if (len > .8) legs += `<path d="M${f(c4[0] - w4 * .8)},${f(c4[1] - 18)}q${f(w4 * .5)},8 ${f(w4 * .9)},0q${f(w4 * .4)},-6 ${f(w4 * .7)},2M${f(c4[0] - w4 * .7)},${f(c4[1] + 2)}q${f(w4 * .6)},7 ${f(w4 * 1.2)},-2" fill="none" stroke="${fc}" stroke-width="1.4" opacity=".55" stroke-linecap="round"/>`;
      }
      if (t === 'cargo') legs += `<path d="M${f(B.hw * .78)},${f(B.yX + 60)}h34v58h-34z" fill="${shadeC(c, .12)}" stroke="${INK}" stroke-width="1.6"/><path d="M${f(B.hw * .78)},${f(B.yX + 74)}h34" stroke="${INK}" stroke-width="1.4"/>`;
      if (t === 'joggers') { const last = lm.c.length - 1, cc = lm.c[last]; legs += `<rect x="${f(cc[0] - lm.W[last])}" y="${f(cc[1] - 22)}" width="${f(lm.W[last] * 2)}" height="22" rx="5" fill="${shadeC(c, .2)}" stroke="${INK}" stroke-width="1.4"/>`; }
      if (t === 'jeans' && S.rips) legs += `<path d="M${f(kc[0] - 12)},${f(kc[1] - 2)}h24M${f(kc[0] - 10)},${f(kc[1] + 6)}h20" stroke="#f3eee4" stroke-width="3" stroke-linecap="round"/>`;
      legs += `<path d="${sleeveCuff(lm)}" fill="none" stroke="${INK}" stroke-width="${f(ink)}"/></g>`;
    }
    g += `<path d="M${f(-B.ww - e)},${f(rise)}Q0,${f(rise + 8)} ${f(B.ww + e)},${f(rise)}" stroke="${INK}" stroke-width="${f(ink * 1.1)}" fill="none"/>`;
    g += `<path d="M0,${f(rise + 6)}V${f(B.yX + 10)}" stroke="${INK}" stroke-width="${f(ink * .7)}" opacity=".6"/>`;
    if (t !== 'leggings') g += `<path d="M${f(-B.ww * .9)},${f(rise + 8)}C${f(-B.ww * .7)},${f(rise + 40)} ${f(-B.ww * .5)},${f(rise + 50)} ${f(-B.ww * .3)},${f(rise + 50)}M${f(B.ww * .9)},${f(rise + 8)}C${f(B.ww * .7)},${f(rise + 40)} ${f(B.ww * .5)},${f(rise + 50)} ${f(B.ww * .3)},${f(rise + 50)}" fill="none" stroke="${INK}" stroke-width="${f(ink * .6)}" opacity=".55"/>`;
  } else {
    const ln = t === 'pleated' ? B.yX + 120 : t === 'skirt' ? B.yX + 200 : B.yK + 120;
    const top = B.yW + 20, wl = B.ww + 8, wb = B.hw + 40 + (ln - B.yX) * .25;
    const d = `M${f(-wl)},${f(top)}C${f(-B.hw - 10)},${f(B.yH - 20)} ${f(-wb + 10)},${f(ln - 60)} ${f(-wb)},${f(ln)}Q0,${f(ln + 16)} ${f(wb)},${f(ln)}C${f(wb - 10)},${f(ln - 60)} ${f(B.hw + 10)},${f(B.yH - 20)} ${f(wl)},${f(top)}Z`;
    g += `<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="${f(ink * 1.1)}" stroke-linejoin="round"/>`;
    const n = t === 'pleated' ? 9 : 6;
    for (let i = 1; i < n; i++) { const u = i / n; g += `<path d="M${f(lerp(-wl, wl, u))},${f(top + 10)}L${f(lerp(-wb, wb, u))},${f(ln + 4)}" stroke="${shadeC(c, .35)}" stroke-width="${t === 'pleated' ? 2 : 1.6}" opacity=".7"/>`; }
    g += `<path d="M${f(wb * .2)},${f(top + 20)}L${f(wb)},${f(ln)}L${f(wb * .55)},${f(ln + 10)}Z" fill="#3a2140" opacity=".2"/>`;
    if (t === 'chitonskirt') g += `<path d="M${f(-wb)},${f(ln - 14)}Q0,${f(ln + 2)} ${f(wb)},${f(ln - 14)}" fill="none" stroke="${S.cTrim}" stroke-width="7"/>`;
  }
  return { g, legs };
}
function armorSvg(S, B, uid) {
  const m = S.metal, ink = S.inkW, out = { body: '', arms: ['', ''], legs: '', head: '', back: '' };
  const dk = shadeC(m, .4), hl = hiC(m, .55);
  if (S.cuirass !== 'none') {
    const leather = S.cuirass === 'leather', lino = S.cuirass === 'linothorax';
    const col = leather ? '#7a4a2c' : lino ? '#e9dfc7' : m;
    const tp = torsoPath(B, 13, { bust: S.bust * .6 });
    const hem = B.yW + 70;
    out.body += `<clipPath id="cu${uid}"><path d="M-2000,${f(B.yN + 6)}H2000V${f(hem)}H-2000Z ${neckClip(B, 'boat')} M${f(B.cw * .74)},${f(B.yN - 20)}C${f(B.cw * .7)},${f(B.yA - 10)} ${f(B.cw * .9)},${f(B.yA + 30)} ${f(B.sw + 90)},${f(B.yA + 40)}V${f(B.yN - 20)}Z M${f(-B.cw * .74)},${f(B.yN - 20)}C${f(-B.cw * .7)},${f(B.yA - 10)} ${f(-B.cw * .9)},${f(B.yA + 30)} ${f(-B.sw - 90)},${f(B.yA + 40)}V${f(B.yN - 20)}Z" clip-rule="evenodd"/></clipPath>`;
    let cu = `<path d="${tp}" fill="${col}" stroke="${INK}" stroke-width="${f(ink * 1.2)}"/>` + shadeBand(tp, 'cus' + uid, B, 1.3);
    if (!lino) { // sculpted muscles
      cu += `<path d="M${f(-B.cw * .78)},${f(B.yC + 20)}C${f(-B.cw * .5)},${f(B.yC + 50)} -14,${f(B.yC + 40)} 0,${f(B.yC + 14)}C14,${f(B.yC + 40)} ${f(B.cw * .5)},${f(B.yC + 50)} ${f(B.cw * .78)},${f(B.yC + 20)}" fill="none" stroke="${leather ? '#4b2c1a' : dk}" stroke-width="3"/>`;
      cu += `<path d="M0,${f(B.yC + 20)}V${f(hem - 20)}M${f(-B.ww * .5)},${f(B.yC + 110)}Q0,${f(B.yC + 120)} ${f(B.ww * .5)},${f(B.yC + 110)}M${f(-B.ww * .55)},${f(B.yC + 170)}Q0,${f(B.yC + 180)} ${f(B.ww * .55)},${f(B.yC + 170)}" fill="none" stroke="${leather ? '#4b2c1a' : dk}" stroke-width="2.2" opacity=".75"/>`;
      cu += `<path d="M${f(-B.cw * .6)},${f(B.yA)}C${f(-B.cw * .4)},${f(B.yA - 14)} ${f(-B.cw * .2)},${f(B.yA - 10)} -8,${f(B.yA + 6)}" fill="none" stroke="${leather ? '#fff' : hl}" stroke-width="5" opacity="${leather ? .2 : .75}" stroke-linecap="round"/>`;
    } else { // linothorax: scale belt and shoulder flaps
      for (let y = B.yW - 60; y < hem; y += 12) for (let x = -B.ww - 20; x < B.ww + 20; x += 14) cu += `<path d="M${f(x + ((y / 12) % 2) * 7)},${f(y)}a7,7 0 0,0 14,0" fill="${m}" stroke="${INK}" stroke-width=".8"/>`;
      cu += `<path d="M${f(-B.cw)},${f(B.yC + 40)}Q0,${f(B.yC + 54)} ${f(B.cw)},${f(B.yC + 40)}" stroke="${S.cTrim}" stroke-width="8" fill="none"/>`;
    }
    if (S.emblem) cu += `<g transform="translate(0,${f(B.yC + 70)}) scale(.9)">${symbolSvg(S.house, leather ? '#d8b45a' : lino ? S.cTrim : hl, INK)}</g>`;
    out.body += `<g clip-path="url(#cu${uid})">${cu}</g><path d="M${f(-B.ww - 14)},${f(hem)}Q0,${f(hem + 8)} ${f(B.ww + 14)},${f(hem)}" stroke="${INK}" stroke-width="${f(ink * 1.2)}" fill="none"/>`;
    // shoulder straps
    for (const s of [-1, 1]) out.body += `<path d="M${f(s * (B.nw + 22))},${f(B.yN + 4)}C${f(s * (B.nw + 50))},${f(B.yS + 6)} ${f(s * B.cw * .75)},${f(B.yS + 30)} ${f(s * B.cw * .78)},${f(B.yA + 10)}" stroke="${INK}" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M${f(s * (B.nw + 22))},${f(B.yN + 4)}C${f(s * (B.nw + 50))},${f(B.yS + 6)} ${f(s * B.cw * .75)},${f(B.yS + 30)} ${f(s * B.cw * .78)},${f(B.yA + 10)}" stroke="${col}" stroke-width="16" fill="none" stroke-linecap="round"/>`;
  }
  if (S.pteruges) { // leather strip skirt
    const top = B.yW + 60, len = 120 + (B.yX - B.yW) * .35;
    for (let i = -6; i <= 6; i++) { const x = i * (B.hw + 20) / 6.2, w = (B.hw + 20) / 6.6; out.body += `<path d="M${f(x - w / 2)},${f(top)}L${f(x * 1.12 - w / 2)},${f(top + len)}Q${f(x * 1.12)},${f(top + len + 6)} ${f(x * 1.12 + w / 2)},${f(top + len)}L${f(x + w / 2)},${f(top)}Z" fill="${i % 2 ? S.cTrim : shadeC(S.cTrim, .2)}" stroke="${INK}" stroke-width="${f(ink * .8)}"/><circle cx="${f(x * 1.1)}" cy="${f(top + len - 12)}" r="2.4" fill="${m}"/>`; }
    out.body += `<path d="M${f(-B.ww - 16)},${f(top)}Q0,${f(top + 8)} ${f(B.ww + 16)},${f(top)}" stroke="${INK}" stroke-width="14" fill="none"/><path d="M${f(-B.ww - 16)},${f(top)}Q0,${f(top + 8)} ${f(B.ww + 16)},${f(top)}" stroke="#5a3a26" stroke-width="10" fill="none"/>`;
  }
  if (S.pauldrons) for (const [s, idx] of [[1, 0], [-1, 1]]) {
    let p = `<g transform="scale(${s},1)">`;
    for (let i = 2; i >= 0; i--) { const y = B.yS + i * 24, x0 = B.sw * .55, x1 = B.sw + 34 - i * 2; p += `<path d="M${f(x0)},${f(y + 30)}C${f(x0 + 10)},${f(y - 16)} ${f(x1 - 10)},${f(y - 14)} ${f(x1)},${f(y + 40)}L${f(x1 - 4)},${f(y + 58)}C${f(x1 - 30)},${f(y + 30)} ${f(x0 + 20)},${f(y + 30)} ${f(x0 + 4)},${f(y + 44)}Z" fill="${m}" stroke="${INK}" stroke-width="${f(ink * 1.1)}"/><path d="M${f(x0 + 16)},${f(y + 20)}C${f(x0 + 30)},${f(y - 4)} ${f(x1 - 20)},${f(y)} ${f(x1 - 8)},${f(y + 26)}" fill="none" stroke="${hl}" stroke-width="4" opacity=".8"/>`; }
    out.arms[idx] += p + '</g>';
  }
  if (S.bracers) for (const s of [0, 1]) { const lm = limb(sideB(B, s ? -1 : 1).armPts, B.armW, { e: 5, t0: .6, t1: .95 }); out.arms[s] += `<path d="${lm.d}" fill="${S.cuirass === 'leather' || S.cuirass === 'none' ? '#7a4a2c' : m}" stroke="${INK}" stroke-width="${f(ink)}"/><path d="${lm.sh}" fill="#3a2140" opacity=".25"/>`; }
  if (S.greaves) for (const s of [1, -1]) { const lm = limb(sideB(B, s).legPts, B.legWP, { e: 6, t0: .5, t1: .9 }); out.legs += `<g transform="scale(${s},1)"><path d="${lm.d}" fill="${m}" stroke="${INK}" stroke-width="${f(ink * 1.1)}"/><path d="${lm.sh}" fill="#3a2140" opacity=".3"/><path d="${smoothOpen(lm.c.slice(1, -1).map((c, i) => [c[0] - 6, c[1]]))}" stroke="${hl}" stroke-width="4" fill="none" opacity=".8"/></g>`; }
  if (S.cloak !== 'none') {
    const col = S.cCloak, len = S.cloak === 'long' ? B.yK + 200 : B.yX + 40;
    out.back += `<path d="M${f(-B.sw - 6)},${f(B.yS + 30)}C${f(-B.sw - 70)},${f(B.yW)} ${f(-B.sw - 110)},${f(len - 200)} ${f(-B.sw - 120)},${f(len)}Q0,${f(len + 30)} ${f(B.sw + 120)},${f(len)}C${f(B.sw + 110)},${f(len - 200)} ${f(B.sw + 70)},${f(B.yW)} ${f(B.sw + 6)},${f(B.yS + 30)}Z" fill="${shadeC(col, .25)}" stroke="${INK}" stroke-width="${f(ink * 1.1)}"/>` + [-.6, -.2, .25, .65].map(u => `<path d="M${f(u * B.sw)},${f(B.yW)}C${f(u * B.sw * 1.2)},${f(len - 300)} ${f(u * (B.sw + 100))},${f(len - 100)} ${f(u * (B.sw + 110))},${f(len)}" stroke="${INK}" stroke-width="1.6" opacity=".4" fill="none"/>`).join('');
    // pinned over the left shoulder with a brooch, drape across the chest
    out.body += `<path d="M${f(-B.nw - 10)},${f(B.yN - 2)}C${f(-B.sw * .7)},${f(B.yS - 10)} ${f(-B.sw - 20)},${f(B.yS + 10)} ${f(-B.sw - 12)},${f(B.yS + 70)}L${f(-B.cw * .7)},${f(B.yA + 30)}C${f(-B.cw * .3)},${f(B.yA)} ${f(B.nw)},${f(B.yN + 40)} ${f(B.nw + 20)},${f(B.yN + 4)}Z" fill="${col}" stroke="${INK}" stroke-width="${f(ink)}"/><circle cx="${f(B.nw + 14)}" cy="${f(B.yN + 10)}" r="11" fill="${m}" stroke="${INK}" stroke-width="1.6"/><g transform="translate(${f(B.nw + 14)},${f(B.yN + 10)}) scale(.36)">${symbolSvg(S.house, hl, INK)}</g>`;
  }
  return out;
}
function beltSvg(S, B) {
  let g = '';
  if (S.belt !== 'none') {
    const y = B.yW + 34;
    g += `<path d="M${f(-B.ww - 12)},${f(y)}Q0,${f(y + 8)} ${f(B.ww + 12)},${f(y)}" stroke="${INK}" stroke-width="15" fill="none"/><path d="M${f(-B.ww - 12)},${f(y)}Q0,${f(y + 8)} ${f(B.ww + 12)},${f(y)}" stroke="#4b3022" stroke-width="11" fill="none"/><rect x="-11" y="${f(y - 6)}" width="22" height="16" rx="2" fill="none" stroke="${S.metal}" stroke-width="3"/>`;
    if (S.belt === 'tools') g += `<g transform="translate(${f(B.ww * .7)},${f(y + 8)})"><rect x="-14" y="0" width="30" height="40" rx="4" fill="#6b4630" stroke="${INK}" stroke-width="1.6"/><path d="M-6,0V-14M4,0V-18" stroke="${S.metal}" stroke-width="4" stroke-linecap="round"/></g><g transform="translate(${f(-B.ww * .7)},${f(y + 8)})"><rect x="-16" y="0" width="30" height="34" rx="4" fill="#6b4630" stroke="${INK}" stroke-width="1.6"/><circle cx="-1" cy="-8" r="6" fill="none" stroke="${S.metal}" stroke-width="3"/></g>`;
    if (S.belt === 'pouch') g += `<g transform="translate(${f(B.ww * .75)},${f(y + 8)})"><path d="M-16,0H16V30Q0,40 -16,30Z" fill="#7a4a2c" stroke="${INK}" stroke-width="1.6"/><circle cx="0" cy="10" r="3" fill="${S.metal}"/></g>`;
  }
  if (S.satchel) g += `<path d="M${f(-B.nw - 24)},${f(B.yN + 4)}L${f(B.hw * .75)},${f(B.yH - 10)}" stroke="${INK}" stroke-width="14"/><path d="M${f(-B.nw - 24)},${f(B.yN + 4)}L${f(B.hw * .75)},${f(B.yH - 10)}" stroke="#6b4630" stroke-width="10"/><g transform="translate(${f(B.hw * .8)},${f(B.yH)})"><rect x="-40" y="-20" width="80" height="62" rx="8" fill="#7a4a2c" stroke="${INK}" stroke-width="2"/><path d="M-40,-4H40V14Q0,22 -40,14Z" fill="#8a5a3a" stroke="${INK}" stroke-width="1.6"/></g>`;
  return g;
}
function necklaceSvg(S, B) {
  const n = S.necklace, m = S.metal; if (n === 'none') return '';
  const yb = B.yN + (n === 'choker' ? -14 : 70);
  if (n === 'choker') return `<path d="M${f(-B.nw)},${f(B.yN - 26)}Q0,${f(B.yN - 14)} ${f(B.nw)},${f(B.yN - 26)}" stroke="${INK}" stroke-width="9" fill="none"/><path d="M${f(-B.nw)},${f(B.yN - 26)}Q0,${f(B.yN - 14)} ${f(B.nw)},${f(B.yN - 26)}" stroke="#2c2b36" stroke-width="6" fill="none"/>`;
  let g = `<path d="M${f(-B.nw - 6)},${f(B.yN - 4)}C${f(-B.nw)},${f(yb - 10)} -10,${f(yb)} 0,${f(yb)}C10,${f(yb)} ${f(B.nw)},${f(yb - 10)} ${f(B.nw + 6)},${f(B.yN - 4)}" fill="none" stroke="${INK}" stroke-width="4.4"/><path d="M${f(-B.nw - 6)},${f(B.yN - 4)}C${f(-B.nw)},${f(yb - 10)} -10,${f(yb)} 0,${f(yb)}C10,${f(yb)} ${f(B.nw)},${f(yb - 10)} ${f(B.nw + 6)},${f(B.yN - 4)}" fill="none" stroke="${n === 'cord' ? '#4b3022' : m}" stroke-width="2.4"/>`;
  if (n === 'sigil' || n === 'cord') g += `<g transform="translate(0,${f(yb + 16)})"><circle r="15" fill="${m}" stroke="${INK}" stroke-width="1.6"/><g transform="scale(.55)">${symbolSvg(S.house, hiC(S.houseColor, .3), INK)}</g></g>`;
  if (n === 'shell') g += `<g transform="translate(0,${f(yb + 12)}) scale(.5)">${symbolSvg('aphrodite', '#f6efe2', INK)}</g>`;
  if (n === 'tooth') g += `<path d="M-6,${f(yb)}Q0,${f(yb + 36)} 6,${f(yb)}Z" fill="#f2e6c8" stroke="${INK}" stroke-width="1.4"/>`;
  return g;
}

/* ---------- weapons and held items ---------- */
function itemSvg(k, S, col) {
  const m = S.metal, ink = INK, st = `stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"`, mg = S.magic;
  switch (k) {
    case 'xiphos': return `<path d="M-4,-40V-110M4,-40V-110" stroke="none"/><path d="M0,-200C10,-170 12,-120 8,-52H-8C-12,-120 -10,-170 0,-200Z" fill="${hiC(m, .15)}" ${st}/><path d="M0,-190V-56" stroke="#fff" stroke-width="2" opacity=".6"/><rect x="-26" y="-56" width="52" height="11" rx="5" fill="${m}" ${st}/><rect x="-6" y="-46" width="12" height="44" rx="4" fill="#4b3022" ${st}/><circle cx="0" cy="2" r="8" fill="${m}" ${st}/>`;
    case 'sword': return `<path d="M0,-290L9,-270V-56H-9V-270Z" fill="${hiC(m, .2)}" ${st}/><path d="M0,-280V-60" stroke="#fff" stroke-width="2" opacity=".6"/><path d="M-34,-56H34L28,-44H-28Z" fill="${m}" ${st}/><rect x="-6" y="-44" width="12" height="46" rx="4" fill="#3b2a22" ${st}/><circle cx="0" cy="6" r="9" fill="${m}" ${st}/>`;
    case 'spear': return `<path d="M0,220V-330" stroke="${ink}" stroke-width="11" stroke-linecap="round"/><path d="M0,220V-330" stroke="#7a4a2c" stroke-width="6"/><path d="M0,-420C14,-390 14,-350 0,-326C-14,-350 -14,-390 0,-420Z" fill="${hiC(m, .1)}" ${st}/><path d="M0,-414V-334" stroke="#fff" stroke-width="2" opacity=".6"/><rect x="-7" y="200" width="14" height="24" fill="${m}" ${st}/>`;
    case 'trident': return `<path d="M0,220V-300" stroke="${ink}" stroke-width="11"/><path d="M0,220V-300" stroke="${m}" stroke-width="6"/><path d="M-40,-380V-320C-40,-296 -20,-290 0,-290C20,-290 40,-296 40,-320V-380M0,-410V-290" fill="none" stroke="${ink}" stroke-width="12" stroke-linecap="round"/><path d="M-40,-380V-320C-40,-296 -20,-290 0,-290C20,-290 40,-296 40,-320V-380M0,-410V-290" fill="none" stroke="${hiC(m, .1)}" stroke-width="7" stroke-linecap="round"/><path d="M-46,-376L-40,-396L-34,-376M-6,-406L0,-426L6,-406M34,-376L40,-396L46,-376" fill="${hiC(m, .1)}" ${st}/>`;
    case 'staff': return `<path d="M0,240V-300" stroke="${ink}" stroke-width="13" stroke-linecap="round"/><path d="M0,240V-300" stroke="#6b4630" stroke-width="8"/><circle cx="0" cy="-330" r="34" fill="${mg}" opacity=".45" filter="url(#glow)"/><circle cx="0" cy="-330" r="20" fill="${mg}" ${st}/><circle cx="-6" cy="-336" r="6" fill="#fff"/><path d="M-16,-310C-26,-340 -14,-366 0,-370C14,-366 26,-340 16,-310" fill="none" stroke="${ink}" stroke-width="7"/><path d="M-16,-310C-26,-340 -14,-366 0,-370C14,-366 26,-340 16,-310" fill="none" stroke="#6b4630" stroke-width="3.5"/>`;
    case 'thyrsus': return `<path d="M0,240V-280" stroke="${ink}" stroke-width="11"/><path d="M0,240V-280" stroke="#8a6a3a" stroke-width="6"/><path d="M0,-280C-20,-290 -24,-330 0,-360C24,-330 20,-290 0,-280Z" fill="#a57a4f" ${st}/>${[-300, -320, -340].map(y => `<path d="M-12,${y}l12,8l12,-8" stroke="${ink}" stroke-width="1.5" fill="none"/>`).join('')}<path d="M0,-200C20,-180 -20,-150 0,-120C20,-90 -16,-60 0,-30" stroke="#5f8a3a" stroke-width="4" fill="none"/>`;
    case 'rod': return `<path d="M0,240V-300" stroke="${ink}" stroke-width="11"/><path d="M0,240V-300" stroke="#7a4a2c" stroke-width="6"/><path d="M0,-280C24,-260 -24,-230 0,-200C24,-170 -24,-140 0,-110C24,-80 -20,-50 4,-30" stroke="${ink}" stroke-width="9" fill="none"/><path d="M0,-280C24,-260 -24,-230 0,-200C24,-170 -24,-140 0,-110C24,-80 -20,-50 4,-30" stroke="#5f8a3a" stroke-width="5" fill="none"/><circle cx="0" cy="-286" r="8" fill="#5f8a3a" ${st}/>`;
    case 'caduceus': return `<path d="M0,200V-260" stroke="${ink}" stroke-width="10"/><path d="M0,200V-260" stroke="${m}" stroke-width="5"/><path d="M0,-250C-30,-270 -50,-250 -50,-236C-30,-246 -14,-240 0,-226ZM0,-250C30,-270 50,-250 50,-236C30,-246 14,-240 0,-226Z" fill="#fbf7ee" ${st}/>${[0, 1].map(s => `<path d="M0,-210C${s ? '' : '-'}26,-190 ${s ? '-' : ''}26,-160 0,-140C${s ? '' : '-'}26,-120 ${s ? '-' : ''}26,-90 0,-70" stroke="${ink}" stroke-width="7" fill="none"/><path d="M0,-210C${s ? '' : '-'}26,-190 ${s ? '-' : ''}26,-160 0,-140C${s ? '' : '-'}26,-120 ${s ? '-' : ''}26,-90 0,-70" stroke="#5f8a3a" stroke-width="3.5" fill="none"/>`).join('')}`;
    case 'hammer': return `<path d="M0,40V-150" stroke="${ink}" stroke-width="13" stroke-linecap="round"/><path d="M0,40V-150" stroke="#6b4630" stroke-width="8"/><rect x="-44" y="-200" width="88" height="50" rx="6" fill="${m}" ${st}/><path d="M-36,-192H36" stroke="#fff" stroke-width="3" opacity=".5"/>`;
    case 'bolt': return `<g filter="url(#glowS)"><path d="M12,-200L-30,-80L2,-84L-20,40L36,-110L4,-104L30,-200Z" fill="#fff8c8" stroke="${mg}" stroke-width="5" stroke-linejoin="round"/></g><path d="M12,-200L-30,-80L2,-84L-20,40L36,-110L4,-104L30,-200Z" fill="none" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/>`;
    case 'dagger': return `<path d="M0,-130C7,-110 8,-80 6,-48H-6C-8,-80 -7,-110 0,-130Z" fill="${hiC(m, .2)}" ${st}/><rect x="-18" y="-50" width="36" height="9" rx="4" fill="${m}" ${st}/><rect x="-5" y="-42" width="10" height="38" rx="3" fill="#2c2b36" ${st}/>`;
    case 'bow': return `<path d="M-8,-300C70,-200 70,200 -8,300" fill="none" stroke="${ink}" stroke-width="13" stroke-linecap="round"/><path d="M-8,-300C70,-200 70,200 -8,300" fill="none" stroke="${col || '#7a4a2c'}" stroke-width="8" stroke-linecap="round"/><path d="M-8,-300V300" stroke="#efe6d2" stroke-width="1.6"/>`;
    case 'lyre': return `<path d="M-40,-150C-70,-120 -60,-40 -26,0H26C60,-40 70,-120 40,-150C30,-110 20,-80 0,-74C-20,-80 -30,-110 -40,-150Z" fill="#d8b45a" ${st}/><rect x="-44" y="-130" width="88" height="10" rx="4" fill="#8a5a2c" ${st}/>${[-18, -6, 6, 18].map(x => `<path d="M${x},-120V-6" stroke="#fff8ea" stroke-width="1.4"/>`).join('')}<rect x="-30" y="-10" width="60" height="16" rx="6" fill="#8a5a2c" ${st}/>`;
    case 'scroll': return `<rect x="-36" y="-90" width="72" height="90" fill="#f3e8cf" ${st}/><rect x="-44" y="-100" width="88" height="16" rx="8" fill="#d8c49a" ${st}/><rect x="-44" y="-8" width="88" height="16" rx="8" fill="#d8c49a" ${st}/>${[-70, -55, -40, -25].map(y => `<path d="M-24,${y}H24" stroke="${ink}" stroke-width="1.2" opacity=".5"/>`).join('')}`;
    case 'shield': return '';
    case 'torch': return `<path d="M0,40V-110" stroke="${ink}" stroke-width="13"/><path d="M0,40V-110" stroke="#6b4630" stroke-width="8"/><path d="${lock([[0, -110], [10, -150], [-6, -220]], 56, { tp: 1.1 }).d}" fill="#ff8a3d" stroke="${ink}" stroke-width="2"/><path d="${lock([[0, -112], [6, -140], [-2, -180]], 26, { tp: 1.1 }).d}" fill="#ffe08a"/>`;
    case 'javelin': return `<path d="M0,160V-300" stroke="${ink}" stroke-width="8"/><path d="M0,160V-300" stroke="#a57a4f" stroke-width="4"/><path d="M0,-350L8,-300H-8Z" fill="${m}" ${st}/>`;
    case 'wrench': return `<path d="M-6,30V-110H6V30Z" fill="${m}" ${st}/><path d="M-22,-140A24,24 0 1,0 22,-140L10,-128V-112H-10V-128Z" fill="${m}" ${st}/>`;
    case 'mirror': return `<rect x="-6" y="-40" width="12" height="50" rx="4" fill="#d8b45a" ${st}/><ellipse cx="0" cy="-80" rx="34" ry="42" fill="#d8b45a" ${st}/><ellipse cx="0" cy="-80" rx="26" ry="34" fill="#cfe8f2" ${st}/><path d="M-12,-100l14,-8" stroke="#fff" stroke-width="3"/>`;
  }
  return '';
}
function heldSvg(S, B, side, k) {
  if (!k || k === 'none' || k === 'shield') return '';
  B = sideB(B, side);
  const W = B.Wr, E = B.E, ang = Math.atan2(W[0] - E[0], W[1] - E[1]) * 180 / Math.PI, hk = S.handSize * 1.9;
  const hx = side * (W[0] + Math.sin(ang * Math.PI / 180) * 30 * hk), hy = W[1] + Math.cos(ang * Math.PI / 180) * 30 * hk;
  // long weapons stand upright beside the body, short ones point down along the forearm
  const long = ['spear', 'trident', 'staff', 'thyrsus', 'rod', 'caduceus', 'javelin', 'bow'].includes(k);
  const rot = long ? side * 4 : k === 'xiphos' || k === 'sword' || k === 'dagger' ? side * (180 - 10) : k === 'bolt' ? side * 20 : side * 10;
  return `<g transform="translate(${f(hx)},${f(hy)}) rotate(${f(rot)})${side < 0 && (k === 'bow' || k === 'lyre') ? ' scale(-1,1)' : ''}">${itemSvg(k, S, S.cTrim)}</g>`;
}
function shieldSvg(S, B) {
  B = sideB(B, -1);
  const x = -(B.Wr[0] + 10), y = B.E[1] + 20, r = 128, m = S.metal;
  return `<g transform="translate(${f(x)},${f(y)})"><circle r="${r}" fill="${S.houseColor}" stroke="${INK}" stroke-width="${f(S.inkW * 1.2)}"/><circle r="${r}" fill="none" stroke="${m}" stroke-width="16"/><circle r="${r}" fill="none" stroke="${INK}" stroke-width="${f(S.inkW * 1.2)}"/><circle r="${r - 16}" fill="none" stroke="${INK}" stroke-width="${f(S.inkW * .8)}"/><path d="M${-r * .7},${-r * .5}A${r - 20},${r - 20} 0 0,1 ${r * .3},${-r * .8}" stroke="#fff" stroke-width="7" fill="none" opacity=".3"/><g transform="scale(2.6)">${symbolSvg(S.house, hiC(S.houseColor2 || m, .2), INK)}</g><path d="M${r * .2},${-r * .9}A${r - 10},${r - 10} 0 0,1 ${r * .9},${r * .2}" stroke="#3a2140" stroke-width="40" fill="none" opacity=".18"/></g>`;
}
function quiverSvg(S, B) {
  if (!S.quiver) return '';
  return `<g transform="translate(${f(B.sw * .4)},${f(B.yS + 40)}) rotate(24)"><rect x="-24" y="-40" width="48" height="230" rx="12" fill="#7a4a2c" stroke="${INK}" stroke-width="2.4"/><path d="M-24,0H24M-24,150H24" stroke="${S.cTrim}" stroke-width="6"/>${[-12, 0, 12].map((x, i) => `<path d="M${x},-40V-110" stroke="${INK}" stroke-width="4"/><path d="M${x},-110l-8,-14v-20l8,10l8,-10v20z" fill="${i === 1 ? S.magic : '#f3eee4'}" stroke="${INK}" stroke-width="1.6"/>`).join('')}</g>`;
}

/* ---------- powers ---------- */
function auraBack(S, B, box) {
  const t = S.aura; if (t === 'none') return '';
  const cy = (B.yS + B.ySole) / 2 - 150;
  let g = `<ellipse cx="0" cy="${f(cy)}" rx="${f(B.sw * 2.1)}" ry="${f((B.ySole + 300) / 2)}" fill="url(#auraG)" opacity="${f(.3 + S.auraAmt * .5)}"/>`;
  const R = rng(S.seed + 77), c = S.magic;
  if (t === 'water') for (let i = 0; i < 4; i++) { const r = B.sw * 1.4 + i * 40; g += `<ellipse cx="0" cy="${f(B.yW + i * 60)}" rx="${f(r)}" ry="${f(r * .25)}" fill="none" stroke="${c}" stroke-width="${f(4 - i * .6)}" opacity="${f(.55 - i * .1)}" stroke-dasharray="${f(80 + R() * 80)} ${f(30 + R() * 40)}"/>`; }
  if (t === 'sun') for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; g += `<path d="M${f(Math.cos(a) * 300)},${f(-40 + Math.sin(a) * 300)}L${f(Math.cos(a) * 520)},${f(-40 + Math.sin(a) * 520)}" stroke="${c}" stroke-width="${i % 2 ? 4 : 10}" opacity=".35" stroke-linecap="round"/>`; }
  if (t === 'moon') g += `<path d="M120,-520A200,200 0 1,0 120,-120A150,150 0 1,1 120,-520Z" fill="${c}" opacity=".35"/>`;
  if (t === 'flames' || t === 'embers') for (let i = 0; i < 14; i++) { const x = (R() - .5) * B.sw * 3.4, h = 200 + R() * 400; g += `<path d="${lock([[x, B.ySole + 60], [x + (R() - .5) * 60, B.ySole - h * .5], [x + (R() - .5) * 90, B.ySole - h]], 70, { tp: 1.2 }).d}" fill="${c}" opacity="${f((.15 + R() * .25) * (t === 'embers' ? .6 : 1))}"/>`; }
  if (t === 'vines') for (let i = 0; i < 2; i++) { const s = i ? 1 : -1; let d = `M${f(s * B.sw * 1.6)},${f(B.ySole + 40)}`; for (let y = B.ySole; y > -200; y -= 120) d += `Q${f(s * (B.sw * 1.6 + (R() - .5) * 140))},${f(y - 60)} ${f(s * B.sw * (1.3 + R() * .5))},${f(y - 120)}`; g += `<path d="${d}" stroke="#4f7a3a" stroke-width="10" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#7da34a" stroke-width="4" fill="none"/>`; }
  return g;
}
function auraFront(S, B) {
  const t = S.aura; if (t === 'none') return '';
  const R = rng(S.seed + 99), c = S.magic, n = Math.round(14 + S.auraAmt * 24); let g = '';
  const top = -260, bot = B.ySole;
  for (let i = 0; i < n; i++) {
    const y = top + R() * (bot - top), side = R() < .5 ? -1 : 1, x = side * (B.sw * (1.05 + R() * .9)), s = 5 + R() * 10;
    const cl = `class="tw" style="animation-delay:${f(R() * 2)}s"`;
    if (t === 'electric') { let d = `M${f(x)},${f(y)}`, xx = x, yy = y; for (let k = 0; k < 4; k++) { xx += (R() - .5) * 50; yy += 20 + R() * 20; d += `L${f(xx)},${f(yy)}`; } g += `<path d="${d}" stroke="${c}" stroke-width="5" fill="none" opacity=".6" filter="url(#glowS)" ${cl}/><path d="${d}" stroke="#fff" stroke-width="1.6" fill="none" ${cl}/>`; }
    else if (t === 'water') g += `<path d="M${f(x)},${f(y - s)}C${f(x + s * .8)},${f(y)} ${f(x + s * .6)},${f(y + s)} ${f(x)},${f(y + s)}C${f(x - s * .6)},${f(y + s)} ${f(x - s * .8)},${f(y)} ${f(x)},${f(y - s)}Z" fill="${i % 3 ? c : '#fff'}" opacity=".85" stroke="${INK}" stroke-width="1" ${cl}/>`;
    else if (t === 'petals' || t === 'charm') g += t === 'charm' && i % 2 ? `<path d="M${f(x)},${f(y + s * .6)}L${f(x - s)},${f(y - s * .2)}A${f(s * .5)},${f(s * .5)} 0 0,1 ${f(x)},${f(y - s * .6)}A${f(s * .5)},${f(s * .5)} 0 0,1 ${f(x + s)},${f(y - s * .2)}Z" fill="${c}" stroke="${INK}" stroke-width="1" ${cl}/>` : `<path d="M${f(x)},${f(y)}q${f(s * 1.2)},${f(-s * 1.2)} ${f(s * 2.2)},0q${f(-s * 1.2)},${f(s * 1.2)} ${f(-s * 2.2)},0z" fill="${i % 2 ? c : '#ffd1e0'}" stroke="${INK}" stroke-width=".8" transform="rotate(${f(R() * 360)} ${f(x)} ${f(y)})"/>`;
    else if (t === 'flames' || t === 'embers' || t === 'sun') g += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(s * .45)}" fill="${i % 2 ? c : '#ffe08a'}" ${cl}/>`;
    else if (t === 'wind') g += `<path d="M${f(x - 50)},${f(y)}q40,-12 80,0t60,-6" stroke="${c}" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"/>`;
    else if (t === 'vines') g += `<path d="M${f(x)},${f(y)}q${f(s)},${f(-s)} ${f(s * 2)},0q${f(-s)},${f(s)} ${f(-s * 2)},0z" fill="#7da34a" stroke="${INK}" stroke-width=".8"/>` + (i % 4 ? '' : `<g transform="translate(${f(x)},${f(y + 16)}) scale(.5)">${symbolSvg('dionysus', c, INK)}</g>`);
    else g += `<path d="M${f(x)},${f(y - s)}L${f(x + s * .3)},${f(y - s * .3)}L${f(x + s)},${f(y)}L${f(x + s * .3)},${f(y + s * .3)}L${f(x)},${f(y + s)}L${f(x - s * .3)},${f(y + s * .3)}L${f(x - s)},${f(y)}L${f(x - s * .3)},${f(y - s * .3)}Z" fill="${i % 3 ? c : '#fff'}" ${cl}/>`;
  }
  return g;
}

/* ---------- skin details on the body ---------- */
function bodyMarks(S, B) {
  let g = '';
  const lm = limb(sideB(B, -1).armPts, B.armW);
  if (S.armTattoo === 'sigil') { const i = Math.round(lm.c.length * .72), c = lm.c[i]; g += `<g transform="translate(${f(-c[0])},${f(c[1])}) scale(.55)" opacity=".85">${symbolSvg(S.house, 'none', '#2b1b1e')}</g>`; }
  if (S.armTattoo === 'meander') for (const tt of [.25, .3]) { const i = Math.round(lm.c.length * tt), c = lm.c[i], w = lm.W[i]; g += `<path d="M${f(c[0] - w)},${f(c[1])}h${f(w * 2)}" stroke="#2b1b1e" stroke-width="5" opacity=".75" stroke-dasharray="6 3"/>`; }
  if (S.armTattoo === 'lightning') { const i = Math.round(lm.c.length * .55), c = lm.c[i]; g += `<path d="M${f(c[0])},${f(c[1] - 120)}l-8,30l10,6l-14,34l12,4l-10,40M${f(c[0] - 6)},${f(c[1] - 70)}l-16,14M${f(c[0])},${f(c[1] - 30)}l14,10" stroke="${mix(S.skin, '#ff8aa0', .5)}" stroke-width="2.4" fill="none" opacity=".9"/>`; }
  return g;
}

/* ---------- backgrounds (separate layer, 600 x 1000) ---------- */
function sceneSvg(S) {
  const a = S.bgA, b = S.bgB, R = rng(S.seed + 4242); let g = '';
  const sky = (t, m, btm) => `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t}"/><stop offset=".55" stop-color="${m}"/><stop offset="1" stop-color="${btm}"/></linearGradient><rect width="600" height="1000" fill="url(#sky)"/>`;
  const sc = S.scene;
  if (sc === 'studio') g += `<radialGradient id="st" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="${hiC(a, .35)}"/><stop offset="1" stop-color="${shadeC(a, .35)}"/></radialGradient><rect width="600" height="1000" fill="url(#st)"/>`;
  if (sc === 'sunset') {
    g += sky(shadeC(a, .2), mix(a, b, .6), hiC(b, .3)) + `<circle cx="420" cy="560" r="90" fill="${hiC(b, .6)}" opacity=".9"/>`;
    g += `<path d="M0,640C120,600 220,620 320,590C420,560 520,600 600,580V1000H0Z" fill="${mix(a, '#2a1d3a', .5)}" opacity=".7"/>`;
    for (let i = 0; i < 26; i++) { const x = R() * 620 - 10, h = 80 + R() * 120, y = 700 + R() * 40; g += `<path d="M${f(x)},${f(y - h)}L${f(x + 24)},${f(y)}H${f(x - 24)}Z" fill="${mix(a, '#14101c', .7)}"/>`; }
    g += `<rect y="760" width="600" height="240" fill="${mix(a, '#14101c', .75)}"/>`;
  }
  if (sc === 'ruins') {
    g += sky(hiC(b, .2), hiC(a, .3), a);
    g += `<circle cx="140" cy="230" r="70" fill="#fff6e0" opacity=".7"/>`;
    for (const [x, h] of [[40, 420], [120, 520], [470, 470], [550, 380]]) g += `<rect x="${x - 26}" y="${880 - h}" width="52" height="${h}" fill="${mix(a, '#fff', .25)}" opacity=".85"/>${[0, 1, 2, 3].map(i => `<path d="M${x - 16 + i * 11},${880 - h}V880" stroke="${shadeC(a, .2)}" stroke-width="2" opacity=".5"/>`).join('')}<rect x="${x - 36}" y="${868 - h}" width="72" height="16" fill="${mix(a, '#fff', .3)}"/>`;
    g += `<path d="M60,${880 - 520}H560" stroke="${mix(a, '#fff', .3)}" stroke-width="0"/><rect y="860" width="600" height="140" fill="${shadeC(a, .25)}"/>`;
  }
  if (sc === 'sea') {
    g += sky(hiC(a, .2), hiC(b, .4), hiC(b, .6)) + `<circle cx="460" cy="300" r="60" fill="#fff8e0" opacity=".9"/>`;
    g += `<rect y="600" width="600" height="400" fill="${shadeC(b, .25)}"/>`;
    for (let i = 0; i < 18; i++) { const y = 610 + i * 22, x = R() * 600; g += `<path d="M${f(x - 60)},${y}q30,-8 60,0t60,0" stroke="#fff" stroke-width="2" fill="none" opacity="${f(.2 + i * .02)}"/>`; }
    g += `<path d="M0,860C200,840 400,880 600,850V1000H0Z" fill="#e8d6a8"/>`;
  }
  if (sc === 'forest') {
    g += sky(shadeC(a, .4), shadeC(a, .1), shadeC(a, .3));
    for (let l = 0; l < 3; l++) for (let i = 0; i < 9; i++) { const x = i * 75 + R() * 30 - 20, h = 500 + R() * 300 - l * 120, w = 70 + l * 20; g += `<path d="M${f(x)},${f(1000 - h)}L${f(x + w)},${f(860 + l * 40)}H${f(x - w)}Z" fill="${mix(a, '#0b0a10', .3 + l * .2)}"/>`; }
    g += `<radialGradient id="fire" cx=".5" cy=".9" r=".6"><stop offset="0" stop-color="#ffb347" stop-opacity=".7"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient><rect width="600" height="1000" fill="url(#fire)"/><rect y="880" width="600" height="120" fill="${mix(a, '#0b0a10', .7)}"/>`;
  }
  if (sc === 'city') {
    g += sky(shadeC(a, .3), mix(a, b, .5), hiC(b, .3));
    for (let l = 0; l < 2; l++) { let x = -10; while (x < 610) { const w = 40 + R() * 70, h = 260 + R() * 360 - l * 140, y = 1000 - h; const col = mix(a, '#0b0a14', .45 + l * .25); g += `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${col}"/>`; if (l) for (let wy = y + 14; wy < 990; wy += 20) for (let wx = x + 8; wx < x + w - 8; wx += 14) if (R() < .3) g += `<rect x="${f(wx)}" y="${f(wy)}" width="6" height="9" fill="${hiC(b, .5)}" opacity=".7"/>`; x += w + 3; } }
  }
  if (sc === 'night') {
    g += sky('#0b0d24', shadeC(a, .3), a);
    for (let i = 0; i < 140; i++) g += `<circle cx="${f(R() * 600)}" cy="${f(R() * 700)}" r="${f(R() * 1.8 + .3)}" fill="#fff" opacity="${f(.3 + R() * .7)}"/>`;
    let d = ''; const pts = [[90, 160], [150, 120], [220, 150], [260, 230], [330, 210], [400, 260], [470, 200]]; pts.forEach((p, i) => d += (i ? 'L' : 'M') + p.join(','));
    g += `<path d="${d}" stroke="#cfe8f2" stroke-width="1.2" opacity=".6" fill="none"/>` + pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="#fff"/>`).join('');
    g += `<path d="M0,880C150,860 300,890 600,860V1000H0Z" fill="#0b0a14"/>`;
  }
  // soft vignette + ground shadow
  g += `<radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient><rect width="600" height="1000" fill="url(#vig)"/>`;
  return g;
}

/* ---------- full render ---------- */
function renderFigure(S) {
  const G = faceGeo(S), B = bodyGeo(S), H = hairStyle(S), uid = '';
  const ink = S.inkW, sk = S.skin, skSh = mix(sk, '#5a2c40', .32), skHi = hiC(sk, .25), hc = S.hairColor, hcD = shadeC(hc, .35), hcH = hiC(hc, .5);
  const hs = B.hs;
  const headT = `translate(0,0) rotate(${f(S.tilt)} 0 ${f(B.yN)}) scale(${f(hs)})`;
  const hairT = `scale(${f((S.faceW * .96 + .04) * .93)},1)`;
  const hairFill = 'url(#hairG)', hairFillD = 'url(#hairGD)';
  const hstroke = `stroke="${INK}" stroke-width="${f(ink * 1.05)}" stroke-linejoin="round"`;
  const lockSet = (arr, fill, hi = true) => arr.map(l => `<path d="${l.d}" fill="${fill}" ${hstroke}/>` + l.s.map(s => `<path d="${s}" fill="none" stroke="${hcD}" stroke-width="1.4" opacity=".6"/>`).join('') + (hi && l.h ? `<path d="${l.h}" fill="none" stroke="${hcH}" stroke-width="${f(l.hw)}" stroke-linecap="round" opacity=".8"/>` : '')).join('');
  const locBands = arr => H.locBands ? arr.map(l => { let s = ''; for (let i = 2; i < l.c.length - 1; i += 2) { const c = l.c[i], n = l.N[i], w = l.W[i]; s += `<path d="M${f(c[0] - n[0] * w)},${f(c[1] - n[1] * w)}Q${f(c[0] + 2)},${f(c[1] + 3)} ${f(c[0] + n[0] * w)},${f(c[1] + n[1] * w)}" stroke="${INK}" stroke-width="1" opacity=".5" fill="none"/>`; } return s; }).join('') : '';
  const iris = (id, c) => `<radialGradient id="${id}" cx=".5" cy=".62" r=".6"><stop offset="0" stop-color="${hiC(c, .6)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${shadeC(c, .55)}"/></radialGradient>`;
  const t2 = S.ombre ? S.hairColor2 : shadeC(hc, .22);
  let defs = `<defs>${iris('irisR', S.eyeColor)}${iris('irisL', S.hetero ? S.eyeColor2 : S.eyeColor)}
  <linearGradient id="hairG" gradientUnits="userSpaceOnUse" x1="0" y1="-60" x2="0" y2="300"><stop offset="0" stop-color="${hiC(hc, .12)}"/><stop offset=".3" stop-color="${hc}"/><stop offset=".65" stop-color="${mix(hc, t2, .5)}"/><stop offset="1" stop-color="${t2}"/></linearGradient>
  <linearGradient id="hairGD" gradientUnits="userSpaceOnUse" x1="0" y1="-60" x2="0" y2="300"><stop offset="0" stop-color="${hcD}"/><stop offset="1" stop-color="${shadeC(t2, .35)}"/></linearGradient>
  <radialGradient id="auraG"><stop offset="0" stop-color="${S.magic}" stop-opacity=".7"/><stop offset=".6" stop-color="${S.magic}" stop-opacity=".18"/><stop offset="1" stop-color="${S.magic}" stop-opacity="0"/></radialGradient>
  <pattern id="stub" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(15)"><circle cx="1.5" cy="1.5" r=".9" fill="${shadeC(S.beardColor, .2)}"/><circle cx="4" cy="3.6" r=".7" fill="${shadeC(S.beardColor, .2)}"/></pattern>
  <pattern id="stip" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".9" fill="${hcD}"/><circle cx="3" cy="3" r=".7" fill="${hcH}" opacity=".6"/></pattern>
  <pattern id="jeans" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="${S.cBottom}"/><rect width="2" height="6" fill="#fff" opacity=".1"/></pattern>
  <pattern id="denim" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="${S.cJacket}"/><rect width="2" height="6" fill="#fff" opacity=".12"/></pattern>
  <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
  <filter id="glowS" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
  <filter id="soft2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4"/></filter>
  <clipPath id="faceClip"><path d="${G.d}"/></clipPath></defs>`;
  // painted limb: base, soft core shadow on the side away from the light, soft highlight, then a tinted contour
  const skLine = mix(shadeC(sk, .6), INK, .35);
  const limbShade = (lm, s) => `<path d="${s > 0 ? lm.sh : lm.lit}" fill="${skSh}" opacity=".7" filter="url(#soft2)"/><path d="${s > 0 ? lm.lit : lm.sh}" fill="${skHi}" opacity=".28" filter="url(#soft2)" transform="translate(${s > 0 ? 3 : -3},0)"/><path d="${s > 0 ? lm.outer : lm.inner}" fill="none" stroke="${mix(sk, '#ff8a5c', .35)}" stroke-width="5" opacity=".35" filter="url(#soft2)"/>`;
  const skinLimb = (lm, s, id) => `<clipPath id="${id}"><path d="${lm.d}"/></clipPath><path d="${lm.d}" fill="${sk}"/><g clip-path="url(#${id})"><path d="${s > 0 ? lm.sh : lm.lit}" fill="${skSh}" opacity=".7" filter="url(#soft2)"/><path d="${s > 0 ? lm.lit : lm.sh}" fill="${skHi}" opacity=".28" filter="url(#soft2)" transform="translate(${s > 0 ? 3 : -3},0)"/><path d="${s > 0 ? lm.outer : lm.inner}" fill="none" stroke="${mix(sk, '#ff8a5c', .35)}" stroke-width="5" opacity=".35" filter="url(#soft2)"/></g><path d="${lm.d}" fill="none" stroke="${skLine}" stroke-width="${f(ink * 1.05)}" stroke-linejoin="round"/>`;
  const top = topSvg(S, B, uid), jac = jacketSvg(S, B, uid), bot = bottomsSvg(S, B, uid), arm = armorSvg(S, B, uid);
  let out = defs;
  out += `<g class="aura">${auraBack(S, B)}</g>`;
  out += `<ellipse cx="0" cy="${f(B.ySole + 70)}" rx="${f(B.hw * 1.8)}" ry="30" fill="#000" opacity=".25"/>`;
  out += arm.back + jac.back + quiverSvg(S, B);
  // back hair, halo-like back items
  let hb = headwearSvg(S, 'back') + `<g transform="${hairT}">`;
  if (H.backCloud) hb += `<path d="${H.backCloud}" fill="${hairFillD}" ${hstroke}/>` + H.lines.map(l => `<path d="${l}" fill="none" stroke="${hcH}" stroke-width="1.5" opacity=".45"/>`).join('');
  hb += lockSet(H.back, hairFillD, false) + locBands(H.back);
  if (H.buns) for (const [x, y, r] of H.buns) hb += `<circle cx="${x}" cy="${y}" r="${f(r)}" fill="${hairFill}" ${hstroke}/><path d="M${x - r * .5},${y - r * .5}a${f(r * .7)},${f(r * .7)} 0 0,1 ${f(r * .7)},-${f(r * .2)}" stroke="${hcH}" stroke-width="3" fill="none" opacity=".8"/>`;
  if (H.tie) hb += `<ellipse cx="${H.tie[0] + 4}" cy="${H.tie[1] - 2}" rx="9" ry="13" fill="${S.cTrim}" ${hstroke} transform="rotate(-30 ${H.tie[0]} ${H.tie[1]})"/>`;
  out += `<g transform="${headT}">${hb}</g></g>`.replace('</g></g>', '</g></g>');
  // body
  let bd = '';
  // the whole body as one silhouette, painted in layers: base, core shadows, highlights, warm bounce, rim, contour
  const BO = bodyOutline(B, S), mu = S.muscle;
  let sh = '';
  for (const s of [1, -1]) { const pt = BO.parts[s]; sh += `<g transform="scale(${s},1)">${limbShade(pt.leg, s)}${limbShade(pt.arm, s)}</g>`; }
  sh += torsoShade(S, B, skSh, skHi);
  if (S.rim > 0) sh += `<linearGradient id="rimB" gradientUnits="userSpaceOnUse" x1="${f(B.sw * .3)}" y1="0" x2="${f(B.sw + 40)}" y2="0"><stop offset="0" stop-color="${S.rimColor}" stop-opacity="0"/><stop offset="1" stop-color="${S.rimColor}"/></linearGradient><path d="${BO.d}" fill="none" stroke="url(#rimB)" stroke-width="${f(4 + 7 * S.rim)}" opacity=".55" filter="url(#soft2)" transform="translate(-3,0)"/>`;
  bd += `<clipPath id="bodyC"><path d="${BO.d}"/></clipPath><path d="${BO.d}" fill="${sk}"/><g clip-path="url(#bodyC)">${sh}</g><path d="${BO.d}" fill="none" stroke="${skLine}" stroke-width="${f(ink * 1.05)}" stroke-linejoin="round"/>`;
  // joints and small landmarks
  for (const s of [1, -1]) { const { leg, Bs } = BO.parts[s], K = Bs.K, ki = Math.round(leg.c.length * .47), kc = leg.c[ki], kw = leg.W[ki];
    bd += `<g transform="scale(${s},1)" fill="none" stroke="${skLine}" stroke-linecap="round" opacity=".5"><path d="M${f(kc[0] - kw * .5)},${f(kc[1] - 10)}q${f(kw * .5)},14 ${f(kw)},0" stroke-width="1.3"/><path d="M${f(kc[0] - kw * .4)},${f(kc[1] + 16)}q${f(kw * .4)},7 ${f(kw * .8)},0" stroke-width="1"/><path d="M${f(leg.Lp[Math.round(leg.Lp.length * .62)][0] + 4)},${f(leg.Lp[Math.round(leg.Lp.length * .62)][1])}q6,30 2,60" stroke-width="1" opacity=".6"/></g>`; }
  bd += baseLayerSvg(S, B, BO);
  bd += bot.legs + arm.legs;
  for (const s of [1, -1]) bd += footSvg(B, S, s, S.shoes, S.cShoes, ink);
  // skin anatomy (seen when not covered)
  bd += `<path d="M${f(-B.nw - 8)},${f(B.yN + 14)}Q${f(-B.cw * .4)},${f(B.yN + 6)} ${f(-B.cw * .7)},${f(B.yN + 18)}M${f(B.nw + 8)},${f(B.yN + 14)}Q${f(B.cw * .4)},${f(B.yN + 6)} ${f(B.cw * .7)},${f(B.yN + 18)}" stroke="${INK}" stroke-width="1.4" fill="none" opacity=".45"/>`;
  if (S.bust > .3) bd += `<path d="M${f(-B.cw * .85)},${f(B.yC + 10 + S.bust * 10)}C${f(-B.cw * .6)},${f(B.yC + 40 + S.bust * 20)} ${f(-B.cw * .2)},${f(B.yC + 40 + S.bust * 20)} -6,${f(B.yC + 14 + S.bust * 8)}M${f(B.cw * .85)},${f(B.yC + 10 + S.bust * 10)}C${f(B.cw * .6)},${f(B.yC + 40 + S.bust * 20)} ${f(B.cw * .2)},${f(B.yC + 40 + S.bust * 20)} 6,${f(B.yC + 14 + S.bust * 8)}" stroke="${INK}" stroke-width="1.6" fill="none" opacity=".55"/>`;
  else if (mu > .3) bd += `<path d="M${f(-B.cw * .8)},${f(B.yC + 10)}C${f(-B.cw * .5)},${f(B.yC + 34)} -12,${f(B.yC + 30)} 0,${f(B.yC + 6)}C12,${f(B.yC + 30)} ${f(B.cw * .5)},${f(B.yC + 34)} ${f(B.cw * .8)},${f(B.yC + 10)}" stroke="${INK}" stroke-width="1.5" fill="none" opacity="${f(.25 + mu * .3)}"/>`;
  if (mu > .45) bd += `<path d="M0,${f(B.yC + 50)}V${f(B.yW + 20)}M${f(-B.ww * .45)},${f(B.yC + 110)}Q0,${f(B.yC + 118)} ${f(B.ww * .45)},${f(B.yC + 110)}M${f(-B.ww * .5)},${f(B.yC + 166)}Q0,${f(B.yC + 174)} ${f(B.ww * .5)},${f(B.yC + 166)}" stroke="${INK}" stroke-width="1.3" fill="none" opacity="${f((mu - .45) * .9)}"/>`;
  bd += `<circle cx="0" cy="${f(B.yW + 30)}" r="3" fill="${skSh}"/>`;
  // neck
  const chinY = B.chinY, nw = B.nw;
  const neck = `M${f(-nw)},${f(chinY - 70)}C${f(-nw)},${f(chinY + 10)} ${f(-nw - 2)},${f(B.yN - 10)} ${f(-nw - 10)},${f(B.yN + 8)}L${f(nw + 10)},${f(B.yN + 8)}C${f(nw + 2)},${f(B.yN - 10)} ${f(nw)},${f(chinY + 10)} ${f(nw)},${f(chinY - 70)}Z`;
  bd += top.back;
  bd += `<path d="${neck}" fill="${sk}" stroke="${INK}" stroke-width="${f(ink)}"/><clipPath id="nkc"><path d="${neck}"/></clipPath><g clip-path="url(#nkc)"><ellipse cx="${f(4 + S.tilt * 2)}" cy="${f(chinY - 2)}" rx="${f(nw + 24)}" ry="34" fill="${skSh}" opacity=".8" filter="url(#soft2)"/><rect x="${f(nw * .35)}" y="${f(chinY - 80)}" width="${f(nw)}" height="200" fill="${skSh}" opacity=".3" filter="url(#soft)"/></g>`;
  bd += `<g fill="none" stroke="${skLine}" stroke-linecap="round" opacity=".38"><path d="M${f(-nw * .9)},${f(chinY - 20)}C${f(-nw * .6)},${f(chinY + 20)} ${f(-nw * .3)},${f(B.yN - 14)} -5,${f(B.yN + 2)}" stroke-width="1.2"/><path d="M${f(nw * .9)},${f(chinY - 20)}C${f(nw * .6)},${f(chinY + 20)} ${f(nw * .3)},${f(B.yN - 14)} 5,${f(B.yN + 2)}" stroke-width="1.2"/></g><path d="M-2,${f(B.yN - 2)}q2,5 5,0" fill="none" stroke="${skLine}" stroke-width="1" opacity=".4"/>`;
  if (S.adam) bd += `<path d="M-6,${f(chinY + (B.yN - chinY) * .35)}q6,-5 12,0q-6,7 -12,0z" fill="${skHi}" opacity=".5"/><path d="M-6,${f(chinY + (B.yN - chinY) * .35 + 2)}q6,6 12,0" fill="none" stroke="${skLine}" stroke-width="1" opacity=".5"/>`;
  bd += bodyMarks(S, B);
  bd += bot.g + top.g + jac.g + arm.body + beltSvg(S, B) + necklaceSvg(S, B);
  // arms (each side): skin, sleeves, armor, hands, held items
  for (const [s, idx] of [[1, 0], [-1, 1]]) {
    const armLm = limb(sideB(B, s).armPts, B.armW, { cap: .55 });
    // the arm again on top of torso clothing: same paint, contour only along its edges, so no seam shows at the shoulder
    const inn = armLm.Lp.slice(Math.round(armLm.Lp.length * .22));
    let a = `<g transform="scale(${s},1)"><clipPath id="clA${s}"><path d="${armLm.d}"/></clipPath><path d="${armLm.d}" fill="${sk}"/><g clip-path="url(#clA${s})">${limbShade(armLm, s)}</g><path d="${armLm.outer}" fill="none" stroke="${skLine}" stroke-width="${f(ink * 1.05)}" stroke-linecap="round"/><path d="${smoothOpen(inn)}" fill="none" stroke="${skLine}" stroke-width="${f(ink * 1.05)}" stroke-linecap="round"/>`;
    const elb = armLm.c[Math.round(armLm.c.length * .5)];
    a += `<path d="M${f(elb[0] - 6)},${f(elb[1] - 6)}q6,6 2,14" stroke="${INK}" stroke-width="1.3" fill="none" opacity=".45"/>`;
    a += top.arms[idx] + jac.arms[idx] + arm.arms[idx] + '</g>';
    const heldK = s > 0 ? S.handR : S.handL;
    const fist = heldK !== 'none' && heldK !== 'shield';
    if (s < 0 && S.handL === 'bow') a += heldSvg(S, B, s, heldK);
    a += handSvg(B, S, s, sk, ink, fist);
    if (!(s < 0 && S.handL === 'bow')) a += heldSvg(S, B, s, heldK);
    bd += a;
  }
  if (S.handL === 'shield') bd += shieldSvg(S, B);
  out += `<g class="breathe">${bd}`;
  if (H.sh.length || H.braids) { let sh = `<g transform="${hairT}">${lockSet(H.sh, hairFill)}${locBands(H.sh)}`; if (H.braids) for (const [x0, y0, x1, y1] of H.braids) sh += braidSvg([x0, y0], [x1, y1], 34, hc, ink, S.cTrim, true); out += `<g transform="${headT}">${sh}</g></g>`; }
  out += '</g>';
  // head
  let hd = '';
  const earsOver = S.ears === 'long' || S.ears === 'fins';
  if (!earsOver) hd += earSvg(S, G);
  hd += `<path d="${G.d}" fill="${sk}" stroke="${INK}" stroke-width="${f(ink * 1.15)}" stroke-linejoin="round"/>`;
  let fs = '';
  const shd = `M${f(G.hw * .5)},-150C${f(G.hw * .8)},-90 ${f(G.hw * .68)},-30 ${f(G.hw * .72)},20C${f(G.hw * .76)},70 ${f(G.hw * .42)},110 ${f(G.hw * .1)},170L${f(G.hw * 1.4)},170L${f(G.hw * 1.4)},-150Z`;
  fs += `<path d="${shd}" fill="${skSh}" opacity=".5" filter="url(#soft)"/>`;
  fs += `<ellipse cx="14" cy="${f(150 + G.cl)}" rx="${f(G.hw * .95)}" ry="40" fill="${skSh}" opacity=".35" filter="url(#soft)"/>`;
  // planes of the face: under the cheekbones, temples, along the jaw, chin highlight
  for (const s of [-1, 1]) {
    fs += `<ellipse cx="${f(s * G.hw * .74)}" cy="58" rx="20" ry="36" fill="${skSh}" opacity="${s > 0 ? .4 : .2}" filter="url(#soft2)" transform="rotate(${s * -18} ${f(s * G.hw * .74)} 58)"/>`;
    fs += `<ellipse cx="${f(s * G.hw * .88)}" cy="-56" rx="16" ry="36" fill="${skSh}" opacity="${s > 0 ? .3 : .14}" filter="url(#soft2)"/>`;
    fs += `<path d="M${f(s * G.hw * G.jw)},${f(80 + G.cl * .5)}Q${f(s * G.hw * G.cw * 1.4)},${f(116 + G.cl)} 0,${f(124 + G.cl)}" fill="none" stroke="${skSh}" stroke-width="10" opacity="${s > 0 ? .35 : .18}" filter="url(#soft2)"/>`;
  }
  fs += `<ellipse cx="-4" cy="${f(112 + G.cl)}" rx="12" ry="6" fill="#fff" opacity=".14" filter="url(#soft2)"/><ellipse cx="${f(-G.hw * .5)}" cy="26" rx="18" ry="10" fill="#fff" opacity=".12" filter="url(#soft2)"/>`;
  for (const s of [-1, 1]) fs += `<ellipse cx="${f(s * 39 * S.eyeSpace)}" cy="${f(S.eyeY - 4)}" rx="25" ry="15" fill="${skSh}" opacity=".15"/>`;
  fs += `<ellipse cx="${f(-G.hw * .4)}" cy="-74" rx="26" ry="14" fill="#fff" opacity=".2" filter="url(#soft)"/><ellipse cx="${f(-39 * S.eyeSpace - 8)}" cy="30" rx="14" ry="7" fill="#fff" opacity=".18" filter="url(#soft)"/><path d="M-6,4C-5,20 -6,34 -9,44" stroke="#fff" stroke-width="4" opacity=".14" filter="url(#soft2)" fill="none" stroke-linecap="round"/>`;
  fs += `<ellipse cx="${f(-39 * S.eyeSpace - 4)}" cy="40" rx="20" ry="10" fill="#ff7a8a" opacity="${f(S.blush * .45)}" filter="url(#soft)"/><ellipse cx="${f(39 * S.eyeSpace + 4)}" cy="40" rx="20" ry="10" fill="#ff7a8a" opacity="${f(S.blush * .45)}" filter="url(#soft)"/>`;
  fs += marksSvg(Object.assign({}, S, { blush: 0 }), G);
  fs += `<g transform="translate(6,10) ${hairT}" opacity=".4">${H.cap ? `<path d="${H.cap}" fill="${skSh}"/>` : ''}${H.front.map(l => `<path d="${l.d}" fill="${skSh}"/>`).join('')}</g>`;
  if (S.rim > 0) fs += `<linearGradient id="rimG" gradientUnits="userSpaceOnUse" x1="${f(-G.hw)}" y1="-60" x2="${f(-G.hw * .25)}" y2="40"><stop offset="0" stop-color="${S.rimColor}"/><stop offset="1" stop-color="${S.rimColor}" stop-opacity="0"/></linearGradient><path d="${G.d}" fill="none" stroke="url(#rimG)" stroke-width="${f(3 + 6 * S.rim)}" opacity=".8" transform="translate(5,1)"/>`;
  hd += `<g clip-path="url(#faceClip)">${fs}</g>` + scarSvg(S, G);
  const es = 39 * S.eyeSpace;
  for (const s of [1, -1]) hd += `<g transform="translate(${f(s * es)},${f(S.eyeY)}) scale(${s},1) rotate(${f(-S.eyeTilt)})">${eyeSvg(S, s, 'ec' + (s > 0 ? 'R' : 'L'))}</g>`;
  for (const s of [1, -1]) hd += `<g transform="scale(${s},1)">${browSvg(S)}</g>`;
  hd += noseSvg(S) + beardSvg(S, G, 'full') + mouthSvg(S, G) + beardSvg(S, G, 'must');
  if (S.pierceBrow) hd += `<path d="M${f(es + 10)},${f(-34 + S.browY)}a5,5 0 1,1 6,8" fill="none" stroke="${S.metal}" stroke-width="2.2"/>`;
  hd += maskSvg(S, G);
  if (earsOver) hd += earSvg(S, G);
  let hf = `<g transform="${hairT}">`;
  if (H.cap) hf += `<path d="${H.cap}" fill="${H.capDark ? hairFillD : hairFill}" ${hstroke} opacity="${H.capOp}"/>` + (H.stipple ? `<path d="${H.cap}" fill="url(#stip)" opacity=".7"/>` : '');
  if (H.cap && !H.stipple) hf += `<path d="M-54,-118C-30,-142 30,-146 58,-124" fill="none" stroke="${hcH}" stroke-width="6" stroke-linecap="round" opacity=".55"/>`;
  if (H.cap && !H.stipple && !H.sleek) for (let i = -4; i <= 4; i++) hf += `<path d="M${i * 18},${f(-88 + (i / 4) ** 2 * 30)}C${i * 20},-118 ${i * 13},-138 ${i * 5},-148" fill="none" stroke="${hcH}" stroke-width="1.3" opacity=".35"/>`;
  if (H.sleek) for (let i = -3; i <= 3; i++) hf += `<path d="M${i * 22},${-90 + Math.abs(i) * 4}C${i * 24},-120 ${i * 14},-140 ${i * 4},-150" fill="none" stroke="${hcD}" stroke-width="1.5" opacity=".7"/>`;
  if (H.part) hf += `<path d="M0,-146L1,-112" stroke="${INK}" stroke-width="1.8"/>`;
  if (H.rows) for (let i = -4; i <= 4; i++) { const x0 = i * 19, y0 = -88 + (x0 / 90) ** 2 * 36; hf += `<path d="M${x0},${f(y0)}C${f(x0 * 1.05)},-120 ${f(x0 * .7)},-138 ${f(x0 * .4)},-150" fill="none" stroke="${hcD}" stroke-width="5" stroke-dasharray="5 3"/>`; }
  hf += lockSet(H.front, hairFill) + locBands(H.front);
  if (H.cap && !H.stipple) hf += `<clipPath id="capC"><path d="${H.cap}"/></clipPath><g clip-path="url(#capC)"><path d="M-80,-96C-40,-126 40,-128 84,-100" fill="none" stroke="${hiC(hc, .7)}" stroke-width="14" opacity=".4" filter="url(#soft2)"/></g>`;
  for (const [x, y, r] of H.coils) hf += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${hairFill}" ${hstroke}/><path d="M${f(x - r * .5)},${f(y + r * .1)}a${f(r * .45)},${f(r * .45)} 0 1,1 ${f(r * .7)},${f(r * .35)}" fill="none" stroke="${hcD}" stroke-width="1.6"/><path d="M${f(x - r * .55)},${f(y - r * .35)}a${f(r * .6)},${f(r * .6)} 0 0,1 ${f(r * .5)},-${f(r * .3)}" fill="none" stroke="${hcH}" stroke-width="2" opacity=".8"/>`;
  if (H.knot) { const [x, y, r] = H.knot; hf += `<circle cx="${x}" cy="${f(y)}" r="${f(r)}" fill="${hairFill}" ${hstroke}/><rect x="${x - r * .9}" y="${f(y + r * .55)}" width="${f(r * 1.8)}" height="7" rx="3" fill="${S.cTrim}" ${hstroke}/>`; }
  hf += '</g>';
  hd += hf + headwearSvg2(S) + glassesSvg(S);
  out += `<g transform="${headT}" class="headbob">${hd}</g>`;
  out += `<g class="aura">${auraFront(S, B)}</g>`;
  return { svg: tintLines(out), B };
}
// soft form shadows and anatomy on the torso
function torsoShade(S, B, skSh, skHi) {
  const { nw, yN, yS, yA, yC, yW, yH, yX, sw, cw, ww, hw } = B, bu = S.bust, mu = S.muscle;
  let g = '';
  g += `<path d="M${f(cw * .35)},${f(yN)}C${f(cw * .75)},${f(yC)} ${f(ww * .5)},${f(yW)} ${f(hw * .55)},${f(yX + 30)}L${f(sw + 90)},${f(yX + 30)}L${f(sw + 90)},${f(yN - 30)}Z" fill="${skSh}" opacity=".55" filter="url(#soft)"/>`;
  g += `<ellipse cx="4" cy="${f(yN + 16)}" rx="${f(nw + 30)}" ry="20" fill="${skSh}" opacity=".5" filter="url(#soft2)"/>`;
  g += `<ellipse cx="${f(-cw * .45)}" cy="${f(yA + 10)}" rx="${f(cw * .35)}" ry="46" fill="${skHi}" opacity=".3" filter="url(#soft)"/>`;
  g += `<ellipse cx="${f(-ww * .45)}" cy="${f(yW + 40)}" rx="${f(ww * .35)}" ry="70" fill="${skHi}" opacity=".18" filter="url(#soft)"/>`;
  // under the chest
  const cy = yC + 12 + bu * 18;
  g += `<path d="M${f(-cw * .9)},${f(cy - 6)}C${f(-cw * .55)},${f(cy + 26 + bu * 14)} ${f(-cw * .15)},${f(cy + 24 + bu * 14)} 0,${f(cy)}C${f(cw * .15)},${f(cy + 24 + bu * 14)} ${f(cw * .55)},${f(cy + 26 + bu * 14)} ${f(cw * .9)},${f(cy - 6)}" fill="none" stroke="${skSh}" stroke-width="${f(10 + bu * 8)}" opacity=".45" filter="url(#soft2)"/>`;
  // ribcage edge, waist, hip bones, navel
  g += `<path d="M${f(-cw * .55)},${f(yC + 70)}Q0,${f(yC + 40 + mu * 6)} ${f(cw * .55)},${f(yC + 70)}" fill="none" stroke="${skSh}" stroke-width="12" opacity="${f(.12 + mu * .15)}" filter="url(#soft2)"/>`;
  for (const s of [-1, 1]) g += `<path d="M${f(s * ww * .95)},${f(yW + 30)}C${f(s * hw * .75)},${f(yH + 10)} ${f(s * hw * .45)},${f(yX - 40)} ${f(s * 16)},${f(yX + 4)}" fill="none" stroke="${skSh}" stroke-width="7" opacity="${f(.15 + mu * .25)}" filter="url(#soft2)"/>`;
  g += `<path d="M0,${f(yW + 22)}q-4,8 0,14q4,-6 0,-14z" fill="${skSh}" opacity=".7"/>`;
  return g;
}
// what a hero wears under everything: fitted athletic shorts and, if chosen, a sports top
function baseLayerSvg(S, B, BO) {
  if (!S.baseShorts && !S.baseTop && (S.age ?? 18) >= 18) return '';
  const col = S.cBase || '#4a4550', ink = S.inkW, { yW, yX, yA, yC, nw, cw, yN } = B, hemY = yX + 40;
  let g = `<g clip-path="url(#bodyC)"><path d="M-900,${f(yW + 34)}Q0,${f(yW + 26)} 900,${f(yW + 34)}V${f(hemY)}H-900Z" fill="${col}"/>`;
  g += `<path d="M-900,${f(yW + 34)}Q0,${f(yW + 26)} 900,${f(yW + 34)}" fill="none" stroke="${shadeC(col, .45)}" stroke-width="10"/><path d="M-900,${f(hemY - 2)}H900" stroke="${shadeC(col, .5)}" stroke-width="${f(ink * 1.2)}"/>`;
  g += `<path d="M-14,${f(yX + 4)}Q0,${f(yX + 16)} 14,${f(yX + 4)}" fill="none" stroke="${shadeC(col, .5)}" stroke-width="1.6"/><path d="M-30,${f(yX + 8)}L-60,${f(hemY - 4)}M30,${f(yX + 8)}L60,${f(hemY - 4)}" stroke="${shadeC(col, .4)}" stroke-width="1.2" opacity=".6"/>`;
  g += `<path d="M0,${f(yW + 40)}V${f(yX + 10)}" stroke="${shadeC(col, .35)}" stroke-width="1.4" opacity=".7"/><path d="M${f(B.hw * .2)},${f(yW + 40)}C${f(B.hw * .6)},${f(yX - 40)} ${f(B.hw)},${f(yX)} ${f(B.hw + 60)},${f(hemY)}L900,${f(hemY)}L900,${f(yW)}Z" fill="#2a1648" opacity=".22" filter="url(#soft2)"/></g>`;
  const minor = (S.age ?? 18) < 18, top = S.baseTop || (minor && S.frame !== 'masc');
  if (!S.baseShorts && !minor) g = '';
  if (top) {
    const by = yC + 30 + S.bust * 14, sc = yA - 4 - S.bust * 4;
    g += `<clipPath id="tsoC"><path d="${torsoPath(B, 0, { bust: S.bust })}"/></clipPath><g clip-path="url(#tsoC)"><path d="M-900,${f(sc - 26)}L${f(-cw * .62)},${f(sc - 26)}C${f(-cw * .45)},${f(sc + 26)} ${f(cw * .45)},${f(sc + 26)} ${f(cw * .62)},${f(sc - 26)}L900,${f(sc - 26)}V${f(by)}Q0,${f(by + 8)} -900,${f(by)}Z" fill="${col}" stroke="${shadeC(col, .5)}" stroke-width="${f(ink)}"/><path d="M-900,${f(by - 10)}Q0,${f(by - 2)} 900,${f(by - 10)}" stroke="${shadeC(col, .45)}" stroke-width="8" fill="none"/><path d="M${f(cw * .2)},${f(sc)}C${f(cw * .7)},${f(yC)} ${f(cw * .9)},${f(by - 30)} ${f(cw + 30)},${f(by)}L900,${f(by)}L900,${f(sc - 40)}Z" fill="#2a1648" opacity=".22" filter="url(#soft2)"/></g>`;
    for (const s of [-1, 1]) g += `<path d="M${f(s * (nw + 12))},${f(yN + 6)}C${f(s * (nw + 22))},${f(yN + 40)} ${f(s * cw * .62)},${f(sc - 50)} ${f(s * cw * .66)},${f(sc - 20)}" fill="none" stroke="${shadeC(col, .5)}" stroke-width="${f(14 + ink)}" stroke-linecap="round"/><path d="M${f(s * (nw + 12))},${f(yN + 6)}C${f(s * (nw + 22))},${f(yN + 40)} ${f(s * cw * .62)},${f(sc - 50)} ${f(s * cw * .66)},${f(sc - 20)}" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="round"/>`;
  }
  return g;
}
// recolour black contours into a darker shade of whatever they outline, like painted line art
function tintLines(svg) {
  const cache = {};
  return svg.replace(new RegExp('fill="(#[0-9a-fA-F]{6})"([^>]*?)stroke="' + INK + '"', 'g'), (m, c, mid) => `fill="${c}"${mid}stroke="${cache[c] || (cache[c] = mix(shadeC(c, .62), INK, .4))}"`);
}
// greek headwear on top of the shared set
function headwearSvg2(S) {
  const t = S.headwear, ink = S.inkW, m = S.metal, st = `stroke="${INK}" stroke-width="${f(ink * 1.1)}" stroke-linejoin="round"`;
  if (t === 'laurel' || t === 'olive') { const col = t === 'laurel' ? '#d8b45a' : '#7da34a'; let g = ''; for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const a = (195 + i * 15) * Math.PI / 180, x = s * Math.cos(a) * -92, y = -62 + Math.sin(a) * 34; g += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="12" ry="5" fill="${col}" stroke="${INK}" stroke-width="1.2" transform="rotate(${f(s * (i * 15 - 60))} ${f(x)} ${f(y)})"/>`; } return g; }
  if (t === 'flowers') { let g = `<path d="M-96,-70C-60,-100 60,-100 96,-70" stroke="#5f8a3a" stroke-width="5" fill="none"/>`; const cols = ['#ff9ac8', '#ffe08a', '#fff', '#c58aff']; for (let i = 0; i < 9; i++) { const x = -88 + i * 22, y = -72 - Math.sin(Math.PI * i / 8) * 22; g += `<g transform="translate(${x},${f(y)})">${[0, 72, 144, 216, 288].map(r => `<ellipse cx="0" cy="-6" rx="4.5" ry="7" fill="${cols[i % 4]}" stroke="${INK}" stroke-width="1" transform="rotate(${r})"/>`).join('')}<circle r="3.5" fill="#e9b949"/></g>`; } return g; }
  if (t === 'grapevine') { let g = `<path d="M-96,-68C-60,-100 60,-100 96,-68" stroke="#4f7a3a" stroke-width="6" fill="none"/>`; for (let i = 0; i < 7; i++) { const x = -80 + i * 27, y = -76 - Math.sin(Math.PI * i / 6) * 20; g += `<path d="M${x},${f(y)}q10,-14 22,-4q-8,12 -22,4z" fill="#7da34a" stroke="${INK}" stroke-width="1"/>`; } for (const s of [-1, 1]) g += `<g transform="translate(${s * 92},-40) scale(.7)">${symbolSvg('dionysus', '#7b4fc0', INK)}</g>`; return g; }
  if (t === 'helmet') return `<path d="M-104,-30C-112,-140 -60,-196 0,-196C60,-196 112,-140 104,-30L84,-30C84,-60 70,-80 40,-84H-40C-70,-80 -84,-60 -84,-30Z" fill="${m}" ${st}/><path d="M-8,-196C-4,-260 60,-280 120,-250C80,-230 40,-220 20,-190Z" fill="${S.cTrim}" ${st}/>${[0, 1, 2, 3, 4].map(i => `<path d="M${-4 + i * 22},${-196 - i * 10}l14,-30" stroke="${shadeC(S.cTrim, .35)}" stroke-width="2"/>`).join('')}<path d="M-80,-120C-40,-170 40,-170 80,-120" stroke="#fff" stroke-width="5" opacity=".4" fill="none"/>`;
  if (t === 'diadem') return `<path d="M-90,-80C-50,-104 50,-104 90,-80L80,-70C40,-90 -40,-90 -80,-70Z" fill="${m}" ${st}/><path d="M0,-118l12,18l-12,12l-12,-12z" fill="${S.houseColor}" ${st}/>`;
  if (t === 'moon') return `<path d="M-90,-78C-50,-98 50,-98 90,-78" fill="none" stroke="${INK}" stroke-width="7"/><path d="M-90,-78C-50,-98 50,-98 90,-78" fill="none" stroke="#e8eefc" stroke-width="4"/><g transform="translate(0,-104) scale(.7)">${symbolSvg('artemis', '#e8eefc', INK)}</g>`;
  if (t === 'goggles') return `<path d="M-98,-84C-60,-100 60,-100 98,-84" fill="none" stroke="${INK}" stroke-width="12"/><path d="M-98,-84C-60,-100 60,-100 98,-84" fill="none" stroke="#4b3022" stroke-width="8"/>${[-38, 38].map(x => `<circle cx="${x}" cy="-94" r="24" fill="${m}" ${st}/><circle cx="${x}" cy="-94" r="16" fill="#9fd8e8" ${st}/><path d="M${x - 8},-102l8,-4" stroke="#fff" stroke-width="3"/>`).join('')}`;
  return headwearSvg(S, 'front');
}
