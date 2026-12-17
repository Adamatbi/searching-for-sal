import * as T from 'three';
import { add, shapes, pi } from './render.js';

// A station describes half the vehicle at one longitudinal position.
// The commuter, the estate and the fastback can share stamped panels,
// but each needs a different roof, glass, pillars and parcel shelf.
const forms = [
  // end of deck, foot of screen, roof limits, rear and front rail heights
  [-1.762, 1.152, -1.036, 0.377, 1.395, 1.399],
  [-2.218, 1.152, -1.904, 0.383, 1.481, 1.418],
  [-1.852, 1.123, -0.827, 0.147, 1.287, 1.292],
];
const lerp = (a, b, t) => a + (b - a) * t;
const sweep = (t) => 4 * t * (1 - t);
const saturate = (t) => Math.min(1, Math.max(0, t));

export function frame(type) {
  const [back, front, lo, hi, heel, toe] = forms[type];
  const wagon = type === 1,
    coupe = type === 2;
  function belt(z) {
    const k = saturate((z - back) / (front - back));
    return [
      lerp(wagon ? 0.81 : 0.864, 0.864, k) + 0.043 * sweep(k),
      lerp(wagon ? 0.87 : 0.94, 0.89, k) + 0.019 * sweep(k),
    ];
  }
  function rail(z) {
    const k = saturate((z - lo) / (hi - lo));
    return [
      lerp(wagon ? 0.756 : 0.725, 0.717, k) - 0.011 * sweep(k),
      lerp(heel, toe, k) + (wagon ? 0.044 : 0.066) * sweep(k),
    ];
  }
  const endZ = (rear, t) =>
    rear ? lerp(back, lo, t) - sweep(t) * 0.018 : lerp(front, hi, t) + sweep(t) * 0.034;
  // The rails are the shared boundary curves of the glass panes, belt and roof.
  function side(z, t, displace = 0) {
    const [bx, by] = belt(z),
      [rx, ry] = rail(z);
    return [lerp(bx, rx, t) + 0.023 * sweep(t) + displace, lerp(by, ry, t), z];
  }
  function wind(u, t, rear = false, lift = 0) {
    const e = rear ? -1 : 1;
    const [x, y, z] = side(endZ(rear, t), t);
    const bend = 1 - u * u;
    return [
      u * x,
      y + bend * lerp(wagon && rear ? 0.072 : 0.068, 0.063, t) + 0.6 * lift,
      z + e * (bend * (0.071 + 0.019 * t) + lift),
    ];
  }
  function roof(u, k) {
    const z = lerp(lo, hi, k),
      [x, y] = rail(z);
    const bend = 1 - u * u;
    return [x * u, y + 0.063 * bend + 0.016 * sweep(k) * bend, z + (2 * k - 1) * 0.09 * bend];
  }
  return { back, front, lo, hi, belt, rail, endZ, side, wind, roof };
}

// Small parametric patches go into four contiguous vertex buffers for
// each body style. The treads and cabin furniture are shared elsewhere.
class Skin {
  constructor() {
    this.position = [];
    this.uv = [];
    this.faces = [];
  }
  sheet(cols, rows, fn, reverse = false) {
    const base = this.position.length / 3;
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        const u = i / cols,
          v = j / rows;
        this.position.push(...fn(u, v));
        this.uv.push(u, v);
        if (i && j) {
          const c = base + j * (cols + 1) + i,
            a = c - cols - 2,
            b = a + 1,
            d = c - 1;
          if (reverse) this.faces.push(a, c, b, c, a, d);
          else this.faces.push(a, b, c, c, d, a);
        }
      }
  }
  // A round extrusion keeps the rubber and stainless beading dimensional
  // when a player looks down the length of a sill.
  wire(n, fn, r) {
    const get = (t) => new T.Vector3(...fn(saturate(t)));
    const path = new T.CatmullRomCurve3(Array.from({ length: n + 1 }, (_, j) => get(j / n)));
    const xyz = path.computeFrenetFrames(n, false);
    const A = new T.Vector3(),
      B = new T.Vector3();
    this.sheet(6, n, (u, v) => {
      const i = Math.round(v * n),
        a = 2 * pi * u;
      return path
        .getPointAt(v, A)
        .add(B.copy(xyz.normals[i]).multiplyScalar(r * Math.cos(a)))
        .add(B.copy(xyz.binormals[i]).multiplyScalar(r * Math.sin(a)))
        .toArray();
    });
  }
  bake(id) {
    const geo = (shapes[id] = new T.BufferGeometry());
    geo.setAttribute('position', new T.Float32BufferAttribute(this.position, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2));
    geo.setIndex(this.faces);
    geo.computeVertexNormals();
  }
}
export function presses(profile) {
  for (let type = 0; type < 3; type++) {
    const painted = new Skin(),
      seal = new Skin(),
      polished = new Skin(),
      glass = new Skin(),
      lining = new Skin();
    const { back, front, lo, hi, belt, endZ, side, wind, roof } = frame(type);
    const wagon = type === 1,
      coupe = type === 2;
    // A thin liner under the roof catches reflected sky from the glass.
    painted.sheet(22, 16, (u, k) => roof(2 * u - 1, k), true);
    lining.sheet(15, 8, (u, k) => {
      const [x, y, z] = roof(2 * u - 1, k);
      return [0.992 * x, y - 0.029, z];
    });
    for (const rear of [false, true]) {
      const sign = rear ? -1 : 1;
      const base = rear ? back : front;
      const limit = rear ? -2.398 : 2.347;
      const edge = rear ? (wagon ? 0.078 : coupe ? 0.135 : 0.123) : 0.055;
      const half = 1 - edge;
      // Curved screen. Paint the pillars separately, with a rolled surround.
      glass.sheet(27, 11, (s, t) => wind(half * (2 * s - 1), t, rear), rear);
      for (const k of [-1, 1]) {
        painted.sheet(
          5,
          12,
          (u, t) => {
            const [x, y, z] = wind(k * lerp(half, 1, u), t, rear, 0.007 * sweep(u));
            return [x + 0.003 * k, y, z];
          },
          k * sign < 0,
        );
        seal.wire(15, (t) => wind(k * half, t, rear), 0.015);
        polished.wire(15, (t) => wind(k * (half + 0.017), t, rear, 0.007), 0.0037);
      }
      for (const t of [0, 1]) {
        seal.wire(21, (s) => wind(2 * s - 1, t, rear), t ? 0.016 : 0.027);
        if (t) polished.wire(21, (s) => wind(2 * s - 1, t, rear, 0.013), 0.0051);
      }
      // The profiled hood and trunk curve into the windscreen. There is
      // no sheet of body-coloured metal running through the occupants.
      function panel(u, v, raise = 0) {
        const [bx, by, bz] = wind(u, 0, rear);
        const z = lerp(bz, limit, v);
        const [w, y] = profile(z);
        const knee = saturate((Math.abs(u) - 0.712) / 0.288);
        const crease = Math.exp(-Math.pow((Math.abs(u) - 0.786) * 31, 2));
        const [wx, wy] = profile(bz);
        const crown = (x, y) => y + 0.022 - 0.027 * u * u - 0.065 * knee * knee;
        const correction = Math.pow(1 - v, 2);
        return [
          u * (w - 0.032) + (bx - u * (wx - 0.032)) * correction,
          crown(w, y) + (by - crown(wx, wy)) * correction + 0.012 * crease * sweep(v) + raise,
          z,
        ];
      }
      const span = rear && wagon ? 6 : 25;
      painted.sheet(25, span, (u, v) => panel(2 * u - 1, v), !rear);
      for (const s of [-1, 1]) {
        // Bridge to the original closed wheel tubs and outer quarter panel.
        painted.sheet(3, span, (u, v) => {
          const [x, y, z] = panel(s, v),
            [w, h] = profile(z);
          return [lerp(x, s * (w - 0.032), u), lerp(y, h - 0.07, u), z];
        });
        if (!rear || !wagon) seal.wire(18, (t) => panel(s * (0.812 + 0.025 * t), t * 0.95, 0.0009), 0.0042);
      }
      seal.wire(25, (u) => panel((u - 0.5) * 1.676, 0.949, 0.0011), 0.0045);
      if (rear)
        for (let j = 0; j < 10; j++) {
          const y = 0.071 + j * 0.079;
          seal.wire(9, (t) => wind((2 * t - 1) * (half - 0.021), y, true, -0.002), 0.0008);
        }
    }
    for (const s of [-1, 1]) {
      const mirror = ([x, y, z]) => [x * s, y, z];
      const flank = (z, t, lift) => mirror(side(z, t, lift));
      const a = coupe ? -0.542 : -0.218;
      const spans = wagon
        ? [
            [-1.187, -1.08],
            [-0.318, -0.191],
          ]
        : [[a - 0.069, a + 0.061]];
      for (const [lo, hi] of spans)
        seal.sheet(4, 7, (u, t) => flank(lerp(lo, hi, u) - 0.032 * t, t, 0.004 * sweep(u)), s > 0);
      const start = (t) => endZ(true, t),
        end = (t) => endZ(false, t);
      // Outside of the glass meets a continuous surround at all four corners.
      const widths = wagon ? [0.126, 0.104, 0.042] : coupe ? [0.304, 0.054] : [0.208, 0.055];
      function pillar(rear, t) {
        const width = rear ? widths[0] * (1 - 0.56 * t) : widths.at(-1);
        return endZ(rear, t) + (rear ? width : -width);
      }
      for (const rear of [true, false]) {
        painted.sheet(
          6,
          14,
          (u, t) => flank(lerp(endZ(rear, t), pillar(rear, t), u), t, 0.014 * sweep(u)),
          s > 0 === rear,
        );
        seal.wire(15, (t) => flank(pillar(rear, t), t), 0.014);
      }
      for (let j = 0; j <= spans.length; j++) {
        const get = (u, t, d = 0) => {
          const p = j === 0 ? pillar(true, t) : spans[j - 1][1] - 0.032 * t;
          const q = j === spans.length ? pillar(false, t) : spans[j][0] - 0.032 * t;
          return flank(lerp(p, q, u), t, d);
        };
        glass.sheet(12, 9, (u, t) => get(u, t), s > 0);
        for (const e of [0, 1]) {
          if (e ? j < spans.length : j > 0) seal.wire(6, (t) => get(e, t), 0.0096);
          seal.wire(14, (u) => get(u, e), 0.017);
          polished.wire(12, (u) => get(u, e, 0.014), 0.0052);
        }
      }
      // Gutter, clip-on brightwork and rolled door tops.
      for (const t of [0, 1]) {
        const rail = (u) => flank(lerp(start(t), end(t), u), t);
        painted.wire(27, rail, t ? 0.027 : 0.029);
        polished.wire(
          27,
          (u) => {
            const [x, y, z] = rail(u);
            return [x + 0.024 * s, y - (t ? -0.004 : 0.013), z];
          },
          t ? 0.005 : 0.0094,
        );
      }
      painted.sheet(
        4,
        38,
        (u, t) => {
          const z = lerp(back, front, t),
            [x, y] = belt(z),
            [w, h] = profile(z);
          return [s * lerp(w - 0.032, x, u), lerp(h - 0.07, y, u), z];
        },
        s < 0,
      );
      // Dark seals and sill pads continue all the way to the upholstery.
      lining.sheet(
        2,
        19,
        (u, t) => {
          const z = lerp(back, front, t),
            [x, y] = belt(z);
          return [s * lerp(x, 0.774, u), y - 0.034 * u, z];
        },
        s < 0,
      );
    }
    for (const [key, skin] of Object.entries({ painted, seal, polished, glass, lining }))
      skin.bake('shell-' + key + type);
  }
}
export function greenhouse(type, colour, trim) {
  for (const [key, c, mode] of [
    ['painted', colour, 'enamel'],
    ['seal', 0x151513, 'lit'],
    ['polished', 0xb3aba0, 'metal'],
    ['glass', 0xffffff, 'auto'],
    ['lining', trim, 'lit'],
  ])
    add('shell-' + key + type, 0, 0, 0, 1, 1, 1, c, 'white', 0, 0, 0, mode);
}
