// The tools every picture on the block is made with: numbers that come out
// the same on every repaint, colour, paper, and a spare sheet to work on.
// Nothing here knows about the game. A picture is a function of a 2D
// context, a width and a height.
export const tau = Math.PI * 2;
export const { sin, cos, abs, min, max, floor, ceil, round, sqrt, hypot, atan2, exp, pow, PI } = Math;
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export function hash(text) {
  let h = 2166136261;
  for (const c of String(text)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}
// One generator to a picture, seeded by its name. A picture is painted
// again each time somebody walks up to it, and must come out the same.
export function rng(seed) {
  let s = (typeof seed === 'number' ? seed : hash(seed)) >>> 0 || 1;
  const r = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.range = (a, b) => a + (b - a) * r();
  r.int = (n) => floor(r() * n);
  r.pick = (list) => list[floor(r() * list.length)];
  r.sign = () => (r() < 0.5 ? -1 : 1);
  r.gauss = () => (r() + r() + r() + r() - 2) * 0.866;
  r.chance = (p) => r() < p;
  return r;
}
// Smooth noise on a lattice of hashed corners; `fbm` stacks octaves of it.
export function noise(seed = 1) {
  const s = (typeof seed === 'number' ? seed : hash(seed)) | 0;
  const corner = (x, y) => {
    let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ s;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const n = (x, y) => {
    const X = floor(x),
      Y = floor(y),
      u = x - X,
      v = y - Y,
      a = u * u * (3 - 2 * u),
      b = v * v * (3 - 2 * v);
    return lerp(lerp(corner(X, Y), corner(X + 1, Y), a), lerp(corner(X, Y + 1), corner(X + 1, Y + 1), a), b);
  };
  n.fbm = (x, y, octaves = 4, gain = 0.5) => {
    let sum = 0,
      amp = 1,
      total = 0;
    for (let i = 0; i < octaves; i++) {
      sum += amp * n(x, y);
      total += amp;
      amp *= gain;
      x = x * 2 + 17.3;
      y = y * 2 - 9.1;
    }
    return sum / total;
  };
  return n;
}

// Colour as [r, g, b] in 0…255.
export function rgb(c) {
  if (Array.isArray(c)) return c;
  if (typeof c === 'number') return [(c >> 16) & 255, (c >> 8) & 255, c & 255];
  let h = c.replace('#', '');
  if (h.length === 3) h = [...h].map((x) => x + x).join('');
  const n = parseInt(h.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export const css = (c, a = 1) => {
  const [r, g, b] = rgb(c);
  return a >= 1 ? `rgb(${r | 0},${g | 0},${b | 0})` : `rgba(${r | 0},${g | 0},${b | 0},${+a.toFixed(3)})`;
};
export const mix = (a, b, t) => {
  const p = rgb(a),
    q = rgb(b);
  return [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)];
};
export const tone = (c, k) => rgb(c).map((v) => clamp(v * k, 0, 255));
export const luma = (c) => {
  const [r, g, b] = rgb(c);
  return (0.3 * r + 0.59 * g + 0.11 * b) / 255;
};
// Shift a colour's lightness and warmth a little: no two dabs alike.
export const jitter = (c, r, amount = 12, warm = 0) => {
  const [R, G, B] = rgb(c),
    d = (r() - 0.5) * 2 * amount,
    w = (r() - 0.5) * 2 * warm;
  return [clamp(R + d + w, 0, 255), clamp(G + d, 0, 255), clamp(B + d - w, 0, 255)];
};

// A spare sheet, kept for the life of the game and shared by every
// picture, so that working drawings cost one canvas and not hundreds.
const spare = [];
export function sheet(w, h, k = 0) {
  const c = (spare[k] ??= document.createElement('canvas'));
  w = max(1, round(w));
  h = max(1, round(h));
  if (c.width !== w || c.height !== h) {
    c.width = w;
    c.height = h;
  }
  const g = c.getContext('2d', k === 2 ? { willReadFrequently: true } : undefined);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, w, h);
  return g;
}
// Let go of the spare sheets' pixels once the block is built.
export function putAway() {
  for (const c of spare) if (c) c.width = c.height = 1;
}
// How many canvas pixels one design unit covers under the present
// transform. Fine work asks this before it decides how fine to be.
export const scaleOf = (g) => {
  const m = g.getTransform();
  return hypot(m.a, m.b);
};

// Paper. A flat fill reads as a screen, so the stock gets faint clouds
// and a scatter of fibres, all in the paper's own colour.
export function paper(g, w, h, colour = '#f1e7d2', r = rng(7), amount = 1) {
  g.fillStyle = css(colour);
  g.fillRect(0, 0, w, h);
  if (!amount) return;
  const c = rgb(colour),
    d = max(w, h);
  for (let i = 0; i < 26; i++) {
    const x = r() * w,
      y = r() * h,
      s = d * r.range(0.12, 0.42);
    g.fillStyle = css(i % 2 ? tone(c, 0.93) : mix(c, '#ffffff', 0.5), 0.07 * amount);
    g.beginPath();
    g.ellipse(x, y, s, s * r.range(0.3, 0.8), r() * PI, 0, tau);
    g.fill();
  }
  g.lineWidth = d / 1400;
  for (let i = 0; i < 150; i++) {
    const x = r() * w,
      y = r() * h,
      a = r() * tau,
      l = d * r.range(0.004, 0.016);
    g.strokeStyle = css(i % 3 ? tone(c, 0.8) : '#ffffff', 0.22 * amount);
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + cos(a) * l * 0.5 + r.range(-1, 1), y + sin(a) * l * 0.5, x + cos(a) * l, y + sin(a) * l);
    g.stroke();
  }
}
// Sun on one side of a sheet for forty years: the colours go, the paper
// yellows, and the edge the frame covered keeps what the rest has lost.
export function fade(g, w, h, amount = 0.5, lip = 0) {
  g.save();
  g.globalCompositeOperation = 'source-over';
  const wash = g.createLinearGradient(0, 0, w, h * 0.4);
  wash.addColorStop(0, css('#e9dcb4', 0.62 * amount));
  wash.addColorStop(1, css('#dfd6c4', 0.38 * amount));
  g.fillStyle = wash;
  g.fillRect(lip, lip, w - 2 * lip, h - 2 * lip);
  g.globalCompositeOperation = 'lighter';
  g.fillStyle = css('#2c3a52', 0.3 * amount);
  g.fillRect(lip, lip, w - 2 * lip, h - 2 * lip);
  g.restore();
}
// Foxing: the rust-brown freckles old paper grows.
export function foxing(g, w, h, r, n = 40, strength = 1) {
  for (let i = 0; i < n; i++) {
    const x = r() * w,
      y = r() * h,
      s = max(w, h) * r.range(0.0015, 0.007) * (r.chance(0.1) ? 2.5 : 1);
    g.fillStyle = css('#9a6a34', r.range(0.05, 0.2) * strength);
    g.beginPath();
    g.ellipse(x, y, s, s * r.range(0.6, 1), r() * PI, 0, tau);
    g.fill();
  }
}
// What a printmaker writes under the plate mark, in pencil: the number of
// the impression, the title, a signature. Never what the picture shows.
export function pencilled(g, x, y, text, size, { align = 'left', lean = -0.02, colour = '#4b4640', font = 'Georgia' } = {}) {
  g.save();
  g.translate(x, y);
  g.rotate(lean);
  g.font = `italic ${size}px ${font}, serif`;
  g.textAlign = align;
  g.textBaseline = 'alphabetic';
  g.fillStyle = css(colour, 0.62);
  g.fillText(text, 0, 0);
  g.globalAlpha = 0.35;
  g.fillText(text, 0.35, 0.3);
  g.restore();
}
// A signature nobody can quite read: a quick line with the right rhythm
// for the name, written by the same hand every time.
export function signature(g, x, y, name, size, colour = '#3d3832', weight = 1) {
  const r = rng('sig' + name);
  g.save();
  g.translate(x, y);
  g.rotate(-0.06 - r() * 0.08);
  g.strokeStyle = css(colour, 0.82);
  g.lineWidth = max(0.5, size * 0.07 * weight);
  g.lineCap = g.lineJoin = 'round';
  g.beginPath();
  let px = 0;
  const words = name.split(' ');
  for (const word of words) {
    const tall = size * r.range(0.9, 1.25);
    g.moveTo(px, 0);
    g.bezierCurveTo(px + size * 0.1, -tall, px + size * 0.3, -tall, px + size * 0.26, 0);
    px += size * 0.3;
    const n = max(2, word.length - 1);
    for (let i = 0; i < n; i++) {
      const up = size * r.range(0.18, 0.42) * (r.chance(0.18) ? 2 : 1),
        step = size * r.range(0.16, 0.3);
      g.quadraticCurveTo(px + step * 0.3, -up, px + step * 0.5, -up * 0.4);
      g.quadraticCurveTo(px + step * 0.7, size * 0.05, px + step, -size * 0.04);
      px += step;
    }
    px += size * 0.34;
  }
  g.moveTo(size * 0.1, size * 0.22);
  g.quadraticCurveTo(px * 0.5, size * 0.36, px - size * 0.2, size * 0.12);
  g.stroke();
  g.restore();
  return px;
}
// Rough, slightly open edge for anything cut from lino, wood or a stencil:
// the same polygon, each point nudged, so no two corners match.
export function rough(g, points, r, wobble = 1, close = true) {
  g.beginPath();
  points.forEach(([x, y], i) => {
    const X = x + r.gauss() * wobble,
      Y = y + r.gauss() * wobble;
    if (i) g.lineTo(X, Y);
    else g.moveTo(X, Y);
  });
  if (close) g.closePath();
}
// A flat of colour as a press lays it: solid, with the salty specks of
// paper showing through where the ink was thin.
export function salt(g, x, y, w, h, r, colour, n = 300, size = 1) {
  g.fillStyle = css(colour);
  for (let i = 0; i < n; i++) {
    const s = size * r.range(0.4, 1.6);
    g.fillRect(x + r() * w, y + r() * h, s, s * r.range(0.5, 1.4));
  }
}
// Even shading by the dot: rows of round dots on a turned grid, each as
// large as the darkness wanted at that place. `darkness(x, y)` is 0…1.
export function halftone(g, x0, y0, w, h, pitch, angle, colour, darkness, floorSize = 0.08) {
  const c = cos(angle),
    s = sin(angle),
    cx = x0 + w / 2,
    cy = y0 + h / 2,
    reach = hypot(w, h) / 2 + pitch;
  g.save();
  g.beginPath();
  g.rect(x0, y0, w, h);
  g.clip();
  g.fillStyle = css(colour);
  g.beginPath();
  for (let v = -reach; v <= reach; v += pitch)
    for (let u = -reach; u <= reach; u += pitch) {
      const x = cx + u * c - v * s,
        y = cy + u * s + v * c;
      if (x < x0 - pitch || x > x0 + w + pitch || y < y0 - pitch || y > y0 + h + pitch) continue;
      const d = darkness(x, y);
      if (d <= floorSize) continue;
      const rad = pitch * 0.72 * sqrt(clamp(d));
      g.moveTo(x + rad, y);
      g.arc(x, y, rad, 0, tau);
    }
  g.fill();
  g.restore();
}
