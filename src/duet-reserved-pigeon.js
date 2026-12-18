// RESERVED: FRANK. Over Tiny Town at 45 Hudson, the stone band that caps
// the shopfront (facades.js facade(): box(0, 4.112, 0.159, 9.992, 0.052,
// 0.298), its top 4.138 up, between the brick of the second floor at local
// z 0.133 and its front edge at 0.308) is the best pigeon ledge on the east
// side: sheltered, sunny after lunch, and a fine view of everybody's hat.
// In the spring, after one more summer of the toy shop's sign coming
// through white, the landlord had a man go along it with a caulking gun
// and a box of anti-pigeon spikes: steel wires splayed in fans from a
// clear plastic strip, nine metres of them, end to end.
//
// Lou Byrne has the second floor (docs/people/lou.md: the rigger who goes
// in early to Pier 46, the gloves on the bent forks by his door, his
// mother Frances and the Monday wash). For years he had been sharing his
// afternoons with one bird in particular, a big grey cock with a ragged
// tail who sits on that band just right of the middle window, past Lou's
// elbow when he leans out. The winter before, Lou had cut a hitch of
// sewing thread off the bird's left foot with his side-cutters; it healed
// dark and curled and a toe short, and he still mostly stands on the
// right one, which is pink, with the other drawn up into his feathers.
// The Sunday after the spikes went in, Lou leaned out of the middle window
// with the same cutters and took a hand's width out of the strip, about
// 25 cm, clipping the wires down to stubs and leaving the clear base.
// Frances, on her Monday, folded one of her dish towels in three for it,
// the way she folds everything, and put a bottle cap of water beside it,
// which Lou tops up when he waters the window box. The sign is a corner of
// her cookie box on an ice-pop stick, pushed down among the wires at the
// end of the gap, in Lou's pencil capitals: RESERVED: FRANK.
//
// Frank is for Frances. The bird watches the street the way she used to
// from the fourth floor on Sullivan Street, and lets nothing go in a wind.
// Lou has not told her so and she has not asked; she calls him "your
// friend". His tail is ragged because he still backs into the spikes when
// he turns round, and two of his down feathers are caught on them to prove
// it. (No relation to the dachshund who waits outside Brass & Bell; they
// have never met.)
//
// He is there most of the day: turning his head to look at the street
// with one eye and then the other, now and then fluffing up and shaking
// out. After the lamps come on he roosts, puffed round, head sunk in.
// Look up at him (F) and he gives you one eye, then the other, and has a
// sip from his bottle cap.
//
// Built in 45's own frame (block.js: group(15.35, 0, 12, -pi / 2)), so
// world x = 15.35 - local z and world z = 12 + local x. The spikes are one
// shared geometry for a 30 cm length of strip, placed 30 times, and a
// single box for the clear base; the bird is built like the street
// pigeons in pigeons.js (same shapes and colours) at 1.1 times the size.
import * as T from "three";
import {
  add,
  box,
  line,
  plane,
  group,
  canvas,
  point,
  shapes,
  animateParts,
  eye,
  pi,
} from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { write } from "./handwriting.js";
import { lampPower } from "./moment.js";

const { sin, cos, min, max, exp, floor, atan2, PI } = Math;

// 45 Hudson and its stone band, in the building's frame.
const HOUSE = { x: 15.35, z: 12, yaw: -pi / 2 };
const LEDGE = 4.138; // top of the stone band
const STRIP = { z: 0.222, w: 0.028, t: 0.004, from: -4.74, to: 4.52 };
const MODULE = 0.3; // one placed length of spikes
// The clipped gap, just right of the middle window (bay -0.697, whose sill
// ends at 0.161; the next sill starts at 2.06).
const GAP = { a: 0.36, b: 0.62 };
const STATIONS = [0.025, 0.075, 0.125, 0.175, 0.225, 0.275];
// Each station: four wires, as [root x, root z, lean x, lean z, length]; the
// leans are tangents off the vertical.
const WIRES = [
  [-0.006, -0.007, -0.05, -0.61, 0.105],
  [0.006, 0.007, 0.05, 0.61, 0.105],
  [-0.004, 0, -0.14, 0, 0.115],
  [0.004, 0, 0.14, 0, 0.112],
];
const TOWEL = { x: GAP.a + 0.1, z: 0.222, w: 0.15, d: 0.1, h: 0.016 };
const FEET = {
  x: GAP.a + 0.1,
  y: LEDGE + STRIP.t + TOWEL.h,
  z: 0.222,
  yaw: 1.396, // facing along the band, a little out
  scale: 1.1,
};
// The cap sits where his beak comes down on a full dip.
const CAP = {
  x: FEET.x + 0.135 * sin(FEET.yaw),
  z: 0.262,
  r: 0.0145,
  h: 0.0065,
};
const SIGN = { x: GAP.b + 0.032, z: 0.243, stick: 0.165, w: 0.07, h: 0.04 };

const ink = 0x27272e,
  rose = 0xc65e63,
  stump = 0x6b5a62,
  ash = 0xa3abb5,
  slate = 0x5a6273,
  steel = 0xb4b9bc,
  clear = 0xdfe8e6,
  stick = 0xd9b47c,
  card = 0xc9a77a;

const state = {
  now: 0,
  greet: null,
  met: false,
  origin: new T.Vector3(),
  forward: new T.Vector3(),
  side: new T.Vector3(),
};

// One three-sided wire from p to q, pushed into a geometry's arrays.
function wireInto(pos, nor, uv, p, q, r) {
  const d = new T.Vector3().subVectors(q, p).normalize();
  const u = new T.Vector3(0, 0, 1).cross(d);
  if (u.lengthSq() < 1e-6) u.set(1, 0, 0);
  u.normalize();
  const v = new T.Vector3().crossVectors(d, u);
  const ring = [0, 1, 2].map((k) => {
    const a = (k * 2 * PI) / 3;
    return new T.Vector3()
      .addScaledVector(u, cos(a))
      .addScaledVector(v, sin(a));
  });
  for (let k = 0; k < 3; k++) {
    const A = ring[k],
      B = ring[(k + 1) % 3];
    const quad = [
      [p, A, 0],
      [p, B, 1],
      [q, B, 1],
      [p, A, 0],
      [q, B, 1],
      [q, A, 0],
    ];
    for (const [c, n, s] of quad) {
      pos.push(c.x + n.x * r, c.y + n.y * r, c.z + n.z * r);
      nor.push(n.x, n.y, n.z);
      uv.push(s, c === q ? 1 : 0);
    }
  }
}

function spikeGeometry() {
  const pos = [],
    nor = [],
    uv = [];
  const p = new T.Vector3(),
    q = new T.Vector3();
  for (const x of STATIONS)
    for (const [dx, dz, lx, lz, len] of WIRES) {
      p.set(x + dx, -0.002, dz);
      const d = new T.Vector3(lx, 1, lz).normalize();
      q.copy(p).addScaledVector(d, len + 0.002);
      wireInto(pos, nor, uv, p, q, 0.0008);
    }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.computeBoundingSphere();
  return g;
}

function paints() {
  // A corner of a cookie box, lettered in Lou's pencil.
  canvas("duetFrankSign", 140, 80, (c, w, h) => {
    c.fillStyle = "#e9dcc0";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(150,110,60,0.22)";
    c.fillRect(0, h - 9, w, 9);
    c.strokeStyle = "rgba(120,90,50,0.35)";
    c.lineWidth = 2;
    c.strokeRect(2, 2, w - 4, h - 4);
    const pencil = { who: "lou", tool: "pencil", color: "#2e2c2a" };
    write(c, "RESERVED:", 10, 32, { ...pencil, px: 24 });
    write(c, "FRANK", 24, 66, { ...pencil, px: 32 });
  });
  // Frances's dish towel, folded in three: cream cotton, a red stripe.
  canvas("duetFrankTowel", 64, 64, (c, w, h) => {
    c.fillStyle = "#ece6d6";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(120,110,90,0.12)";
    for (let i = 0; i < w; i += 2) c.fillRect(i, 0, 1, h);
    for (let j = 0; j < h; j += 2) c.fillRect(0, j, w, 1);
    c.fillStyle = "#b0463c";
    c.fillRect(0, 10, w, 5);
    c.fillRect(0, 18, w, 2);
    c.fillStyle = "rgba(90,80,70,0.18)";
    c.fillRect(0, h - 6, w, 6);
  });
}

// The clear strip and the wires, and the stubs in the gap.
function spikes() {
  shapes.duetFrankSpikes ??= spikeGeometry();
  shapes.duetFrankWire ??= new T.CylinderGeometry(0.5, 0.5, 1, 3, 1, true);
  const y = LEDGE + STRIP.t;
  box(
    (STRIP.from + STRIP.to) / 2,
    LEDGE + STRIP.t / 2,
    STRIP.z,
    STRIP.to - STRIP.from,
    STRIP.t,
    STRIP.w,
    clear,
    "white",
    0,
    0,
    0,
    "glass",
  );
  // A bead of grey sealant along the back edge of the strip.
  box(
    (STRIP.from + STRIP.to) / 2,
    LEDGE + 0.0012,
    STRIP.z - STRIP.w / 2 - 0.002,
    STRIP.to - STRIP.from,
    0.0024,
    0.004,
    0x8d8f8c,
  );
  for (let x = GAP.a - MODULE; x >= STRIP.from - 1e-6; x -= MODULE)
    add(
      "duetFrankSpikes",
      x,
      y,
      STRIP.z,
      1,
      1,
      1,
      steel,
      "white",
      0,
      0,
      0,
      "alloy",
    );
  for (let x = GAP.b; x + MODULE <= STRIP.to + 1e-6; x += MODULE)
    add(
      "duetFrankSpikes",
      x,
      y,
      STRIP.z,
      1,
      1,
      1,
      steel,
      "white",
      0,
      0,
      0,
      "alloy",
    );
  // Clipped to stubs, bright where the cutters went through.
  for (let x = GAP.a + 0.025; x < GAP.b - 0.01; x += 0.05)
    for (const [dx, dz, lx, lz] of WIRES) {
      const d = new T.Vector3(lx, 1, lz).normalize(),
        len = 0.006 + 0.003 * (((x * 97) | 0) % 2);
      const px = x + dx,
        pz = STRIP.z + dz;
      line(
        px,
        y - 0.001,
        pz,
        px + d.x * len,
        y + d.y * len,
        pz + d.z * len,
        0.0008,
        steel,
        "duetFrankWire",
        "white",
        "alloy",
      );
    }
  // Two of Frank's down feathers, snagged on the wires behind his tail.
  for (const [x, z, h, rz] of [
    [GAP.a - 0.135, STRIP.z - 0.03, 0.086, 0.9],
    [GAP.a - 0.29, STRIP.z + 0.035, 0.1, -0.5],
  ])
    add(
      "plume",
      x,
      y + h,
      z,
      0.012,
      0.004,
      0.028,
      0xc2c6cc,
      "white",
      0.3,
      0.6,
      rz,
    );
}

function towel() {
  group(TOWEL.x, LEDGE + STRIP.t, TOWEL.z, 0.08, () => {
    box(
      0,
      TOWEL.h / 2,
      0,
      TOWEL.w,
      TOWEL.h,
      TOWEL.d,
      0xffffff,
      "duetFrankTowel",
    );
    // The folded edges, rounded over.
    for (const s of [-1, 1])
      add(
        "pole",
        0,
        TOWEL.h * (s < 0 ? 0.35 : 0.65),
        (s * TOWEL.d) / 2,
        TOWEL.h * 0.7,
        TOWEL.w * 0.985,
        TOWEL.h * 0.7,
        0xe4dccb,
        "white",
        0,
        0,
        pi / 2,
      );
    // The red stripe shows on the fold too.
    box(-0.03, TOWEL.h + 0.0004, -0.035, 0.02, 0.0008, 0.03, 0xb0463c);
  });
}

function capAndSign() {
  // An old crown cap, upside down, a little water in it.
  add(
    "cap",
    CAP.x,
    LEDGE + CAP.h / 2,
    CAP.z,
    CAP.r * 2,
    CAP.h,
    CAP.r * 2,
    0x8a3a30,
    "white",
    pi,
    0,
    0,
    "alloy",
  );
  add(
    "pole",
    CAP.x,
    LEDGE + CAP.h - 0.002,
    CAP.z,
    CAP.r * 1.7,
    0.001,
    CAP.r * 1.7,
    0x9ab2b8,
    "white",
    0,
    0,
    0,
    "glass",
  );
  // The ice-pop stick, pushed down among the wires into the strip.
  const y0 = LEDGE + STRIP.t;
  box(SIGN.x, y0 + SIGN.stick / 2, SIGN.z, 0.0095, SIGN.stick, 0.0022, stick);
  // The card, tipped back a little so it reads from the sidewalk.
  const cy = y0 + SIGN.stick - SIGN.h / 2 - 0.006;
  plane(
    SIGN.x,
    cy,
    SIGN.z + 0.0075,
    SIGN.w,
    SIGN.h,
    0xffffff,
    "duetFrankSign",
    0,
    0.22,
    -0.03,
  );
  plane(
    SIGN.x,
    cy,
    SIGN.z + 0.0063,
    SIGN.w,
    SIGN.h,
    card,
    "white",
    pi,
    -0.22,
    0.03,
  );
  // A wrap of tape round stick and card.
  box(
    SIGN.x,
    cy - SIGN.h / 2 + 0.006,
    SIGN.z + 0.002,
    0.014,
    0.006,
    0.012,
    0xd8d2b8,
  );
}

// Frank, nose along +z, up +y, after the street pigeons (pigeons.js).
function frank() {
  const ell = (x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0, mode) =>
    add("ball", x, y, z, w, h, d, c, "white", rx, ry, rz, mode);
  const quill = (x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0) =>
    add("plume", x, y, z, w, h, d, c, "white", rx, ry, rz);

  // The pink foot he stands on (street side), and the dark one, drawn up.
  {
    const a = -0.019,
      b = -0.012;
    line(a, 0.081, b, a, 0.033, b - 0.017, 0.0046, rose, "twig");
    line(a, 0.033, b - 0.017, a, 0.006, b, 0.0036, rose, "twig");
    ell(a, 0.033, b - 0.017, 0.009, 0.012, 0.009, rose);
    for (let j = -1; j <= 1; j++) {
      const q = a + j * 0.014,
        r = b + (j ? 0.026 : 0.033);
      line(a, 0.006, b, q, 0.003, r, 0.0022, rose, "twig");
      line(q, 0.003, r, q + 0.002 * j, 0.001, r + 0.005, 0.0012, ink, "twig");
    }
    line(a, 0.006, b, a, 0.003, b - 0.014, 0.0022, rose, "twig");
  }
  {
    const a = 0.02,
      b = 0.008;
    line(a, 0.08, b - 0.01, a, 0.06, b + 0.004, 0.0042, stump, "twig");
    ell(a, 0.058, b + 0.006, 0.011, 0.01, 0.012, stump);
    // Two toes curled under, and the stub of the third.
    line(
      a,
      0.057,
      b + 0.008,
      a - 0.006,
      0.052,
      b + 0.02,
      0.0022,
      stump,
      "twig",
    );
    line(
      a - 0.006,
      0.052,
      b + 0.02,
      a - 0.004,
      0.048,
      b + 0.014,
      0.0018,
      stump,
      "twig",
    );
    line(
      a,
      0.057,
      b + 0.008,
      a + 0.004,
      0.051,
      b + 0.017,
      0.0022,
      stump,
      "twig",
    );
    ell(a + 0.009, 0.055, b + 0.01, 0.005, 0.005, 0.005, stump);
  }

  // Body, wings and the ragged tail, which fluff together.
  const fluff = (m, time) => {
    state.now = time;
    const night = lampPower.value > 0.5;
    const period = 34,
      u = (time + 11) % period;
    let f = u < 1.8 ? sin((pi * u) / 1.8) : 0;
    const shake = u > 0.5 && u < 1.3 ? 0.07 * sin(u * 38) * f : 0;
    if (night) f = max(f, 0.55);
    m.makeRotationZ(shake).scale(
      new T.Vector3(1 + 0.11 * f, 1 + 0.12 * f, 1 + 0.05 * f),
    );
  };
  animateParts(
    0,
    0.106,
    -0.01,
    fluff,
    () => {
      // [lateral, length factor, extra yaw, extra roll, split]
      const tail = [
        [-3, 0.86, 0, 0.1, 0],
        [-2, 1, 0, 0, 0],
        [-1, 0.68, 0.05, 0, 0],
        [0, 1, 0, 0, 1],
        [1, 0, 0, 0, 0],
        [2, 0.94, 0.13, 0, 0],
        [3, 0.78, -0.04, 0.5, 0],
      ];
      for (const [j, k, ey, er, split] of tail) {
        const ry = -0.049 * j + ey;
        if (k) {
          const L = 0.15 * k;
          if (split)
            for (const s of [-1, 1])
              quill(
                j * 0.008 + s * 0.003,
                0.117,
                -0.058 - L / 2,
                0.011,
                0.007,
                L,
                ink,
                0.18,
                ry + s * 0.05,
                er,
              );
          else
            quill(
              j * 0.008,
              0.117,
              -0.058 - L / 2,
              0.023,
              0.008,
              L,
              ink,
              0.18,
              ry,
              er,
            );
        }
        const L2 = 0.127 * (k ? max(k, 0.8) : 0.6);
        quill(
          j * 0.008,
          0.119,
          -0.062 - L2 / 2,
          0.023,
          0.008,
          L2,
          slate,
          0.18,
          ry,
          er,
        );
      }
      ell(0, 0.106, -0.008, 0.108, 0.115, 0.199, slate, -0.14);
      ell(0, 0.114, 0.032, 0.097, 0.112, 0.123, slate, -0.25);
      for (const s of [-1, 1]) {
        ell(s * 0.034, 0.116, -0.034, 0.053, 0.092, 0.163, ash, 0.055);
        for (let j = 0; j < 7; j++) {
          const a = j / 6;
          quill(
            s * (0.038 + 0.012 * sin(pi * a)),
            0.094 + a * 0.044,
            -0.092,
            0.015,
            0.018,
            0.157 - a * 0.037,
            j % 2 ? slate : ink,
            0.24 - a * 0.14,
            s * 0.148,
          );
        }
        for (let j = 0; j < 3; j++)
          for (let k = 0; k < 6; k++) {
            const u = k / 5;
            quill(
              s * (0.047 + 0.011 * sin(pi * u) - j * 0.002),
              0.084 + 0.062 * u + 0.003 * j,
              -0.061 + j * 0.022 + 0.011 * sin(pi * u),
              0.008,
              0.021,
              0.069,
              j === 0 && k < 5 ? ink : ash,
              0.234 - u * 0.26,
              -s * 0.159,
            );
          }
      }
    },
    26,
  );

  // The head: idle glances, a look with each eye when greeted, a sip, and
  // sunk in for the night.
  const euler = new T.Euler(),
    to = new T.Vector3();
  let yaw = 0,
    tuck = 0,
    last = null;
  const bump = (t, c, w) => exp(-((t - c) ** 2) / w);
  const hash = (n) => {
    const s = sin(n * 127.1 + 311.7) * 43758.5453;
    return s - floor(s);
  };
  const head = (m, time) => {
    state.now = time;
    const dt = last === null ? 0 : min(0.1, max(0, time - last));
    last = time;
    const night = lampPower.value > 0.5;
    let target,
      dip = 0,
      cock = 0;
    const g = state.greet === null ? Infinity : time - state.greet;
    if (g >= 0 && g < 6) {
      // Where you are, as a turn of his head.
      to.subVectors(eye.position, state.origin);
      const bearing = atan2(to.dot(state.side), to.dot(state.forward));
      if (g < 2.3) target = bearing + 1.0;
      else if (g < 4) target = bearing - 1.0;
      else {
        target = -0.12;
        dip = bump(g, 4.5, 0.03) + bump(g, 5.2, 0.03);
      }
      // The wall is on his right: he can only glance that way.
      target = max(-2.1, min(0.5, target));
      cock = g < 4 ? 0.12 * sin(g * 2.2) : 0;
    } else if (night) {
      target = 0.25;
    } else {
      // A new look every few seconds, held, and now and then a sip.
      const span = 3.1,
        n = floor((time + 5) / span),
        h = hash(n);
      target = h < 0.25 ? 0 : -1.1 + 1.6 * hash(n + 0.5);
      const s = (time + 23) % 71;
      if (s < 1.6) {
        target = -0.12;
        dip = bump(s, 0.6, 0.03);
      }
      cock = 0.05 * sin(time * 0.9);
    }
    // Pigeons snap their heads round rather than swing them.
    yaw += (target - yaw) * min(1, dt * 14);
    tuck += ((night && g >= 6 ? 1 : 0) - tuck) * min(1, dt * 1.5);
    m.makeRotationFromEuler(
      euler.set(
        0.03 * sin(time * 2.6) + 1.306 * dip + 0.35 * tuck,
        yaw,
        cock,
        "YXZ",
      ),
    );
    m.setPosition(0, -0.022 * tuck, -0.016 * tuck);
  };
  animateParts(
    0,
    0.099,
    0.015,
    head,
    () => {
      ell(0, 0.148, 0.052, 0.079, 0.123, 0.081, 0x4b475b, 0.61);
      ell(0, 0.157, 0.058, 0.076, 0.082, 0.079, 0x396e68, 0.62, 0, 0, "metal");
      ell(0, 0.172, 0.068, 0.07, 0.064, 0.071, 0x305360, 0.64, 0, 0, "metal");
      for (const s of [-1, 1]) {
        for (let j = 0; j < 8; j++) {
          const angle = (j - 3.5) * 0.277;
          quill(
            s * 0.038 * cos(angle),
            0.143 + 0.022 * sin(angle),
            0.061 + 0.028 * sin(angle),
            0.009,
            0.014,
            0.033,
            [0x356266, 0x763f69, 0x417e70, 0x3a6e80][j % 4],
            0.7,
            s * 0.135,
            s * 0.28,
          );
        }
      }
      ell(0, 0.187, 0.076, 0.066, 0.067, 0.077, 0x414b59, -0.025);
      ell(0, 0.198, 0.078, 0.061, 0.047, 0.068, 0x4e596b);
      for (const s of [-1, 1]) {
        ell(0.029 * s, 0.189, 0.089, 0.008, 0.015, 0.015, 0xb89889);
        ell(0.032 * s, 0.189, 0.089, 0.006, 0.011, 0.011, 0xea9b46);
        ell(0.034 * s, 0.189, 0.089, 0.005, 0.007, 0.007, 0x100f13);
        ell(
          0.036 * s,
          0.191,
          0.091,
          0.002,
          0.002,
          0.002,
          0xffefff,
          0,
          0,
          0,
          "glow",
        );
      }
      add("bill", 0, 0.179, 0.117, 0.018, 0.037, 0.02, ink, "white", 1.81);
      ell(0, 0.185, 0.111, 0.018, 0.014, 0.021, 0xdbd8d3, 0.32);
    },
    26,
  );
}

// The same shapes the street pigeons use (pigeons.js), in case they are
// not there yet.
function pigeonShapes() {
  shapes.bill ??= new T.CylinderGeometry(0.045, 0.5, 1, 9);
  if (!shapes.plume) {
    const shape = (shapes.plume = new T.SphereGeometry(0.5, 8, 5));
    const p = shape.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const q = 0.87 + 0.56 * p.getZ(i);
      p.setXYZ(i, p.getX(i) * q, p.getY(i) * q, p.getZ(i));
    }
    shape.computeVertexNormals();
  }
}

export function reservedPigeon() {
  pigeonShapes();
  paints();
  group(HOUSE.x, 0, HOUSE.z, HOUSE.yaw, () => {
    spikes();
    towel();
    capAndSign();
    group(
      FEET.x,
      FEET.y,
      FEET.z,
      FEET.yaw,
      () => {
        state.origin.copy(point(0, 0.15, 0));
        state.forward
          .copy(point(0, 0.15, 1))
          .sub(state.origin)
          .normalize();
        state.side
          .copy(point(1, 0.15, 0))
          .sub(state.origin)
          .normalize();
        frank();
      },
      FEET.scale,
    );
    touch(
      FEET.x + 0.05,
      FEET.y + 0.15,
      FEET.z,
      0.16,
      3.2,
      () => (state.met ? "Say hello to Frank" : "Read the little sign"),
      () => {
        state.greet = state.now;
        if (!state.met) {
          state.met = true;
          worked.listen?.("egg", {
            id: "reserved-pigeon",
            name: "Reserved",
            line: "Found a gap clipped out of the pigeon spikes over Tiny Town, with a folded dish towel, a bottle cap of water and a sign on an ice-pop stick: RESERVED: FRANK. Frank was in, and gave you one eye and then the other.",
          });
        }
      },
    );
  });
  if (typeof window !== "undefined")
    window.__duetFrank = {
      where: () => ({
        frank: {
          x: +(HOUSE.x - FEET.z).toFixed(3),
          y: +FEET.y.toFixed(3),
          z: +(HOUSE.z + FEET.x).toFixed(3),
        },
        gap: {
          x: +(HOUSE.x - STRIP.z).toFixed(3),
          y: LEDGE,
          z0: HOUSE.z + GAP.a,
          z1: HOUSE.z + GAP.b,
        },
      }),
      greet: () => {
        state.greet = state.now;
        state.met = true;
      },
      state: () => ({ greet: state.greet, met: state.met, now: state.now }),
    };
}
