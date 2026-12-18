// Duck's wash day. Under Rosie's window box on the third floor of 49, the
// south window, two brass cup hooks are screwed into the bottom of the box
// and a piece of white crochet cotton about 44 cm long is strung between
// them. On it, held with the little wooden pegs Kay keeps for hanging
// ticket proofs, is a doll's whole wash: a blue gingham dress with puffed
// sleeves, two pairs of socks (white with red tops, and yellow), a terry
// towel the size of a playing card, a bib with a duck sewn on it and a pair
// of lace-edged bloomers. The doll is called Duck, after the duck on the
// folding chair in Rosie's family story.
//
// Bernice comes over most Sundays with her twins, the girls Rosie made the
// red placard for (docs/people/rosie.md). While their mother and Rosie work
// out lettering, the twins bathe Duck's things in the basin Rosie rinses her
// brushes in. The big line across the street belongs to grown-ups, so they
// asked for one of their own, and Kay put the hooks in at the height a
// seven-year-old can reach with the sash up and somebody holding the back of
// her jumper. The things stay out all week. Nothing dries fast on Hudson
// Street in late October, least of all real terry: the towel has been
// letting go one drop at a time since Sunday, down towards June Lee's window
// hood on the floor below. From the pavement it is all too small to see.
// From the end of the fire escape landing, if you look down, it is there.
//
// Where. 49 Hudson (block.js: group(15.35, 0, -8, -pi/2), id 5): world
// x = 15.35 - local z, world z = -8 + local x. Its third floor is
// facades.js group(0, floors[2] = 7.25, 0); the south window is bay
// x -3.691 (addresses.js row[5].windows), clear of the fire escape
// (platform x ±2.7) and with no air conditioner (sashes.js units[5][1] = 8
// is bay 3). Its stone sill (facades.js lintel) tops out at local y 0.435,
// from the sash (z 0.086) to the drip lip at z 0.373. The corbels under it
// stand at x ±0.63. The window box sits on that sill from z 0.20 to 0.44,
// 1.12 m long, overhanging the lip by 6.7 cm; the hooks go into that
// overhang at z 0.415, x ±0.22. The line's middle is at world (14.935,
// 7.66, -11.691), the box spans world x 14.91..15.15, z -12.25..-11.13,
// y 7.686..7.866. The bubbles (duet-bubbles.js) are at the other end of the
// same floor, on the landing; this is the window the landing doesn't reach.
//
// Pure discovery: nothing to press. Coming within two metres of the line
// (the end of the landing, or a small visitor on it) records the find.
import * as T from "three";
import {
  add,
  ball,
  line,
  ring,
  group,
  canvas,
  animateParts,
  point,
  eye,
  pi,
} from "./render.js";
import { swing } from "./washline.js";
import { worked } from "./works.js";

const { sin, cos } = Math;

// Building and window frames.
const B = { x: 15.35, z: -8, yaw: -pi / 2 };
const W = { x: -3.691, y: 7.25 };
// The window box, in the window's frame.
const BOX = { w: 1.12, y0: 0.436, h: 0.18, z0: 0.2, z1: 0.44 };
// The line: hooks at ±HALF, tied off at the bottom of each hook's curl.
const HALF = 0.22,
  LZ = 0.415,
  LY = 0.417,
  SAG = 0.012;
const lineY = (x) => LY - SAG * (1 - (x / HALF) ** 2);

const brass = 0xb8904a,
  cotton = 0xece6d6,
  pegWood = 0xd9bb8c,
  boxPaint = 0x2f4a38;

const state = { found: false };

const zero = new T.Vector3(),
  one = new T.Vector3(1, 1, 1),
  tiny = new T.Vector3(1e-4, 1e-4, 1e-4),
  pos = new T.Vector3(),
  scl = new T.Vector3(),
  q = new T.Quaternion(),
  e = new T.Euler();

function paints() {
  // Blue gingham: two weights of blue where the stripes cross.
  canvas("duetDollGingham", 64, 64, (c, w, h) => {
    c.fillStyle = "#f4f1ea";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(58,96,170,0.55)";
    for (let i = 0; i < 8; i++) {
      c.fillRect(i * 8, 0, 4, h);
      c.fillRect(0, i * 8, w, 4);
    }
    c.fillStyle = "rgba(40,70,140,0.5)";
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j++) c.fillRect(i * 8, j * 8, 4, 4);
  });
  // Terry: pale aqua loops, two white bands near the hem, the lower half
  // darker where the water has run down and waits.
  canvas("duetDollTowel", 64, 72, (c, w, h) => {
    c.fillStyle = "#9fd0cb";
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2)
      for (let x = (y / 2) % 2; x < w; x += 2) {
        c.fillStyle = (x * 7 + y * 13) % 5 ? "#b2dbd6" : "#86bdb7";
        c.fillRect(x, y, 1, 1);
      }
    c.fillStyle = "#f2f0e8";
    c.fillRect(0, h - 15, w, 3);
    c.fillRect(0, h - 9, w, 3);
    const wet = c.createLinearGradient(0, h * 0.35, 0, h);
    wet.addColorStop(0, "rgba(20,60,70,0)");
    wet.addColorStop(1, "rgba(20,60,70,0.38)");
    c.fillStyle = wet;
    c.fillRect(0, 0, w, h);
  });
  // The window box: painted planks, the paint worn off along the top edge
  // and the grain showing through.
  canvas("duetDollBox", 128, 32, (c, w, h) => {
    c.fillStyle = "#2f4a38";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(0,0,0,0.25)";
    c.fillRect(0, 15, w, 1);
    for (let i = 0; i < 40; i++) {
      c.fillStyle = i % 3 ? "rgba(120,96,64,0.45)" : "rgba(160,140,110,0.35)";
      const x = (i * 37) % w,
        y = (i * 11) % 4;
      c.fillRect(x, y, 3 + (i % 5), 1);
    }
    for (let y = 2; y < h; y += 5) {
      c.fillStyle = "rgba(255,255,255,0.05)";
      c.fillRect(0, y, w, 1);
    }
  });
}

// ---- The window box -------------------------------------------------------
function windowBox() {
  const zc = (BOX.z0 + BOX.z1) / 2,
    d = BOX.z1 - BOX.z0,
    yc = BOX.y0 + BOX.h / 2;
  add("box", 0, yc, zc, BOX.w, BOX.h, d, 0xffffff, "duetDollBox");
  // A rim strip along the top, and the soil a little below it.
  add(
    "box",
    0,
    BOX.y0 + BOX.h + 0.006,
    BOX.z1 - 0.008,
    BOX.w + 0.01,
    0.012,
    0.022,
    boxPaint,
  );
  add(
    "box",
    0,
    BOX.y0 + BOX.h + 0.001,
    zc - 0.006,
    BOX.w - 0.03,
    0.006,
    d - 0.036,
    0x3a2b20,
  );
  // Late chrysanthemums, rust and gold, in low mounds.
  let s = 7;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const top = BOX.y0 + BOX.h;
  const mounds = [-0.42, -0.25, -0.08, 0.09, 0.26, 0.43];
  mounds.forEach((x, i) => {
    const z = zc + (r() - 0.5) * 0.05;
    ball(x, top + 0.045, z, 0.17, 0.1, 0.17, i % 2 ? 0x3f5b36 : 0x46613a);
    for (let k = 0; k < 3; k++) {
      const col = [0xb4532b, 0xd7a22a, 0x9e4a2e, 0xe0b44a][(i + k) % 4];
      ball(
        x + (r() - 0.5) * 0.11,
        top + 0.085 + r() * 0.025,
        z + (r() - 0.5) * 0.09,
        0.042,
        0.024,
        0.042,
        col,
      );
    }
  });
  // Ivy at both ends, trailing over the front but not below the box.
  for (const sx of [-1, 1])
    for (const [x, len] of [
      [0.5, 0.13],
      [0.4, 0.09],
    ]) {
      const X = sx * x;
      line(
        X,
        top + 0.01,
        BOX.z1 + 0.003,
        X + sx * 0.015,
        top - len,
        BOX.z1 + 0.007,
        0.0022,
        0x2d4a26,
      );
      for (let k = 1; k <= 3; k++) {
        const t = k / 3.4;
        ball(
          X + sx * 0.015 * t + (k % 2 ? 0.008 : -0.008),
          top + 0.01 - len * t,
          BOX.z1 + 0.01,
          0.022,
          0.02,
          0.006,
          0x33572b,
        );
      }
    }
}

// ---- The hooks and the line -----------------------------------------------
function hooksAndLine() {
  for (const x of [-HALF, HALF]) {
    // A screw shank up into the box, a little collar, and the open curl.
    add("pole", x, BOX.y0 - 0.005, LZ, 0.0024, 0.01, 0.0024, brass);
    add("pole", x, BOX.y0 - 0.0008, LZ, 0.007, 0.0016, 0.007, brass);
    add("box", x, LY + 0.0045 + 0.0035, LZ, 0.0022, 0.007, 0.0022, brass);
    // ring() is a torus in the xy plane; turned a quarter the curl stands
    // across the line, so the string passes through its eye.
    ring(x, LY + 0.0045, LZ, 0.0045, 0.0011, brass, 0, pi / 2);
    // The knot and its tail.
    ball(x + (x < 0 ? 0.004 : -0.004), LY, LZ, 0.004, 0.0035, 0.004, cotton);
    line(
      x,
      LY,
      LZ,
      x + (x < 0 ? -0.004 : 0.004),
      LY - 0.012,
      LZ + 0.001,
      0.0006,
      cotton,
    );
  }
  const n = 10;
  for (let i = 0; i < n; i++) {
    const a = -HALF + (2 * HALF * i) / n,
      b = -HALF + (2 * HALF * (i + 1)) / n;
    line(a, lineY(a), LZ, b, lineY(b), LZ, 0.0007, cotton);
  }
}

// ---- The washing ------------------------------------------------------------
// Each piece hangs in its own frame: origin on the line, -y down, +z out
// towards the street.
function peg(x) {
  for (const s of [-1, 1])
    add("box", x, -0.004, s * 0.0016, 0.0028, 0.018, 0.0022, pegWood);
  add("box", x, -0.003, 0, 0.0034, 0.0022, 0.0055, 0x6d6a63);
}

function dress() {
  const g = 0xffffff,
    m = "velvet";
  add(
    "box",
    0,
    -0.019,
    0,
    0.05,
    0.034,
    0.006,
    g,
    "duetDollGingham",
    0,
    0,
    0,
    m,
  );
  for (const s of [-1, 1])
    add(
      "ball",
      s * 0.03,
      -0.009,
      0,
      0.022,
      0.017,
      0.009,
      g,
      "duetDollGingham",
      0,
      0,
      0,
      m,
    );
  add(
    "box",
    0,
    -0.003,
    0.0032,
    0.026,
    0.006,
    0.0012,
    0xf6f3ec,
    "white",
    0,
    0,
    0,
    m,
  );
  add("cap", 0, -0.07, 0, 0.09, 0.075, 0.012, g, "duetDollGingham", 0, 0, 0, m);
  add(
    "pole",
    0,
    -0.1052,
    0,
    0.0915,
    0.0046,
    0.0128,
    0xf6f3ec,
    "white",
    0,
    0,
    0,
    m,
  );
  // A sash at the waist, tied at the back.
  add(
    "box",
    0,
    -0.034,
    0,
    0.0585,
    0.005,
    0.0085,
    0xb33a3a,
    "white",
    0,
    0,
    0,
    m,
  );
  peg(-0.03);
  peg(0.03);
}
function sock(top, body, flip) {
  const m = "velvet";
  add("box", 0, -0.004, 0, 0.0165, 0.008, 0.0045, top, "white", 0, 0, 0, m);
  add("box", 0, -0.022, 0, 0.016, 0.03, 0.004, body, "white", 0, 0, 0, m);
  add("ball", 0, -0.038, 0, 0.017, 0.012, 0.0045, body, "white", 0, 0, 0, m);
  add(
    "box",
    flip * 0.008,
    -0.042,
    0,
    0.018,
    0.011,
    0.0042,
    body,
    "white",
    0,
    0,
    0,
    m,
  );
  add(
    "ball",
    flip * 0.018,
    -0.042,
    0,
    0.011,
    0.011,
    0.0045,
    body,
    "white",
    0,
    0,
    0,
    m,
  );
  peg(0);
}
function towel() {
  add(
    "box",
    0,
    -0.0375,
    0,
    0.065,
    0.075,
    0.003,
    0xffffff,
    "duetDollTowel",
    0,
    0,
    0,
    "velvet",
  );
  peg(-0.027);
  peg(0.027);
}
function bib() {
  const m = "velvet";
  add(
    "ball",
    0,
    -0.031,
    -0.0002,
    0.051,
    0.052,
    0.0024,
    0x5b8fc8,
    "white",
    0,
    0,
    0,
    m,
  );
  add(
    "ball",
    0,
    -0.031,
    0.0002,
    0.046,
    0.047,
    0.0032,
    0xf7f5ef,
    "white",
    0,
    0,
    0,
    m,
  );
  // The ties, up over the line and pegged together.
  for (const s of [-1, 1])
    line(s * 0.012, -0.01, 0, s * 0.002, 0.002, 0, 0.0012, 0x5b8fc8);
  // Duck, appliquéd in yellow felt, with an orange beak and a black stitch eye.
  add("ball", -0.002, -0.036, 0.0019, 0.019, 0.011, 0.0012, 0xe9c43a);
  add("ball", 0.009, -0.027, 0.0019, 0.0095, 0.0095, 0.0012, 0xe9c43a);
  add("box", 0.0148, -0.0275, 0.0022, 0.0045, 0.0022, 0.0008, 0xd9762a);
  add("box", 0.0105, -0.0255, 0.0024, 0.0013, 0.0013, 0.0006, 0x1c1a18);
  peg(0);
}
function bloomers() {
  const c = 0xf4efe6,
    m = "velvet";
  add("box", 0, -0.009, 0, 0.05, 0.018, 0.0045, c, "white", 0, 0, 0, m);
  add(
    "box",
    0,
    -0.0015,
    0.0003,
    0.0505,
    0.003,
    0.005,
    0xe6dccb,
    "white",
    0,
    0,
    0,
    m,
  );
  for (const s of [-1, 1]) {
    add(
      "cap",
      s * 0.0135,
      -0.028,
      0,
      0.026,
      0.024,
      0.006,
      c,
      "white",
      0,
      0,
      s * 0.12,
      m,
    );
    add(
      "pole",
      s * 0.0152,
      -0.0405,
      0,
      0.0265,
      0.003,
      0.0068,
      0xfbf8f2,
      "white",
      0,
      0,
      s * 0.12,
      m,
    );
  }
  peg(-0.02);
  peg(0.02);
}

// [centre x on the line, build, phase, how light it is]
const pieces = [
  [-0.15, dress, 0.0, 0.9],
  [-0.093, () => sock(0xc23b34, 0xf3efe6, 1), 0.7, 1.25],
  [-0.073, () => sock(0xc23b34, 0xf3efe6, 1), 0.9, 1.3],
  [-0.047, () => sock(0xf7f3e8, 0xe8c65a, -1), 1.4, 1.25],
  [-0.027, () => sock(0xf7f3e8, 0xe8c65a, 1), 1.6, 1.2],
  [0.025, towel, 2.3, 0.55],
  [0.092, bib, 3.1, 1.1],
  [0.155, bloomers, 3.8, 1.05],
];
// Out from the wall is a negative turn about the line.
const outward = (t, ph, k) =>
  -k *
  (0.1 +
    1.7 * swing(t + ph * 0.37) +
    0.05 * sin(4.7 * t + 3 * ph) +
    0.025 * sin(9.1 * t + ph));
const sideways = (t, ph, k) =>
  k * (0.05 * swing(t + 0.7 + ph * 0.5) + 0.018 * sin(3.3 * t + 2 * ph));

// ---- Drips from the towel -----------------------------------------------
const towelPiece = pieces[5];
const HEM = 0.075;
const PERIOD = 2.7,
  FORM = 2.25,
  FLOOR = -0.27 - LY; // the hood of June's window below, in the towel's frame
function drip(offset, dx) {
  return (m, time) => {
    const u = (((time + offset) % PERIOD) + PERIOD) % PERIOD;
    const [, , ph, k] = towelPiece;
    if (u < FORM) {
      const a = outward(time, ph, k);
      const g = 0.3 + 0.7 * (u / FORM);
      pos.set(dx, -HEM * cos(a) - 0.003 * g, -HEM * sin(a));
      scl.set(g, g, g);
      m.compose(pos, q.identity(), scl);
      return false;
    }
    const dt = u - FORM,
      a = outward(time - dt, ph, k),
      y = -HEM * cos(a) - 0.003 - 4.9 * dt * dt;
    if (y < FLOOR) {
      m.compose(zero, q.identity(), tiny);
      return false;
    }
    pos.set(dx, y, -HEM * sin(a));
    scl.set(0.85, 1.25, 0.85);
    m.compose(pos, q.identity(), scl);
    return false;
  };
}

export function dollLaundry() {
  paints();
  let centre = null,
    hookWorld = null,
    boxWorld = null;
  group(B.x, 0, B.z, B.yaw, () =>
    group(W.x, W.y, 0, 0, () => {
      centre = point(0, lineY(0) - 0.01, LZ);
      hookWorld = [point(-HALF, LY, LZ), point(HALF, LY, LZ)];
      boxWorld = point(0, BOX.y0 + BOX.h / 2, (BOX.z0 + BOX.z1) / 2);
      windowBox();
      hooksAndLine();
      for (const [x, build, ph, k] of pieces) {
        group(x, lineY(x), LZ, 0, () => {
          const first = build === dress;
          animateParts(
            0,
            0,
            0,
            (m, time) => {
              if (first && !state.found) notice();
              e.set(outward(time, ph, k), 0, sideways(time, ph, k));
              m.compose(zero, q.setFromEuler(e), one);
              return false;
            },
            build,
            14,
          );
          if (build === towel)
            for (const [off, dx] of [
              [0, 0.014],
              [1.35, -0.019],
            ])
              animateParts(
                0,
                0,
                0,
                drip(off, dx),
                () =>
                  ball(
                    0,
                    0,
                    0,
                    0.0042,
                    0.0058,
                    0.0042,
                    0xa9cbd8,
                    "white",
                    "glass",
                  ),
                14,
              );
        });
      }
    }),
  );

  // Within two metres of the line: the end of the landing, or anyone small
  // enough to be poking about on it.
  function notice() {
    if (!centre || state.found) return;
    if (eye.position.distanceTo(centre) > 2.0) return;
    state.found = true;
    worked.listen?.("egg", {
      id: "doll-laundry",
      name: "Duck's wash day",
      line: "Found a doll's washing line under Rosie's window box at 49, strung by Bernice's twins: a gingham dress, two pairs of socks, a dripping towel, a duck bib and bloomers, on Kay's proof pegs.",
    });
  }

  // For checking renders: __duetDollLaundry.where()
  if (typeof window !== "undefined")
    window.__duetDollLaundry = {
      where() {
        const v = (p) =>
          p && { x: +p.x.toFixed(3), y: +p.y.toFixed(3), z: +p.z.toFixed(3) };
        return {
          line: v(centre),
          hooks: hookWorld?.map(v),
          box: v(boxWorld),
          found: state.found,
        };
      },
    };
}
