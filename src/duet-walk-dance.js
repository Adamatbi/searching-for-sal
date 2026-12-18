// The beg button at Hudson and Perry. The walk signals at the south end of
// the block stand on two plain steel poles, one each side of Hudson
// (skyline.js: walkHead(x, z, s) at x = 5.6 + s * 5.3, z = -23.71, so the
// poles are at (0.3, -23.71) and (10.9, -23.71), 0.145 square). Each head
// faces across the street (street-furniture.js: group(x, 2.641, z, -s*pi/2),
// dial plane 'walkDial' at local z 0.341, 0.343 by 0.544), so the head you
// watch from the east corner is the one on the far, west pole.
//
// On the east pole, under Nina's windows at 51, somebody from the city once
// strapped a push-to-cross button: a weathered yellow box with a round steel
// button with a raised arrow on it, a little red lamp, and an enamel plate
// above, TO CROSS PUSH BUTTON, WAIT FOR WALK SIGNAL, with an arrow pointing
// across Hudson. It has never done anything. The lights here run on a
// clock, and this week the trench and the film barricade have stopped the
// traffic anyway. Somebody has said so on a strip of tape under the plate,
// in grease pencil: BUTTON DOES NOTHING. Under it, in a rounder hand, Nina
// has answered: it does if you keep the beat. -N.
//
// Nina waits at this corner most mornings for the downtown bus, and for
// weeks she has been trying out a turn while she waits (docs/people/nina.md:
// the corkscrew turn her mother did with a dish of peas, through one door,
// hip to hip with another waiter). The little white man across the street
// has been watching her. Press the button once and the lamp comes on and
// nothing happens. Press it ten times quick, like someone tapping out a
// rhythm, and the man in the far signal gives up walking for a moment and
// dances: a point to one side and the other, a jump with both arms up, two
// turns on one foot with his arms over his head, and a ta-da. Then he goes
// back to walking (or to his orange hand), as if nothing happened.
//
// The dance is drawn over the far head's dial from this file: six frames of
// the white figure, each on its own canvas in the dial's own LED look, each
// on a plane 5 mm in front of the dial and swapped by scale. They are built
// a thousandth of full size, so they stay invisible to anyone too far off
// for their mechanism to tick. Nothing is redrawn while it runs.
import { add, plane, group, canvas, animateParts, pi } from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { hand } from "./handwriting.js";

const { min, max } = Math;

// The east pole: its north face, towards the block, is where the button is.
// Local +z is world +z (north), local x is world x.
const POLE = { x: 10.9, z: -23.71, half: 0.0725 };
const FACE = POLE.z + POLE.half;
const BUTTON = { y: 1.025, z: 0.052 };
// The far head, on the west pole, faces +x across the street.
const HEAD = { x: 0.3, y: 2.641, z: -23.71, yaw: pi / 2 };
const DIAL = { z: 0.346, w: 0.343, h: 0.544 };
const TINY = 1e-3;

const yellow = 0xcf9f2e,
  aluminum = 0x9e9a91,
  steel = 0xb9b6ad,
  dark = 0x28292b;

const FRAMES = 6;
// [frame, seconds]: a point each way twice, a jump, two turns, ta-da.
const DANCE = [
  [0, 0.45],
  [1, 0.32],
  [2, 0.32],
  [1, 0.32],
  [2, 0.32],
  [3, 0.45],
  [4, 0.22],
  [3, 0.2],
  [4, 0.22],
  [3, 0.3],
  [5, 1.3],
];
const LENGTH = DANCE.reduce((s, [, d]) => s + d, 0);
const QUICK = 0.8; // seconds allowed between presses that count as one run
const NEEDED = 10;

const state = {
  run: 0,
  last: -1e9,
  presses: 0,
  dancing: false,
  start: null,
  frame: -1,
  dances: 0,
  seen: false,
  push: null,
  led: null,
};
const rigs = { frames: [], cap: null, led: null };

// ---------------------------------------------------------------- art ---

// The figure in the same strokes as the signal's own (street-furniture.js
// signalArt, tile 0), in a 172 by 256 tile.
function figure(c, p) {
  c.strokeStyle = c.fillStyle = "#fdfcf0";
  c.lineCap = "round";
  c.lineJoin = "round";
  c.beginPath();
  c.arc(p.head[0], p.head[1], 15, 0, 2 * pi);
  c.fill();
  c.lineWidth = 31;
  c.beginPath();
  c.moveTo(...p.neck);
  c.lineTo(...p.hip);
  c.stroke();
  c.lineWidth = 17;
  for (const a of [...p.arms, ...p.legs]) {
    c.beginPath();
    c.moveTo(a[0], a[1]);
    c.lineTo(a[2], a[3]);
    c.lineTo(a[4], a[5]);
    c.stroke();
  }
}
// A quaver in lamp dots.
function note(c, x, y, s) {
  c.fillStyle = "#fdfcf0";
  c.beginPath();
  c.ellipse(x, y, 7 * s, 5 * s, -0.4, 0, 2 * pi);
  c.fill();
  c.fillRect(x + 5 * s, y - 26 * s, 3.5 * s, 26 * s);
  c.beginPath();
  c.moveTo(x + 8 * s, y - 26 * s);
  c.quadraticCurveTo(x + 20 * s, y - 18 * s, x + 16 * s, y - 8 * s);
  c.lineWidth = 3.5 * s;
  c.strokeStyle = "#fdfcf0";
  c.stroke();
}
const POSES = [
  // 0: the walk, exactly as the signal draws it.
  {
    head: [98, 43],
    neck: [93, 77],
    hip: [82, 133],
    arms: [
      [86, 85, 52, 107, 46, 134],
      [94, 84, 106, 114, 137, 125],
    ],
    legs: [
      [82, 128, 73, 174, 46, 212],
      [82, 128, 114, 174, 118, 215],
    ],
  },
  // 1: point up and right, hip out.
  {
    head: [102, 41],
    neck: [95, 77],
    hip: [82, 132],
    arms: [
      [98, 84, 124, 62, 146, 28],
      [88, 86, 66, 110, 44, 138],
    ],
    legs: [
      [82, 128, 66, 170, 54, 214],
      [84, 128, 104, 172, 122, 214],
    ],
    notes: [[140, 92, 0.8]],
  },
  // 2: and up and left.
  {
    head: [76, 41],
    neck: [83, 77],
    hip: [92, 132],
    arms: [
      [80, 84, 54, 62, 30, 28],
      [88, 86, 110, 110, 132, 138],
    ],
    legs: [
      [92, 128, 70, 172, 52, 214],
      [92, 128, 108, 170, 120, 214],
    ],
    notes: [[30, 100, 0.8]],
  },
  // 3: off the ground, both arms up.
  {
    head: [88, 32],
    neck: [88, 66],
    hip: [88, 120],
    arms: [
      [82, 74, 60, 48, 44, 16],
      [94, 74, 116, 48, 132, 16],
    ],
    legs: [
      [86, 116, 64, 152, 52, 190],
      [90, 116, 112, 152, 124, 190],
    ],
    notes: [
      [26, 150, 0.9],
      [138, 150, 0.9],
    ],
  },
  // 4: on one foot, arms rounded over the head, the other foot at the knee.
  {
    head: [88, 50],
    neck: [88, 82],
    hip: [88, 134],
    arms: [
      [84, 86, 56, 56, 82, 18],
      [92, 86, 120, 56, 94, 18],
    ],
    legs: [
      [88, 130, 90, 174, 92, 218],
      [88, 130, 124, 158, 96, 172],
    ],
  },
  // 5: ta-da.
  {
    head: [98, 40],
    neck: [93, 75],
    hip: [86, 131],
    arms: [
      [97, 82, 120, 56, 134, 18],
      [86, 86, 58, 100, 32, 94],
    ],
    legs: [
      [86, 128, 66, 170, 52, 214],
      [86, 128, 108, 168, 132, 210],
    ],
    notes: [
      [36, 40, 1],
      [146, 150, 0.8],
    ],
  },
];

function paints() {
  POSES.forEach((p, i) =>
    canvas(`duetWalkDance${i}`, 172, 256, (c, w, h) => {
      c.fillStyle = "#121513";
      c.fillRect(0, 0, w, h);
      figure(c, p);
      for (const [x, y, s] of p.notes ?? []) note(c, x, y, s);
      // The lamp's grid of LEDs.
      c.fillStyle = "rgba(18,21,19,0.5)";
      for (let k = 0; k < w; k += 6) c.fillRect(k, 0, 1.6, h);
      for (let k = 0; k < h; k += 6) c.fillRect(0, k, w, 1.6);
    }),
  );

  // The enamel plate above the button.
  canvas("duetBegPlate", 172, 300, (c, w, h) => {
    c.fillStyle = "#f1efe6";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#1a1a1a";
    c.lineWidth = 6;
    c.strokeRect(8, 8, w - 16, h - 16);
    c.fillStyle = "#1a1a1a";
    c.textAlign = "center";
    c.font = "bold 26px Arial";
    c.fillText("TO CROSS", w / 2, 46);
    c.fillText("PUSH", w / 2, 80);
    c.fillText("BUTTON", w / 2, 112);
    // The arrow points across Hudson, to the west: to the left as you face it.
    c.beginPath();
    c.moveTo(26, 150);
    c.lineTo(62, 126);
    c.lineTo(62, 140);
    c.lineTo(146, 140);
    c.lineTo(146, 160);
    c.lineTo(62, 160);
    c.lineTo(62, 174);
    c.closePath();
    c.fill();
    c.font = "bold 19px Arial";
    c.fillText("WAIT FOR", w / 2, 210);
    c.fillText("WALK", w / 2, 236);
    c.fillText("SIGNAL", w / 2, 262);
    // Weather: rust weeping from the top screw, grime at the foot.
    c.fillStyle = "rgba(140,80,30,0.22)";
    c.fillRect(w / 2 - 3, 16, 6, 40);
    c.fillStyle = "rgba(60,50,40,0.18)";
    c.fillRect(10, h - 34, w - 20, 24);
    c.fillStyle = "#6e6a62";
    for (const y of [20, h - 20]) {
      c.beginPath();
      c.arc(w / 2, y, 5, 0, 2 * pi);
      c.fill();
    }
  });

  // Tape under the button: a verdict, and an answer.
  canvas("duetBegNote", 220, 110, (c, w, h) => {
    c.fillStyle = "#e6ddc0";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(150,120,60,0.18)";
    c.fillRect(0, 0, 5, h);
    c.fillRect(w - 5, 0, 5, h);
    c.textAlign = "center";
    c.fillStyle = "#1b1b1b";
    c.font = hand("anon corner", 30, "grease");
    c.fillText("BUTTON DOES NOTHING", w / 2, 40);
    c.fillStyle = "#3b2a6a";
    c.font = hand("nina", 25, "pen");
    c.fillText("it does if you keep the beat ♪", w / 2, 76);
    c.textAlign = "right";
    c.fillText("—N.", w - 14, 100);
  });
}

// --------------------------------------------------------- the button ---

function button() {
  const ym = BUTTON.y;
  // Two steel bands round the pole hold the backing plate.
  for (const y of [0.99, 1.25])
    add(
      "box",
      0,
      y,
      -POLE.half,
      2 * POLE.half + 0.006,
      0.014,
      2 * POLE.half + 0.006,
      steel,
      "white",
      0,
      0,
      0,
      "metal",
    );
  add(
    "box",
    0,
    1.12,
    0.0035,
    0.1,
    0.34,
    0.007,
    aluminum,
    "white",
    0,
    0,
    0,
    "metal",
  );
  // The housing, painted yellow long ago.
  add("box", 0, 1.03, 0.027, 0.078, 0.12, 0.04, yellow, "white");
  add("box", 0, 1.092, 0.031, 0.084, 0.008, 0.048, yellow, "white");
  // The bezel and a dull red lamp, which lights when it hears you.
  add(
    "pole",
    0,
    ym,
    0.049,
    0.048,
    0.006,
    0.048,
    dark,
    "white",
    pi / 2,
    0,
    0,
    "metal",
  );
  add(
    "ball",
    0.027,
    1.074,
    0.047,
    0.008,
    0.008,
    0.005,
    0x4a1410,
    "white",
    0,
    0,
    0,
    "glaze",
  );
  // The plate.
  plane(0, 1.2, 0.0074, 0.086, 0.15, 0xffffff, "duetBegPlate", 0, 0, 0, "sign");
  // The tape, a little crooked, on the backing below the housing.
  plane(
    0.002,
    0.972,
    0.0074,
    0.088,
    0.044,
    0xffffff,
    "duetBegNote",
    0,
    0,
    -0.05,
    "label",
  );

  // The button itself, with the raised arrow every crossing button has.
  rigs.cap = animateParts(
    0,
    ym,
    BUTTON.z,
    (m, time) => {
      if (state.push === null) state.push = time;
      const t = time - state.push;
      const d = 0.004 * (t < 0.07 ? 1 : max(0, 1 - (t - 0.07) / 0.1));
      m.makeTranslation(0, 0, -d);
      return t > 0.2;
    },
    () => {
      add(
        "pole",
        0,
        ym,
        BUTTON.z + 0.004,
        0.034,
        0.008,
        0.034,
        steel,
        "white",
        pi / 2,
        0,
        0,
        "metal",
      );
      const z = BUTTON.z + 0.009;
      add("box", 0.002, ym, z, 0.016, 0.003, 0.002, 0x8f8c84, "white");
      for (const s of [-1, 1])
        add(
          "box",
          -0.006,
          ym + s * 0.0025,
          z,
          0.008,
          0.0028,
          0.002,
          0x8f8c84,
          "white",
          0,
          0,
          -s * 0.7,
        );
    },
    12,
  );
  rigs.cap.asleep = true;
  // The lit lamp, built tiny and grown while it is on.
  rigs.led = animateParts(
    0.027,
    1.074,
    0.0475,
    (m, time) => {
      if (state.led === null) state.led = time;
      const on = time - state.led < 6 && !state.dancing;
      const s = on ? 1 / TINY : 1;
      m.makeScale(s, s, s);
      return !on;
    },
    () =>
      add(
        "ball",
        0.027,
        1.074,
        0.0475,
        0.0084 * TINY,
        0.0084 * TINY,
        0.0054 * TINY,
        0xff3a1e,
        "white",
        0,
        0,
        0,
        "display",
      ),
    12,
  );
  rigs.led.asleep = true;
  touch(
    0,
    ym,
    BUTTON.z + 0.012,
    0.04,
    1.0,
    () =>
      state.run >= 4 && performance.now() / 1000 - state.last < QUICK
        ? "Push it again, in time"
        : "Push the button to cross",
    (audio) => press(audio),
  );
}

// ------------------------------------------------------------ dancing ---

let stepped = null;
function step(time) {
  if (stepped === time) return;
  stepped = time;
  if (!state.dancing) return void (state.frame = -1);
  if (state.start === null) state.start = time;
  let t = time - state.start;
  if (t >= LENGTH) {
    state.dancing = false;
    state.frame = -1;
    return;
  }
  for (const [f, d] of DANCE) {
    if (t < d) return void (state.frame = f);
    t -= d;
  }
}

function frames() {
  group(HEAD.x, HEAD.y, HEAD.z, HEAD.yaw, () => {
    for (let i = 0; i < FRAMES; i++) {
      const rig = animateParts(
        0,
        0,
        DIAL.z,
        (m, time) => {
          step(time);
          const s = state.frame === i ? 1 / TINY : 1;
          m.makeScale(s, s, 1);
          return !state.dancing;
        },
        () =>
          plane(
            0,
            0,
            DIAL.z,
            DIAL.w * TINY,
            DIAL.h * TINY,
            0xffffff,
            `duetWalkDance${i}`,
            0,
            0,
            0,
            "display",
          ),
        40,
      );
      rig.asleep = true;
      rigs.frames.push(rig);
    }
  });
}

function dance(audio) {
  if (state.dancing) return;
  state.dancing = true;
  state.start = null;
  state.dances++;
  state.run = 0;
  for (const r of rigs.frames) r.asleep = false;
  if (rigs.led) rigs.led.asleep = false;
  // A little cha-cha, plucked.
  audio?.toy?.(
    "comb",
    [
      [72, 0.5],
      [76, 0.5],
      [79, 0.5],
      [76, 0.5],
      [77, 0.25],
      [77, 0.25],
      [77, 0.5],
      [74, 0.5],
      [79, 0.5],
      [84, 1],
    ],
    0.3,
  );
  if (!state.seen) {
    state.seen = true;
    worked.listen?.("egg", {
      id: "walk-dance",
      name: "Keep the Beat",
      line: "Pushed the dead crossing button on the east corner at Perry ten times in quick time, and the little white man in the signal across Hudson stopped walking and danced.",
    });
  }
}

function press(audio, now = performance.now() / 1000) {
  state.presses++;
  state.run = now - state.last < QUICK ? state.run + 1 : 1;
  state.last = now;
  state.push = null;
  state.led = null;
  if (rigs.cap) rigs.cap.asleep = false;
  if (rigs.led) rigs.led.asleep = false;
  // The tick climbs a little with each quick press.
  audio?.toy?.("crank", [[86 + min(state.run, 10), 0.1]], 0.1);
  if (state.run >= NEEDED) dance(audio);
}

export function walkDance() {
  paints();
  group(POLE.x, 0, FACE, 0, button);
  frames();
  if (typeof window !== "undefined")
    window.__duetWalkDance = {
      press(n = 1) {
        const now = performance.now() / 1000;
        for (let k = 0; k < n; k++) press(null, now + k * 0.05);
        return { ...state };
      },
      dance: () => dance(null),
      state: () => ({ ...state }),
    };
}
