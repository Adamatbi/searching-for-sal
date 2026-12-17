// A stand-in for src/render.js, used only by tools/claude/sheets.mjs.
//
// It keeps the two things a writer needs from the renderer: the paint
// functions of every canvas and lettering (run here on real 2D canvases at
// the size the game would give them) and the one shared random generator
// (so a change in the number of rand() calls shows up). Geometry is only
// recorded: where each map was placed and how large.
import * as T from 'three';
import { pen } from '../../src/handwriting.js';
export const V = (...a) => new T.Vector3(...a),
  pi = Math.PI;
let seed = 355,
  calls = 0;
export function rand(a = 0, b = 1) {
  calls++;
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return a + (seed / 4294967296) * (b - a);
}
export const pick = (a) => a[Math.floor(rand(0, a.length))];
const dummy = new Proxy(function () {}, {
  get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'then' ? undefined : dummy),
  apply: () => dummy,
  construct: () => dummy,
  set: () => true,
});
export const scene = new T.Scene(),
  eye = new T.PerspectiveCamera(66, 1, 0.02, 460);
export const renderer = dummy;
export const textures = {},
  image = {};
export const sheets = (window.__sheets = { list: {}, places: {}, stages: [], errors: [], order: [] });
export const seedNow = () => seed;
export function canvas(name, w, h, paint, repeat = false, pixels, live = false, ink = false) {
  const c = document.createElement('canvas');
  const mask = /^(ao[0-9]|detailAO)/.test(name);
  const exact = mask || ['grain', 'shellStripe', 'menu'].includes(name);
  let scale = exact
    ? 1
    : Math.min(
        1,
        Math.sqrt(
          (pixels ??
            (name.startsWith('floor-')
              ? 310000
              : name.startsWith('binding')
                ? 17500
                : name.startsWith('edition')
                  ? 29500
                  : name.startsWith('note-')
                    ? 22900
                    : w / h > 4
                      ? 54000
                      : 37000)) /
            (w * h),
        ),
      );
  const initialSeed = seed;
  let finest = Infinity,
    finestText = '';
  function draw(measure) {
    c.width = Math.max(1, Math.round(w * scale));
    c.height = Math.max(1, Math.round(h * scale));
    const ctx = pen(c.getContext('2d', { willReadFrequently: true }));
    ctx.scale(c.width / w, c.height / h);
    if (measure)
      for (const key of ['fillText', 'strokeText']) {
        const original = ctx[key];
        ctx[key] = function (text, x, y, max) {
          const str = String(text);
          if (str.trim().length > 2) {
            const m = this.getTransform();
            const wide = Math.min(this.measureText(str).width, max ?? Infinity) * Math.hypot(m.a, m.b);
            if (wide / str.length < finest) (finest = wide / str.length), (finestText = str);
          }
          return original.apply(this, arguments);
        };
      }
    paint(ctx, w, h);
    return ctx;
  }
  const before = calls;
  let failed = null;
  try {
    draw(!exact);
  } catch (e) {
    failed = String(e && e.stack ? e.stack.split('\n').slice(0, 3).join(' / ') : e);
  }
  const spent = calls - before;
  const [goal, most, room] = ink ? [12, 3.5, 1.3e6] : name.startsWith('note-') ? [12, 2.6, 1.5e5] : [8, 1.6, 9e4];
  const grow = Math.min(most, goal / finest, Math.sqrt(room / (c.width * c.height)), 2048 / Math.max(c.width, c.height));
  if (grow > 1.08 && !failed) {
    scale *= grow;
    seed = initialSeed;
    try {
      draw(false);
    } catch (e) {
      failed = String(e);
    }
  }
  const full = [c.width, c.height];
  // Only the sheets that were asked for stay at full size. Any other is
  // painted again if a later drawing reads it (a print inside a newspaper).
  const wanted = !window.__keep || new RegExp(window.__keep).test(name);
  let released = false;
  if (!wanted && !failed) (c.width = c.height = 1), (released = true);
  const t = {
    name,
    get image() {
      if (released) {
        const s = seed,
          n = calls;
        seed = initialSeed;
        try {
          draw(false);
        } catch (e) {}
        seed = s;
        calls = n;
        released = false;
      }
      return c;
    },
    userData: { size: full },
    isStub: true,
  };
  t.userData.print = finest < Infinity ? +(finest * Math.max(1, grow)).toFixed(1) : 0;
  textures[name] = t;
  if (sheets.list[name]) sheets.errors.push('name used twice: ' + name);
  sheets.list[name] = {
    name,
    w,
    h,
    px: full,
    print: t.userData.print,
    finest: finestText.slice(0, 40),
    rand: spent,
    ink,
    live,
    seedBefore: initialSeed,
    failed,
  };
  sheets.order.push(name);
  return t;
}
export function lettering(name, w, h, paper, print, paint, pixels) {
  const t = canvas(
    name,
    w,
    h,
    (c, w, h) => {
      c.fillStyle = '#000';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = c.fillStyle = '#fff';
      paint(c, w, h);
    },
    false,
    pixels,
    false,
    true,
  );
  t.userData.ink = [paper, print];
  sheets.list[name].inks = [paper == null ? null : '#' + new T.Color(paper).getHexString(), '#' + new T.Color(print).getHexString()];
  return t;
}
function texture(name, img) {
  const t = { name, image: img, userData: {}, isStub: true };
  textures[name] = t;
  return t;
}
/*PRELOAD*/
let current = null;
const sections = [];
export function section(i, left, level, build) {
  const previous = current;
  current = { index: sections.length, i, left, level };
  sections.push(current);
  build();
  current = previous;
}
export const shapes = {
  box: new T.BoxGeometry(),
  plane: new T.PlaneGeometry(),
  ball: new T.SphereGeometry(0.5, 12, 8),
  pebble: new T.IcosahedronGeometry(0.5, 0),
  pole: new T.CylinderGeometry(0.5, 0.5, 1, 14),
  twig: new T.CylinderGeometry(0.32, 0.5, 1, 7),
  cap: new T.CylinderGeometry(0.32, 0.5, 1, 20),
};
let motion = null;
export function animateParts(x, y, z, pose, build, radius = 22) {
  const prior = motion;
  const made = (motion = { parts: [], pose, radius, origin: point(x, y, z) });
  build();
  motion = prior;
  return made;
}
let held = null;
export function capture(build) {
  const prior = held,
    list = (held = []);
  build();
  held = prior;
  return list;
}
export function tintPart() {}
export function boundsOf(parts, box = new T.Box3()) {
  return box;
}
const frame = new T.Matrix4(),
  q = new T.Quaternion(),
  euler = new T.Euler();
const placement = new T.Matrix4(),
  size = V(),
  center = V(),
  local = new T.Matrix4();
function matrix(x, y, z, rx, ry, rz, w = 1, h = 1, d = 1) {
  return placement.compose(center.set(x, y, z), q.setFromEuler(euler.set(rx, ry, rz, 'YXZ')), size.set(w, h, d));
}
export function group(x, y, z, yaw, fn, scale = 1, pitch = 0, roll = 0) {
  const prior = frame.clone();
  frame.multiply(matrix(x, y, z, pitch, yaw, roll, scale, scale, scale));
  fn();
  frame.copy(prior);
}
export const point = (x, y, z) => V(x, y, z).applyMatrix4(frame);
export const solids = [];
export function contact() {}
export function solid(x, y, z, w, h, d) {
  const b = new T.Box3(V(x - w / 2, y - h / 2, z - d / 2), V(x + w / 2, y + h / 2, z + d / 2)).applyMatrix4(frame);
  solids.push(b);
  return b;
}
const sx = V(),
  sy = V(),
  sz = V();
export function add(kind, x, y, z, w, h, d, col, map = 'white', rx = 0, ry = 0, rz = 0, mode = 'lit') {
  if (held) held.push({ id: kind + ':' + map, n: 0 });
  if (map === 'white' || map === 'limewash') return;
  const m = local.multiplyMatrices(frame, matrix(x, y, z, rx, ry, rz, w, h, d));
  m.extractBasis(sx, sy, sz);
  const e = m.elements;
  (sheets.places[map] ||= []).push({
    kind,
    mode,
    at: [+e[12].toFixed(3), +e[13].toFixed(3), +e[14].toFixed(3)],
    size: [+sx.length().toFixed(4), +sy.length().toFixed(4), +sz.length().toFixed(4)],
    // The way the face looks: its normal (local +z for a plane).
    out: [+(sz.x / sz.length()).toFixed(2), +(sz.y / sz.length()).toFixed(2), +(sz.z / sz.length()).toFixed(2)],
    room: current ? [current.i, current.left ? 'W' : 'E', current.level].join(' ') : '',
    tint: col,
    moving: !!motion,
  });
}
export const box = (x, y, z, w, h, d, c, map, ry = 0, rx = 0, rz = 0, mode) =>
  add('box', x, y, z, w, h, d, c, map, rx, ry, rz, mode);
export function wall(x, y, z, w, h, d, c, map) {
  box(x, y, z, w, h, d, c, map);
  solid(x, y, z, w, h, d);
}
export const pole = (x, y, z, r, h, c, map, mode) => add('pole', x, y, z, r * 2, h, r * 2, c, map, 0, 0, 0, mode);
export const ball = (x, y, z, w, h, d, c, map, mode) => add('ball', x, y, z, w, h, d, c, map, 0, 0, 0, mode);
export const plane = (x, y, z, w, h, c, map, ry = 0, rx = 0, rz = 0, mode) =>
  add('plane', x, y, z, w, h, 1, c, map, rx, ry, rz, mode);
export function line(x, y, z, X, Y, Z, r, col, kind = 'pole', map = 'white', mode) {
  const v = V(X - x, Y - y, Z - z),
    len = v.length();
  const a = new T.Euler().setFromQuaternion(q.setFromUnitVectors(V(0, 1, 0), v.normalize()), 'YXZ');
  add(kind, (x + X) / 2, (y + Y) / 2, (z + Z) / 2, 2 * r, len, 2 * r, col, map, a.x, a.y, a.z, mode);
}
export function ring(x, y, z, r, t, c, rx = 0, ry = 0, mode) {
  const id = 'ring' + (t / r).toFixed(3);
  shapes[id] ??= new T.TorusGeometry(1, t / r, 6, 32);
  add(id, x, y, z, r, r, r, c, 'white', rx, ry, 0, mode);
}
export const sun = V(0.3, 0.6, 0.2).normalize();
export const solarTime = { value: 0 };
export function material() {
  return dummy;
}
export function finish() {}
export async function warm() {}
export function reflections() {}
export function draw() {}
