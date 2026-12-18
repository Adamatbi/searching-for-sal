// Snow on request. In the left-hand window of Brass & Bell at 51 Hudson,
// the bay south of the door (shopfronts.js: bay(7, -4.5, -1.125, -1), its
// brass sill box 0.669 high and 0.328 deep, half of it inside the glass),
// a snow globe stands on the inside of the sill among the clocks, about the
// size of a pocket watch's tin: a turned ebony base, a glass ball eight
// centimetres across, and the whole thing hung on two brass pins in a
// little walnut cradle, like a bell in a belfry.
//
// The repairer got tired of handing it over the counter for people to
// shake, so he fitted it to the rocking work out of a mantel clock that
// was past saving and ran a pull rod through the sill to an ivory
// bell-push set in the brass outside. A card in his hand, propped against
// the glass beside it, says SNOW, press the bell below (gently, she is
// glass). Press it (F) and somewhere in the cradle a spring lets go: the
// globe rocks on its pins, the snow goes up in a cloud and comes down
// again over two or three slow breaths, in the same places, on the roofs
// and the flags.
//
// What is in it is this block. Clara on the third floor of 44, who once
// built the whole of Canal Street under her workbench, surveyed Hudson
// Street for it at about 1:830 (her keepsake card: "Perry St. survey, 4th
// fl., sills still to measure"). Both rows are there, four houses a side in
// their own brick and limewash, each with its cornice and its shop under
// it; the three water tanks stand on the roofs where the real ones do (44,
// 47 and 51, eaves.js: tanks); Sal's cab waits at the curb outside 46,
// where it always did. She backed every window in black except one, her
// own, which she did in gold with the point of a needle. And on the flags
// in front of the little Brass & Bell there is one figure in a rust coat
// with a pack on its back, looking in the window. Clara told the repairer
// she wasn't sure who it was. It stands wherever you stand: walk along the
// window, step back to the curb, turn round, and so does it.
//
// Built in 51's frame, group(15.35, 0, -18, -pi/2) (block.js): world x =
// 15.35 - local z, world z = -18 + local x. The cradle stands at local
// (-2.05, 0.705, -0.075), world (15.425, 0.705, -20.05); the bell-push is
// on the sill's street face at local (-2.05, 0.669, 0.2), world (15.15,
// 0.669, -20.05). Everything in the cradle rocks about the pins, 0.03
// above the sill; the flakes, the figure and the globe are separate rigs
// round the same pivot and sleep when they are still.
import * as T from "three";
import {
  add,
  plane,
  line,
  group,
  canvas,
  animateParts,
  eye,
  pi,
} from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { hand } from "./handwriting.js";
import { variation } from "./street-trees.js";

const { sin, cos, min, max, sqrt, hypot, atan2, abs, PI } = Math;
const tau = 2 * PI;

const SHOP = { x: 15.35, z: -18, yaw: -pi / 2 };
const SILL = 0.705; // top of the brass sill box (0.669 + 0.036)
const G = { x: -2.05, z: -0.075 }; // the cradle, inside the glass
const PUSH = { y: 0.669, z: 0.197 }; // the sill box's street face

// The cradle and the globe, in the cradle's own frame (y up from the sill).
const PLINTH = 0.01;
const PIN = 0.03;
const BASE = { y0: 0.016, y1: 0.04, w: 0.074 };
const R = 0.042; // the glass
const C = BASE.y1 + 0.55 * R; // its centre
const FL = BASE.y1 + 0.0015; // the top of the snow it stands in
const INNER = R - 0.004; // where the flakes are kept

// The model: local x along the block, z across it. The east row (45-51,
// the far side of the globe from the street) has its fronts at -0.008, the
// west row at +0.008, and each is 0.010 deep.
const SX = 0.0012;
const DZ = 0.016 / 19.35;
const H = 0.0163;
const mx = (lx) => (lx - 15) * SX;
const mz = (lz) => -0.008 + lz * DZ;

const walnut = 0x4a2e1d,
  ebony = 0x231b17,
  brass = 0xc39a52,
  ivory = 0xf1e8d2,
  snow = 0xf3f6f8;

// The eight houses, by building id (block.js): 44, 45 ... 51.
// [front, back, cornice, shop, bays]
const HOUSES = [
  ["#a8573f", "#94523e", "#344337", "#315067", 4], // 44 The Carmody, Side B
  ["#c9a983", "#b59572", "#594136", "#437771", 3], // 45 Ruggiero, Tiny Town
  ["#a0603f", "#8e563c", "#634436", "#224b45", 3], // 46 Hudson, the market
  ["#c69a62", "#b0895a", "#485545", "#983024", 4], // 47 The Ferrara, Luca's
  ["#efe6d2", "#d9cfbb", "#e5d5b8", "#92322a", 3], // 48 A. Schulte, the coffee
  ["#9c5a4c", "#8a5145", "#41343e", "#3b2c50", 4], // 49 The Night Owl
  ["#bf9264", "#a98159", "#bfa789", "#244337", 5], // 50 The Perry, Lenox Books
  ["#e6dcc6", "#cfc4ad", "#43867c", "#73513d", 4], // 51 The Auerbach, Brass & Bell
];
// Tanks (eaves.js: tanks) as [id, model x, model z, radius, legs, height].
const TANKS = [
  [0, mx(30 + 2.271), mz(19.35 + 3.016), 0.0018, 0.0028, 0.0036],
  [3, mx(20 + 1.981), mz(-3.032), 0.002, 0.0041, 0.0045],
  [7, mx(2.066), mz(-3.106), 0.0017, 0.0025, 0.0039],
];

const state = { shaken: false, t0: null, count: 0, seen: false, tau: 0 };
const rigs = [];
const flakes = [];
let pushRig = null;
const SHAKE = 1.15;

function paints() {
  HOUSES.forEach(([front, back, cornice, shop, bays], id) => {
    const west = id % 2 === 0;
    canvas("duetGlobeF" + id, 40, 56, (c, w, h) => {
      c.fillStyle = front;
      c.fillRect(0, 0, w, h);
      c.fillStyle = cornice;
      c.fillRect(0, 0, w, 4);
      c.fillStyle = "rgba(0,0,0,0.25)";
      c.fillRect(0, 4, w, 1);
      // Three floors of windows over the shop.
      for (let f = 0; f < 3; f++) {
        const y = 7 + f * 11;
        for (let b = 0; b < bays; b++) {
          const x = ((b + 0.5) / bays) * w - 2.5;
          c.fillStyle = "rgba(255,255,255,0.35)";
          c.fillRect(x - 0.5, y - 1, 6, 1);
          // Clara's own window: gold, done with a needle.
          const hers = id === 0 && f === 1 && b === 0;
          c.fillStyle = hers ? "#f2c14e" : "#1b1a1d";
          c.fillRect(x, y, 5, 8);
        }
      }
      // The shop: its colour, a sign band, two windows and a door.
      c.fillStyle = shop;
      c.fillRect(0, 40, w, 16);
      c.fillStyle = "#e9cf94";
      c.fillRect(4, 41, w - 8, 2);
      c.fillStyle = "#2a2c2e";
      c.fillRect(2, 45, 13, 10);
      c.fillRect(25, 45, 13, 10);
      c.fillStyle = "#16120f";
      c.fillRect(17, 45, 6, 11);
      // In the little Brass & Bell's window, a white pinhead.
      if (id === 7) {
        c.fillStyle = "#ffffff";
        c.fillRect(8, 52, 1, 1);
      }
    });
    if (west)
      canvas("duetGlobeB" + id, 40, 56, (c, w, h) => {
        c.fillStyle = back;
        c.fillRect(0, 0, w, h);
        c.fillStyle = "rgba(0,0,0,0.2)";
        c.fillRect(0, 0, w, 2);
        for (let f = 0; f < 4; f++)
          for (let b = 0; b < 2; b++) {
            c.fillStyle = "#1d1b1c";
            c.fillRect(8 + b * 19, 6 + f * 13, 5, 7);
          }
        // A fire escape, in two strokes.
        c.strokeStyle = "#2a2a2a";
        c.lineWidth = 1;
        for (let f = 0; f < 3; f++) {
          c.beginPath();
          c.moveTo(5, 14 + f * 13);
          c.lineTo(18, 14 + f * 13);
          c.moveTo(6, 14 + f * 13);
          c.lineTo(17, 27 + f * 13);
          c.stroke();
        }
      });
  });
  // The plaque on the front of the cradle.
  canvas("duetGlobePlaque", 256, 40, (c, w, h) => {
    c.fillStyle = "#b8914c";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(60,40,10,0.6)";
    c.lineWidth = 2;
    c.strokeRect(4, 4, w - 8, h - 8);
    c.fillStyle = "#3a2810";
    c.font = "bold 20px Georgia";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("HUDSON  STREET", w / 2, h / 2 + 1);
  });
  // The repairer's card, and Clara's credit at the foot of it.
  canvas("duetGlobeCard", 300, 220, (c, w, h) => {
    c.fillStyle = "#f1e7cf";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(120,90,40,0.18)";
    c.fillRect(0, h - 10, w, 10);
    c.textAlign = "center";
    c.fillStyle = "#1e2a44";
    c.font = hand("the repairer at brass and bell", 64, "pen");
    c.fillText("SNOW", w / 2, 70);
    c.font = hand("the repairer at brass and bell", 30, "pen");
    c.fillText("press the bell below ↓", w / 2, 116);
    c.font = hand("the repairer at brass and bell", 24, "pen");
    c.fillText("(gently, she is glass)", w / 2, 150);
    c.fillStyle = "rgba(30,42,68,0.5)";
    c.fillRect(60, 166, w - 120, 1.5);
    c.fillStyle = "#5a3a22";
    c.font = hand("clara", 21, "pencil");
    c.fillText("Hudson St. at 1:830  —  Clara, no. 44", w / 2, 196);
  });
}

// ---- Shared motion ---------------------------------------------------------
const ease = (u) => {
  u = min(1, max(0, u));
  return u * u * (3 - 2 * u);
};
const rockM = new T.Matrix4(),
  stepM = new T.Matrix4(),
  turnM = new T.Matrix4(),
  backM = new T.Matrix4(),
  axis = new T.Vector3(),
  look = new T.Vector3();
// The cradle swings on its pins, side to side as you look in.
function rock(time) {
  if (state.t0 === null) {
    if (!state.shaken) return rockM.identity();
    state.t0 = time;
  }
  const t = (state.tau = time - state.t0);
  const a = t < SHAKE ? 0.2 * sin(tau * 2.6 * t) * (1 - t / SHAKE) : 0;
  return rockM.makeRotationZ(a);
}

// ---- The cradle and the model ----------------------------------------------
function cradle() {
  // The walnut plinth, with its plaque to the street.
  add("box", 0, PLINTH / 2, 0, 0.1, PLINTH, 0.094, walnut, "wood");
  plane(
    0,
    PLINTH / 2,
    0.0472,
    0.06,
    0.0075,
    0xffffff,
    "duetGlobePlaque",
    0,
    0,
    0,
    "metal",
  );
  // Two brass uprights, front and back, with the pins between them.
  for (const s of [-1, 1]) {
    const h = PIN + 0.004 - PLINTH;
    add(
      "box",
      0,
      PLINTH + h / 2,
      s * 0.042,
      0.007,
      h,
      0.004,
      brass,
      "white",
      0,
      0,
      0,
      "metal",
    );
    add(
      "ball",
      0,
      PIN + 0.004,
      s * 0.042,
      0.008,
      0.008,
      0.005,
      brass,
      "white",
      0,
      0,
      0,
      "metal",
    );
    add(
      "pole",
      0,
      PIN,
      s * 0.0375,
      0.003,
      0.009,
      0.003,
      brass,
      "white",
      pi / 2,
      0,
      0,
      "metal",
    );
  }
}
function house(id, lx, west) {
  const x = mx(lx),
    w = 10 * SX - 0.0002,
    z0 = west ? 0.008 : -0.018,
    z1 = west ? 0.018 : -0.008,
    zc = (z0 + z1) / 2,
    d = z1 - z0;
  const [, , cornice] = HOUSES[id];
  const col = parseInt(cornice.slice(1), 16);
  add("box", x, FL + H / 2, zc, w, H, d, parseInt(HOUSES[id][1].slice(1), 16));
  // The street front, and for the near row the back as well.
  const front = west ? 0.008 - 0.00006 : -0.008 + 0.00006;
  plane(x, FL + H / 2, front, w, H, 0xffffff, "duetGlobeF" + id, west ? pi : 0);
  if (west)
    plane(x, FL + H / 2, 0.018 + 0.00006, w, H, 0xffffff, "duetGlobeB" + id);
  // The cornice, a lip on the street side, and snow on the roof.
  add(
    "box",
    x,
    FL + H + 0.0004,
    front + (west ? -0.0004 : 0.0004),
    w,
    0.0009,
    0.0012,
    col,
  );
  add("box", x, FL + H + 0.0003, zc, w, 0.0006, d, snow);
}
function tank([, x, z, r, legs, ht]) {
  const y0 = FL + H + 0.0006;
  for (const s of [-1, 1])
    add(
      "box",
      x + s * r * 0.6,
      y0 + legs / 2,
      z,
      0.0004,
      legs,
      2 * r * 0.9,
      0x3a2f28,
    );
  add(
    "box",
    x,
    y0 + legs + 0.0002,
    z,
    2 * r + 0.0004,
    0.0004,
    2 * r + 0.0004,
    0x3a2f28,
  );
  add(
    "pole",
    x,
    y0 + legs + 0.0004 + ht / 2,
    z,
    2 * r,
    ht,
    2 * r,
    0x9a6b45,
    "wood",
  );
  for (const f of [0.25, 0.75])
    add(
      "pole",
      x,
      y0 + legs + 0.0004 + ht * f,
      z,
      2 * r + 0.0002,
      0.00025,
      2 * r + 0.0002,
      0x2e2b29,
      "white",
      0,
      0,
      0,
      "metal",
    );
  // The cone cap, snowed on.
  add(
    "cap",
    x,
    y0 + legs + ht + 0.0004 + 0.0009,
    z,
    2 * r + 0.0006,
    0.0018,
    2 * r + 0.0006,
    0xe9eef1,
  );
}
function cab() {
  // Sal's cab at the west curb outside 46.
  const x = mx(20),
    z = mz(15.35 - 1.58) - 0.0011,
    y = FL + 0.0003;
  add("box", x, y + 0.0005, z, 0.0058, 0.0008, 0.0018, 0xf0b51e);
  add("box", x - 0.0002, y + 0.0012, z, 0.0029, 0.0007, 0.0016, 0xf0b51e);
  add("box", x - 0.0002, y + 0.0012, z, 0.003, 0.0004, 0.0017, 0x1d2228);
  add("box", x - 0.0002, y + 0.0017, z, 0.0008, 0.0003, 0.0004, 0xfbf3d8);
  // The wheels, a pair to a block.
  for (const s of [-1, 1])
    add(
      "box",
      x + s * 0.0018,
      y + 0.00035,
      z,
      0.0007,
      0.0007,
      0.0019,
      0x111111,
    );
}
function model() {
  // The ground, snowed over, with the road down the middle.
  add("pole", 0, BASE.y1 + 0.00075, 0, 0.0704, 0.0015, 0.0704, snow);
  const e = mz(15.35 - 9.72),
    wst = mz(15.35 - 1.58);
  add("box", 0, FL + 0.00005, (e + wst) / 2, 0.056, 0.0003, wst - e, 0x55585c);
  for (const z of [e, wst])
    add("box", 0, FL + 0.0002, z, 0.056, 0.0005, 0.0004, 0xb9b4ab, "stone");
  // Tyre tracks in the slush.
  for (const t of [-0.0012, 0.0012])
    add(
      "box",
      0,
      FL + 0.00022,
      (e + wst) / 2 + t,
      0.056,
      0.00005,
      0.0005,
      0x3c3e41,
    );
  for (let i = -1; i <= 2; i++)
    for (const west of [true, false])
      house(2 * (i + 1) + Number(!west), 20 - 10 * i, west);
  TANKS.forEach(tank);
  cab();
}
function globe() {
  // The base, turned and wider at the top, with brass bands.
  add(
    "cap",
    0,
    (BASE.y0 + BASE.y1) / 2,
    0,
    BASE.w,
    BASE.y1 - BASE.y0,
    BASE.w,
    ebony,
    "wood",
    pi,
  );
  add(
    "pole",
    0,
    BASE.y1 - 0.0015,
    0,
    BASE.w + 0.001,
    0.003,
    BASE.w + 0.001,
    brass,
    "white",
    0,
    0,
    0,
    "metal",
  );
  add(
    "pole",
    0,
    BASE.y0 + 0.004,
    0,
    0.05,
    0.002,
    0.05,
    brass,
    "white",
    0,
    0,
    0,
    "metal",
  );
  // The pin bosses on its sides.
  for (const s of [-1, 1])
    add(
      "pole",
      0,
      PIN,
      s * 0.031,
      0.007,
      0.004,
      0.007,
      brass,
      "white",
      pi / 2,
      0,
      0,
      "metal",
    );
  model();
  add(
    "ball",
    0,
    C,
    0,
    2 * R,
    2 * R,
    2 * R,
    0xe6f1f3,
    "white",
    0,
    0,
    0,
    "glass",
  );
}

// ---- The figure, who stands where you stand --------------------------------
const FIG0 = new T.Vector3(mx(-2.05), FL, mz(1.2));
function figure() {
  const { x, y, z } = FIG0;
  add("pole", x - 0.00025, y + 0.0008, z, 0.00038, 0.0016, 0.00038, 0x2a2a30);
  add("pole", x + 0.00025, y + 0.0008, z, 0.00038, 0.0016, 0.00038, 0x2a2a30);
  add("cap", x, y + 0.0026, z, 0.0016, 0.0022, 0.0014, 0xa4472c);
  add("box", x, y + 0.0029, z + 0.0008, 0.0011, 0.0013, 0.0006, 0x3d5a3e);
  add("pole", x, y + 0.0037, z, 0.0009, 0.0003, 0.0009, 0xe9d38a);
  add("ball", x, y + 0.0043, z, 0.0011, 0.0012, 0.0011, 0xd8ab86);
  add("ball", x, y + 0.0048, z, 0.00115, 0.0006, 0.00115, 0x2c3038);
}
function figureRig() {
  const P0 = new T.Vector3(FIG0.x, FIG0.y - PIN, FIG0.z);
  rigs.push(
    animateParts(
      0,
      PIN,
      0,
      (m, time) => {
        const p = eye.position;
        const lx = min(34.6, max(-4.6, p.z - SHOP.z)),
          lz = min(19.1, max(0.25, SHOP.x - p.x));
        eye.getWorldDirection(look);
        const yaw = atan2(-look.z, look.x);
        m.copy(rock(time))
          .multiply(stepM.makeTranslation(mx(lx), FL - PIN, mz(lz)))
          .multiply(turnM.makeRotationY(yaw))
          .multiply(backM.makeTranslation(-P0.x, -P0.y, -P0.z));
        return false;
      },
      figure,
      6,
    ),
  );
}

// ---- The snow --------------------------------------------------------------
function inRow(x, z) {
  return (
    abs(x) < 0.0238 && ((z > 0.008 && z < 0.018) || (z < -0.008 && z > -0.018))
  );
}
function flake(r) {
  // Where it comes to rest: the snow, a roof, or the road.
  let x, z, y;
  const a = r() * tau,
    d = 0.033 * sqrt(r());
  x = d * cos(a);
  z = d * sin(a);
  y = inRow(x, z) ? FL + H + 0.0008 : FL + 0.0004;
  const f = {
    rest: new T.Vector3(x, y, z),
    from: new T.Vector3(x, y, z),
    cur: new T.Vector3(x, y, z),
    theta: r() * tau,
    omega: (r() < 0.5 ? -1 : 1) * (5 + r() * 5),
    drift: (r() < 0.5 ? -1 : 1) * (0.8 + r() * 1.2),
    top: FL + 0.012 + r() * (C + 0.02 - FL - 0.012),
    frac: 0.35 + r() * 0.6,
    fall: 3.4 + r() * 3.2,
    spin: 6 + r() * 8,
    ax: new T.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(),
    size: 0.0012 + r() * 0.0008,
  };
  flakes.push(f);
  const P0 = new T.Vector3(x, y - PIN, z);
  const pos = new T.Vector3();
  rigs.push(
    animateParts(
      0,
      PIN,
      0,
      (m, time) => {
        const R0 = rock(time);
        if (!state.shaken) {
          m.identity();
          return true;
        }
        const t = state.tau;
        const k = state.count * 1.7;
        const yTop = f.top;
        const rc = f.frac * sqrt(max(0, INNER * INNER - (yTop - C) ** 2));
        let spinA,
          done = false;
        if (t < SHAKE) {
          const u = ease(t / 0.55);
          const th = f.theta + k + f.omega * t;
          pos.set(
            rc * cos(th),
            yTop + 0.003 * sin(t * 7 + f.theta),
            rc * sin(th),
          );
          pos.lerpVectors(f.from, pos, u);
          spinA = f.spin * t;
        } else {
          const s = min(1, (t - SHAKE) / f.fall);
          const th =
            f.theta +
            k +
            f.omega * SHAKE +
            f.drift * (t - SHAKE) * (1 - s * 0.5);
          const w = s * s;
          pos.set(
            rc * cos(th) * (1 - w) +
              f.rest.x * w +
              0.0015 * sin(t * 1.9 + f.theta) * (1 - s),
            yTop + (f.rest.y - yTop) * s,
            rc * sin(th) * (1 - w) + f.rest.z * w,
          );
          spinA = f.spin * t * (1 - s);
          done = s >= 1;
        }
        // Keep it inside the glass.
        const room = sqrt(max(0, INNER * INNER - (pos.y - C) ** 2));
        const rr = hypot(pos.x, pos.z);
        if (rr > room) pos.set((pos.x * room) / rr, pos.y, (pos.z * room) / rr);
        f.cur.copy(pos);
        m.copy(R0)
          .multiply(stepM.makeTranslation(pos.x, pos.y - PIN, pos.z))
          .multiply(turnM.makeRotationAxis(f.ax, spinA))
          .multiply(backM.makeTranslation(-P0.x, -P0.y, -P0.z));
        return done;
      },
      () =>
        add(
          "plane",
          x,
          y,
          z,
          f.size,
          f.size,
          1,
          0xffffff,
          "white",
          -pi / 2,
          f.theta,
          0,
          "label",
        ),
      6,
    ),
  );
}
function globeRig() {
  rigs.push(
    animateParts(
      0,
      PIN,
      0,
      (m, time) => {
        m.copy(rock(time));
        return !state.shaken || state.tau >= SHAKE;
      },
      globe,
      6,
    ),
  );
}

// ---- The bell-push and the card --------------------------------------------
function bellPush() {
  // The rose, in the brass of the sill, and the ivory button in it.
  add(
    "pole",
    G.x,
    PUSH.y,
    PUSH.z + 0.0018,
    0.024,
    0.0036,
    0.024,
    brass,
    "white",
    pi / 2,
    0,
    0,
    "metal",
  );
  pushRig = animateParts(
    G.x,
    PUSH.y,
    PUSH.z,
    (m, time) => {
      rock(time);
      const t = state.tau;
      const press = state.shaken && t < 0.3 ? sin((PI * t) / 0.3) : 0;
      m.makeTranslation(0, 0, -0.0016 * press);
      return !state.shaken || t >= 0.3;
    },
    () =>
      add(
        "ball",
        G.x,
        PUSH.y,
        PUSH.z + 0.0028,
        0.01,
        0.01,
        0.005,
        ivory,
        "white",
        0,
        0,
        0,
        "porcelain",
      ),
    4,
  );
  // The card, propped in its clip inside the glass, leaning back a little.
  const cx = G.x + 0.088;
  add(
    "box",
    cx,
    SILL + 0.003,
    -0.016,
    0.03,
    0.006,
    0.009,
    brass,
    "white",
    0,
    0,
    0,
    "metal",
  );
  plane(
    cx,
    SILL + 0.0055 + 0.0275,
    -0.0155,
    0.075,
    0.055,
    0xffffff,
    "duetGlobeCard",
    0,
    -0.12,
    0,
    "label",
  );
}

function shake(audio, notify) {
  for (const f of flakes) f.from.copy(f.cur);
  state.shaken = true;
  state.t0 = null;
  state.tau = 0;
  state.count++;
  for (const r of rigs) r.asleep = false;
  if (pushRig) pushRig.asleep = false;
  audio?.books?.("key");
  audio?.toy?.("wind");
  setTimeout(
    () =>
      audio?.toy?.(
        "comb",
        [
          [79, 0.5],
          [76, 0.5],
          [81, 1],
          [79, 0.5],
          [74, 0.5],
          [76, 1.5],
        ],
        0.34,
      ),
    350,
  );
  if (!state.seen) {
    state.seen = true;
    notify?.(
      "Somewhere in the cradle a spring lets go. The globe rocks on its pins and it snows on a very small Hudson Street.",
      6000,
    );
    worked.listen?.("egg", {
      id: "snow-globe",
      name: "Snow on request",
      line: "Pressed the bell under the window at Brass & Bell and made it snow on Clara's model of the block, where one tiny figure stands wherever you stand.",
    });
  }
}

export function snowGlobe() {
  paints();
  const r = variation(4407);
  group(SHOP.x, 0, SHOP.z, SHOP.yaw, () => {
    group(G.x, SILL, G.z, 0, () => {
      cradle();
      globeRig();
      figureRig();
      for (let i = 0; i < 44; i++) flake(r);
    });
    bellPush();
    touch(
      G.x,
      PUSH.y,
      PUSH.z + 0.005,
      0.05,
      1.35,
      "Press the bell for snow",
      shake,
    );
  });
  if (typeof window !== "undefined")
    window.__duetSnowGlobe = {
      shake: () => shake(null, null),
      get state() {
        return { ...state, flakes: flakes.length };
      },
    };
}
