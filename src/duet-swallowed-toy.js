// The tree that ate a taxi.
//
// The plane tree in the last pit on the west side before Perry Street
// (garden-height.js beds[2], (1.06, -20.6); street-trees.js draws its trunk
// as add('trunk', 0, 0, 0, 1, height, 1, bark, 'bark', 0, spin) in
// group(1.06, 0, -20.6, 0, ..., 1)) stands outside Lenox Books at 50, right
// across Hudson Street from the window of Brass & Bell. On the side of the
// trunk that faces the shop doors of 50, at seventy centimetres, the bark has a swelling on it the size of a fist,
// rolled thick and smooth like a pair of lips, and out of the lips pokes
// the nose of a toy car: a die-cast yellow cab, one sixty-fourth of the real
// thing. There is a chrome bumper worn down to the zinc, a grille, the right
// headlight, a scrap of checker band over the right front wheel, and the
// right front wheel itself. The left headlight went under the bark a long
// time ago. A fleck of its yellow is still caught in the fold below.
//
// Sol Bell (docs/people/sol.md) grew up over the shop, and the spring he
// was six the city put in a new whip of a plane tree across the street,
// tied to a stake that split its bark. He got the cab for his birthday that
// May and backed it into the split, nose out to the sidewalk, the way the
// hack drivers sat on the rank at Penn Station, to wait for a fare to come
// out of the bookshop with a parcel.
// After supper it wouldn't come out. His father, who could take down a
// pocket watch on a folded handkerchief, looked at it and said leave it:
// wood is slow, but it keeps good time. By the time Sol was driving a real
// one nights for Sal the tree had closed over the back doors, and by the
// time Lucy was in school, over the roof light. Sol still stops on his
// way to the shop of a morning and gives the wheel a flick with one finger,
// for luck. It still goes round. Nobody ever told it not to.
//
// Flick the wheel (F): it spins and runs down. Nothing else happens, which
// is the point.
//
// How it is drawn. The lips are their own mesh, a patch of bark laid over
// the trunk and pushed straight out of one of its flat faces, sampled on the
// very triangles of the 19-sided lathe (street.js turns it, street-trees.js
// sizes and spins it), and given the lathe's own UVs, so the bark texture
// runs on over the swelling without a seam, in the tree's own tint. Its
// edge sinks a few millimetres under the trunk, and its normals blend into
// the trunk's smooth ones before they get there. The car's body sits in
// the hollow of the lips and goes on back into the trunk, out of sight.
import * as T from "three";
import {
  add,
  plane,
  group,
  canvas,
  animateParts,
  shapes,
  pi,
  solids,
} from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { beds } from "./garden-height.js";
import { variation } from "./street-trees.js";

const { sin, cos, min, max, abs, atan2, hypot, floor, exp } = Math;
const tau = 2 * pi;

// ---- The tree, exactly as street-trees.js grows it --------------------------
const TREE = 2; // the pit at (1.06, -20.6), outside 50
const [BX, BZ, BS] = beds[TREE];
const grown = variation(16283 + TREE * 7634);
const SPIN = grown(-pi, pi),
  HEIGHT = grown(0.946, 1.077) + 0.19 * 1.36; // a west-side tree: lifted
const BARK = [0xf6d5b1, 0xd5b7a7, 0xf9cd98, 0xe6d9b7][TREE % 4];
const PROFILE = [
  [0.334, 0.0],
  [0.303, 0.045],
  [0.293, 0.093],
  [0.29, 0.183],
  [0.232, 0.403],
  [0.203, 0.932],
  [0.202, 1.481],
  [0.215, 1.97],
  [0.161, 2.41],
  [0.15, 2.73],
  [0, 2.81],
];
// Lathe vertex at column k (of 19) on profile row i, in the trunk's frame
// before street-trees.js sizes it (y by HEIGHT) and spins it.
function vertex(k, i) {
  const [r, y] = PROFILE[i],
    a = (k / 19) * tau;
  const m = 1 + 0.079 * cos(a * 7 + y * 0.86) + 0.057 * sin(a * 4 - y * 1.75);
  return [
    r * m * sin(a) + 0.055 * sin(y * 1.9),
    y,
    r * m * cos(a) - 0.067 * sin(y * 1.1),
  ];
}
const sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
const cross = (p, q) => [
  p[1] * q[2] - p[2] * q[1],
  p[2] * q[0] - p[0] * q[2],
  p[0] * q[1] - p[1] * q[0],
];
// The smooth normal three gives lathe vertex (k, i): the sum of the cross
// products of the faces round it (a b d and c d b in each quad).
const smooth = new Map();
function vertexNormal(k, i) {
  const key = k * 100 + i;
  if (smooth.has(key)) return smooth.get(key);
  const n = [0, 0, 0];
  const face = (A, B, C) => {
    const f = cross(
      sub(vertex(...C), vertex(...B)),
      sub(vertex(...A), vertex(...B)),
    );
    n[0] += f[0];
    n[1] += f[1];
    n[2] += f[2];
  };
  for (const [qk, qi] of [
    [k - 1, i - 1],
    [k, i - 1],
    [k - 1, i],
    [k, i],
  ]) {
    if (qi < 0 || qi >= PROFILE.length - 1) continue;
    const a = [qk, qi],
      b = [qk + 1, qi],
      c = [qk + 1, qi + 1],
      d = [qk, qi + 1];
    for (const [A, B, C] of [
      [a, b, d],
      [c, d, b],
    ])
      if ([A, B, C].some(([vk, vi]) => vk === k && vi === i)) face(A, B, C);
  }
  smooth.set(key, n);
  return n;
}
// A point on the faces of the lathe at angle phi and trunk height Y (the
// lathe's own y), with its UV and the interpolated smooth normal, all in
// the trunk's unsized frame.
function onLathe(phi, Y) {
  let i = 0;
  while (i < PROFILE.length - 2 && PROFILE[i + 1][1] < Y) i++;
  const ty = min(
    1,
    max(0, (Y - PROFILE[i][1]) / (PROFILE[i + 1][1] - PROFILE[i][1])),
  );
  const f = ((((phi / tau) % 1) + 1) % 1) * 19,
    k = floor(f),
    tk = f - k;
  // The quad is two triangles split on its b-d diagonal.
  let corners, w;
  if (tk + ty <= 1)
    ((corners = [
      [k, i],
      [k + 1, i],
      [k, i + 1],
    ]),
      (w = [1 - tk - ty, tk, ty]));
  else
    ((corners = [
      [k + 1, i + 1],
      [k, i + 1],
      [k + 1, i],
    ]),
      (w = [tk + ty - 1, 1 - tk, 1 - ty]));
  const p = [0, 0, 0],
    n = [0, 0, 0];
  corners.forEach(([ck, ci], j) => {
    const v = vertex(ck, ci),
      q = vertexNormal(ck, ci);
    const l = hypot(...q) || 1;
    for (let e = 0; e < 3; e++) {
      p[e] += w[j] * v[e];
      n[e] += (w[j] * q[e]) / l;
    }
  });
  return { p, n, uv: [(k + tk) / 19, (i + ty) / (PROFILE.length - 1)] };
}
// From the trunk's unsized frame to the street.
const CS = cos(SPIN),
  SS = sin(SPIN);
const toWorld = ([x, y, z]) => [
  BX + BS * (x * CS + z * SS),
  BS * y * HEIGHT,
  BZ + BS * (-x * SS + z * CS),
];
const normalToWorld = ([x, y, z]) => {
  const v = [x * CS + z * SS, y / HEIGHT, -x * SS + z * CS],
    l = hypot(...v) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};

// ---- Where the cab is ----------------------------------------------------------
// The trunk is fluted: lathe column 16 stands out as a ridge four
// centimetres proud of its neighbours. The cab sits in the middle of the
// flat face between columns 14 and 15, which looks at the shop doors of 50
// (world -x, a touch towards Perry Street), so that it meets the bark
// square on.
const PHI = (14.5 / 19) * tau;
const LIFT = 0.7; // metres above the pavement
const Y0 = LIFT / (BS * HEIGHT);
const C0 = onLathe(PHI, Y0);
const CENTRE = toWorld(C0.p);
// Arc length along the face per radian of lathe angle (the face is flat,
// so its points move evenly with the angle).
const RADIUS = (() => {
  const e = 0.05,
    a = toWorld(onLathe(PHI - e, Y0).p),
    b = toWorld(onLathe(PHI + e, Y0).p);
  return hypot(b[0] - a[0], b[2] - a[2]) / (2 * e);
})();
// Straight out of that face, level.
const OUT = (() => {
  const k = floor((PHI / tau) * 19);
  let i = 0;
  while (i < PROFILE.length - 2 && PROFILE[i + 1][1] < Y0) i++;
  const a = vertex(k, i),
    f = cross(sub(vertex(k + 1, i), a), sub(vertex(k, i + 1), a));
  const n = normalToWorld(f),
    l = hypot(n[0], n[2]);
  return [n[0] / l, 0, n[2] / l];
})();
const YAW = atan2(OUT[0], OUT[2]);
const PITCH = 0.07, // nose a little down
  ROLL = 0.06; // and leaning a little to its right

// The base of the bark at arc length s (along +phi, which is the cab's +x)
// and height t from the centre, with the outward direction there.
function base(s, t) {
  const phi = PHI + s / RADIUS,
    Y = (LIFT + t) / (BS * HEIGHT);
  const { p, n, uv } = onLathe(phi, Y);
  return { w: toWorld(p), out: OUT, n: normalToWorld(n), uv };
}

// ---- The lips -----------------------------------------------------------------
// In the cab's own plane: x along its width, y up its face.
const inCab = (s, t) => [
  s * cos(ROLL) + t * sin(ROLL),
  -s * sin(ROLL) + t * cos(ROLL),
];
function roundBox(x, y, cx, cy, hx, hy, r) {
  const qx = abs(x - cx) - hx + r,
    qy = abs(y - cy) - hy + r;
  return hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) - r;
}
// Distance outside the mouth the bark has left open: the nose, minus the
// left third of it that the bark has rolled over, and the pocket the right
// front wheel turns in.
function mouth(x, y) {
  const nose = roundBox(x, y, 0.0043, -0.0005, 0.0083, 0.006, 0.0035);
  const wheel = roundBox(x, y, 0.0143, -0.0058, 0.0042, 0.0068, 0.0026);
  return min(nose, wheel);
}
const smoothstep = (a, b, v) => {
  const u = min(1, max(0, (v - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
// Height of the bark above the trunk, in metres, at (s, t).
function lip(s, t) {
  const [x, y] = inCab(s, t);
  const sd = mouth(x, y);
  const th = atan2(y + 0.001, x - 0.004);
  const left = max(0, -cos(th)) ** 1.2,
    top = max(0, sin(th)),
    lowRight = max(0, -sin(th)) * max(0, cos(th));
  // The roll is thickest on the left, where it has swallowed the headlight,
  // thinnest under the wheel, and goes a little wavy as bark does.
  const H =
    (0.0105 + 0.0135 * left + 0.0065 * top * (1 - left) - 0.0045 * lowRight) *
    (1 + 0.06 * sin(th * 5 + 0.7));
  const width = 0.0055 + 0.0045 * (H / 0.03);
  const rim = H * (0.58 + 0.34 * left);
  // The broad swell of the trunk round what it has taken in.
  // It stays low under the wheel, which still has to turn.
  const swell =
    0.006 *
    (1 - 0.7 * min(1, 2 * lowRight)) *
    exp(-((max(sd, 0) / 0.025) ** 2));
  if (sd < 0) return max(-0.018, rim + swell + sd * 5);
  const u = sd / width;
  const roll =
    u < 1
      ? rim + (H - rim) * sin((u * pi) / 2)
      : H * exp(-(((u - 1) / (0.018 / width)) ** 2)) -
        0.0012 * exp(-(((u - 2.3) / 0.45) ** 2));
  return roll + swell - 0.004 * smoothstep(0.028, 0.052, sd);
}
// How much of the patch is still the trunk's own surface, for the normals.
const trunkness = (s, t) => smoothstep(0.03, 0.05, mouth(...inCab(s, t)));

function lips() {
  const N = 58,
    S = 0.075,
    sc = 0.003,
    tc = -0.002;
  const warp = (u) => S * (0.35 * u + 0.65 * u * u * u);
  const pos = [],
    uvs = [],
    tn = [],
    blend = [];
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const s = sc + warp((2 * i) / (N - 1) - 1),
        t = tc + warp((2 * j) / (N - 1) - 1);
      const b = base(s, t),
        d = lip(s, t);
      pos.push(b.w[0] + b.out[0] * d, b.w[1], b.w[2] + b.out[2] * d);
      uvs.push(...b.uv);
      tn.push(...b.n);
      blend.push(trunkness(s, t));
    }
  const ix = [];
  for (let j = 0; j < N - 1; j++)
    for (let i = 0; i < N - 1; i++) {
      const a = j * N + i;
      // s by t is outward, so these wind to face out of the trunk.
      ix.push(a, a + 1, a + N, a + 1, a + N + 1, a + N);
    }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uvs, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  // Ease the normals into the trunk's own before the lips go under it.
  const nrm = g.attributes.normal;
  for (let v = 0; v < nrm.count; v++) {
    const k = blend[v];
    const x = nrm.getX(v) * (1 - k) + tn[v * 3] * k,
      y = nrm.getY(v) * (1 - k) + tn[v * 3 + 1] * k,
      z = nrm.getZ(v) * (1 - k) + tn[v * 3 + 2] * k,
      l = hypot(x, y, z) || 1;
    nrm.setXYZ(v, x / l, y / l, z / l);
  }
  g.computeBoundingBox();
  g.computeBoundingSphere();
  shapes.duetSwallowedLips = g;
  add("duetSwallowedLips", 0, 0, 0, 1, 1, 1, BARK, "bark");
}

// ---- The cab ------------------------------------------------------------------
// Built in its own frame: +z out of the bark (the front bumper at z 0.0245),
// +y up, +x across its face. The body runs back to z -0.046, inside.
const yellow = 0xe3b844,
  zinc = 0x9c988e,
  tyre = 0x1c1b1a,
  grille = 0x2a2724;
const WHEEL = { x: 0.0142, y: -0.0062, z: 0.012, r: 0.0055, w: 0.0032 };

function paints() {
  // Sixty years of thumbs: yellow worn through to the zinc on every edge.
  canvas("duetToyPaint", 128, 128, (c, w, h) => {
    const r = variation(6201);
    c.fillStyle = "#e9c25a";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      c.fillStyle = r() < 0.5 ? "#d9ab3c55" : "#f4d98244";
      c.fillRect(r(0, w), r(0, h), r(2, 9), r(2, 9));
    }
    c.strokeStyle = "#a49d8e";
    c.lineWidth = 7;
    c.strokeRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) {
      const x = r(0, w),
        y = r(0, h),
        a = r(3, 11),
        b = r(2, 7);
      c.fillStyle = r() < 0.3 ? "#8a5228" : "#a7a296";
      c.beginPath();
      c.ellipse(x, y, a, b, r(0, pi), 0, tau);
      c.fill();
    }
  });
  // The scrap of checker band over the right front wheel.
  canvas("duetToyChecks", 96, 24, (c, w, h) => {
    c.fillStyle = "#e3bd52";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 2; j++) {
        if ((i + j) % 2) continue;
        c.fillStyle = i > 8 ? "#5a5248" : "#1f1d1a";
        c.fillRect(i * 8, j * 12 + 1, 8, 11);
      }
    c.fillStyle = "#a39e92";
    c.beginPath();
    c.ellipse(70, 14, 16, 8, 0.3, 0, tau);
    c.fill();
  });
}

const spin = {
  start: null,
  from: 0,
  angle: 0,
  kick: 0,
  flicks: 0,
  seen: false,
  at: 0,
};
let wheelRig = null;
const trunkSolid = [];
const DRAG = 1.1;

function wheel() {
  const { x, y, z, r, w } = WHEEL;
  add("pole", x, y, z, 2 * r, w, 2 * r, tyre, "white", 0, 0, pi / 2);
  // The tread, a shade lighter where it has rolled on pavement.
  add(
    "pole",
    x,
    y,
    z,
    2 * r + 0.0003,
    w * 0.7,
    2 * r + 0.0003,
    0x2d2b29,
    "white",
    0,
    0,
    pi / 2,
  );
  // The spun hub, and three rivets so a turn can be seen.
  add(
    "pole",
    x + 0.0004,
    y,
    z,
    0.0062,
    w + 0.0002,
    0.0062,
    zinc,
    "white",
    0,
    0,
    pi / 2,
    "metal",
  );
  add(
    "pole",
    x + 0.0006,
    y,
    z,
    0.0022,
    w + 0.0006,
    0.0022,
    0x6e6a62,
    "white",
    0,
    0,
    pi / 2,
    "metal",
  );
  for (let k = 0; k < 3; k++) {
    const a = (k * tau) / 3 + 0.4;
    add(
      "ball",
      x + w / 2 + 0.0007,
      y + 0.0019 * cos(a),
      z + 0.0019 * sin(a),
      0.0007,
      0.0007,
      0.0007,
      0x3b3833,
    );
  }
  // A white scuff on the sidewall from some kerb in 1962.
  add(
    "box",
    x + w / 2 + 0.0001,
    y + 0.0042,
    z,
    0.0003,
    0.0013,
    0.0021,
    0xcfc9bb,
  );
}

function cab() {
  // Lower body and the hood, to the front corners.
  add(
    "box",
    0,
    -0.0025,
    -0.011,
    0.028,
    0.01,
    0.07,
    0xffffff,
    "duetToyPaint",
    0,
    0,
    0,
    "porcelain",
  );
  add(
    "box",
    0,
    0.0046,
    -0.0093,
    0.026,
    0.0044,
    0.0616,
    0xffffff,
    "duetToyPaint",
    0,
    0,
    0,
    "porcelain",
  );
  // The rounded front of the hood.
  add(
    "pole",
    0,
    0.0046,
    0.0215,
    0.0044,
    0.026,
    0.0044,
    yellow,
    "white",
    0,
    0,
    pi / 2,
    "porcelain",
  );
  // Grille, between the lamps.
  add(
    "box",
    0.0004,
    -0.0006,
    0.0241,
    0.0136,
    0.0046,
    0.0012,
    grille,
    "white",
    0,
    0,
    0,
    "metal",
  );
  for (let k = 0; k < 5; k++)
    add(
      "box",
      -0.0052 + k * 0.0028,
      -0.0006,
      0.02475,
      0.0007,
      0.0042,
      0.0003,
      0x77736a,
      "white",
      0,
      0,
      0,
      "metal",
    );
  // The bumper, worn to bare zinc.
  add(
    "box",
    0,
    -0.0057,
    0.0247,
    0.0292,
    0.0026,
    0.0024,
    0xb3afa5,
    "white",
    0,
    0,
    0,
    "metal",
  );
  // Headlights: the right one, and the left one the tree has.
  for (const sx of [-1, 1]) {
    add(
      "pole",
      sx * 0.0096,
      0.0011,
      0.0241,
      0.0046,
      0.0013,
      0.0046,
      zinc,
      "white",
      pi / 2,
      0,
      0,
      "metal",
    );
    add(
      "pole",
      sx * 0.0096,
      0.0011,
      0.0246,
      0.0034,
      0.0008,
      0.0034,
      0xf0ead2,
      "white",
      pi / 2,
      0,
      0,
      "glass",
    );
  }
  // The checker band on the right flank, over the wheel arch.
  plane(
    0.01403,
    0.0012,
    0.0172,
    0.0128,
    0.0029,
    0xffffff,
    "duetToyChecks",
    pi / 2,
    0,
    0,
    "porcelain",
  );
  // The arch, dark round the wheel, and the void behind it where the bark
  // falls away.
  add(
    "pole",
    0.01406,
    WHEEL.y,
    WHEEL.z,
    0.0128,
    0.0001,
    0.0128,
    0x1b1714,
    "white",
    0,
    0,
    pi / 2,
  );
  add("box", 0.0146, -0.0086, 0.002, 0.0072, 0.0052, 0.0006, 0x160f0a);
  // Chips through to the metal on the hood, and a freckle of rust.
  for (const [x, z, w, d, col] of [
    [0.0065, 0.0178, 0.0026, 0.0018, 0x9d988c],
    [-0.0012, 0.0128, 0.0016, 0.0022, 0x8c5129],
    [0.0101, 0.0098, 0.0012, 0.0012, 0x9d988c],
  ])
    add("box", x, 0.00685, z, w, 0.0002, d, col, "white", 0, 0, 0, "metal");
  wheelRig = animateParts(
    WHEEL.x,
    WHEEL.y,
    WHEEL.z,
    (m, time) => {
      if (spin.start === null) {
        spin.start = time;
        spin.from = spin.angle;
      }
      const dt = time - spin.start;
      spin.angle = spin.from + (spin.kick / DRAG) * (1 - exp(-DRAG * dt));
      // Rolling forward, out of the bark: the top of the wheel goes out.
      m.makeRotationX(spin.angle);
      return dt > 7;
    },
    wheel,
    6,
  );
}

// A fleck of the yellow, caught in the fold of the lower lip.
function surfaceAt(s, t) {
  const b = base(s, t),
    d = lip(s, t);
  return [b.w[0] + b.out[0] * d, b.w[1], b.w[2] + b.out[2] * d];
}
function fleck() {
  const s = -0.0115,
    t = -0.0105,
    e = 0.0008;
  const p = surfaceAt(s, t),
    up = surfaceAt(s, t + e),
    down = surfaceAt(s, t - e);
  // The slope of the lip there, as rise over run outward.
  const run = (up[0] - down[0]) * OUT[0] + (up[2] - down[2]) * OUT[2];
  group(p[0], p[1], p[2], YAW, () =>
    add(
      "box",
      0,
      0,
      0.0002,
      0.0021,
      0.0015,
      0.00035,
      0xe1b84c,
      "white",
      atan2(run, 2 * e),
      0,
      0.5,
      "porcelain",
    ),
  );
}

function flick() {
  spin.kick = 38 + 6 * (spin.flicks++ % 3);
  spin.start = null;
  spin.at = performance.now();
  if (wheelRig) wheelRig.asleep = false;
  if (!spin.seen) {
    spin.seen = true;
    worked.listen?.("egg", {
      id: "swallowed-toy",
      name: "Parked",
      line: "Found a toy taxi the plane tree outside 50 has almost swallowed: only its bumper, one headlight and a front wheel still poke out of the bark, and the wheel still turns. Sol Bell backed it in there when he was six.",
    });
  }
}

export function swallowedToy() {
  paints();
  lips();
  group(
    CENTRE[0],
    CENTRE[1],
    CENTRE[2],
    YAW,
    () => {
      cab();
      // The trunk's own collision box (street-trees.js: solid(0, 1.48, 0,
      // 0.502, 2.96, 0.502) in the tree's frame) reaches out past the
      // nose of the cab, so the hand is told it is the thing itself and
      // may reach through it. It is found when first needed, since the
      // trees may be planted after this.
      const hand = touch(
        WHEEL.x + 0.002,
        WHEEL.y,
        WHEEL.z,
        0.035,
        1.1,
        () => (spin.seen ? "Flick the wheel again" : "Flick the little wheel"),
        () => flick(),
        () => {
          if (!trunkSolid.length) {
            const box = solids.find(
              (b) =>
                abs((b.min.x + b.max.x) / 2 - BX) < 0.02 &&
                abs((b.min.z + b.max.z) / 2 - BZ) < 0.02 &&
                abs(b.max.y - b.min.y - 2.96 * BS) < 0.02,
            );
            if (box) trunkSolid.push(box);
          }
          return true;
        },
      );
      hand.skip = trunkSolid;
    },
    1,
    PITCH,
    ROLL,
  );
  fleck();
  if (typeof window !== "undefined") {
    const local = (x, y, z) => {
      const v = new T.Vector3(x, y, z).applyEuler(
        new T.Euler(PITCH, YAW, ROLL, "YXZ"),
      );
      return {
        x: +(CENTRE[0] + v.x).toFixed(3),
        y: +(CENTRE[1] + v.y).toFixed(3),
        z: +(CENTRE[2] + v.z).toFixed(3),
      };
    };
    window.__duetSwallowedToy = {
      where: () => ({
        bark: {
          x: +CENTRE[0].toFixed(3),
          y: +CENTRE[1].toFixed(3),
          z: +CENTRE[2].toFixed(3),
        },
        bumper: local(0, -0.0057, 0.026),
        wheel: local(WHEEL.x, WHEEL.y, WHEEL.z),
        facing: +YAW.toFixed(3),
        tree: { x: BX, z: BZ },
      }),
      flick,
      state: () => ({ ...spin, angle: +spin.angle.toFixed(2) }),
    };
  }
}
