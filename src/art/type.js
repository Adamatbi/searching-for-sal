// Display type for posters, bills, maps and plates, drawn and not borrowed:
// one alphabet of skeletons, set as many faces by changing the pen that
// follows them. A broad upright pen gives a fat face, a flat one the
// French wood type of a boxing card, a round one a plotter's lettering.
// The game then shows the same letters on every machine, whatever fonts
// that machine happens to own.
import { min, max, abs, hypot } from './kit.js';

// Skeletons live on a unit square: x across the letter's own width, y from
// the baseline (0) to the cap line (1).
//   M x,y  start a stroke        L x,y  straight to
//   Q cx,cy x,y  a quarter turn round the corner (cx, cy)
//   B a,b c,d x,y  a free curve  N x,y  start a stroke that may leave the
//                                       cap box (tails, commas, accents)
// r is how tall a bowl's corners are (.5 a full round, less a straight
// side) and m is the height of the waist.
const P = (r, m) => m - 0.06; // foot of the bowl of P and R
const skeleton = {
  A: () => `M0,0 L.5,1 L1,0 M.15,.3 L.85,.3`,
  B: (r, m) => {
    const u = min(r, (1 - m) / 2),
      l = min(r, m / 2);
    return `M0,0 L0,1 M0,1 L.46,1 Q.9,1 .9,${1 - u} L.9,${m + u} Q.9,${m} .46,${m} L0,${m} M.46,${m} L.5,${m} Q1,${m} 1,${m - l} L1,${l} Q1,0 .5,0 L0,0`;
  },
  C: (r) => `M.96,${1 - min(r, 0.24)} Q.96,1 .5,1 Q0,1 0,${1 - r} L0,${r} Q0,0 .5,0 Q.96,0 .96,${min(r, 0.24)}`,
  D: (r) => `M0,0 L0,1 M0,1 L.42,1 Q1,1 1,${1 - r} L1,${r} Q1,0 .42,0 L0,0`,
  E: (r, m) => `M0,0 L0,1 M0,1 L1,1 M0,${m} L.86,${m} M0,0 L1,0`,
  F: (r, m) => `M0,0 L0,1 M0,1 L1,1 M0,${m} L.86,${m}`,
  G: (r) =>
    `M.96,${1 - min(r, 0.24)} Q.96,1 .5,1 Q0,1 0,${1 - r} L0,${r} Q0,0 .5,0 Q.96,0 .96,${min(r, 0.4)} L.96,.46 L.56,.46`,
  H: (r, m) => `M0,0 L0,1 M1,0 L1,1 M0,${m} L1,${m}`,
  I: () => `M0,0 L0,1`,
  J: (r) => `M.92,1 L.92,${min(r, 0.42)} Q.92,0 .46,0 Q0,0 0,${min(r, 0.26)}`,
  K: (r, m) => `M0,0 L0,1 M1,1 L0,${m - 0.1} M.3,${m - 0.1 + 0.3 * (1.1 - m)} L1,0`,
  L: () => `M0,1 L0,0 M0,0 L1,0`,
  M: () => `M0,0 L0,1 L.5,.22 L1,1 L1,0`,
  N: () => `M0,0 L0,1 L1,0 L1,1`,
  O: (r) => `M.5,1 Q1,1 1,${1 - r} L1,${r} Q1,0 .5,0 Q0,0 0,${r} L0,${1 - r} Q0,1 .5,1 Z`,
  P: (r, m) => {
    const b = P(r, m),
      u = min(r, (1 - b) / 2);
    return `M0,0 L0,1 M0,1 L.5,1 Q1,1 1,${1 - u} L1,${b + u} Q1,${b} .5,${b} L0,${b}`;
  },
  Q: (r) => `M.5,1 Q1,1 1,${1 - r} L1,${r} Q1,0 .5,0 Q0,0 0,${r} L0,${1 - r} Q0,1 .5,1 Z N.58,.3 L1.02,-.06`,
  R: (r, m) => {
    const b = P(r, m),
      u = min(r, (1 - b) / 2);
    return `M0,0 L0,1 M0,1 L.5,1 Q1,1 1,${1 - u} L1,${b + u} Q1,${b} .5,${b} L0,${b} M.5,${b} L1,0`;
  },
  S: () => `M.93,.79 Q.93,1 .5,1 Q.05,1 .05,.75 B.05,.5 .95,.55 .95,.26 Q.95,0 .5,0 Q.04,0 .04,.2`,
  T: () => `M0,1 L1,1 M.5,1 L.5,0`,
  U: (r) => `M0,1 L0,${r} Q0,0 .5,0 Q1,0 1,${r} L1,1`,
  V: () => `M0,1 L.5,0 L1,1`,
  W: () => `M0,1 L.25,0 L.5,.84 L.75,0 L1,1`,
  X: () => `M0,1 L1,0 M1,1 L0,0`,
  Y: (r, m) => `M0,1 L.5,${m - 0.06} L1,1 M.5,${m - 0.06} L.5,0`,
  Z: () => `M0,1 L1,1 L0,0 L1,0`,
  0: (r) => `M.5,1 Q1,1 1,${1 - r} L1,${r} Q1,0 .5,0 Q0,0 0,${r} L0,${1 - r} Q0,1 .5,1 Z`,
  1: () => `M0,.74 L.62,1 L.62,0`,
  2: () => `M.04,.74 Q.04,1 .5,1 Q.96,1 .96,.72 B.96,.44 .2,.34 0,0 L1,0`,
  3: () => `M.06,.8 Q.06,1 .5,1 Q.93,1 .93,.76 Q.93,.53 .46,.53 M.46,.53 Q1,.53 1,.27 Q1,0 .5,0 Q.02,0 .02,.2`,
  4: () => `M.8,0 L.8,1 L0,.3 L1,.3`,
  5: () => `M.92,1 L.14,1 L.07,.55 B.3,.68 1,.72 1,.32 Q1,0 .5,0 Q.02,0 .02,.2`,
  6: () => `M.92,.82 Q.92,1 .54,1 Q.03,1 .03,.5 L.03,.31 Q.03,0 .51,0 Q.99,0 .99,.31 Q.99,.62 .51,.62 Q.03,.62 .03,.31`,
  7: () => `M0,1 L1,1 L.36,0`,
  8: () =>
    `M.5,1 Q.92,1 .92,.765 Q.92,.53 .5,.53 Q.08,.53 .08,.765 Q.08,1 .5,1 Z M.5,.53 Q1,.53 1,.265 Q1,0 .5,0 Q0,0 0,.265 Q0,.53 .5,.53 Z`,
  9: () => `M.08,.18 Q.08,0 .46,0 Q.97,0 .97,.5 L.97,.69 Q.97,1 .49,1 Q.01,1 .01,.69 Q.01,.38 .49,.38 Q.97,.38 .97,.69`,
  '.': () => `M0,0 L0,.05`,
  ',': () => `N0,.05 L0,0 L-.5,-.2`,
  ':': () => `M0,0 L0,.05 M0,.5 L0,.55`,
  ';': () => `N0,.05 L0,0 L-.5,-.2 M0,.5 L0,.55`,
  "'": () => `M0,1 L0,.74`,
  '’': () => `M0,1 L0,.84 L-.4,.7`,
  '"': () => `M0,1 L0,.74 M1,1 L1,.74`,
  '!': () => `M0,1 L0,.3 M0,0 L0,.05`,
  '?': () => `M.04,.76 Q.04,1 .5,1 Q.96,1 .96,.74 Q.96,.52 .5,.46 L.5,.28 M.5,0 L.5,.05`,
  '-': (r, m) => `M0,${m - 0.08} L1,${m - 0.08}`,
  '–': (r, m) => `M0,${m - 0.08} L1,${m - 0.08}`,
  '—': (r, m) => `M0,${m - 0.08} L1,${m - 0.08}`,
  '/': () => `M0,0 L1,1`,
  '(': () => `N1,1.1 Q0,1.1 0,.5 Q0,-.1 1,-.1`,
  ')': () => `N0,1.1 Q1,1.1 1,.5 Q1,-.1 0,-.1`,
  '+': () => `M0,.42 L1,.42 M.5,.74 L.5,.1`,
  '=': () => `M0,.56 L1,.56 M0,.3 L1,.3`,
  '*': () => `M.5,1 L.5,.52 M0,.88 L1,.64 M1,.88 L0,.64`,
  '·': () => `M0,.44 L0,.5`,
  '•': () => `M0,.4 L0,.56`,
  '&': () => `M1,0 L.3,.72 B.1,.95 .66,1.1 .64,.8 B.62,.6 0,.55 0,.24 Q0,0 .42,0 B.76,0 .92,.3 .97,.5`,
  $: () => `M.93,.79 Q.93,1 .5,1 Q.05,1 .05,.75 B.05,.5 .95,.55 .95,.26 Q.95,0 .5,0 Q.04,0 .04,.2 N.5,1.1 L.5,-.1`,
  '¢': () => `M.9,.62 Q.9,.76 .5,.76 Q.06,.76 .06,.42 Q.06,.1 .5,.1 Q.9,.1 .9,.24 N.5,.92 L.5,-.06`,
  '%': () =>
    `M.2,1 Q.4,1 .4,.8 Q.4,.6 .2,.6 Q0,.6 0,.8 Q0,1 .2,1 Z M.8,.4 Q1,.4 1,.2 Q1,0 .8,0 Q.6,0 .6,.2 Q.6,.4 .8,.4 Z M.9,1 L.1,0`,
  '#': () => `M.3,0 L.42,1 M.62,0 L.74,1 M0,.34 L1,.34 M.04,.68 L1,.68`,
  '°': () => `M.5,1 Q1,1 1,.82 Q1,.64 .5,.64 Q0,.64 0,.82 Q0,1 .5,1 Z`,
  '№': () => `M0,0 L0,1 L.5,0 L.5,1 M.82,.7 Q1,.7 1,.52 Q1,.34 .82,.34 Q.64,.34 .64,.52 Q.64,.7 .82,.7 Z M.64,.14 L1,.14`,
  '<': () => `M1,.8 L0,.44 L1,.08`,
  '>': () => `M0,.8 L1,.44 L0,.08`,
  '→': () => `M0,.44 L1,.44 M.62,.7 L1,.44 L.62,.18`,
};
// Marks that ride above a letter.
const accent = {
  '\u0300': `N.3,1.34 L.62,1.14`,
  '\u0301': `N.7,1.34 L.38,1.14`,
  '\u0302': `N.2,1.14 L.5,1.32 L.8,1.14`,
  '\u0303': `N.14,1.16 L.38,1.28 L.62,1.16 L.86,1.28`,
  '\u0308': `N.24,1.2 L.24,1.25 N.76,1.2 L.76,1.25`,
};
// How wide each skeleton is, in cap heights. `old` gives the proportions
// of a Roman inscription (wide rounds, narrow E and S); `even` gives the
// near-equal widths of a grotesque.
const widths = {
  old: {
    A: 0.84, B: 0.54, C: 0.8, D: 0.78, E: 0.48, F: 0.46, G: 0.84, H: 0.72, I: 0, J: 0.44, K: 0.62, L: 0.46,
    M: 0.94, N: 0.76, O: 0.96, P: 0.52, Q: 0.96, R: 0.56, S: 0.52, T: 0.68, U: 0.68, V: 0.8, W: 1.16,
    X: 0.68, Y: 0.72, Z: 0.64, 0: 0.56, 1: 0.3, 2: 0.52, 3: 0.52, 4: 0.6, 5: 0.52, 6: 0.54, 7: 0.52,
    8: 0.54, 9: 0.54, '&': 0.74,
  },
  even: {
    A: 0.64, E: 0.52, F: 0.5, I: 0, J: 0.48, L: 0.5, M: 0.8, W: 0.92, T: 0.58, 1: 0.32, V: 0.62, Y: 0.62,
    X: 0.6, K: 0.6, '&': 0.72,
  },
  marks: {
    '.': 0, ',': 0, ':': 0, ';': 0, "'": 0, '’': 0, '"': 0.22, '!': 0, '?': 0.46, '-': 0.3, '–': 0.5, '—': 0.9,
    '/': 0.42, '(': 0.2, ')': 0.2, '+': 0.5, '=': 0.5, '*': 0.42, '·': 0, '•': 0, $: 0.52, '¢': 0.46,
    '%': 0.74, '#': 0.6, '°': 0.26, '№': 0.9, '<': 0.5, '>': 0.5, '→': 0.9,
  },
};
const widthOf = (ch, set) => widths.marks[ch] ?? (set === 'old' ? widths.old[ch] : widths.even[ch]) ?? 0.56;

// Faces. `weight` is the thickness of an upright stem and `contrast` the
// thickness of a level stroke as a share of it (over 1 turns the stress
// on its side). `serif` is how far a slab reaches past the stem.
const base = {
  set: 'old',
  wide: 1,
  weight: 0.1,
  contrast: 1,
  r: 0.5,
  m: 0.5,
  k: 0.5523,
  cap: 'square',
  join: 'miter',
  serif: 0,
  slant: 0,
  space: 0.13,
  kern: 0.42,
  word: 0.36,
};
export const faces = {
  // A geometric sans: the lettering of the WPA and the 1939 fair.
  fair: { ...base },
  fairLight: { ...base, weight: 0.055, space: 0.17 },
  fairBold: { ...base, weight: 0.17, space: 0.11 },
  // Its high-waisted cousin from a 1930s marquee.
  deco: { ...base, m: 0.66, weight: 0.075, space: 0.15 },
  decoBold: { ...base, m: 0.66, weight: 0.2, contrast: 0.22, space: 0.1 },
  // Condensed grotesque wood type.
  gothic: { ...base, set: 'even', wide: 0.6, weight: 0.19, r: 0.22, k: 0.62, space: 0.075, word: 0.24 },
  gothicLight: { ...base, set: 'even', wide: 0.66, weight: 0.1, r: 0.24, k: 0.62, space: 0.09, word: 0.26 },
  gothicWide: { ...base, set: 'even', wide: 1.05, weight: 0.21, r: 0.3, k: 0.62, space: 0.09 },
  // A plain grotesque for small sizes and sign-writing.
  grot: { ...base, set: 'even', wide: 0.86, weight: 0.13, r: 0.36, k: 0.58, space: 0.1 },
  // Slab-serifed Egyptian.
  slab: { ...base, set: 'even', wide: 0.84, weight: 0.15, r: 0.34, k: 0.58, serif: 0.1, space: 0.19, cap: 'butt' },
  // French Clarendon: the stress turned on its side. Circus and prize ring.
  french: { ...base, set: 'even', wide: 0.5, weight: 0.085, contrast: 3.2, r: 0.2, k: 0.62, serif: 0.09, space: 0.17, word: 0.22, cap: 'butt' },
  // A fat face with hairline serifs.
  fat: { ...base, set: 'even', wide: 0.78, weight: 0.27, contrast: 0.13, r: 0.5, serif: 0.1, space: 0.2, cap: 'butt' },
  // The same pen, lighter: a modern-face title line.
  modern: { ...base, set: 'old', wide: 0.92, weight: 0.13, contrast: 0.2, serif: 0.09, space: 0.2, cap: 'butt' },
  // A single line with round ends: plotters, engineers, map drawers.
  line: { ...base, set: 'even', wide: 0.84, weight: 0.075, r: 0.36, cap: 'round', join: 'round', space: 0.16 },
  lineSlant: { ...base, set: 'even', wide: 0.84, weight: 0.075, r: 0.36, cap: 'round', join: 'round', space: 0.16, slant: 0.22 },
};

const parsed = new Map();
function glyph(ch, f) {
  const key = ch + f.r + ':' + f.m;
  let g = parsed.get(key);
  if (g) return g;
  const make = skeleton[ch];
  g = { strokes: [], L: [], R: [] };
  if (make) g.strokes = parse(make(f.r, f.m));
  // Left and right outline in six bands, for kerning: how far the letter
  // stands back from each side of its box at each height.
  const lo = new Array(6).fill(1),
    hi = new Array(6).fill(0);
  for (const s of g.strokes) {
    const pts = flatten(s.c, f.k);
    s.pts = pts;
    for (let i = 0; i < pts.length; i++) {
      const [x, y] = pts[i];
      const span = i ? [pts[i - 1], pts[i]] : [pts[i], pts[i]];
      const y0 = min(span[0][1], span[1][1]),
        y1 = max(span[0][1], span[1][1]);
      for (let b = max(0, Math.floor(y0 * 6 - 0.001)); b <= min(5, Math.floor(y1 * 6 + 0.001)); b++) {
        lo[b] = min(lo[b], x, span[0][0]);
        hi[b] = max(hi[b], x, span[0][0]);
      }
    }
  }
  g.L = lo;
  g.R = hi.map((v) => 1 - v);
  parsed.set(key, g);
  return g;
}
function parse(text) {
  const strokes = [];
  let cur = null;
  const tokens = text.match(/[MLQBNZ]|-?\d*\.?\d+(?:e-?\d+)?/g) || [];
  for (let i = 0; i < tokens.length; ) {
    const t = tokens[i++];
    const take = (n) => tokens.slice(i, (i += n)).map(Number);
    if (t === 'M' || t === 'N') strokes.push((cur = { free: t === 'N', c: [['M', ...take(2)]] }));
    else if (t === 'L') cur.c.push(['L', ...take(2)]);
    else if (t === 'Q') cur.c.push(['Q', ...take(4)]);
    else if (t === 'B') cur.c.push(['B', ...take(6)]);
    else if (t === 'Z') cur.closed = true;
  }
  return strokes;
}
function flatten(c, k) {
  const pts = [];
  let x = 0,
    y = 0;
  for (const s of c) {
    if (s[0] === 'M' || s[0] === 'L') pts.push([(x = s[1]), (y = s[2])]);
    else {
      const [a, b, p, q, X, Y] =
        s[0] === 'Q'
          ? [x + (s[1] - x) * k, y + (s[2] - y) * k, s[3] + (s[1] - s[3]) * k, s[4] + (s[2] - s[4]) * k, s[3], s[4]]
          : s.slice(1);
      for (let i = 1; i <= 6; i++) {
        const t = i / 6,
          u = 1 - t;
        pts.push([
          u * u * u * x + 3 * u * u * t * a + 3 * u * t * t * p + t * t * t * X,
          u * u * u * y + 3 * u * u * t * b + 3 * u * t * t * q + t * t * t * Y,
        ]);
      }
      x = X;
      y = Y;
    }
  }
  return pts;
}

const faceOf = (face) => (typeof face === 'string' ? faces[face] : { ...base, ...face });
// Split a line into letters and the marks that ride on them.
function letters(text) {
  const out = [];
  for (const ch of String(text).toUpperCase().normalize('NFD')) {
    if (accent[ch] && out.length) out[out.length - 1].mark = ch;
    else out.push({ ch });
  }
  return out;
}
// Lay a line out: the left edge of every letter's box, in cap heights.
function layout(text, f) {
  const list = letters(text);
  let x = 0,
    prev = null;
  const thick = f.weight;
  for (const item of list) {
    if (item.ch === ' ') {
      x += f.word * (0.6 + 0.4 * f.wide) + f.space * 0.4;
      prev = null;
      item.space = true;
      continue;
    }
    const g = glyph(item.ch, f),
      w = widthOf(item.ch, f.set) * f.wide;
    if (prev) {
      // Bring the pair together by the least white between them.
      let gap = Infinity;
      for (let b = 0; b < 6; b++) gap = min(gap, prev.g.R[b] * prev.w + g.L[b] * w);
      x += f.space - min(0.3, f.kern * (isFinite(gap) ? gap : 0));
    }
    item.g = g;
    item.w = w;
    item.x = x;
    x += w + thick;
    prev = item;
  }
  return { list, width: x };
}
export function typeWidth(text, size, face = 'fair', track = 0) {
  const f = faceOf(face);
  const { list, width } = layout(text, f);
  return (width + track * max(0, list.length - 1)) * size;
}
// Set one line. (x, y) is the baseline at the left, the centre or the
// right according to `align`. `fit` spreads or closes the letters to an
// exact measure; `squeeze` changes the width of the letters instead.
export function type(g, text, x, y, size, face = 'fair', { align = 'left', fit = 0, squeeze = 0, track = 0, colour, pen = 1 } = {}) {
  let f = faceOf(face);
  if (squeeze) {
    // The stems keep their weight; only the widths give.
    for (let i = 0; i < 3; i++) {
      const w = layout(text, f).width * size;
      const fixed = letters(text).filter((l) => l.ch !== ' ').length * (f.weight + f.space) * size;
      f = { ...f, wide: max(0.25, (f.wide * (squeeze - fixed)) / max(1, w - fixed)) };
    }
  }
  const { list, width } = layout(text, f);
  const n = list.length;
  if (fit && n > 1) track = (fit / size - width) / (n - 1);
  const total = (width + track * max(0, n - 1)) * size;
  const x0 = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  const bx = f.weight * size * pen,
    by = bx * f.contrast,
    a = bx / by;
  const yOf = (v) => y - (by / 2 + v * (size - by)),
    path = new Path2D(),
    loose = new Path2D();
  let any = false;
  list.forEach((item, i) => {
    if (item.space) return;
    const left = x0 + (item.x + track * i) * size + bx / 2,
      span = item.w * size;
    const X = (u, v) => (left + u * span + f.slant * v * size) / a;
    const draw = (strokes) => {
      for (const s of strokes) {
        const p = s.free ? loose : path;
        if (s.free) any = true;
        let cx = 0,
          cy = 0;
        for (const c of s.c) {
          if (c[0] === 'M') p.moveTo(X((cx = c[1]), (cy = c[2])), yOf(cy));
          else if (c[0] === 'L') p.lineTo(X((cx = c[1]), (cy = c[2])), yOf(cy));
          else {
            const [u1, v1, u2, v2, u, v] =
              c[0] === 'Q'
                ? [cx + (c[1] - cx) * f.k, cy + (c[2] - cy) * f.k, c[3] + (c[1] - c[3]) * f.k, c[4] + (c[2] - c[4]) * f.k, c[3], c[4]]
                : c.slice(1);
            p.bezierCurveTo(X(u1, v1), yOf(v1), X(u2, v2), yOf(v2), X(u, v), yOf(v));
            cx = u;
            cy = v;
          }
        }
        if (s.closed) p.closePath();
        else if (f.serif && !s.free) feet(p, s, X, yOf, f, size, a);
      }
    };
    draw(item.g.strokes);
    if (item.mark) draw(parse(accent[item.mark]));
  });
  g.save();
  if (colour) g.strokeStyle = colour;
  g.lineWidth = by;
  g.lineCap = f.cap;
  g.lineJoin = f.join;
  g.miterLimit = 6;
  g.save();
  g.beginPath();
  g.rect(x0 - size, y - size, total + 2 * size, size);
  g.clip();
  g.scale(a, 1);
  g.stroke(path);
  g.restore();
  if (any) {
    g.scale(a, 1);
    g.stroke(loose);
  }
  g.restore();
  return total;
}
// Serifs. A stroke that arrives at the baseline or the cap line standing
// up gets a foot across it; a level arm that ends in the open gets a beak.
function feet(p, s, X, yOf, f, size, a) {
  const pts = s.pts;
  if (pts.length < 2) return;
  for (const [end, from] of [
    [pts[0], pts[1]],
    [pts[pts.length - 1], pts[pts.length - 2]],
  ]) {
    const dx = abs(end[0] - from[0]),
      dy = abs(end[1] - from[1]),
      [u, v] = end,
      reach = (f.serif * size) / a;
    if (dy > dx * 0.25) {
      if (v > 0.02 && v < 0.98) continue;
      p.moveTo(X(u, v) - reach, yOf(v));
      p.lineTo(X(u, v) + reach, yOf(v));
    } else if (dx > 0) {
      const lip = f.serif * size * 1.25;
      p.moveTo(X(u, v), yOf(v) + (v > 0.7 ? 0 : -lip * (v < 0.3 ? 1 : 0.6)));
      p.lineTo(X(u, v), yOf(v) + (v < 0.3 ? 0 : lip * (v > 0.7 ? 1 : 0.6)));
    }
  }
}
// A stack of lines, each set to the full measure in its own size, the way
// a job printer builds a bill from whatever cases of wood type he owns.
// Each line is [text, face, share] where share is its height relative to
// the others; returns the y below the last line.
export function stack(g, lines, x, y, measure, { gap = 0.22, colour, maxSize = Infinity, align = 'center' } = {}) {
  for (const [text, face = 'gothic', share = 1, options = {}] of lines) {
    const natural = typeWidth(text, 1, face);
    const size = min(maxSize * share, (measure / natural) * (options.slack ?? 1));
    y += size;
    type(g, text, align === 'center' ? x + measure / 2 : x, y, size, face, { align, colour, ...options });
    y += size * gap + (options.after ?? 0);
  }
  return y;
}
// Letters round a circle, feet inward (or outward with `inside`).
export function arc(g, text, cx, cy, radius, size, face = 'fair', { start = -Math.PI / 2, inside = false, colour, track = 0 } = {}) {
  const f = faceOf(face);
  const { list, width } = layout(text, f);
  const total = (width + track * max(0, list.length - 1)) * size,
    dir = inside ? -1 : 1;
  list.forEach((item, i) => {
    if (item.space) return;
    const mid = (item.x + track * i + (item.w + f.weight) / 2) * size - total / 2,
      angle = start + (dir * mid) / radius;
    g.save();
    g.translate(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
    g.rotate(angle + (dir * Math.PI) / 2);
    type(g, item.ch + (item.mark ?? ''), 0, 0, size, f, { align: 'center', colour });
    g.restore();
  });
}
// Text broken to a measure for small print in a system face.
export function wrap(g, text, x, y, measure, leading, align = 'left') {
  const words = String(text).split(/\s+/);
  let line = '';
  g.textAlign = align;
  const put = () => {
    g.fillText(line, align === 'center' ? x + measure / 2 : align === 'right' ? x + measure : x, y);
    y += leading;
  };
  for (const word of words) {
    const next = line ? line + ' ' + word : word;
    if (g.measureText(next).width > measure && line) {
      put();
      line = word;
    } else line = next;
  }
  if (line) put();
  return y;
}
export { hypot };
