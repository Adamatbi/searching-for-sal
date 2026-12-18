// A ship in a bottle on Vera Low's window sill, fourth floor of 47 (The
// Ferrara). Vera crewed the harbour ferries for thirty-odd years (see
// docs/people/vera.md: she trained the boy, she buys up whole oceans of old
// charts at church sales, and her signal flags run across the front room).
// On the late boats there is slack time between trips, and in the wheelhouse
// of the one o'clock run she built this, a stitch at a time with a crochet
// hook and a bent wire: a sea of blue putty with the white caps picked out
// in paint, a three-masted ship running home before the wind, and at the
// neck end of the bottle, on a little point of rocks, the light she watched
// for every night of those years. She gave it the same character as the real
// one: two flashes every ten seconds.
//
// Since she came ashore she keeps it outside, on the stone sill of the front
// window nearest the fire escape, lying in a little cradle of cherry with a
// brass plate on it, facing across Hudson Street towards the river, because
// a light ought to be where the boats can see it. The cork is sealed with red
// wax, and the manila tag on the neck string says, in her hand, Keep a light
// showing.
//
// Nothing to press. By day it is a bottle in the sun. At night (when the
// photocells light the lamps, moment.js lampPower) the little lantern turns:
// two beams go round once in ten seconds, the lamp flares twice whenever one
// swings past you, and the glint of each beam runs round the inside of the
// glass. When a gust comes down the block (the same gust clock as the washing
// line, washline.js, and the wind chime at 44) the sails fill, foremast first,
// and the ship heels and pitches in her putty, and in a lull they go slack.
//
// Where: 47 is building id 3 (addresses.js), on the east side, and its front
// is built in facades.js under group(15.35, 0, 2, -pi / 2): local x along the
// front, +z towards the street, so local (x, z) is world (15.35 - z, 2 + x).
// The fourth floor starts at floors[3] = 10.4 (geography.js). The bays are at
// x = -3.57, -1.282, 1.282, 3.57; the two middle ones are behind the fire
// escape landings (facades.js platform, x within 2.7) and the 4th-floor air
// conditioner is in bay k = 1 (sashes.js units[3]). This is bay k = 3, at
// x = 3.57, just past the end of the landing and the roof ladder. Its stone
// sill (facades.js lintel) tops out at 0.435 above the floor and runs from
// z 0.045 to 0.328; the jamb pilasters at x +-0.697 come out to z 0.2425 and
// leave the sill clear between x 2.941 and 4.199. The cradle stands on it at
// x 3.25, z 0.2: world (15.15, 10.835, 5.25), bottle axis at y 10.895.
import * as T from "three";
import {
  add,
  line,
  ring,
  plane,
  group,
  canvas,
  shapes,
  animateParts,
  point,
  eye,
  pi,
} from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { write } from "./handwriting.js";
import { lampPower } from "./moment.js";
import { variation } from "./street-trees.js";

const { sin, cos, min, max, abs, sqrt, exp, atan2, asin } = Math;
const tau = 2 * pi;

// The facade frame of 47 and the spot on the sill, in that frame.
const FRONT = { x: 15.35, y: 10.4, z: 2, yaw: -pi / 2 };
const SPOT = { x: 3.25, z: 0.2, yaw: 0.035 };
const SILL = 0.435;
// Everything below is in the bottle's own frame: origin on the axis at the
// middle of the bottle, +x towards the neck, +y up, +z towards the street.
const AXIS = 0.495; // axis above the fourth floor: sill + board + block + R
const R = 0.04, // outside radius of the body
  RI = 0.0375; // inside
const BASE = -0.125; // the punt; the lip is at +0.125
const BODY = [-0.117, 0.04]; // straight glass between base and shoulder
const SEA = -0.014; // top of the putty
const SHIP = { x: -0.046 };
const DECK = SEA + 0.008;
const LH = { x: 0.03, foot: -0.008, h: 0.028 };
const LAMP = { x: LH.x, y: LH.foot + LH.h + 0.0045 };

const glass = 0xd3e6da,
  cherry = 0x7b4a2a,
  putty = 0x2f6aa0,
  foam = 0xf3f0e6,
  hullBlack = 0x2c241e,
  canvasWhite = 0xefe5cc,
  spar = 0x6a4a2c,
  tower = 0xf1eee4,
  red = 0xb5332a,
  iron = 0x2a2928,
  string = 0xd9cba6;

const state = {
  seen: false,
  night: null, // forced by the test handle: true, false or null (follow the lamps)
  gustAsk: false,
  gustAt: -99,
  kickAsk: false,
  kickAt: -99,
};

// ---- Shapes -------------------------------------------------------------
function shapesOnce() {
  // The bottle, turned like a wine bottle: a flat base with a shallow punt,
  // straight body, a round shoulder, the neck and a rolled lip.
  shapes.duetBottleLight ??= new T.LatheGeometry(
    [
      [0, 0.006],
      [0.012, 0.004],
      [0.03, 0.0005],
      [0.037, 0.0005],
      [0.0395, 0.003],
      [0.04, 0.008],
      [0.04, 0.165],
      [0.0392, 0.171],
      [0.0368, 0.178],
      [0.032, 0.186],
      [0.025, 0.194],
      [0.0185, 0.201],
      [0.0145, 0.208],
      [0.0132, 0.216],
      [0.013, 0.237],
      [0.0158, 0.2385],
      [0.0162, 0.243],
      [0.0156, 0.2475],
      [0.0118, 0.25],
      [0.0112, 0.245],
    ].map(([r, y]) => new T.Vector2(r, y)),
    28,
  );
  // The putty sea: the part of the inside below SEA, as one block. Drawn in
  // the shape's own (x, y), extruded along its z, turned to run along x.
  if (!shapes.duetBottleSea) {
    const s = new T.Shape(),
      a0 = asin(SEA / RI),
      n = 16;
    for (let i = 0; i <= n; i++) {
      const a = a0 - (i / n) * (pi + 2 * a0);
      if (i) s.lineTo(RI * cos(a), RI * sin(a));
      else s.moveTo(RI * cos(a), RI * sin(a));
    }
    shapes.duetBottleSea = new T.ExtrudeGeometry(s, {
      depth: 1,
      bevelEnabled: false,
      steps: 1,
    });
  }
  // A square sail on its yard, unit size: the luff in the plane x = 0, the
  // head (top, y = 0.5) straight along the yard, the belly forward (+x),
  // deepest two thirds of the way down, the foot a little wider.
  if (!shapes.duetBottleSail) {
    const N = 5,
      pos = [],
      uv = [],
      idx = [];
    for (let j = 0; j <= N; j++)
      for (let i = 0; i <= N; i++) {
        const u = i / N - 0.5,
          v = j / N - 0.5;
        const belly = (1 - 3.4 * u * u) * sin(pi * (0.5 - v) * 0.75);
        pos.push(belly, v, u * (1 + 0.16 * (0.5 - v)));
        uv.push(i / N, j / N);
      }
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const a = j * (N + 1) + i,
          b = a + 1,
          c = a + N + 1,
          d = c + 1;
        idx.push(a, b, c, b, d, c);
      }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    shapes.duetBottleSail = g;
  }
}

function paints() {
  // The brass plate on the cradle, engraved.
  canvas("duetBottlePlate", 240, 50, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#e2c27a");
    g.addColorStop(0.5, "#c59b4c");
    g.addColorStop(1, "#9c7634");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(70,45,10,0.55)";
    c.lineWidth = 2;
    c.strokeRect(5, 5, w - 10, h - 10);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "bold 25px Georgia";
    c.fillStyle = "rgba(255,240,200,0.5)";
    c.fillText("SLACK  WATER", w / 2 + 1, h / 2 + 2);
    c.fillStyle = "#3d2a0c";
    c.fillText("SLACK  WATER", w / 2, h / 2 + 1);
    for (const x of [14, w - 14]) {
      c.fillStyle = "#7d5d26";
      c.beginPath();
      c.arc(x, h / 2, 4, 0, tau);
      c.fill();
    }
  });
  // The manila tag on the neck string.
  canvas("duetBottleTag", 180, 100, (c, w, h) => {
    c.fillStyle = "#e2c98f";
    c.beginPath();
    c.moveTo(22, 0);
    c.lineTo(w, 0);
    c.lineTo(w, h);
    c.lineTo(22, h);
    c.lineTo(0, h - 26);
    c.lineTo(0, 26);
    c.closePath();
    c.fill();
    c.fillStyle = "rgba(120,90,40,0.25)";
    c.fillRect(0, h - 10, w, 10);
    c.fillStyle = "#f2e6c4";
    c.beginPath();
    c.arc(17, h / 2, 8, 0, tau);
    c.fill();
    c.strokeStyle = "#b08a48";
    c.lineWidth = 3;
    c.stroke();
    write(c, "Keep a light", 38, 36, { who: "vera", px: 25, color: "#1f2f55" });
    write(c, "showing. — V.", 44, 72, {
      who: "vera",
      px: 25,
      color: "#1f2f55",
    });
  });
}

// ---- The wind -----------------------------------------------------------
// The street's gusts, on the washing line's clock (washline.js), plus one
// asked for by the test handle.
function gust(t) {
  const s = sin((tau * t) / 23 + 0.6 * sin((tau * t) / 61));
  return max(0, s) ** 5;
}
function fill(t, lag = 0) {
  if (state.gustAsk) {
    state.gustAsk = false;
    state.gustAt = t;
  }
  const e = t - lag - state.gustAt;
  const forced = e > 0 && e < 7 ? sin((pi * e) / 7) ** 2 : 0;
  const breeze =
    0.22 +
    0.1 * sin(0.41 * (t - lag)) +
    0.06 * sin(1.37 * (t - lag) + 1) +
    0.8 * gust(t - lag);
  return min(1, max(0, max(breeze, forced)));
}

// The ship heels and pitches about her waterline, more as the wind blows.
const rock = new T.Matrix4(),
  turn = new T.Euler();
let rockAt = null;
function rocking(t) {
  if (rockAt === t) return rock;
  rockAt = t;
  if (state.kickAsk) {
    state.kickAsk = false;
    state.kickAt = t;
  }
  const f = fill(t, 0.3),
    k = t - state.kickAt,
    kick = k > 0 && k < 4 ? 0.07 * exp(-1.1 * k) * sin(k * 5.5) : 0;
  const roll = (0.018 + 0.05 * f) * sin(1.15 * t) - 0.035 * f + kick,
    pitch = (0.01 + 0.025 * f) * sin(0.74 * t + 1);
  rock.makeRotationFromEuler(turn.set(roll, 0, pitch));
  return rock;
}

// ---- The light ----------------------------------------------------------
const isNight = () => state.night ?? lampPower.value > 0.3;
const PERIOD = 10,
  SPLIT = 0.6; // the second beam trails the first by this many radians
const beamAngle = (t, k) => (tau * t) / PERIOD - k * SPLIT;
// Where the eye is, in the bottle's frame; set up once the frame is known.
const axes = { o: null, x: null, y: null, z: null };
const rel = new T.Vector3();
function eyeLocal() {
  rel.copy(eye.position).sub(axes.o);
  return [rel.dot(axes.x), rel.dot(axes.y), rel.dot(axes.z)];
}
// How square a beam is on the eye: 1 straight down it, 0 off to the side.
function facing(t, k) {
  const [ex, , ez] = eyeLocal();
  const look = atan2(-ez, ex - LAMP.x); // the beam angle that points at you
  let d = (((beamAngle(t, k) - look) % tau) + tau) % tau;
  if (d > pi) d = tau - d;
  return exp(-((d / 0.22) ** 2));
}

// Where a level beam from the lamp at angle a meets the inside of the glass,
// with the glass's normal there. Null where it would meet the shoulder.
const hit = { x: 0, y: 0, z: 0, n: new T.Vector3(), s: 0 };
function meet(a) {
  const dx = cos(a),
    dz = -sin(a);
  const side = sqrt(RI * RI - LAMP.y * LAMP.y);
  let s = abs(dz) > 1e-4 ? side / abs(dz) : Infinity;
  const x = LAMP.x + s * dx;
  if (x < BODY[0] + 0.004) {
    // The base, from inside.
    s = (BODY[0] + 0.004 - LAMP.x) / dx;
    hit.x = BODY[0] + 0.004;
    hit.y = LAMP.y;
    hit.z = s * dz;
    hit.n.set(-1, 0, 0);
  } else if (x > BODY[1]) return null;
  else {
    hit.x = x;
    hit.y = LAMP.y;
    hit.z = s * dz;
    hit.n.set(0, LAMP.y, hit.z).normalize();
  }
  hit.s = s;
  return hit;
}

// ---- Building -----------------------------------------------------------
function cradle() {
  // A board of cherry with a brass plate on the street edge, and two saddles
  // whose cheeks just touch the glass.
  const by = SILL - AXIS; // the sill, in the bottle's frame
  add("box", -0.016, by + 0.006, 0, 0.152, 0.012, 0.06, cherry, "wood");
  add("box", -0.016, by + 0.0118, 0.0298, 0.152, 0.0012, 0.0012, 0x5e3820);
  plane(
    -0.016,
    by + 0.006,
    0.0302,
    0.036,
    0.0075,
    0xffffff,
    "duetBottlePlate",
    0,
    0,
    0,
    "metal",
  );
  for (const x of [-0.072, 0.024]) {
    add("box", x, by + 0.012 + 0.004, 0, 0.012, 0.008, 0.04, cherry, "wood");
    for (const s of [-1, 1])
      add(
        "box",
        x,
        (by + 0.012 - R + 0.009) / 2,
        s * 0.033,
        0.012,
        -R + 0.009 - by - 0.012,
        0.014,
        cherry,
        "wood",
      );
  }
}

function sea(r) {
  add(
    "duetBottleSea",
    BODY[0] + 0.004,
    0,
    0,
    1,
    1,
    BODY[1] - BODY[0] - 0.002,
    putty,
    "white",
    0,
    pi / 2,
  );
  // The swell, worked up in the putty with the hook, and the caps on it.
  const blues = [0x2a5f93, 0x3577b0, 0x2f6aa0, 0x3f84bb];
  for (let i = 0; i < 46; i++) {
    const x = r(BODY[0] + 0.01, BODY[1] - 0.004),
      z = r(-0.025, 0.025),
      w = r(0.01, 0.019),
      h = r(0.003, 0.0055),
      d = r(0.006, 0.01),
      yaw = r(-0.5, 0.5) + 0.25;
    // Keep the swell off the glass: the putty meets it 0.0347 out.
    if (abs(z) + (w / 2) * abs(sin(yaw)) + (d / 2) * abs(cos(yaw)) > 0.032)
      continue;
    add("ball", x, SEA, z, w, h, d, blues[i % 4], "white", 0, yaw);
    if (r() < 0.55)
      add(
        "ball",
        x + r(-0.002, 0.002),
        SEA + h * 0.42,
        z,
        w * r(0.3, 0.55),
        0.0014,
        d * 0.4,
        foam,
        "white",
        0,
        yaw,
      );
  }
  // The wake astern of the ship and the bone in her teeth.
  for (let i = 0; i < 5; i++) {
    const back = SHIP.x - 0.04 - i * 0.005;
    for (const s of [-1, 1])
      add(
        "ball",
        back,
        SEA + 0.0012,
        s * (0.004 + i * 0.0025),
        0.007,
        0.0016,
        0.0028,
        foam,
        "white",
        0,
        s * 0.35,
      );
  }
  for (const s of [-1, 1])
    add(
      "ball",
      SHIP.x + 0.034,
      SEA + 0.0015,
      s * 0.006,
      0.008,
      0.002,
      0.004,
      foam,
      "white",
      0,
      -s * 0.5,
    );
}

function lighthouse(r) {
  // The point: a few rocks, weed on the waterline.
  const greys = [0x6f6a62, 0x57534d, 0x7f786c, 0x625c52];
  const rocks = [
    [LH.x, SEA + 0.002, 0],
    [LH.x - 0.009, SEA + 0.0005, 0.006],
    [LH.x + 0.008, SEA + 0.0005, -0.007],
    [LH.x - 0.004, SEA, -0.01],
    [LH.x + 0.006, SEA, 0.01],
    [LH.x - 0.013, SEA - 0.001, -0.003],
  ];
  rocks.forEach(([x, y, z], i) => {
    const s = i ? r(0.008, 0.012) : 0.019;
    add(
      "pebble",
      x,
      y,
      z,
      s,
      i ? s * 0.7 : 0.013,
      s * r(0.8, 1.1),
      greys[i % 4],
      "white",
      r(-0.4, 0.4),
      r(0, pi),
      r(-0.3, 0.3),
    );
  });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * tau + 0.3;
    add(
      "ball",
      LH.x + 0.012 * cos(a),
      SEA + 0.0006,
      0.011 * sin(a),
      0.004,
      0.0012,
      0.003,
      0x3f5a2c,
      "white",
      0,
      -a,
    );
  }
  // The tower, white with two red bands, a door to seaward.
  const { x, foot, h } = LH;
  add("cap", x, foot + h / 2, 0, 0.013, h, 0.013, tower, "white");
  const radius = (f) => 0.0065 - 0.0023 * f;
  for (const f of [0.3, 0.66])
    add(
      "pole",
      x,
      foot + h * f,
      0,
      2 * radius(f) + 0.0004,
      0.0045,
      2 * radius(f) + 0.0004,
      red,
      "white",
    );
  add("box", x, foot + 0.003, 0.0058, 0.003, 0.005, 0.0012, iron);
  for (const f of [0.48, 0.82])
    add(
      "box",
      x - radius(f) - 0.0001,
      foot + h * f,
      0,
      0.0008,
      0.0022,
      0.0014,
      iron,
    );
  // Gallery, rail, lantern glass, lamp, cap and vane.
  const top = foot + h;
  add("pole", x, top + 0.0006, 0, 0.0118, 0.0012, 0.0118, iron, "white");
  ring(x, top + 0.0028, 0, 0.0057, 0.00035, iron, pi / 2);
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * tau;
    line(
      x + 0.0057 * cos(a),
      top + 0.0012,
      0.0057 * sin(a),
      x + 0.0057 * cos(a),
      top + 0.0028,
      0.0057 * sin(a),
      0.00025,
      iron,
    );
  }
  add(
    "pole",
    x,
    LAMP.y,
    0,
    0.0068,
    0.0062,
    0.0068,
    0xe8eee6,
    "white",
    0,
    0,
    0,
    "bottleglass",
  );
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * tau + pi / 4;
    line(
      x + 0.0034 * cos(a),
      top + 0.0012,
      0.0034 * sin(a),
      x + 0.0034 * cos(a),
      top + 0.0074,
      0.0034 * sin(a),
      0.0003,
      iron,
    );
  }
  add("ball", x, LAMP.y, 0, 0.0028, 0.0034, 0.0028, 0xf0e0a0, "white");
  add("ball", x, top + 0.0082, 0, 0.0082, 0.0056, 0.0082, red, "white");
  add("ball", x, top + 0.0112, 0, 0.0015, 0.0015, 0.0015, iron, "white");
  line(x, top + 0.0112, 0, x, top + 0.0135, 0, 0.0002, iron);
  line(x - 0.002, top + 0.0132, 0, x + 0.0015, top + 0.0132, 0, 0.0002, iron);
}

// The hull, deck, masts, yards and rigging, which heel together.
const MASTS = [
  // x from the ship's centre, height, then (bottom, top, width) of the
  // course and of the topsail, above the deck.
  {
    x: 0.02,
    h: 0.03,
    sails: [
      [0.006, 0.016, 0.017],
      [0.018, 0.026, 0.013],
    ],
  },
  {
    x: 0,
    h: 0.034,
    sails: [
      [0.006, 0.017, 0.02],
      [0.019, 0.029, 0.015],
    ],
  },
  {
    x: -0.021,
    h: 0.026,
    sails: [
      [0.006, 0.014, 0.014],
      [0.016, 0.023, 0.011],
    ],
  },
];
function hull() {
  const X = SHIP.x;
  add("ball", X, SEA - 0.003, 0, 0.074, 0.022, 0.018, hullBlack, "white");
  add("ball", X, SEA + 0.0035, 0, 0.0765, 0.0028, 0.0186, 0xe7d8b8, "white");
  add("ball", X, DECK - 0.0015, 0, 0.064, 0.004, 0.0128, 0xc79e62, "white");
  // A row of painted gunports along the cream strake.
  for (const s of [-1, 1])
    for (let i = 0; i < 7; i++)
      add(
        "box",
        X - 0.021 + i * 0.007,
        SEA + 0.0036,
        s * (0.0092 - abs(i - 3) * 0.0004),
        0.0016,
        0.0012,
        0.0006,
        0x1c1916,
      );
  // The poop, the bowsprit and its jib-boom.
  add("box", X - 0.03, DECK + 0.0012, 0, 0.012, 0.004, 0.011, 0x4a3322, "wood");
  add("box", X - 0.0302, DECK + 0.0034, 0, 0.0124, 0.0006, 0.0114, 0xc79e62);
  line(X + 0.034, DECK - 0.002, 0, X + 0.058, DECK + 0.006, 0, 0.0007, spar);
  // Masts and yards.
  for (const m of MASTS) {
    const mx = X + m.x;
    line(mx, DECK - 0.003, 0, mx, DECK + m.h, 0, 0.0008, spar);
    for (const [, top, w] of m.sails)
      line(
        mx + 0.0009,
        DECK + top,
        -w / 2 - 0.0012,
        mx + 0.0009,
        DECK + top,
        w / 2 + 0.0012,
        0.0005,
        spar,
      );
    for (const [bottom, , w] of m.sails.slice(0, 1))
      line(
        mx + 0.0009,
        DECK + bottom - 0.0004,
        -w / 2,
        mx + 0.0009,
        DECK + bottom - 0.0004,
        w / 2,
        0.0004,
        spar,
      );
    // Shrouds down to the channels on either side.
    for (const s of [-1, 1])
      for (const dx of [-0.003, 0.003])
        line(
          mx,
          DECK + m.h * 0.92,
          0,
          mx + dx,
          DECK - 0.0005,
          s * 0.0088,
          0.00022,
          0x2a231c,
        );
  }
  // Stays: fore to the jib-boom, main to the fore, mizzen to the main.
  const [fore, main, mizzen] = MASTS;
  const tip = (m) => [X + m.x, DECK + m.h, 0];
  line(...tip(fore), X + 0.057, DECK + 0.0058, 0, 0.00025, 0x2a231c);
  line(...tip(main), X + fore.x, DECK + fore.h * 0.7, 0, 0.00025, 0x2a231c);
  line(...tip(mizzen), X + main.x, DECK + main.h * 0.7, 0, 0.00025, 0x2a231c);
  line(...tip(mizzen), X - 0.036, DECK + 0.001, 0, 0.00025, 0x2a231c);
  // A long red pennant at the main truck.
  add("box", X + 0.004, DECK + main.h - 0.001, 0, 0.008, 0.0016, 0.0003, red);
}

function sails(m) {
  for (const [bottom, top, w] of m.sails)
    add(
      "duetBottleSail",
      SHIP.x + m.x + 0.0009,
      DECK + (bottom + top) / 2,
      0,
      0.0055,
      top - bottom,
      w,
      canvasWhite,
      "white",
    );
}

function bottle() {
  add(
    "duetBottleLight",
    BASE,
    0,
    0,
    1,
    1,
    1,
    glass,
    "white",
    0,
    0,
    -pi / 2,
    "bottleglass",
  );
  // The cork, pushed home and dipped in red wax.
  add(
    "pole",
    0.116,
    0,
    0,
    0.0222,
    0.02,
    0.0222,
    0xb68a58,
    "white",
    0,
    0,
    pi / 2,
  );
  add(
    "pole",
    0.129,
    0,
    0,
    0.0244,
    0.008,
    0.0244,
    0xb68a58,
    "white",
    0,
    0,
    pi / 2,
  );
  add("ball", 0.1335, 0, 0, 0.007, 0.028, 0.028, 0x9c1f1c, "white");
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * tau + 0.4;
    add(
      "ball",
      0.1275,
      0.0118 * sin(a),
      0.0118 * cos(a),
      0.004,
      0.006,
      0.0045,
      0x9c1f1c,
      "white",
      a,
    );
  }
  // The neck string and the tag, lying on the stone beside the cork.
  const by = SILL - AXIS;
  ring(0.098, 0, 0, 0.0136, 0.0006, string, 0, pi / 2);
  line(0.098, -0.0128, 0.004, 0.106, -0.034, 0.018, 0.0005, string);
  line(0.106, -0.034, 0.018, 0.11, by + 0.0008, 0.03, 0.0005, string);
  plane(
    0.128,
    by + 0.0006,
    0.034,
    0.036,
    0.02,
    0xffffff,
    "duetBottleTag",
    -0.22,
    -pi / 2,
    0,
    "label",
  );
}

// ---- Putting it together -------------------------------------------------
export function bottleLighthouse() {
  shapesOnce();
  paints();
  const r = variation(47410);
  group(FRONT.x, FRONT.y, FRONT.z, FRONT.yaw, () =>
    group(SPOT.x, AXIS, SPOT.z, SPOT.yaw, () => {
      const o = point(0, 0, 0);
      axes.o = o;
      axes.x = point(1, 0, 0).sub(o);
      axes.y = point(0, 1, 0).sub(o);
      axes.z = point(0, 0, 1).sub(o);
      cradle();
      sea(r);
      lighthouse(r);
      bottle();

      const near = 6;
      const shift = new T.Matrix4(),
        back = new T.Matrix4(),
        stretch = new T.Matrix4();
      // The ship, heeling about her waterline.
      animateParts(
        SHIP.x,
        SEA,
        0,
        (m, time) => {
          m.copy(rocking(time));
          if (!state.seen && eye.position.distanceTo(o) < 0.7) found();
          return false;
        },
        hull,
        near,
      );
      // The sails on each mast, heeling with her and filling in the wind,
      // the foremast's first.
      MASTS.forEach((mast, i) =>
        animateParts(
          SHIP.x,
          SEA,
          0,
          (m, time) => {
            const f = fill(time, i * 0.35);
            const cx = mast.x + 0.0009;
            m.copy(rocking(time))
              .multiply(shift.makeTranslation(cx, 0, 0))
              .multiply(stretch.makeScale(0.12 + 0.88 * f, 1, 1))
              .multiply(back.makeTranslation(-cx, 0, 0));
            return false;
          },
          () => sails(mast),
          near,
        ),
      );

      // The lamp: built a millimetre across and scaled up in the dark, a
      // steady glow that flares as each beam comes round to you.
      const far = 24;
      animateParts(
        LAMP.x,
        LAMP.y,
        0,
        (m, time) => {
          if (!isNight()) {
            m.makeScale(1e-3, 1e-3, 1e-3);
            return false;
          }
          const flare = max(facing(time, 0), facing(time, 1));
          const s = 2.4 + 3.6 * flare;
          m.makeScale(s, s, s);
          return false;
        },
        () =>
          add(
            "ball",
            LAMP.x,
            LAMP.y,
            0,
            0.001,
            0.001,
            0.001,
            0xfff2c0,
            "white",
            0,
            0,
            0,
            "glow",
          ),
        far,
      );
      // Two beams, turning together, each a thin cone a millimetre long
      // when built: stretched out to the glass at night.
      const spin = new T.Matrix4();
      for (let k = 0; k < 2; k++) {
        animateParts(
          LAMP.x,
          LAMP.y,
          0,
          (m, time) => {
            if (!isNight()) {
              m.makeScale(1e-3, 1e-3, 1e-3);
              return false;
            }
            const a = beamAngle(time, k);
            const h = meet(a);
            const reach = min(0.026, h ? h.s - 0.0015 : 0.02);
            m.makeRotationY(a).multiply(
              stretch.makeScale(reach * 1000, 2.6 - 0.6 * k, 2.6 - 0.6 * k),
            );
            return false;
          },
          () =>
            add(
              "twig",
              LAMP.x + 0.0005,
              LAMP.y,
              0,
              0.001,
              0.001,
              0.001,
              0xfff0b4,
              "white",
              0,
              0,
              pi / 2,
              "glow",
            ),
          far,
        );
        // Where that beam meets the glass, a glint, laid flat on the glass.
        const q = new T.Quaternion(),
          zAxis = new T.Vector3(0, 0, 1),
          at = new T.Vector3(),
          size = new T.Vector3();
        animateParts(
          LAMP.x,
          LAMP.y,
          0,
          (m, time) => {
            const h = isNight() ? meet(beamAngle(time, k)) : null;
            if (!h) {
              m.makeScale(1e-3, 1e-3, 1e-3);
              return false;
            }
            q.setFromUnitVectors(zAxis, h.n);
            at.set(h.x - LAMP.x, h.y - LAMP.y, h.z);
            const g = (k ? 3.4 : 4.4) * (0.75 + 0.25 * sin(time * 9 + k));
            m.compose(at, q, size.set(g, g * 0.8, 0.5));
            return false;
          },
          () =>
            add(
              "ball",
              LAMP.x,
              LAMP.y,
              0,
              0.001,
              0.001,
              0.001,
              0xfff6d0,
              "white",
              0,
              0,
              0,
              "glow",
            ),
          far,
        );
      }

      touch(
        0,
        0,
        0.01,
        0.09,
        1.4,
        () =>
          isNight() ? "Watch the light in the bottle" : "Look into the bottle",
        () => {
          state.kickAsk = true;
          found();
        },
      );
    }),
  );
  if (typeof window !== "undefined")
    window.__duetBottleLight = {
      night: (on = true) => {
        state.night = on === null ? null : !!on;
      },
      gust: () => {
        state.gustAsk = true;
      },
      state: () => ({ ...state }),
    };
}

function found() {
  if (state.seen) return;
  state.seen = true;
  worked.listen?.("egg", {
    id: "bottle-lighthouse",
    name: "Keep a light showing",
    line: "On the outside sill of Vera’s front window at 47, fourth floor, there’s a ship in a bottle running home over a putty sea towards a little lighthouse at the neck. She built it on the late ferries. After dark the light turns, two flashes every ten seconds, and when the wind comes down the block the sails fill.",
  });
}
