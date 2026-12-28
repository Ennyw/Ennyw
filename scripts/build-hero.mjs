// Builds the animated centrepiece of the profile README: a cloud of dots that spells ELLIOT, then turns
// into one 3D object per project, each doing its job: the monster chews, the padlock locks. Plain SVG and CSS, no scripts, so GitHub will play it.
//
//   node scripts/build-hero.mjs     writes assets/hero-light.svg and assets/hero-dark.svg
//
// Every shape is sampled into the same number of evenly spread points. Each dot carries its position and
// brightness for every pose, and one shared set of keyframes walks all of them through the scenes. The last
// ACCENT dots carry a second colour, for the parts that matter: teeth, labels, handles, liquid.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
const DOTS = 1100, ACCENT = 300, W = 860, H = 500, CX = 430, CY = 196;
const SCENE = 3.6, MORPH = 1.1;                        // seconds per scene, and how much of it is the change
const YAW = [-30, 0, 30], PITCH = 16;

let seed = 7;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const mix = (a, b, t) => a + (b - a) * t;

// Points along the twelve edges of a box, so solid things read as solid.
const EDGES = .34;
const boxEdge = (x, y, z, w, h, d, b) => () => {
  let f = rnd() * (w + h + d), s = rnd() < .5 ? -1 : 1, q = rnd() < .5 ? -1 : 1, k = Math.SQRT1_2, u = rnd() - .5;
  if ((f -= w) < 0) return { p: [x + u * w, y + s * h / 2, z + q * d / 2], n: [0, s * k, q * k], b };
  if ((f -= h) < 0) return { p: [x + s * w / 2, y + u * h, z + q * d / 2], n: [s * k, 0, q * k], b };
  return { p: [x + s * w / 2, y + q * h / 2, z + u * d], n: [s * k, q * k, 0], b };
};

// ---- surfaces: each returns a random point {p, n, b}: position, outward normal, brightness ------------
const box = (x, y, z, w, h, d, b = 1) => ({
  area: 2 * (w * h + w * d + h * d), length: w + h + d, edge: boxEdge(x, y, z, w, h, d, Math.max(b, 1.1) * 1.3),
  pick() {
    const f = rnd() * (w * h + w * d + h * d), s = rnd() < .5 ? -1 : 1, u = rnd() - .5, v = rnd() - .5;
    if (f < w * h) return { p: [x + u * w, y + v * h, z + s * d / 2], n: [0, 0, s], b };
    if (f < w * h + w * d) return { p: [x + u * w, y + s * h / 2, z + v * d], n: [0, s, 0], b };
    return { p: [x + s * w / 2, y + u * h, z + v * d], n: [s, 0, 0], b };
  },
});
// A profile [[radius, y], ...] spun round the vertical axis.
const lathe = (profile, b = 1) => {
  const segs = profile.slice(1).map((q, i) => {
    const a = profile[i], len = Math.hypot(q[0] - a[0], q[1] - a[1]);
    return { a, q, len, area: Math.PI * (a[0] + q[0]) * len };
  });
  const area = segs.reduce((s, g) => s + g.area, 0);
  return {
    area,
    pick() {
      let f = rnd() * area, g = segs[0];
      for (g of segs) if ((f -= g.area) < 0) break;
      let t = rnd();
      const r0 = g.a[0], r1 = g.q[0];
      if (r0 !== r1) t = (Math.sqrt(r0 * r0 + t * (r1 * r1 - r0 * r0)) - r0) / (r1 - r0);
      const r = mix(r0, r1, t), y = mix(g.a[1], g.q[1], t), k = rnd() * 2 * Math.PI;
      const nr = (g.q[1] - g.a[1]) / g.len, ny = -(r1 - r0) / g.len;
      return { p: [r * Math.cos(k), y, r * Math.sin(k)], n: [nr * Math.cos(k), ny, nr * Math.sin(k)], b: typeof b === 'function' ? b(y) : b };
    },
  };
};
// A tube bent along an arc in the front plane.
const arc = (x, y, R, r, from, to, b = 1) => ({
  area: 2 * Math.PI * r * R * (to - from),
  pick() {
    const a = mix(from, to, rnd()), k = rnd() * 2 * Math.PI, m = R + r * Math.cos(k);
    return { p: [x + m * Math.cos(a), y + m * Math.sin(a), r * Math.sin(k)], n: [Math.cos(k) * Math.cos(a), Math.cos(k) * Math.sin(a), Math.sin(k)], b };
  },
});
// The letter O: a flat ring with depth.
const ring = (x, y, rx, ry, t, d) => ({
  area: 2 * Math.PI * (rx + ry - t) * t * 1.35,
  pick() {
    const k = rnd() * 2 * Math.PI, c = Math.cos(k), s = Math.sin(k);
    if (rnd() < .72) {
      const m = rnd() * t, f = rnd() < .8 ? 1 : -1;
      return { p: [x + (rx - m) * c, y + (ry - m) * s, f * d / 2], n: [0, 0, f], b: 1 };
    }
    const inner = rnd() < .5, m = inner ? t : 0, q = inner ? -1 : 1;
    return { p: [x + (rx - m) * c, y + (ry - m) * s, (rnd() - .5) * d], n: [q * c, q * s, 0], b: 1 };
  },
});

// A box with its corners rounded off by r. `hole` says which bits of the front to leave empty.
const pebble = (w, h, d, r, hole = () => false) => ({
  area: 2 * (w * h + w * d + h * d),
  pick() {
    for (;;) {
      const q = box(0, 0, 0, w, h, d).pick().p, c = [w, h, d].map((m, i) => Math.max(-m / 2 + r, Math.min(m / 2 - r, q[i])));
      const v = q.map((m, i) => m - c[i]), l = Math.hypot(...v), n = v.map(m => m / l), p = c.map((m, i) => m + n[i] * r);
      if (!(n[2] > .3 && hole(p[0], p[1]))) return { p, n, b: .95 };
    }
  },
});
// A horn: a tube that bends inwards and thins to a point.
const horn = (side, x, y, b) => ({
  area: 5200,
  pick() {
    const t = 1 - Math.sqrt(1 - rnd() * .97), a = t * 1.15, R = 74, m = 21 * (1 - t * .85), k = rnd() * 2 * Math.PI;
    const cx = x + 20 - R * (1 - Math.cos(a)) * .9 + 8 * Math.sin(a * 2), cy = y - R * Math.sin(a), nx = Math.cos(a) * Math.cos(k), ny = -Math.sin(a) * Math.cos(k) * .6;
    return { p: [side * (cx + nx * m), cy + ny * m, m * Math.sin(k)], n: [side * nx, ny, Math.sin(k)], b };
  },
});
// A sleepy eye: the lower part of a disc, with a gap for the pupil.
const eye = (x, y, r, z, b) => ({
  area: r * r * 5,
  pick() {
    for (;;) {
      const u = (rnd() * 2 - 1) * r, v = (rnd() * 2 - 1) * r;
      if (u * u + v * v < r * r && v > -r * .25 && u * u + (v - 1) ** 2 > (r * .42) ** 2) return { p: [x + u, y + v, z], n: [0, 0, 1], b };
    }
  },
});
const smooth = t => (t = Math.max(0, Math.min(1, t))) * t * (3 - 2 * t);

// ---- the objects (y points down) ----------------------------------------------------------------------
const word = () => {
  const h = 158, t = 33, d = 34, w = 92, gap = 27, y = 0, parts = [];
  let x = 0;
  const bar = (cx, cy, bw, bh) => parts.push(box(cx, cy, 0, bw, bh, d));
  const E = () => { bar(x + t / 2, y, t, h); for (const k of [-1, 0, 1]) bar(x + t + (w - t) / 2 - (k ? 0 : 5), k * (h - t) / 2, w - t - (k ? 0 : 10), t); x += w + gap; };
  const L = () => { bar(x + t / 2, y, t, h); bar(x + t + (w - t) / 2, (h - t) / 2, w - t, t); x += w + gap; };
  E(); L(); L();
  bar(x + t / 2, y, t, h); x += t + gap;
  parts.push(ring(x + 70, y, 70, h / 2 + 3, t, d)); x += 140 + gap - 6;
  bar(x + 54, -(h - t) / 2, 108, t); bar(x + 54, t / 2, t, h - t); x += 108;
  return { parts, shift: -x / 2, yaw: [-9, 0, 9], pitch: 5, edges: 0 };
};
const SHAPES = [
  { name: '', text: 'I build software and see it all the way through.', color: ['#c96442', '#e07a55'], make: word },
  { name: 'BloodRawr', text: 'The archive manager you\u2019ll never pay for', color: ['#d0142c', '#ff3b52'], accent: ['#4a3a34', '#fff3dc'], make: () => {
    const z = 66, mouth = (x, y) => Math.abs(x) < 96 && y > 4 && y < 88, eyes = (x, y) => Math.hypot(Math.abs(x) - 52, y + 40) < 34 && y > -52;
    const tooth = (x, y, h) => ({ ...box(x, y, z - 4, 27, h, 8, 1.8), length: 0 });
    const foot = x => { const p = pebble(54, 30, 70, 14); return { area: p.area, pick: () => { const q = p.pick(); q.p[0] += x; q.p[1] += 112; q.b = .8; return q; } }; };
    return { parts: [pebble(240, 214, 132, 44, (x, y) => mouth(x, y) || eyes(x, y)), foot(-54), foot(54)],
      accent: [horn(-1, 62, -90, 1.6), horn(1, 62, -90, 1.6), eye(-52, -40, 30, z, 1.8), eye(52, -40, 30, z, 1.8),
        ...[-66, -22, 22, 66].map(x => tooth(x, 20, 30)), ...[-44, 0, 44].map(x => tooth(x, 73, 28))],
      yaw: [-24, 0, 24], pitch: 8, down: 14, move: ([x, y, z], f) => [x, y - (f === 1 ? 27 : 0) * smooth((y - 34) / 24), z] };
  } },
  { name: 'DiskMind', text: 'Finds any file you can describe', color: ['#2f6fde', '#6ea8ff'], accent: ['#123a86', '#e4eeff'], make: () => ({ parts: [
    box(0, 0, 0, 244, 250, 20, .62), Object.assign(box(12, -82, 0, 130, 84, 27, 1.5), { tag: 'slide' }), Object.assign(box(44, -82, 0, 26, 56, 31, .25), { tag: 'slide' })],
    accent: [box(0, 62, 0, 184, 124, 25, 1.25)], move: ([x, y, z], f, tag) => [tag ? x - [0, 44, 0][f] : x, y, z] }) },
  { name: 'KC', text: 'Food-safety records that work with no signal', color: ['#0f8f7e', '#3fd0ba'], accent: ['#07584d', '#d6fff7'], make: () => {
    const top = box(0, -84, 0, 156, 104, 124, .9), low = box(0, 58, 0, 156, 172, 124, .9), edge = q => ({ area: q.length * 9, pick: q.edge });
    return { parts: [top, low], edges: 0, accent: [box(-56, -84, 70, 11, 58, 14, 2.6), box(-56, 24, 70, 11, 76, 14, 2.6), edge(top), edge(low)] };
  } },
  { name: 'Maitre', text: 'Answers reviews, holds the risky ones for you', color: ['#b67a08', '#ffc24d'], accent: ['#6e4700', '#fff1cf'], make: () => ({ parts: [
    lathe([[0, -92], [34, -89], [68, -77], [98, -55], [118, -25], [126, 12], [126, 32]])], accent: [
    lathe([[126, 44], [148, 48], [152, 62], [152, 74], [0, 74]], .85), Object.assign(lathe([[0, -128], [15, -126], [19, -116], [15, -106], [9, -104], [9, -92]], 1.8), { tag: 'button', area: 22000 })],
    move: ([x, y, z], f, tag) => [x, tag && f === 1 ? y + 13 : y, z] }) },
  { name: 'Gigsy', text: 'Locks the reward before the work starts', color: ['#1f8a4c', '#58d68d'], accent: ['#0c4f29', '#e0ffec'], make: () => ({ parts: [box(0, 48, 0, 208, 158, 62, .8)], accent: [
    Object.assign(arc(0, -30, 66, 15, Math.PI, 2 * Math.PI, 1.3), { tag: 'shackle' }), box(0, 34, 32, 34, 34, 8, 2.6), box(0, 66, 32, 15, 42, 8, 2.6)],
    // open when it arrives, shut by the time it faces you
    down: 8, move: ([x, y, z], f, tag) => [x, tag && f === 0 ? y - 34 : y, z] }) },
  { name: 'Compact Lab', text: 'Real compiler feedback for AI coding agents', color: ['#7a4fd6', '#b494ff'], accent: ['#4a1fae', '#efe6ff'], make: () => ({ parts: [
    lathe([[31, -132], [38, -132], [38, -120], [28, -118], [28, -50], [122, 92], [122, 106], [112, 116], [0, 116]], .75)],
    accent: [lathe([[77, 24], [122, 92], [122, 106], [112, 116], [0, 116]], 1.5), ...[[-26, 4, 11], [20, -26, 9], [2, -76, 8]].map(([x, y, r]) =>
      Object.assign(lathe([[0, y - r], [r * .8, y - r * .6], [r, y], [r * .8, y + r * .6], [0, y + r]], 2.4), { tag: 'bubble', at: x, area: 9000 }))],
    move: ([x, y, z], f, tag, at) => tag ? [x + at, y - f * 26 + 20, z] : [x, y, z] }) },
  { name: 'LovelaceLM', text: 'A language model that lives on a blockchain', color: ['#1d4ed8', '#7aa2ff'], accent: ['#0b2a86', '#e2ebff'], make: () => ({ parts: [-1, 1].map(k => Object.assign(box(k * 168, 0, 0, 112, 112, 112, .95), { tag: 'end', at: k })),
    accent: [box(0, 0, 0, 112, 112, 112, .95), box(-84, 0, 0, 58, 16, 16, 1.7), box(84, 0, 0, 58, 16, 16, 1.7)],
    yaw: [-26, 0, 26], pitch: 22, move: ([x, y, z], f, tag, k) => [tag && !f ? x + k * 34 : x, y, z] }) },
];

// Evenly spread points: of a few random candidates, keep the one furthest from those already placed.
// Sides that never face the viewer are skipped, so every dot counts.
function sample({ parts, shift = 0, edges = EDGES }, yaw, pitch, count) {
  const total = parts.reduce((s, p) => s + p.area, 0), pts = [];
  const ridged = parts.filter(p => p.edge), ridge = ridged.reduce((s, p) => s + p.length, 0);
  const seen = q => yaw.filter(y => pose(q, y, pitch).front).length >= 2;
  const draw = edge => {
    let list = edge ? ridged : parts, f = rnd() * (edge ? ridge : total), part = list[0];
    for (part of list) if ((f -= edge ? part.length : part.area) < 0) break;
    return Object.assign(edge ? part.edge() : part.pick(), { tag: part.tag, at: part.at });
  };
  while (pts.length < count) {
    let best = null, far = -1;
    for (let c = 0; c < 14; c++) {
      const q = draw(ridge && pts.length < count * edges);
      if (!seen(q)) continue;
      let near = 1e9;
      for (const o of pts) near = Math.min(near, (o.p[0] - q.p[0]) ** 2 + (o.p[1] - q.p[1]) ** 2 + (o.p[2] - q.p[2]) ** 2);
      if (near > far) { far = near; best = q; }
    }
    if (best) pts.push(best);
  }
  for (const q of pts) q.p[0] += shift;
  return pts;
}

const LIGHT = [-.42, -.58, .7];
function pose(q, yaw, pitch, p = q.p, down = 0) {
  const turn = ([x, y, z]) => {
    const a = yaw * Math.PI / 180, b = pitch * Math.PI / 180;
    const X = x * Math.cos(a) + z * Math.sin(a), Z = -x * Math.sin(a) + z * Math.cos(a);
    return [X, y * Math.cos(b) + Z * Math.sin(b), -y * Math.sin(b) + Z * Math.cos(b)];
  };
  const [x, y, z] = turn(p), n = turn(q.n), s = 1000 / (1000 - z);
  const lit = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
  const o = n[2] < 0 ? .04 : Math.min(1, (.4 + .85 * lit) * q.b * Math.min(1, .45 + n[2] * 3));
  return { x: Math.round(CX + x * s), y: Math.round(CY + down + y * s), o, front: n[2] > .02 };
}

function shuffle(a) {
  for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; }
  return a;
}
// Dots keep roughly their place round the centre from one shape to the next, so the cloud folds rather than scrambles.
function fold(pts) {
  if (pts.folded) return pts;
  pts.sort((a, b) => (a.p[0] + a.p[1] * .35) - (b.p[0] + b.p[1] * .35));
  for (let i = 0; i + 24 <= pts.length; i += 24) pts.splice(i, 24, ...shuffle(pts.slice(i, i + 24)));
  pts.folded = true;
  return pts;
}

const poses = [];                                      // [scene][frame][dot]
for (const s of SHAPES) {
  const m = s.make(), yaw = m.yaw || YAW, pitch = m.pitch ?? PITCH, move = m.move || (p => p);
  // Without parts of its own to pick out, a shape lends the accent dots a fair share of everything.
  let all = m.accent ? [sample(m, yaw, pitch, DOTS - ACCENT), sample({ ...m, parts: m.accent, edges: .2 }, yaw, pitch, ACCENT)] : [sample(m, yaw, pitch, DOTS)];
  if (all.length < 2) { shuffle(all[0]); all = [all[0].slice(ACCENT), all[0].slice(0, ACCENT)]; }
  poses.push(yaw.map((y, f) => all.flatMap(fold).map(q => pose(q, y, pitch, move(q.p, f, q.tag, q.at), m.down))));
}

const N = SHAPES.length, T = +(N * SCENE).toFixed(2), pc = s => +(s / T * 100).toFixed(2) + '%';
const id = k => 'abcdefghijklmnopqrstuvwxyz'[k];
const op = o => (o >= .995 ? '1' : o.toFixed(2).slice(1));

function build(dark) {
  const ink = dark ? '#f2efe9' : '#1a1918', soft = dark ? '#a39e95' : '#6b665e', c = dark ? 1 : 0;
  let move = '', hue = '', hue2 = '', caps = '', css = '';
  SHAPES.forEach((s, i) => {
    const t0 = i * SCENE, hold = SCENE - MORPH;
    for (let f = 0; f < 3; f++) {
      const k = id(i * 3 + f);
      // turning is steady; the change of shape eases in and out
      move += `${pc(t0 + hold * f / 2)}{transform:translate(var(--${k}));opacity:var(--${k.toUpperCase()});animation-timing-function:${f === 2 ? 'cubic-bezier(.7,0,.2,1)' : 'linear'}}`;
    }
    hue += `${pc(t0)},${pc(t0 + hold)}{fill:${s.color[c]}}`;
    hue2 += `${pc(t0)},${pc(t0 + hold)}{fill:${(s.accent || s.color)[c]}}`;
    const a = i ? t0 - .3 : 0, b = t0 + hold;
    css += `@keyframes c${i}{${i ? `0%,${pc(a)}{opacity:0;transform:translateY(10px)}${pc(t0 + .15)},${pc(b - .1)}{opacity:1;transform:none}${pc(b + .25)},to{opacity:0;transform:translateY(-10px)}`
      : `0%,${pc(b - .1)}{opacity:1;transform:none}${pc(b + .25)},${pc(T - .4)}{opacity:0}to{opacity:1}`}}.c${i}{animation:c${i} ${T}s infinite${i ? ';opacity:0' : ''}}`;
    caps += i
      ? `<g class="c${i}"><text class="n" x="${CX}" y="418">${s.name}</text><text class="t" x="${CX}" y="458">${s.text}</text></g>`
      : `<g class="c0"><text class="t" x="${CX}" y="352">${s.text}</text></g>`;
  });
  move += 'to{transform:translate(var(--a));opacity:var(--A)}';
  hue += `to{fill:${SHAPES[0].color[c]}}`;
  hue2 += `to{fill:${SHAPES[0].color[c]}}`;
  let dots = '';
  for (let d = 0; d < DOTS; d++) {
    if (d === DOTS - ACCENT) dots += '</g><g class="d e">';
    let v = '';
    poses.forEach((fr, i) => fr.forEach((p, f) => {
      const k = id(i * 3 + f), q = p[d];
      v += `--${k}:${q.x}px,${q.y}px;--${k.toUpperCase()}:${op(q.o)};`;
    }));
    dots += `<circle r="${(2.7 + rnd() * 1).toFixed(1)}" style="${v}animation-delay:${(rnd() * .28).toFixed(2)}s"/>`;
  }
  const alt = "ELLIOT, spelled in dots that turn into a horned, toothy monster for BloodRawr, a floppy disk for DiskMind, a fridge for KC, a bell for Maitre, a padlock for Gigsy, a flask for Compact Lab and a chain of blocks for LovelaceLM.";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${alt}"><style>` +
    `circle{transform:translate(var(--a));opacity:var(--A);animation:m ${T}s infinite both}.d{fill:${SHAPES[0].color[c]};animation:h ${T}s infinite}.e{animation-name:j}` +
    `text{text-anchor:middle;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif}.n{font-size:46px;font-weight:700;letter-spacing:-1.2px;fill:${ink}}.t{font-size:25px;fill:${soft}}` +
    `@keyframes m{${move}}@keyframes h{${hue}}@keyframes j{${hue2}}${css}` +
    `@media(prefers-reduced-motion:reduce){circle,.d,g{animation:none!important}}</style><g class="d">${dots}</g>${caps}</svg>\n`;
}

for (const [name, dark] of [['light', false], ['dark', true]]) {
  const svg = build(dark);
  writeFileSync(join(OUT, `hero-${name}.svg`), svg);
  console.log(`hero-${name}.svg ${(svg.length / 1024).toFixed(0)} KB`);
}
