// An old house sparrows' nest on top of the Lenox Books sign. The trim
// along the top of the sign makes a dry shelf under the stone drip, and a
// pair of sparrows wedged their nest there in April, against the lump of
// the iron bracket that holds the hanging sign. It's empty now, at the end
// of October: a grey-gold wad of straw and dry grass stuffed under the
// ledge, with a dark side door facing the street and a few ends hanging
// over the edge. Sparrows take whatever the street lets fall, and the
// windows of 48 next door let fall a great deal: snipped ends of Mina's
// embroidery floss (red, gold, the one boy in purple) from the names she
// sews into the green coat, a wisp of white tulle from Celeste's swans, a
// strip of cellophane off a Village Coffee pastry. Look into the nest and
// something green comes out on a purple thread: one of the sequins Dot
// never found in the cracks of Celeste's floor. It went out with the rug.
import * as T from "three";
import {
  add,
  line,
  ball,
  group,
  canvas,
  shapes,
  animateParts,
  pi,
} from "./render.js";
import { plume } from "./lint.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

const { sin, cos, max, min, hypot, exp } = Math;

// The nest is built in its own frame, on the top of the Lenox Books sign
// trim (shopfronts.js fascia case 6) beside the top bracket of the hanging
// sign (blade at 4.124). In the frame: x runs along the sign toward the
// bracket, y up from the shelf, z out toward the street. The shelf runs from
// the wall (z -0.087) to its front edge (z 0.132); the stone drip above is
// at y 0.1195 and reaches out to z 0.008; the bracket lump is the box from
// x 0.1225, under y 0.0605 and z 0.0725. Building 50 is on the west side at
// the far downtown end (facades face +x there). In world terms the nest sits
// at about (-3.70, 4.03, -21.87).
const at = { lx: 3.87, y: 3.9665, lz: 0.3 };
const shelf = { wall: -0.085, edge: 0.132, drip: 0.117, dripOut: 0.008 };
const bracket = { x: 0.1225, top: 0.0605, front: 0.0725 };

const straw = [
  0xc9a96a, 0xa98d5a, 0xdcc48e, 0x8a7350, 0x6f5a3d, 0xb9ab86, 0x7d7a52,
  0xa7a08a,
];
const floss = { red: 0xb3212b, gold: 0xd6a531, purple: 0x6a3a8e };
const sequinGreen = 0x199773;

// Ellipsoid lumps that make the body of the nest: centre, radii, and how
// far down the side the straw wraps (phi limit).
const lumps = [
  { c: [0, 0.05, -0.035], r: [0.12, 0.062, 0.058], down: 1.9, weight: 3 },
  { c: [0, 0.058, 0.075], r: [0.105, 0.068, 0.066], down: 2.1, weight: 3 },
  { c: [-0.135, 0.03, 0.02], r: [0.055, 0.035, 0.08], down: 1.8, weight: 1.3 },
  { c: [0.15, 0.072, -0.01], r: [0.05, 0.022, 0.055], down: 1.7, weight: 0.8 },
  { c: [0.01, 0.006, 0.133], r: [0.085, 0.018, 0.02], down: 2.6, weight: 0.7 },
];

function materials() {
  if (shapes.duetStraw) return;
  shapes.duetStraw = new T.CylinderGeometry(0.5, 0.5, 1, 5, 1, true);
  shapes.duetSequin = new T.CylinderGeometry(0.5, 0.5, 1, 14);
  // A matted packing of grass under the straws, so the body never shows a
  // smooth skin through the gaps.
  canvas("duetHay", 256, 256, (c, w, h) => {
    const r = variation(48050);
    c.fillStyle = "#6e5b3c";
    c.fillRect(0, 0, w, h);
    const tones = [
      "#b69a62",
      "#8c7450",
      "#d2bb87",
      "#5d4a31",
      "#a59a7c",
      "#776f4c",
      "#c4ad78",
    ];
    for (let i = 0; i < 1500; i++) {
      const x = r(0, w),
        y = r(0, h),
        a = r(0, pi * 2),
        l = r(10, 46),
        bend = r(-0.5, 0.5);
      c.strokeStyle = tones[i % tones.length];
      c.globalAlpha = r(0.45, 0.95);
      c.lineWidth = r(0.8, 2.6);
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(
        x + cos(a + bend) * l * 0.5,
        y + sin(a + bend) * l * 0.5,
        x + cos(a) * l,
        y + sin(a) * l,
      );
      c.stroke();
    }
  });
  // Cellophane: a strip that has been crumpled and pulled straight again,
  // twisting a half turn along its length. Hung from its top end.
  const v = [],
    idx = [],
    n = 14;
  for (let j = 0; j <= n; j++) {
    const t = j / n,
      twist = t * 2.4 + 0.3 * sin(t * 17),
      w = 0.007 * (1 - 0.35 * t) + 0.0015 * sin(t * 23),
      x = 0.006 * sin(t * 5),
      y = -0.085 * t,
      z = 0.004 * sin(t * 9 + 1);
    for (const s of [-1, 1])
      v.push(
        x + s * w * cos(twist),
        y + 0.0015 * s * sin(t * 31),
        z + s * w * sin(twist),
      );
    if (j) idx.push(2 * j - 2, 2 * j - 1, 2 * j, 2 * j, 2 * j - 1, 2 * j + 1);
  }
  const g = (shapes.duetCellophane = new T.BufferGeometry());
  g.setAttribute("position", new T.Float32BufferAttribute(v, 3));
  const uv = [];
  for (let j = 0; j <= n; j++) uv.push(j / n, 0, j / n, 1);
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
}

// Keep a point where a straw can actually lie: not in the wall, not through
// the stone drip, not inside the bracket and not under the shelf (except at
// the front lip, where the straw spills over the edge).
function clamp(p, spill) {
  p[2] = max(shelf.wall, p[2]);
  if (p[2] < shelf.dripOut) p[1] = min(shelf.drip, p[1]);
  if (
    p[0] > bracket.x - 0.004 &&
    p[2] < bracket.front + 0.004 &&
    p[1] < bracket.top + 0.003
  )
    p[1] = bracket.top + 0.003;
  if (!spill || p[2] < shelf.edge) p[1] = max(0.0015, p[1]);
  return p;
}
function onLump(L, theta, phi, lift) {
  const d = [sin(phi) * cos(theta), cos(phi), sin(phi) * sin(theta)];
  return [0, 1, 2].map((i) => L.c[i] + d[i] * (L.r[i] + lift));
}
// Project a point back to the surface of a lump, lifted off it a little.
function settle(L, q, lift) {
  const rel = [0, 1, 2].map((i) => (q[i] - L.c[i]) / L.r[i]);
  const s = 1 / max(1e-6, hypot(...rel));
  return [0, 1, 2].map((i) => L.c[i] + rel[i] * s * (L.r[i] + lift));
}
const seg = (p, q, r, c) =>
  line(p[0], p[1], p[2], q[0], q[1], q[2], r, c, "duetStraw");

function body(r) {
  for (const L of lumps)
    ball(
      L.c[0],
      L.c[1],
      L.c[2],
      L.r[0] * 2,
      L.r[1] * 2,
      L.r[2] * 2,
      0xc8b89a,
      "duetHay",
    );
  // The door: a dark hollow in the face of the dome, toward the street.
  ball(0.012, 0.064, 0.139, 0.088, 0.07, 0.022, 0x17120d);
  ball(0.012, 0.061, 0.133, 0.07, 0.058, 0.02, 0x0c0907);
  // Straw wrapped every which way over the lumps.
  const total = lumps.reduce((a, L) => a + L.weight, 0);
  for (let i = 0; i < 190; i++) {
    let pick = r(0, total),
      L = lumps[0];
    for (const M of lumps) if ((pick -= M.weight) <= 0 && (L = M)) break;
    const theta = r(0, pi * 2),
      phi = r(0.05, L.down),
      lift = r(0.0008, 0.004);
    const p0 = onLump(L, theta, phi, lift);
    // A direction in the tangent plane, then walk along the surface.
    const a = r(0, pi * 2),
      len = r(0.04, 0.1),
      col = straw[i % straw.length],
      rad = r(0.0007, 0.0015),
      wob = r(-1, 1);
    const t1 = [-sin(theta), 0, cos(theta)],
      t2 = [cos(phi) * cos(theta), -sin(phi), cos(phi) * sin(theta)];
    let prev = clamp(p0, L === lumps[4]);
    for (let k = 1; k <= 4; k++) {
      const s = (k / 4) * len,
        b = a + wob * 0.6 * (k / 4);
      const q = [0, 1, 2].map(
        (j) => p0[j] + s * (cos(b) * t1[j] + sin(b) * t2[j]),
      );
      // Some ends stick out instead of lying down.
      const out = k === 4 && i % 7 === 0 ? 0.012 : 0;
      const next = clamp(settle(L, q, lift + out), L === lumps[4]);
      // Stay clear of the door.
      const dx = (next[0] - 0.012) / 0.05,
        dy = (next[1] - 0.064) / 0.04;
      if (next[2] > 0.12 && dx * dx + dy * dy < 1) next[2] = 0.122;
      seg(prev, next, rad, col);
      prev = next;
    }
  }
  // A rim of coarser straw around the door, so it reads as a hole.
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * pi * 2,
      b = a + 0.55 + r(0, 0.3);
    const p = [
      0.012 + 0.047 * cos(a),
      0.064 + 0.037 * sin(a),
      0.146 + r(-0.003, 0.003),
    ];
    const q = [
      0.012 + 0.05 * cos(b),
      0.064 + 0.04 * sin(b),
      0.146 + r(-0.003, 0.003),
    ];
    seg(p, q, 0.0017, straw[(k * 3) % straw.length]);
  }
  // Ends hanging over the front of the trim, and off the left spill.
  for (let i = 0; i < 30; i++) {
    const left = i % 5 === 0;
    const x = left ? r(-0.19, -0.1) : r(-0.12, 0.11),
      drop = r(0.025, 0.11),
      curl = r(-0.3, 0.3),
      col = straw[(i * 5) % straw.length],
      rad = r(0.0007, 0.0014);
    let p = [x, r(0.002, 0.012), left ? r(0.09, 0.12) : r(0.11, 0.128)];
    let q = [x + r(-0.01, 0.01), 0.0005, shelf.edge + r(0.003, 0.009)];
    seg(p, q, rad, col);
    for (let k = 1; k <= 3; k++) {
      const n = [
        q[0] + sin(curl * k) * 0.012,
        q[1] - drop / 3,
        max(shelf.edge + 0.003, q[2] + r(-0.003, 0.006)),
      ];
      seg(q, n, rad, col);
      q = n;
    }
  }
  // Dry grass stems with their seed heads still on, poking up out front.
  for (let i = 0; i < 7; i++) {
    const x = r(-0.1, 0.09),
      z = r(0.03, 0.11),
      lean = r(-0.5, 0.5),
      h = r(0.05, 0.09);
    const base = [x, 0.09 + 0.02 * cos(x * 20), z],
      tip = [x + sin(lean) * h * 0.4, base[1] + h, z + 0.012 + r(0, 0.03)];
    if (z < shelf.dripOut + 0.01) tip[1] = min(tip[1], shelf.drip - 0.005);
    seg(base, tip, 0.0007, 0xb8a97c);
    add(
      "ball",
      tip[0],
      tip[1] + 0.006,
      tip[2],
      0.004,
      0.014,
      0.004,
      0x9a8a5e,
      "white",
      0.1 * lean,
      0,
      lean * 0.4,
    );
  }
  // Floss woven through the straw: three colours wrapped across the dome.
  for (const [k, col] of [
    floss.red,
    floss.gold,
    floss.purple,
    floss.red,
    floss.gold,
  ].entries()) {
    const L = lumps[k % 2],
      th = 0.6 + k * 1.3,
      ph = 0.5 + 0.2 * k;
    let prev = clamp(onLump(L, th, ph, 0.004), false);
    for (let j = 1; j <= 9; j++) {
      const next = clamp(
        onLump(
          L,
          th + j * 0.28,
          ph + 0.18 * sin(j * 1.1 + k),
          0.004 + 0.002 * (j % 2),
        ),
        false,
      );
      seg(prev, next, 0.0011, col);
      prev = next;
    }
  }
  // Celeste's tulle, pulled into a wisp, and two feathers.
  add(
    "ball",
    -0.095,
    0.078,
    0.105,
    0.05,
    0.026,
    0.034,
    0xf3efe7,
    "white",
    0.2,
    0.5,
    0.1,
    "fur",
  );
  add(
    "ball",
    -0.12,
    0.058,
    0.115,
    0.03,
    0.018,
    0.026,
    0xf6f2ec,
    "white",
    -0.1,
    0.9,
    0.2,
    "fur",
  );
  plume(0.07, 0.105, 0.095, 0.7, 0.034, 0.016, 0x8b7a66, -0.75, 0.25);
  plume(-0.05, 0.03, 0.135, -0.4, 0.026, 0.013, 0xece4d6, -1.2, -0.2);
}

// A thread or a strip hung from the nest, as a short chain that swings in
// the wind. Each link is its own rig, posed from the link above it.
const E = new T.Euler(),
  M = new T.Matrix4(),
  S = new T.Matrix4();
function chain({ root, n, len, col, rad, phase, amp, extent = () => 1, tail }) {
  const rest = [...Array(n + 1)].map((_, k) => [
    root[0],
    root[1] - k * len,
    root[2],
  ]);
  const joints = rest.map((p) => p.slice()),
    turns = [...Array(n)].map(() => [0, 0]);
  let solved = -1;
  const solve = (time) => {
    if (time === solved) return;
    solved = time;
    const f = extent(time);
    const breeze =
      0.55 + 0.45 * sin(time * 0.29 + phase) * sin(time * 0.11 + 2 * phase);
    let ax = 0,
      az = 0;
    for (let k = 0; k < n; k++) {
      // Lean always a little out from the trim, never into it.
      ax +=
        (-amp *
          breeze *
          (0.35 + 0.3 * (1 + sin(time * 1.6 + phase + k * 0.8)))) /
        n;
      az += (amp * breeze * sin(time * 1.13 + phase * 1.7 + k * 0.9) * 0.9) / n;
      turns[k][0] = ax;
      turns[k][1] = az;
      const sy = -len * f;
      // R = Euler(ax, 0, az) applied to (0, sy, 0)
      const c1 = cos(ax),
        s1 = sin(ax),
        c3 = cos(az),
        s3 = sin(az);
      const y = sy * c1,
        z = sy * s1;
      joints[k + 1][0] = joints[k][0] - y * s3;
      joints[k + 1][1] = joints[k][1] + y * c3;
      joints[k + 1][2] = joints[k][2] + z;
    }
  };
  for (let k = 0; k < n; k++) {
    const p = rest[k],
      q = rest[k + 1];
    animateParts(
      p[0],
      p[1],
      p[2],
      (mat, time) => {
        solve(time);
        mat.makeRotationFromEuler(E.set(turns[k][0], 0, turns[k][1], "ZXY"));
        mat.multiply(S.makeScale(1, max(1e-4, extent(time)), 1));
        mat.setPosition(
          joints[k][0] - p[0],
          joints[k][1] - p[1],
          joints[k][2] - p[2],
        );
        return false;
      },
      () => rad && seg(p, q, rad, col),
      20,
    );
  }
  if (tail) {
    const p = rest[n];
    animateParts(
      p[0],
      p[1],
      p[2],
      (mat, time) => {
        solve(time);
        mat.makeRotationFromEuler(
          E.set(turns[n - 1][0], 0, turns[n - 1][1], "ZXY"),
        );
        mat.multiply(M.makeRotationY(tail.spin(time)));
        mat.setPosition(
          joints[n][0] - p[0],
          joints[n][1] - p[1],
          joints[n][2] - p[2],
        );
        return false;
      },
      () => tail.build(p),
      20,
    );
  }
}

export function signNest() {
  materials();
  const r = variation(5021);
  // When the visitor looked in, and the last time they set the sequin
  // turning.
  const state = { looked: null, flick: -1e9, now: 0 };
  const eased = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

  group(-4, 0, -18, pi / 2, () =>
    group(at.lx, at.y, at.lz, 0, () => {
      body(r);

      // Mina's snipped ends, hanging over the edge of the trim.
      chain({
        root: [-0.07, 0.006, 0.141],
        n: 6,
        len: 0.034,
        col: floss.red,
        rad: 0.0013,
        phase: 0.4,
        amp: 0.5,
      });
      chain({
        root: [0.074, 0.008, 0.139],
        n: 5,
        len: 0.031,
        col: floss.gold,
        rad: 0.0012,
        phase: 2.1,
        amp: 0.45,
      });
      chain({
        root: [-0.026, 0.004, 0.142],
        n: 3,
        len: 0.022,
        col: floss.red,
        rad: 0.0011,
        phase: 4.4,
        amp: 0.4,
      });
      // The cellophane, off the left side.
      chain({
        root: [-0.128, 0.008, 0.142],
        n: 1,
        len: 0.001,
        col: 0,
        rad: 0,
        phase: 3.3,
        amp: 0.5,
        tail: {
          spin: (time) => 0.5 * sin(time * 0.7) + 0.2 * sin(time * 2.3),
          build: (p) =>
            add(
              "duetCellophane",
              p[0],
              p[1],
              p[2],
              1,
              1,
              1,
              0xf2f6fa,
              "white",
              0,
              0,
              0,
              "glass",
            ),
        },
      });
      // A straw end that has worked loose and waves about above the door.
      const loose = [-0.025, 0.112, 0.098];
      animateParts(
        loose[0],
        loose[1],
        loose[2],
        (mat, time) => {
          const breeze = 0.6 + 0.4 * sin(time * 0.37) * sin(time * 0.13 + 1);
          mat.makeRotationFromEuler(
            E.set(
              0.18 * breeze * sin(time * 2.1) + 0.1,
              0,
              0.25 * breeze * sin(time * 1.4 + 0.7),
              "ZXY",
            ),
          );
          return false;
        },
        () => {
          let p = loose;
          for (let k = 1; k <= 3; k++) {
            const q = [
              loose[0] + 0.008 * k,
              loose[1] + 0.03 * k - 0.003 * k * k,
              loose[2] + 0.018 * k,
            ];
            seg(p, q, 0.0011, 0xd8c08a);
            p = q;
          }
          add(
            "ball",
            p[0] + 0.002,
            p[1] + 0.005,
            p[2] + 0.004,
            0.004,
            0.015,
            0.004,
            0xa8986a,
            "white",
            0.5,
            0,
            -0.2,
          );
        },
        20,
      );

      // The sequin on its purple thread. Until someone looks in, it sits in
      // the lip of the door with the thread wound up in the straw; then it
      // pays out over the edge and hangs there twirling.
      const sequin = (p) => {
        add(
          "duetSequin",
          p[0],
          p[1] - 0.004,
          p[2],
          0.0085,
          0.0007,
          0.0085,
          sequinGreen,
          "white",
          pi / 2,
          0,
          0,
          "metal",
        );
        // The little hole near the top, and the thread through it.
        line(
          p[0],
          p[1],
          p[2],
          p[0],
          p[1] - 0.0012,
          p[2],
          0.0006,
          floss.purple,
          "duetStraw",
        );
      };
      chain({
        root: [0.02, 0.033, 0.149],
        n: 4,
        len: 0.033,
        col: floss.purple,
        rad: 0.0011,
        phase: 1.2,
        amp: 0.4,
        extent: (time) => {
          state.now = time;
          if (state.looked === null) return 0.02;
          return 0.02 + 0.98 * eased((time - state.looked) / 1.6);
        },
        tail: {
          spin: (time) => {
            const since = time - state.flick;
            const whirl =
              since > 0 && since < 9
                ? 26 * (1 - exp(-since * 0.9)) * exp(-since * 0.35)
                : 0;
            return 0.9 * sin(time * 0.53) + 0.4 * sin(time * 1.7 + 1) + whirl;
          },
          build: sequin,
        },
      });

      let seen = false;
      touch(
        0.012,
        0.06,
        0.14,
        0.09,
        2.7,
        () =>
          state.looked === null
            ? "Look in the sparrows’ nest"
            : "Set the green sequin spinning",
        (audio) => {
          const t = state.now;
          if (state.looked === null) {
            state.looked = t;
            // Somewhere along the ledge, a sparrow objects.
            audio?.toy?.(
              "comb",
              [
                [93, 0.12],
                [91, 0.1],
                [93, 0.22],
                [0, 0.3],
                [94, 0.1],
                [92, 0.2],
              ],
              0.16,
            );
          } else
            audio?.toy?.(
              "comb",
              [
                [100, 0.1],
                [103, 0.1],
                [107, 0.35],
              ],
              0.14,
            );
          state.flick = t + (state.looked === t ? 1.2 : 0);
          if (!seen) {
            seen = true;
            worked.listen?.("egg", {
              id: "sign-nest",
              name: "Sparrow’s treasure",
              line: "Found an old sparrows’ nest on top of the Lenox Books sign, sewn with Mina’s red and gold floss and a wisp of Celeste’s tulle. Inside, on a purple thread, one of the green sequins Dot never found.",
            });
          }
        },
      );
    }),
  );
}
