// The knothole garden. The cedar fence between the yards of 46 and 48 is
// 46's own (yards.js fence(2, 1): 44 boards on the party line x = +5 of
// 46's yard frame, z -11.06 to -18.0, rails on the 46 side at y 0.217 and
// 1.522). On the 48 side the boards show their plain faces to Village
// Coffee's patio. The thirty-second board from the house (j = 31, centred
// z -16.029, 15.6 cm wide, its 48 face at x 5.0325) has lost its knot,
// 95 cm up: a dark hole three centimetres across in a ring of harder,
// browner wood, with a grey smudge round it where noses and fingers have
// been. The knot ran slantwise through the board the way a branch does,
// so the hole looks down.
//
// The children of the patio found it in the summer: a fence is a thing
// you look through if it will let you. Fern Dalton, who keeps the fourth
// floor of 46 and raised the block's street weeds from seed in pencil caps
// (docs/people/fern.md), could see them from her window, one after another,
// standing on the rung of a café chair with one eye shut. All there was to
// see was the flags. So instead of plugging it she made them something to
// look at, sized to the hole: a tray landscape sixty centimetres across on
// an upturned crate from the market, tucked into the lee of the fence post
// just below the knot, where nobody standing on either side can see it.
//
// Fine chick grit from the feed store, raked every morning with a pocket
// comb: straight furrows along the fence and rings round three stones she
// brought back from the river in her coat pocket. Haircap moss lifted from
// the tree pit on Perry, on two low hills at the back. Between the hills a
// dry stream of blue glass chips runs down into the gravel, and over it an
// arched bridge of lolly sticks, soaked and bent round a jam jar and
// painted with the red she uses for berries on her plates. On the right
// hill a lantern she carved from a bar of soapstone, the size of a salt
// shaker; on the left a Japanese maple she grew from a seed that blew
// onto her sill seven autumns ago, kept small in its tray, all red now.
// A stake in the corner of the gravel faces the hole, in her pencil: ALSO
// SEEN THIS WAY, which is what Anthony wrote under her picture.
//
// Look through the knothole (F): the eye goes to the far end of the hole
// and looks down into the garden. A little after you start looking, one
// leaf lets go of the maple and comes down onto the gravel by the bridge.
//
// Frames: 46's yard frame is group(-4, 0, 2, pi/2) (world x = -4 + z,
// world z = 2 - x; see agents/claude/lore/yards-plan.md). The knothole is
// at (5.0325, 0.95, -16.035) there, world (-20.035, 0.95, -3.0325). The
// tray sits at x 4.56, z -16.19 with its gravel at y 0.30, clear of the
// rails (x 4.899 and up), of the post at z -16.534 (x 4.933 and up) and
// more than 0.3 m from the cats' gap at z -15.246 (its boards stop 14.6
// cm up for 0.62 m); Fern's weed stand ends at z -14.8, the rain barrel is
// at x 2.4. Nothing is added on the 48 side but the knot's own face.
import * as T from "three";
import {
  add,
  box,
  ball,
  plane,
  line,
  pole,
  group,
  solid,
  canvas,
  animateParts,
  point,
  pi,
} from "./render.js";
import { label } from "./block.js";
import { silver } from "./moss.js";
import { scope, peep } from "./peephole.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

const { sin, cos, min, max, hypot, sqrt } = Math;

// ---- Where things are, in 46's yard frame ---------------------------------
const HOLE = { x: 5.0325, y: 0.95, z: -16.035, r: 0.015 };
const BOARD_BACK = 4.9675; // the 46 face of the board
const BOARD = 0x746151; // board j = 31 of fence(2, 1): (j % 3) = 1
const TX = 4.56,
  TZ = -16.19,
  G = 0.3; // gravel top
const HALF = 0.295; // the gravel bed is 0.59 m square

// ---- The garden, in the tray's frame (origin on the gravel, axes as the
// yard's: +u toward the fence and the knothole, +v toward the back wall).
const shore = (v) => -0.1 + 0.035 * sin(v * 11 + 0.6); // moss for u < shore
const stream = (u) => 0.03 + 0.055 * sin((u + 0.28) * 7.5);
const STREAM = [-0.285, 0.09];
const STONES = [
  { u: 0.035, v: -0.165, ring: 0.1, r: 0.034 },
  { u: 0.17, v: -0.03, ring: 0.07, r: 0.025 },
  { u: 0.19, v: 0.17, ring: 0.055, r: 0.018 },
];
const MAPLE = { u: -0.2, v: 0.18, y: 0.034 };
const LANTERN = { u: -0.21, v: -0.13, y: 0.029 };
const BRIDGE = { u: -0.05, v: stream(-0.05) };

function hash(x, y) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// The bed, painted once: grit in comb furrows, rings round the stones, the
// moss coming down off the hills and the stream bed through both.
function paintBed() {
  canvas(
    "duetKnotGravel",
    512,
    512,
    (c, w, h) => {
      const W = c.canvas.width,
        H = c.canvas.height,
        img = c.createImageData(W, H),
        d = img.data,
        spacing = 0.0062;
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const u = -HALF + ((x + 0.5) / W) * 2 * HALF,
            v = -HALF + ((y + 0.5) / H) * 2 * HALF,
            n = hash(x, y),
            k = (y * W + x) * 4;
          // Raked grit.
          let phase = u / spacing;
          for (const s of STONES) {
            const e = hypot(u - s.u, v - s.v);
            if (e < s.ring) phase = (e - s.r) / spacing;
          }
          const furrow = 0.5 + 0.5 * cos(2 * pi * phase);
          let g = (0.8 + 0.2 * furrow) * (0.9 + 0.2 * n);
          let col = [206 * g, 200 * g, 188 * g];
          // The stream bed: darker wet-looking grit under the glass.
          const off = Math.abs(v - stream(u));
          if (u > STREAM[0] - 0.02 && u < STREAM[1] + 0.02 && off < 0.022) {
            const t = min(1, (0.022 - off) / 0.006);
            col = col.map(
              (a, i) => a * (1 - t) + [86, 104, 122][i] * (0.85 + 0.3 * n) * t,
            );
          }
          // Moss, with a soft edge where it meets the grit.
          const m = min(1, max(0, (shore(v) - u) / 0.008));
          if (m > 0) {
            const f = 0.75 + 0.5 * hash(x >> 2, y >> 2) * 0.6 + 0.25 * n;
            col = col.map((a, i) => a * (1 - m) + [62, 92, 36][i] * f * m);
          }
          d[k] = min(255, col[0]);
          d[k + 1] = min(255, col[1]);
          d[k + 2] = min(255, col[2]);
          d[k + 3] = 255;
        }
      c.putImageData(img, 0, 0);
    },
    false,
    512 * 512,
  );
}

// An upturned market crate, the tray on top.
function crateAndTray() {
  const crate = [0xa88a5e, 0x9a7a50, 0xb49a6a];
  group(TX, 0, TZ, 0, () => {
    for (const s of [-1, 1]) {
      for (const [y, hh] of [
        [0.055, 0.09],
        [0.19, 0.1],
      ])
        box(0.19 * s, y, 0, 0.018, hh, 0.5, crate[(s + 1) / 2], "wood");
      box(0, 0.135, 0.24 * s, 0.36, 0.27, 0.018, crate[2], "wood");
      for (const t of [-1, 1])
        box(0.18 * s, 0.135, 0.23 * t, 0.03, 0.27, 0.03, crate[1], "wood");
    }
    for (let i = 0; i < 4; i++)
      box(-0.15 + i * 0.1, 0.262, 0, 0.075, 0.016, 0.5, crate[i % 3], "wood");
    // The tray: weathered cedar, a rim three centimetres high.
    const tray = 0x7a6a58;
    box(0, 0.278, 0, 0.622, 0.016, 0.622, tray, "wood");
    for (const s of [-1, 1]) {
      box(0.303 * s, 0.294, 0, 0.016, 0.048, 0.622, tray, "wood");
      box(0, 0.294, 0.303 * s, 0.59, 0.048, 0.016, tray, "wood");
    }
    // The grit fills the tray to just under the rim.
    box(0, G - 0.006, 0, 0.59, 0.012, 0.59, 0xb9b2a4, "white");
    plane(0, G + 0.0004, 0, 0.59, 0.59, 0xffffff, "duetKnotGravel", 0, -pi / 2);
  });
  solid(TX, 0.275, TZ, 0.62, 0.55, 0.62);
}

function hills(r) {
  const moss = [0x4f6b2a, 0x5d7a2a, 0x46602a, 0x6f8a36];
  ball(MAPLE.u, -0.005, MAPLE.v, 0.22, 0.078, 0.2, moss[0], "white");
  ball(LANTERN.u, -0.005, LANTERN.v, 0.2, 0.068, 0.2, moss[2], "white");
  // Cushions of haircap on the hills and down to the shore.
  const tufts = [
    [-0.26, 0.24, 0.022],
    [-0.13, 0.22, 0.018],
    [-0.24, 0.11, 0.02],
    [-0.15, 0.13, 0.014],
    [-0.27, -0.2, 0.02],
    [-0.14, -0.19, 0.016],
    [-0.25, -0.06, 0.018],
    [-0.15, -0.08, 0.013],
  ];
  for (const [u, v, s] of tufts) {
    const top = hillTop(u, v);
    silver(
      u,
      top - s * 0.15,
      v,
      s,
      s * r(0.7, 1),
      s * 0.5,
      moss[Math.floor(r(0, 4))],
    );
  }
}
// The height of the hills' surface at (u, v), for setting things on them.
function hillTop(u, v) {
  let y = 0;
  for (const [cu, cv, a, b, h] of [
    [MAPLE.u, MAPLE.v, 0.11, 0.1, 0.039],
    [LANTERN.u, LANTERN.v, 0.1, 0.1, 0.034],
  ]) {
    const q = 1 - ((u - cu) / a) ** 2 - ((v - cv) / b) ** 2;
    if (q > 0) y = max(y, -0.005 + h * sqrt(q));
  }
  return y;
}

function stones(r) {
  const grey = [0x7c786e, 0x6e6a62, 0x8a857a];
  const [a, b, c] = STONES;
  // The tall one, leaning a little, with a smaller shoulder.
  ball(a.u, 0.03, a.v, 0.062, 0.085, 0.052, grey[0], "stone");
  ball(a.u + 0.016, 0.018, a.v + 0.012, 0.042, 0.05, 0.04, grey[1], "stone");
  ball(b.u, 0.008, b.v, 0.05, 0.034, 0.044, grey[2], "stone");
  ball(c.u, 0.006, c.v, 0.036, 0.027, 0.031, grey[1], "stone");
  // Moss on their tops, on the side away from the sun.
  silver(a.u - 0.006, 0.064, a.v - 0.004, 0.016, 0.013, 0.007, 0x5d7a2a);
  silver(b.u - 0.008, 0.021, b.v, 0.011, 0.009, 0.005, 0x6f8a36);
  silver(c.u - 0.004, 0.016, c.v, 0.007, 0.006, 0.0035, 0x5d7a2a);
  // A few grains thrown up by the comb at the stones' feet.
  for (let i = 0; i < 10; i++) {
    const s = STONES[i % 3],
      t = r(0, 2 * pi),
      e = s.r + r(0.002, 0.008);
    add(
      "pebble",
      s.u + e * cos(t),
      0.0012,
      s.v + e * sin(t),
      0.004,
      0.0025,
      0.0035,
      0xd8d2c4,
      "white",
      r(-1, 1),
      r(0, 6.3),
      0,
    );
  }
}

// Blue glass chips down the dry stream, spreading as it reaches the grit.
function brook(r) {
  const blues = [0x2f5f9e, 0x4a7fb8, 0x6c9ccc, 0x24497a, 0x8fb4d8];
  const n = 44;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1),
      u = STREAM[0] + t * (STREAM[1] - STREAM[0]) + r(-0.004, 0.004),
      spread = 0.013 + 0.01 * t * t,
      v = stream(u) + r(-spread, spread),
      s = r(0.006, 0.011),
      y = max(0, hillTop(u, v)) + s * 0.18;
    add(
      "pebble",
      u,
      y,
      v,
      s,
      s * 0.6,
      s * r(0.8, 1.1),
      blues[Math.floor(r(0, 5))],
      "white",
      r(-0.4, 0.4),
      r(0, 6.3),
      r(-0.3, 0.3),
    );
  }
}

// The arched bridge over the stream, nine centimetres long, in red.
function bridge() {
  const red = 0xc0301f,
    L = 0.045,
    W = 0.013,
    rise = 0.018,
    arc = (s) => 0.004 + rise * (1 - (s / L) ** 2);
  group(BRIDGE.u, 0, BRIDGE.v, 0, () => {
    const n = 10;
    for (let i = 0; i < n; i++) {
      const s0 = -L + (2 * L * i) / n,
        s1 = s0 + (2 * L) / n,
        y0 = arc(s0),
        y1 = arc(s1),
        slope = Math.atan2(y1 - y0, s1 - s0);
      box(
        0,
        (y0 + y1) / 2,
        (s0 + s1) / 2,
        2 * W,
        0.003,
        hypot(s1 - s0, y1 - y0) + 0.0008,
        red,
        "wood",
        0,
        -slope,
      );
    }
    for (const side of [-1, 1]) {
      const x = side * (W - 0.0012);
      for (const s of [-L, -L / 2, 0, L / 2, L]) {
        pole(x, arc(s) + 0.006, s, 0.0011, 0.012, red, "white");
        if (Math.abs(s) === L)
          ball(
            x,
            arc(s) + 0.0128,
            s,
            0.0032,
            0.004,
            0.0032,
            0x2a2a28,
            "white",
            "metal",
          );
      }
      for (let i = 0; i < 6; i++) {
        const s0 = -L + (2 * L * i) / 6,
          s1 = s0 + (2 * L) / 6;
        line(x, arc(s0) + 0.0115, s0, x, arc(s1) + 0.0115, s1, 0.001, red);
      }
    }
    // Footing stones at each end.
    for (const s of [-1, 1])
      ball(0, 0.002, s * (L + 0.006), 0.03, 0.01, 0.014, 0x6e6a62, "stone");
  });
}

// The lantern, carved from soapstone, the size of a salt shaker.
function lantern() {
  const stone = 0x8f8b80;
  group(LANTERN.u, LANTERN.y, LANTERN.v, 0.35, () => {
    ball(0, 0.001, 0, 0.034, 0.008, 0.03, 0x6e6a62, "stone");
    add("cap", 0, 0.007, 0, 0.022, 0.008, 0.022, stone, "stone");
    pole(0, 0.019, 0, 0.0045, 0.018, stone, "stone");
    box(0, 0.0305, 0, 0.022, 0.005, 0.022, stone, "stone");
    box(0, 0.0405, 0, 0.016, 0.015, 0.016, stone, "stone");
    // The fire box's windows, through both ways.
    box(0, 0.041, 0, 0.0168, 0.008, 0.008, 0x1a1612, "white");
    box(0, 0.041, 0, 0.008, 0.008, 0.0168, 0x1a1612, "white");
    add("cap", 0, 0.0515, 0, 0.034, 0.008, 0.034, stone, "stone");
    pole(0, 0.0575, 0, 0.0025, 0.004, stone, "stone");
    ball(0, 0.061, 0, 0.0055, 0.0065, 0.0055, stone, "stone");
    silver(-0.006, 0.054, 0.004, 0.005, 0.004, 0.0025, 0x6f8a36);
  });
}

// The maple: an S of a trunk leaning toward the hole, five pads of red.
const autumn = [0xc4281c, 0xd8401f, 0xb01e1a, 0xe0602a, 0x9c1c18, 0xe8782c];
const PADS = [
  [0.068, 0.1, 0.05, 0.046],
  [-0.058, 0.132, -0.04, 0.04],
  [0.05, 0.172, -0.048, 0.035],
  [-0.034, 0.198, 0.042, 0.032],
  [0.006, 0.232, 0.0, 0.03],
];
const TRUNK = [
  [0, 0, 0, 0.009],
  [0.012, 0.055, -0.005, 0.0072],
  [-0.006, 0.105, 0.008, 0.0056],
  [0.01, 0.155, 0.0, 0.0042],
  [0.004, 0.2, -0.004, 0.003],
  [0.006, 0.225, 0.0, 0.0022],
];
function maple(r) {
  const bark = 0x5a4a3e;
  group(MAPLE.u, MAPLE.y, MAPLE.v, 0, () => {
    // Roots spread over the moss.
    for (let k = 0; k < 5; k++) {
      const t = (k / 5) * 2 * pi + 0.4;
      line(
        0,
        0.004,
        0,
        0.022 * cos(t),
        -0.004,
        0.022 * sin(t),
        0.0035,
        bark,
        "twig",
      );
    }
    for (let i = 1; i < TRUNK.length; i++) {
      const [a, b, c, w] = TRUNK[i - 1],
        [x, y, z] = TRUNK[i];
      line(a, b, c, x, y, z, w, bark, "twig");
    }
    // A branch to each pad from the nearest point of the trunk.
    PADS.forEach(([x, y, z, s], k) => {
      const from = TRUNK[min(4, 1 + k)];
      line(
        from[0],
        from[1],
        from[2],
        x * 0.85,
        y - s * 0.2,
        z * 0.85,
        0.0022 - k * 0.0002,
        bark,
        "twig",
      );
      // The pad's dark heart, so it reads as dense from any side.
      ball(x, y, z, s * 1.5, s * 0.5, s * 1.4, 0x6e1a14, "white", "petal");
      const n = Math.round(s * 680);
      for (let i = 0; i < n; i++) {
        const t = r(0, 2 * pi),
          e = sqrt(r(0, 1)),
          lx = x + s * e * cos(t),
          lz = z + s * 0.92 * e * sin(t),
          ly = y + s * 0.3 * (1 - e * e) + r(-0.004, 0.004),
          size = r(0.011, 0.016);
        plane(
          lx,
          ly,
          lz,
          size,
          size,
          autumn[Math.floor(r(0, 6))],
          "maple",
          r(0, 6.3),
          -pi / 2 + r(-0.5, 0.5),
          r(-0.3, 0.3),
          "petal",
        );
      }
    });
  });
}

// A few that have already come down, on the moss and the grit.
function fallen(r) {
  const spots = [
    [-0.12, 0.24],
    [-0.08, 0.17],
    [-0.02, 0.21],
    [0.06, 0.12],
    [-0.16, 0.06],
    [0.1, 0.24],
    [0.02, -0.06],
  ];
  for (const [u, v] of spots) {
    const s = r(0.01, 0.014);
    plane(
      u,
      max(0, hillTop(u, v)) + 0.0012,
      v,
      s,
      s,
      autumn[Math.floor(r(0, 6))],
      "maple",
      r(0, 6.3),
      -pi / 2 + r(-0.15, 0.15),
      0,
      "petal",
    );
  }
}

// The stake in the corner, facing the knothole, and the comb on the rim.
function plank() {
  label(
    "duetKnotPlank",
    "also seen|this way",
    "#cdb187",
    "#3b2f24",
    "hand:fern:pencil",
    3,
  );
  const u = 0.258,
    v = -0.22,
    lean = 0.75;
  line(u + 0.004, -0.012, v, u - 0.006, 0.03, v, 0.0018, 0xb89a6c, "twig");
  plane(
    u,
    0.034,
    v,
    0.066,
    0.022,
    0xffffff,
    "duetKnotPlank",
    pi / 2,
    -lean,
    0,
    "sign",
  );
  // Its backing: the plank itself, a little behind the lettered face.
  box(
    u - 0.0012 * cos(lean),
    0.034 - 0.0012 * sin(lean),
    v,
    0.066,
    0.022,
    0.002,
    0xb89a6c,
    "wood",
    pi / 2,
    -lean,
  );
  // A tortoiseshell pocket comb, the rake, along the rim: spine and teeth.
  box(0.1, 0.0195, -0.3065, 0.078, 0.003, 0.006, 0x5a3218, "white");
  box(0.1, 0.0193, -0.3, 0.072, 0.0024, 0.007, 0x3e2210, "white");
}

// The knot, as it shows on either face of the board.
function knot(x, side) {
  const at = (dx) => x + side * dx;
  // A round of grey where noses have been, the harder wood of the knot, and
  // the hole: dark at the rim, lighter where the yard shows in its depth.
  if (side > 0)
    add(
      "pole",
      at(0.0003),
      HOLE.y,
      HOLE.z,
      0.11,
      0.0006,
      0.09,
      0x675646,
      "wood",
      0,
      0,
      pi / 2,
    );
  add(
    "pole",
    at(0.0007),
    HOLE.y,
    HOLE.z,
    0.058,
    0.0014,
    0.05,
    0x4a3626,
    "wood",
    0,
    0,
    pi / 2,
  );
  add(
    "pole",
    at(0.0012),
    HOLE.y + 0.002,
    HOLE.z,
    0.035,
    0.0014,
    0.03,
    0x120b06,
    "white",
    0,
    0,
    pi / 2,
    "label",
  );
  if (side > 0)
    add(
      "pole",
      at(0.0016),
      HOLE.y - 0.004,
      HOLE.z + 0.002,
      0.014,
      0.0008,
      0.012,
      0x4c4a38,
      "white",
      0,
      0,
      pi / 2,
      "label",
    );
}

export function knotholeGarden() {
  const r = variation(31770);
  paintBed();
  let view = null,
    found = false,
    since = null;
  const turn = new T.Euler();
  group(-4, 0, 2, pi / 2, () => {
    knot(HOLE.x, 1);
    knot(BOARD_BACK, -1);
    crateAndTray();
    group(TX, G, TZ, 0, () => {
      hills(r);
      stones(r);
      brook(r);
      bridge();
      lantern();
      maple(r);
      fallen(r);
      plank();

      // The leaf that lets go while somebody is looking: it hangs at the
      // tip of the lowest pad, and comes down by the bridge's near foot.
      const [px, py, pz, ps] = PADS[0];
      const rest = [
          MAPLE.u + px + ps * 0.7,
          MAPLE.y + py + 0.004,
          MAPLE.v + pz - ps * 0.3,
        ],
        land = [BRIDGE.u + 0.03, 0.0015, BRIDGE.v + 0.062];
      animateParts(
        rest[0],
        rest[1],
        rest[2],
        (m, t) => {
          if (view && peep.on === view) {
            if (!found) {
              found = true;
              worked.listen?.("egg", {
                id: "knothole-garden",
                name: "The Knothole Garden",
                line: "Put an eye to the knothole in the fence at the back of Village Coffee's yard and found a garden on the other side, sixty centimetres across: raked gravel, a red maple, a stone lantern and a red bridge over a stream of blue glass. A stake facing the hole says: also seen this way.",
              });
            }
            since ??= t;
          } else since = null;
          const s = since === null ? -1 : t - since - 1.2;
          if (s <= 0) return m.identity();
          const p = min(1, s / 5.5),
            e = p * p * (3 - 2 * p),
            sway = (1 - p) * (1 - p);
          turn.set(
            0.5 * sin(s * 2.9) * sway,
            s * 1.6 * sway + e * 2.2,
            0.35 * cos(s * 2.3) * sway,
            "YXZ",
          );
          return m
            .makeRotationFromEuler(turn)
            .setPosition(
              (land[0] - rest[0]) * e + 0.022 * sin(s * 2.9) * sway,
              (land[1] - rest[1]) * (p < 1 ? 1 - (1 - p) ** 1.6 : 1),
              (land[2] - rest[2]) * e + 0.012 * cos(s * 2.1) * sway,
            );
        },
        () =>
          plane(
            rest[0],
            rest[1],
            rest[2],
            0.014,
            0.014,
            0xd8401f,
            "maple",
            0.7,
            -pi / 2,
            0,
            "petal",
          ),
        3,
      );
    });

    // The look: from the far end of the hole, down into the garden.
    view = scope(HOLE.x + 0.012, HOLE.y, HOLE.z, {
      kind: "lens",
      title: ["Look through the knothole", "Step back"],
      at: [BOARD_BACK - 0.0125, HOLE.y, HOLE.z],
      toward: [TX + 0.02, G + 0.02, TZ + 0.01],
      box: [0.03, 0.07, 0.07],
      fov: 64,
      fill: 0.82,
      near: 0.012,
      rim: [0.09, 0.06, 0.035],
      swing: 0.16,
      reach: 1.4,
      id: "knothole",
    });
  });
  const where = (() => {
    let at;
    group(-4, 0, 2, pi / 2, () => (at = point(HOLE.x, HOLE.y, HOLE.z)));
    return at;
  })();
  if (typeof window !== "undefined")
    window.__duetKnothole = {
      where: () => ({ x: where.x, y: where.y, z: where.z }),
      // The eye position, yaw and pitch of the look through the hole.
      view: () =>
        view && {
          x: view.at.x,
          y: view.at.y,
          z: view.at.z,
          yaw: view.yaw,
          pitch: view.pitch,
        },
      looking: () => !!view && peep.on === view,
      found: () => found,
    };
}
