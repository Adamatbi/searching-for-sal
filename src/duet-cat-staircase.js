// Thimble's stair. Behind 48 Hudson, on the yard face of the back wall,
// a zigzag of eleven little wooden shelves climbs the brick from the
// yard to the stair-hall window on the second floor, the landing outside
// Mina Adler's door (docs/people/mina.md: the tailor, the green coat, the
// cat hair "enough to furnish a second cat"). Each shelf is a pine offcut
// a hand and a half wide, on two black iron brackets screwed into the
// mortar, and each has its own square of worn carpet tacked on: rust,
// navy, oatmeal, plum, whatever the remnant man on Orchard Street had
// that week. The one on the ninth shelf, where the last of the sun comes
// down the wall at five o'clock, is not carpet at all but a square of the
// green coat's wool. Halfway up, a wider shelf makes a landing, with an
// enamel dish of water on it. Two of the shelves carry dried paw prints
// from the fern bed below.
//
// At the top the bottom panes of the landing sash are boarded, painted
// the red-brown of 48's back trim, and a cat flap is cut in the board.
// Over the flap a length of white cotton tape (the same tape Mina sews
// inside the coat for the children's names) says THIMBLE in green, and
// on the stone sill under it lies a doormat no bigger than a paperback:
// WELCOME.
//
// Thimble is a grey cat with white gloves and a white bib, the colour of
// tailor's chalk, and she is asleep on the green shelf. Before the flap
// there was a bell: a cotton string from beside her fourth shelf, up the
// brick through three screw eyes and in under the sash to a shop bell on
// the landing, and she learned to pull it. After a winter of three in the
// morning the landing had the bell taken off, and the super cut the flap
// the same week. The string is still there, with a green wool pompom on
// the end, and it rings nothing. She doesn't know that. Tug it and she
// wakes, stretches, and comes down the stair shelf by shelf to see who
// rang, sits on her fourth shelf at eye height and bats the pompom. Scratch
// her behind the ears and she leans into it, then goes back up, stops at
// the landing for a drink, and goes in at her flap. A while later she
// comes out again and goes back to the sun. Nothing in it makes a sound.
//
// Where. 48 (id 4) is built in block.js under group(-4, 0, -8, pi / 2):
// world x = -4 + z, world z = -8 - x. In that frame the back wall's yard
// face is at z = -11.08 (yards.js back(): a 0.16 wall centred on -11). The
// stair hall's second window on each upper storey (yards.js back(),
// windows.push with geography.js plans[4]: space 1.793, so wide) is
// centred at x = -3.9235; on the second floor (floors[1] = 4.1) its sash
// is centred at y 5.689, its stone sill (1.44 wide, 0.139 thick, out to
// z -11.2415) has its top at y 4.8345, the bottom rail of the sash covers
// the sill back to z -11.1225, and the lower sash's glass and the extra
// glazing bar (id 4) leave a panel from y 4.89 to 5.255 between the
// stiles (inner faces at x +-0.546). The board fills that panel, its face
// flush with the brick at z -11.08. The shelves stand between the window
// and the iron fern bed (court-life.js courtyard(4): ironBed(-1.168,
// -11.691, 2.749), x -2.54 ... 0.21), all well clear of the yard door (x
// 2.517), the bin bay and the raccoon's slot (x 0.51 ... 1.71), the
// drainpipe (x -4.748) and the arbor (patio.js vineRoof, z <= -13.26).
// The lowest bracket stops 38 cm up, above the reach of the small
// visitors' contacts, so nothing at the foot of the wall changes.
// Worldwise the stair climbs the back of 48 at x -15.2, between z -5.0 and
// -5.6, from 0.5 m up to the flap at (-15.08, 5.02, -4.38).
import * as T from "three";
import {
  add,
  box,
  ball,
  line,
  ring,
  plane,
  group,
  canvas,
  animateParts,
  eye,
  pi,
} from "./render.js";
import { write } from "./handwriting.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";

const { sin, cos, min, max, abs, exp, atan2, hypot } = Math;

// ---- The wall, the window and the stair, in 48's frame ------------------
const WALL = -11.08; // yard face of the brick
const ZC = -11.21; // the line the cat walks, mid-shelf
const WIN = -3.9235; // the landing window
const SILL = 4.8345; // top of its stone sill
const BLO = 4.89,
  BHI = 5.255; // the boarded panel of the lower sash
const BZ = WALL + 0.008; // the board's centre (16 mm ply, face on the brick line)
const FX = WIN + 0.3; // the flap, toward the stair
const FB = 4.92,
  FT = 5.12; // flap opening, bottom and top (the hinge)
const COL_A = -3.0,
  COL_B = -2.45;
const SHELVES = [
  [COL_A, 0.5],
  [COL_B, 0.894],
  [COL_A, 1.288],
  [COL_B, 1.682], // her fourth shelf, by the pompom
  [COL_A, 2.076],
  [-2.75, 2.47, 0.56], // the landing, with the water dish
  [COL_A, 2.864],
  [COL_B, 3.258],
  [COL_A, 3.652, 0.36], // the green shelf, in the sun, a little wider
  [COL_B, 4.046],
  [-2.85, 4.44],
].map(([x, y, w = 0.28]) => ({ x, y, w }));
const DEEP = 0.26;
const NAP = 8,
  MEET = 3,
  DRINK = 5;
const RUG = 0.006; // carpet thickness
const STOP = SHELVES.map((s, i) => ({
  x: i === MEET ? -2.42 : i === DRINK ? -2.68 : s.x,
  y: s.y + RUG,
  z: ZC,
}));
const MAT = 0.008;
const ATSILL = { x: FX, y: SILL + MAT, z: -11.182 };
const INSIDE = { x: FX, y: FB, z: -10.8 };
const DISH = { x: -2.93, y: SHELVES[DRINK].y + RUG };
// The bell-less string.
const SX = -2.2,
  SZ = WALL - 0.016,
  POM = 1.86,
  EYES = [2.6, 3.6, 5.35],
  HOLE = { x: WIN + 0.49, y: 5.21 };

const GREY = 0x80858d,
  DARK = 0x60646b,
  WHITE = 0xeeebe4,
  PINK = 0xd79a93,
  IRIS = 0xb8c54a,
  BLACK = 0x141210,
  PINE = 0x9a7a58,
  IRON = 0x2d2a28,
  TRIM = 0x7b3a2a,
  COAT = 0x2f6b48,
  STRING = 0xe8dfca;
const RUGS = [
  0x9b4b3a,
  0x56658a,
  0x9b8a64,
  0x744a6c,
  0xa0805a,
  0x7d4140,
  0x5f7f78,
  0x8c6a4c,
  COAT,
  0x6c6a86,
  0xa4674a,
];

function paint() {
  // A tufted remnant: a weave, a lighter worn patch where a cat lies, and a
  // frayed edge. Drawn in greys and tinted per shelf.
  canvas("duetCatCarpet", 128, 128, (c, w, h) => {
    c.fillStyle = "#cfcfcf";
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) {
      c.fillStyle = (y / 4) % 2 ? "rgba(0,0,0,0.10)" : "rgba(255,255,255,0.08)";
      c.fillRect(0, y, w, 2);
    }
    for (let x = 0; x < w; x += 6) {
      c.fillStyle = "rgba(0,0,0,0.06)";
      c.fillRect(x, 0, 2, h);
    }
    const g = c.createRadialGradient(
      w * 0.55,
      h * 0.5,
      4,
      w * 0.55,
      h * 0.5,
      w * 0.42,
    );
    g.addColorStop(0, "rgba(255,255,255,0.32)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(40,30,20,0.35)";
    c.lineWidth = 5;
    c.strokeRect(2, 2, w - 4, h - 4);
    for (let i = 0; i < 40; i++) {
      const x = (i * 37) % w;
      c.fillStyle = "rgba(40,30,20,0.25)";
      c.fillRect(x, i % 2 ? 0 : h - 3, 2, 3);
    }
  });
  // Two prints of dried mud from the fern bed, one fore and one hind.
  canvas("duetCatMud", 128, 64, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const print = (x, y, s, a) => {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.fillStyle = "rgba(96,70,44,0.92)";
      c.beginPath();
      c.ellipse(0, 6 * s, 9 * s, 7 * s, 0, 0, 2 * pi);
      c.fill();
      for (const [tx, ty] of [
        [-9, -5],
        [-3.5, -10],
        [3.5, -10],
        [9, -5],
      ]) {
        c.beginPath();
        c.ellipse(tx * s, ty * s, 3.2 * s, 4 * s, 0, 0, 2 * pi);
        c.fill();
      }
      c.restore();
    };
    print(36, 34, 1.15, -0.2);
    print(92, 28, 1.05, 0.15);
  });
  // The doormat, coir with a stitched border.
  canvas("duetCatMat", 256, 128, (c, w, h) => {
    c.fillStyle = "#a07a48";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 600; i++) {
      const x = (i * 97) % w,
        y = (i * 53) % h;
      c.fillStyle = i % 3 ? "rgba(70,45,20,0.18)" : "rgba(230,200,150,0.16)";
      c.fillRect(x, y, 1, 5);
    }
    c.strokeStyle = "#5b2f22";
    c.lineWidth = 6;
    c.setLineDash([10, 6]);
    c.strokeRect(10, 10, w - 20, h - 20);
    c.setLineDash([]);
    write(c, "WELCOME", w / 2, h * 0.66, {
      who: "mina",
      px: 52,
      color: "#5b2f22",
      align: "center",
    });
  });
  // The name tape over the flap.
  canvas("duetCatTape", 320, 60, (c, w, h) => {
    c.fillStyle = "#f3efe4";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(120,110,90,0.18)";
    for (let x = 0; x < w; x += 3) c.fillRect(x, 0, 1, h);
    c.fillStyle = "rgba(120,110,90,0.35)";
    c.fillRect(0, 3, w, 2);
    c.fillRect(0, h - 5, w, 2);
    write(c, "THIMBLE", w / 2, h * 0.72, {
      who: "mina",
      px: 40,
      color: "#226953",
      align: "center",
    });
  });
}

// ---- The fixed parts -----------------------------------------------------
function shelf(s, i) {
  const z = WALL - DEEP / 2;
  box(s.x, s.y - 0.011, z, s.w, 0.022, DEEP, PINE, "wood");
  box(
    s.x,
    s.y + RUG / 2,
    z - 0.006,
    s.w - 0.03,
    RUG,
    DEEP - 0.03,
    RUGS[i],
    "duetCatCarpet",
  );
  // Two brackets: a strap screwed to the brick, an arm under the board
  // and a brace between them. The strap stops 12 cm under the board.
  for (const bx of [s.x - (s.w / 2 - 0.05), s.x + (s.w / 2 - 0.05)]) {
    box(
      bx,
      s.y - 0.072,
      WALL - 0.003,
      0.016,
      0.1,
      0.006,
      IRON,
      "white",
      0,
      0,
      0,
      "metal",
    );
    box(
      bx,
      s.y - 0.025,
      WALL - (DEEP - 0.05) / 2,
      0.016,
      0.006,
      DEEP - 0.05,
      IRON,
      "white",
      0,
      0,
      0,
      "metal",
    );
    line(
      bx,
      s.y - 0.116,
      WALL - 0.006,
      bx,
      s.y - 0.028,
      WALL - (DEEP - 0.07),
      0.0045,
      IRON,
      "pole",
      "white",
      "metal",
    );
    for (const dy of [0.045, 0.092])
      ball(bx, s.y - 0.022 - dy, WALL - 0.007, 0.009, 0.009, 0.004, 0x1b1918);
  }
}
function boardedSash() {
  const xl = WIN - 0.546,
    xr = WIN + 0.546,
    x0 = FX - 0.1,
    x1 = FX + 0.1,
    mid = (BLO + BHI) / 2;
  box((xl + x0) / 2, mid, BZ, x0 - xl, BHI - BLO, 0.016, TRIM, "wood");
  box((x1 + xr) / 2, mid, BZ, xr - x1, BHI - BLO, 0.016, TRIM, "wood");
  box(FX, (BLO + FB) / 2, BZ, 0.2, FB - BLO, 0.016, TRIM, "wood");
  box(FX, (FT + BHI) / 2, BZ, 0.2, BHI - FT, 0.016, TRIM, "wood");
  // The flap's frame, a little proud of the board.
  const frame = 0x3b3430;
  box(FX, FT + 0.0125, WALL - 0.004, 0.25, 0.025, 0.012, frame);
  box(FX, FB - 0.0125, WALL - 0.004, 0.25, 0.025, 0.012, frame);
  for (const s of [-1, 1])
    box(
      FX + s * 0.1125,
      (FB + FT) / 2,
      WALL - 0.004,
      0.025,
      FT - FB,
      0.012,
      frame,
    );
  // Behind the flap, the dark of the landing.
  plane(FX, (FB + FT) / 2, -11.066, 0.2, 0.2, 0x0b0908, "white", pi);
  // The name tape, tacked on above.
  plane(FX, 5.17, WALL - 0.0015, 0.19, 0.036, 0xffffff, "duetCatTape", pi);
  // The doormat on the sill.
  box(FX, SILL + MAT / 2, -11.182, 0.2, MAT, 0.1, 0x8c6a3e);
  plane(
    FX,
    SILL + MAT + 0.0005,
    -11.182,
    0.19,
    0.092,
    0xffffff,
    "duetCatMat",
    pi,
    -pi / 2,
  );
}
function landing() {
  // An enamel dish of water on the wide shelf, and the prints.
  const { x, y } = DISH;
  add("cap", x, y + 0.0175, ZC, 0.1, 0.035, 0.1, 0xf1eee6, "white", pi);
  ring(x, y + 0.035, ZC, 0.049, 0.004, 0x2e4f86, pi / 2);
  add("cap", x, y + 0.03, ZC, 0.086, 0.002, 0.086, 0x55707a);
  for (const [i, a] of [
    [2, 0.3],
    [6, -0.4],
  ]) {
    const s = SHELVES[i];
    plane(
      s.x + 0.02,
      s.y + RUG + 0.0006,
      ZC - 0.01,
      0.11,
      0.055,
      0xffffff,
      "duetCatMud",
      a,
      -pi / 2,
    );
  }
}
function screwEye(y) {
  ring(SX, y, SZ, 0.007, 0.0018, IRON, pi / 2);
  line(
    SX,
    y,
    WALL - 0.001,
    SX,
    y,
    SZ + 0.006,
    0.0016,
    IRON,
    "pole",
    "white",
    "metal",
  );
}
function strings() {
  for (const y of EYES) screwEye(y);
  line(SX, EYES[0], SZ, SX, EYES[1], SZ, 0.0018, STRING);
  line(SX, EYES[1], SZ, SX, EYES[2], SZ, 0.0018, STRING);
  line(SX, EYES[2], SZ, HOLE.x, HOLE.y, WALL - 0.002, 0.0018, STRING);
  // Where the bell used to hang inside, only a hole and a knot.
  ball(HOLE.x, HOLE.y, WALL - 0.003, 0.008, 0.008, 0.005, STRING);
}

// ---- Thimble --------------------------------------------------------------
// Cat-local: origin on the shelf between her feet, +x forward, +y up.
const HIP = 0.17;
const LEGS = [
  [0.13, 0.045, true],
  [0.13, -0.045, true],
  [-0.13, 0.05, false],
  [-0.13, -0.05, false],
].map(([x, z, front]) => ({ v: new T.Vector3(x, HIP, z), front }));
const HEAD = new T.Vector3(0.245, 0.3, 0);
const NECK = new T.Vector3(0.19, 0.27, 0);
const TAIL = new T.Vector3(-0.2, 0.22, 0);
const SEAT = new T.Vector3(-0.14, 0.1, 0); // what she sits on

const fur = (x, y, z, w, h, d, c) => ball(x, y, z, w, h, d, c, "velvet", "fur");
function bodyParts() {
  fur(0, 0.205, 0, 0.42, 0.165, 0.155, GREY);
  fur(0.135, 0.2, 0, 0.13, 0.14, 0.118, WHITE);
  fur(0.03, 0.15, 0, 0.22, 0.06, 0.1, WHITE);
  for (const s of [-1, 1]) fur(-0.13, 0.17, s * 0.046, 0.15, 0.13, 0.066, GREY);
  fur(0.05, 0.27, 0, 0.2, 0.04, 0.1, DARK);
}
function headParts() {
  const { x, y } = HEAD;
  fur(x, y, 0, 0.125, 0.112, 0.12, GREY);
  fur(x + 0.03, y - 0.022, 0, 0.09, 0.07, 0.13, GREY);
  fur(x + 0.058, y - 0.026, 0, 0.05, 0.042, 0.062, WHITE);
  ball(x + 0.084, y - 0.006, 0, 0.012, 0.01, 0.016, PINK);
  for (const s of [-1, 1]) {
    ball(x + 0.048, y + 0.012, s * 0.03, 0.02, 0.022, 0.02, IRIS);
    box(x + 0.058, y + 0.012, s * 0.031, 0.002, 0.016, 0.004, BLACK);
    add(
      "cap",
      x - 0.006,
      y + 0.06,
      s * 0.037,
      0.046,
      0.056,
      0.022,
      GREY,
      "velvet",
      s * 0.3,
      0,
      0,
      "fur",
    );
    add(
      "cap",
      x + 0.0,
      y + 0.058,
      s * 0.037,
      0.028,
      0.04,
      0.008,
      PINK,
      "white",
      s * 0.3,
    );
  }
}
function tailParts() {
  const p = [
    [-0.2, 0.22, 0.021],
    [-0.29, 0.265, 0.019],
    [-0.35, 0.345, 0.017],
    [-0.37, 0.44, 0.015],
  ];
  for (let i = 0; i < 3; i++)
    line(
      p[i][0],
      p[i][1],
      0,
      p[i + 1][0],
      p[i + 1][1],
      0,
      p[i][2],
      i === 2 ? DARK : GREY,
      "pole",
      "velvet",
      "fur",
    );
  fur(-0.37, 0.44, 0, 0.03, 0.03, 0.03, DARK);
}
function legParts({ v }) {
  line(v.x, v.y, v.z, v.x, 0.03, v.z, 0.019, GREY, "pole", "velvet", "fur");
  line(v.x, 0.085, v.z, v.x, 0.03, v.z, 0.0195, WHITE, "pole", "velvet", "fur");
  fur(v.x + 0.012, 0.017, v.z, 0.048, 0.034, 0.04, WHITE);
}
// Curled asleep, nose under the tail on the yard side.
function curledParts() {
  fur(0, 0.062, 0, 0.31, 0.125, 0.205, GREY);
  fur(-0.07, 0.078, 0.025, 0.16, 0.12, 0.15, GREY);
  fur(0.03, 0.11, 0.01, 0.16, 0.05, 0.12, DARK);
  const hx = 0.1,
    hy = 0.085,
    hz = -0.045;
  fur(hx, hy, hz, 0.11, 0.096, 0.104, GREY);
  fur(hx + 0.03, hy - 0.025, hz - 0.025, 0.05, 0.04, 0.05, WHITE);
  for (const s of [-1, 1]) {
    add(
      "cap",
      hx - 0.01 + s * 0.025,
      hy + 0.05,
      hz + 0.01,
      0.04,
      0.046,
      0.02,
      GREY,
      "velvet",
      0,
      0.4,
      s * -0.35,
      "fur",
    );
    box(
      hx + 0.02 + s * 0.022,
      hy + 0.012,
      hz - 0.053,
      0.022,
      0.003,
      0.003,
      BLACK,
      "white",
      s * 0.25,
    );
  }
  fur(0.13, 0.025, -0.075, 0.05, 0.03, 0.04, WHITE);
  fur(0.06, 0.022, -0.09, 0.05, 0.03, 0.04, WHITE);
  const p = [
    [-0.15, 0.05, 0.03],
    [-0.15, 0.04, -0.075],
    [-0.04, 0.04, -0.118],
    [0.08, 0.042, -0.112],
    [0.15, 0.05, -0.07],
  ];
  for (let i = 0; i < 4; i++)
    line(
      ...p[i],
      ...p[i + 1],
      0.019 - i * 0.0015,
      i === 3 ? DARK : GREY,
      "pole",
      "velvet",
      "fur",
    );
}

// ---- What she is doing ----------------------------------------------------
const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const clamp01 = (u) => (u < 0 ? 0 : u > 1 ? 1 : u);
const lerp = (a, b, u) => a + (b - a) * u;
const wrap = (a) => atan2(sin(a), cos(a));
// Headings, about y: 0 faces along +x, pi/2 faces the yard, pi faces -x,
// 3pi/2 faces the wall. Kept in [-pi/2, 3pi/2] so a turn never sweeps
// through the brick.
const YARD = pi / 2;

function builder(at, th) {
  return { pos: { ...at }, th, acts: [] };
}
function hold(b, type, dur, extra = {}) {
  b.acts.push({ type, at: { ...b.pos }, th: b.th, dur, ...extra });
}
function turn(b, th) {
  const d = abs(th - b.th);
  if (d < 0.05) return;
  b.acts.push({
    type: "turn",
    at: { ...b.pos },
    th0: b.th,
    th1: th,
    th,
    dur: 0.3 + 0.18 * d,
  });
  b.th = th;
}
function hop(b, to) {
  const th = to.x > b.pos.x ? 0 : pi;
  turn(b, th);
  const dx = to.x - b.pos.x,
    dy = to.y - b.pos.y;
  b.acts.push({
    type: "hop",
    from: { ...b.pos },
    to: { ...to },
    th,
    dur: 0.42 + 0.22 * hypot(dx, dy),
    rise: dy > 0 ? 0.1 + 0.3 * dy : 0.05,
  });
  b.pos = { ...to };
  hold(b, "stand", 0.3);
}
function schedule(b, t0, after) {
  let t = t0;
  for (const a of b.acts) {
    a.t0 = t;
    t += a.dur;
  }
  return { acts: b.acts, end: t, after };
}
const path = (b, list) => list.forEach((i) => hop(b, STOP[i]));

// Down to see who rang.
function comeDown(t) {
  const b = builder(STOP[NAP], 0);
  hold(b, "wake", 0.8);
  hold(b, "stretch", 1.7);
  path(b, [7, 6, 5, 4, MEET]);
  turn(b, YARD);
  hold(b, "wait", 30);
  return schedule(b, t, goHome);
}
// Nobody scratched: back up to the sun.
function goHome(t) {
  const b = builder(STOP[MEET], YARD);
  path(b, [4, 5, 6, 7, NAP]);
  hold(b, "curl", 1.0);
  return schedule(b, t, null);
}
function batAgain(t) {
  const b = builder(STOP[MEET], YARD);
  turn(b, 0);
  hold(b, "bat", 1.6);
  turn(b, YARD);
  hold(b, "wait", 30);
  return schedule(b, t, goHome);
}
// Scratched: up, a drink on the landing, in at the flap, out again later
// and back to the green shelf.
function goIn(t) {
  const b = builder(STOP[MEET], YARD);
  hold(b, "rub", 2.8);
  path(b, [4, DRINK]);
  turn(b, pi);
  hold(b, "drink", 2.6);
  path(b, [6, 7, 8, 9, 10]);
  hop(b, ATSILL);
  b.acts.pop(); // straight on in, no pause on the mat
  hold(b, "in", 1.3);
  b.pos = { ...INSIDE };
  hold(b, "gone", 16);
  b.th = YARD;
  hold(b, "out", 1.1);
  b.pos = { ...ATSILL };
  hold(b, "stand", 0.5);
  path(b, [10, 9, NAP]);
  hold(b, "curl", 1.0);
  return schedule(b, t, null);
}

const P = {
  x: 0,
  y: 0,
  z: 0,
  th: 0,
  pitch: 0,
  s: 0,
  st: 0,
  ff: 0,
  fr: 0,
  bat: 0,
  batOn: 0,
  hy: 0,
  hp: 0,
  hr: 0,
  ty: 0,
  tz: 0,
  crouch: 0,
  air: false,
  stand: false,
  curled: true,
  lift: 0,
};
const S = {
  plan: null,
  act: null,
  clock: 0,
  last: -1,
  seen: false,
  tugAt: -99,
  flap: null,
  batAct: null,
};
const handles = [];
const wakeAll = () => handles.forEach((h) => h && (h.asleep = false));

function lookAtEye(f = 1) {
  const lx = -(eye.position.z + 8),
    lz = eye.position.x + 4;
  const dx = lx - P.x,
    dz = lz - P.z,
    head = P.y + 0.45;
  const yaw = wrap(atan2(-dz, dx) - P.th);
  P.hy = f * max(-0.9, min(0.9, yaw));
  P.hp = f * max(-0.6, min(0.45, atan2(eye.position.y - head, hypot(dx, dz))));
}
function fill(act, t) {
  Object.assign(P, {
    pitch: 0,
    s: 0,
    st: 0,
    ff: 0,
    fr: 0,
    bat: 0,
    batOn: 0,
    hy: 0.15 * sin(t * 0.37),
    hp: 0.05 * sin(t * 0.53),
    hr: 0,
    ty: 0.3 * sin(t * 1.3),
    tz: -0.2,
    crouch: 0,
    air: false,
    stand: !!act,
    curled: !act,
    lift: 0,
  });
  if (!act) {
    Object.assign(P, REST);
    P.th = 0;
    return;
  }
  const e = t - act.t0,
    u = clamp01(e / act.dur);
  if (act.at) Object.assign(P, act.at);
  P.th = act.th;
  switch (act.type) {
    case "wake":
      P.stand = false;
      P.curled = true;
      P.lift = sin(pi * u);
      break;
    case "stretch":
      P.st = sin(pi * u);
      P.tz = -0.2 - 0.8 * P.st;
      break;
    case "turn":
      P.th = lerp(act.th0, act.th1, ease(u));
      P.ff = 0.12 * sin(u * pi * 3);
      P.fr = -P.ff;
      break;
    case "hop": {
      const { from, to } = act;
      P.x = lerp(from.x, to.x, u);
      P.z = lerp(from.z, to.z, u);
      P.y = lerp(from.y, to.y, u) + 4 * u * (1 - u) * act.rise;
      P.pitch = to.y > from.y ? 0.45 * cos(pi * u) : -0.1 - 0.3 * sin(pi * u);
      P.ff = 0.8 * sin(pi * u);
      P.fr = -0.8 * sin(pi * u);
      P.air = u > 0.04 && u < 0.96;
      P.tz = 0.25;
      break;
    }
    case "wait":
      P.s = act.seated ? 1 : ease(e / 0.5);
      lookAtEye(P.s);
      P.ty = 1.9 * P.s;
      P.tz = 1.05 * P.s - 0.2 * (1 - P.s) + 0.08 * sin(t * 0.8);
      break;
    case "bat":
      P.s = ease(e / 0.35);
      // Two swipes down past the pompom with the wall-side paw.
      P.batOn = sin(pi * u) ** 0.3;
      P.bat = max(0, sin(e * 2 * pi * 1.1 + 0.6));
      P.hy = 0;
      P.hp = -0.55;
      P.ty = -1.9;
      P.tz = 1.05;
      break;
    case "rub":
      P.s = 1;
      lookAtEye(0.5);
      P.hr = 0.38 * sin(e * 3.1) * sin(pi * u);
      P.hp += 0.25 * sin(pi * u);
      P.ty = 1.9;
      P.tz = 1.05;
      break;
    case "drink":
      P.pitch = -0.15 * sin(pi * u);
      P.hp = -0.95 * ease(e / 0.4) * (1 - ease((e - act.dur + 0.4) / 0.4));
      P.hy = 0;
      break;
    case "in": {
      // Turn the head into the flap, crouch, and push through.
      P.th = lerp(pi, 1.5 * pi, ease(u / 0.35));
      const go = ease((u - 0.25) / 0.75);
      P.x = act.at.x;
      P.z = lerp(act.at.z, INSIDE.z, go);
      P.y = lerp(act.at.y, INSIDE.y, ease(u / 0.3));
      P.crouch = ease(u / 0.3);
      if (u > 0.98) P.stand = false;
      break;
    }
    case "gone":
      P.stand = false;
      break;
    case "out": {
      const go = ease(u / 0.8);
      P.th = YARD;
      P.x = INSIDE.x;
      P.z = lerp(INSIDE.z, ATSILL.z, go);
      P.y = lerp(INSIDE.y, ATSILL.y, ease((u - 0.6) / 0.4));
      P.crouch = 1 - ease((u - 0.5) / 0.5);
      break;
    }
    case "curl":
      if (u < 0.55) P.s = 0.6 * ease(u / 0.55);
      else {
        P.stand = false;
        P.curled = true;
      }
      break;
  }
  // Facing out, she sits forward on the board, off the brick.
  if (P.stand) P.z -= 0.06 * max(0, sin(P.th));
}

// One clock for every part: the first pose of a frame moves the story on.
function step(t) {
  if (t === S.last) return;
  S.last = t;
  S.clock = t;
  while (S.plan && t >= S.plan.end) {
    const after = S.plan.after;
    S.plan = after ? after(S.plan.end) : null;
    wakeAll();
  }
  let act = null;
  if (S.plan)
    for (const a of S.plan.acts)
      if (t < a.t0 + a.dur) {
        act = a;
        break;
      }
  if (act !== S.act) wakeAll();
  S.act = act;
  if (act && (act.type === "in" || act.type === "out")) S.flap = act;
  if (act && act.type === "bat") S.batAct = act;
  if (act && act.type === "wait" && !S.seen) {
    S.seen = true;
    worked.listen?.("egg", {
      id: "cat-staircase",
      name: "Thimble's stair",
      line: "Tugged the old bell string behind 48. It rings nothing any more, but Mina's grey cat Thimble still came down her staircase of little carpeted shelves to see who it was.",
    });
  }
  const was = P.stand + 2 * P.curled;
  fill(act, t);
  if (was !== P.stand + 2 * P.curled) wakeAll();
  pose(t);
}

// The matrices for this frame.
const REST = STOP[NAP];
const M = {
  root: new T.Matrix4(),
  body: new T.Matrix4(),
  head: new T.Matrix4(),
  tail: new T.Matrix4(),
  legs: LEGS.map(() => new T.Matrix4()),
  curl: new T.Matrix4(),
  jb: new T.Matrix4(),
};
const tmp = new T.Matrix4(),
  hipAt = new T.Vector3();
function about(m, p, build) {
  m.multiply(tmp.makeTranslation(p.x, p.y, p.z));
  build(m);
  m.multiply(tmp.makeTranslation(-p.x, -p.y, -p.z));
  return m;
}
function pose(t) {
  if (P.curled) {
    const breath = 1 + 0.035 * sin(t * 1.55) + 0.14 * P.lift;
    M.curl.makeScale(1 + 0.01 * sin(t * 1.55), breath, 1);
  }
  if (!P.stand) return;
  const r = M.root.makeTranslation(P.x - REST.x, P.y - REST.y, P.z - REST.z);
  r.multiply(tmp.makeRotationY(P.th));
  if (P.crouch) r.multiply(tmp.makeScale(1, 1 - 0.3 * P.crouch, 1));
  if (P.pitch)
    about(r, { x: 0, y: 0.2, z: 0 }, (m) =>
      m.multiply(tmp.makeRotationZ(P.pitch)),
    );
  // Sitting rocks the body up about the haunch; a stretch drops the chest.
  const alpha = 0.5 * P.s - 0.3 * P.st;
  const jb = about(M.jb.identity(), SEAT, (m) =>
    m.multiply(tmp.makeRotationZ(alpha)),
  );
  M.body.multiplyMatrices(r, jb);
  M.head.copy(M.body);
  about(M.head, NECK, (m) =>
    m
      .multiply(tmp.makeRotationY(P.hy))
      .multiply(tmp.makeRotationZ(P.hp - 0.85 * alpha + 0.2 * P.st))
      .multiply(tmp.makeRotationX(P.hr)),
  );
  M.tail.copy(M.body);
  about(M.tail, TAIL, (m) =>
    m.multiply(tmp.makeRotationY(P.ty)).multiply(tmp.makeRotationZ(P.tz)),
  );
  LEGS.forEach((leg, i) => {
    hipAt.copy(leg.v).applyMatrix4(jb);
    let phi = leg.front ? P.ff + 0.6 * P.st : P.fr + 0.6 * P.s - 0.15 * P.st,
      beta = 0,
      k = 1;
    if (!P.air) {
      const reach = hipAt.y / (HIP * max(0.25, cos(phi)));
      k = max(0.45, min(leg.front ? 2 : 1.4, reach));
    }
    if (leg.front && leg.v.z > 0 && P.batOn > 0) {
      phi = lerp(phi, 0.45 + 0.8 * P.bat, P.batOn);
      beta = -0.25 * P.bat * P.batOn;
      k = lerp(k, 0.9, P.batOn);
    }
    const m = M.legs[i].copy(r);
    m.multiply(tmp.makeTranslation(hipAt.x, hipAt.y, hipAt.z));
    m.multiply(tmp.makeRotationZ(phi));
    if (beta) m.multiply(tmp.makeRotationX(beta));
    m.multiply(tmp.makeScale(1, k, 1));
    m.multiply(tmp.makeTranslation(-leg.v.x, -leg.v.y, -leg.v.z));
  });
}
function flapAngle(t) {
  const a = S.flap;
  if (!a) return 0;
  const sign = a.type === "in" ? -1 : 1,
    e = t - a.t0,
    open = a.type === "in" ? 0.15 * a.dur : 0;
  if (e < open) return 0;
  const hold = a.dur * 0.85;
  if (e < hold) return sign * 1.1 * ease((e - open) / 0.35);
  const d = e - hold;
  if (d > 3.5) return 0;
  return sign * 1.1 * exp(-2.2 * d) * cos(7 * d);
}
function tugPull(t) {
  const e = t - S.tugAt;
  if (e < 0 || e > 2.5) return 0;
  return e < 0.15
    ? 0.05 * (e / 0.15)
    : 0.05 * exp(-(e - 0.15) * 4) * cos((e - 0.15) * 13);
}
function batSwing(t) {
  const a = S.batAct;
  if (!a) return 0;
  const e = t - a.t0;
  if (e < 0 || e > a.dur + 2.5) return 0;
  return 0.16 * exp(-0.9 * e) * sin(e * 2 * pi * 1.1 - 0.9);
}

const hide = (m) => (m.makeScale(1e-4, 1e-4, 1e-4), true);

export function catStaircase() {
  Object.assign(P, STOP[NAP]);
  paint();
  const toWorld = (x, y, z) => ({
    x: +(-4 + z).toFixed(3),
    y: +y.toFixed(3),
    z: +(-8 - x).toFixed(3),
  });
  let tug = null,
    scratch = null;
  group(-4, 0, -8, pi / 2, () => {
    SHELVES.forEach(shelf);
    boardedSash();
    landing();
    strings();

    // The clock: no parts, only time.
    animateParts(
      -2.8,
      2.5,
      ZC,
      (m, t) => {
        step(t);
        return false;
      },
      () => {},
      30,
    );

    // Thimble standing, in seven pieces, built where she sleeps.
    group(REST.x, REST.y, REST.z, 0, () => {
      const part = (matrix, build) =>
        handles.push(
          animateParts(
            0,
            0,
            0,
            (m, t) => {
              step(t);
              if (!P.stand) return hide(m);
              m.copy(matrix());
              return false;
            },
            build,
            18,
          ),
        );
      part(() => M.body, bodyParts);
      part(() => M.head, headParts);
      part(() => M.tail, tailParts);
      LEGS.forEach((leg, i) =>
        part(
          () => M.legs[i],
          () => legParts(leg),
        ),
      );
      // Thimble asleep, curled on the green shelf.
      handles.push(
        animateParts(
          0,
          0,
          0,
          (m, t) => {
            step(t);
            if (!P.curled) return hide(m);
            m.copy(M.curl);
            return false;
          },
          curledParts,
          12,
        ),
      );
    });

    // The flap, hinged along its top edge.
    const flapZ = WALL + 0.008;
    const flap = animateParts(
      FX,
      FT,
      flapZ,
      (m, t) => {
        step(t);
        const a = flapAngle(t);
        m.makeRotationX(a);
        return a === 0 && (!S.flap || t - S.flap.t0 > S.flap.dur + 3.5);
      },
      () => {
        box(FX, (FB + FT) / 2, flapZ, 0.19, 0.194, 0.005, 0x5d4c40);
        box(FX, FB + 0.012, flapZ - 0.004, 0.05, 0.012, 0.006, 0xb08a4a);
      },
      16,
    );
    handles.push(flap);

    // The string's last metre and its pompom, which twitch when tugged
    // and swing when batted.
    const pom = animateParts(
      SX,
      EYES[0],
      SZ,
      (m, t) => {
        step(t);
        const d = tugPull(t),
          w = batSwing(t);
        m.makeRotationZ(w);
        m.multiply(tmp.makeScale(1, 1 + d / (EYES[0] - POM), 1));
        return d === 0 && w === 0 && t - S.tugAt > 2.5;
      },
      () => {
        line(SX, POM + 0.018, SZ, SX, EYES[0], SZ, 0.0018, STRING);
        ball(SX, POM + 0.02, SZ, 0.008, 0.01, 0.008, STRING);
        ball(SX, POM, SZ - 0.004, 0.042, 0.04, 0.042, COAT, "velvet", "fur");
      },
      16,
    );
    handles.push(pom);

    const doTug = () => {
      const t = S.clock;
      S.tugAt = t;
      if (!S.plan) S.plan = comeDown(t);
      else if (S.act?.type === "wait") S.plan = batAgain(t);
      S.last = -1;
      wakeAll();
      return true;
    };
    const doScratch = () => {
      if (S.act?.type !== "wait") return false;
      S.plan = goIn(S.clock);
      S.last = -1;
      wakeAll();
      return true;
    };
    tug = touch(
      SX,
      POM,
      SZ - 0.004,
      0.05,
      1.9,
      () => (S.plan ? "Tug the string again" : "Tug the old bell string"),
      () => doTug(),
      () => !S.plan || S.act?.type === "wait",
    );
    // Her head as she sits on the fourth shelf, facing the yard.
    const m = STOP[MEET];
    scratch = touch(
      m.x,
      m.y + 0.44,
      ZC - 0.16,
      0.12,
      1.9,
      () => "Scratch Thimble behind the ears",
      () => doScratch(),
      () => S.act?.type === "wait",
    );
    const flapWorld = toWorld(FX, (FB + FT) / 2, WALL);
    const places = {
      flap: flapWorld,
      mat: toWorld(FX, SILL + MAT, -11.182),
      lowestShelf: toWorld(SHELVES[0].x, SHELVES[0].y, ZC),
      topShelf: toWorld(SHELVES[10].x, SHELVES[10].y, ZC),
      napShelf: toWorld(SHELVES[NAP].x, SHELVES[NAP].y, ZC),
      meetShelf: toWorld(SHELVES[MEET].x, SHELVES[MEET].y, ZC),
      waterDish: toWorld(DISH.x, DISH.y, ZC),
      pompom: toWorld(SX, POM, SZ),
    };
    if (typeof window !== "undefined")
      window.__duetCatStairs = {
        where: () => ({ ...places, cat: toWorld(P.x, P.y, P.z) }),
        tug: doTug,
        scratch: doScratch,
        state: () => ({
          doing: S.act?.type ?? "asleep",
          seen: S.seen,
          cat: toWorld(P.x, P.y, P.z),
        }),
      };
  });
  return { tug, scratch };
}
