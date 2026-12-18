// A coin-op kiddie ride outside Luca's Pizza at 47, against the bulkhead of
// the right-hand bay. Luca and Mara opened on 3/9/67 and bought it the same
// spring off an arcade that was closing, so the kids had something to do
// while the pies came out: a little red delivery scooter with a pizza box
// on the rack, MARA on a brass plate along its side. Its tiles are chipped,
// the seat is split and taped, and an OUT OF ORDER card in Luca's felt tip
// has hung off the coin box by one corner for longer than anyone remembers.
// Put a quarter in and it whirs to life after all: it rocks and bobs to a
// tinny tune with its lights chasing round the base, then shudders and
// stops, a little nose-down, the way it has always rested.
import * as T from "three";
import {
  add,
  plane,
  group,
  canvas,
  animateParts,
  solid,
  pi,
} from "./render.js";
import { write } from "./handwriting.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

const { sin, cos, min, max, exp, abs, floor } = Math;

// In the shop frame of 47 (+z to the street, +x towards Christopher St.),
// the right-hand bay runs from x 1.175 to 4.5 and its bulkhead's street face
// is at z 0.1125. The ride stands on its own tiled base just in front of it.
const spot = { x: 3.0, z: 0.48 };
const pivotY = 0.3; // the rocker under the floorboard
const beat = 0.28;
const run = 66 * beat; // the tune's length, then the shudder
const settle = 1.6;
const rest = -0.025; // it rests nose-down, as old ones sag

const tint = 0xffffff, // the paint canvas carries the colour
  chrome = 0xd9dadb,
  brass = 0xc79d4f,
  rubber = 0x1d1b1a,
  enamel = 0x9e2c24;

// The tune: three phrases in A minor, then the first again. Each pair is a
// note and the beats to the next one.
const A = [
  [69, 1],
  [72, 1],
  [76, 2],
  [74, 1],
  [72, 1],
  [71, 2],
  [72, 1],
  [74, 1],
  [76, 2],
  [69, 2],
  [69, 2],
];
const B = [
  [77, 1],
  [76, 1],
  [74, 2],
  [72, 1],
  [71, 1],
  [69, 2],
  [71, 1],
  [72, 1],
  [74, 2],
  [64, 2],
  [64, 2],
];
const C = [
  [69, 1],
  [72, 1],
  [76, 2],
  [81, 1],
  [79, 1],
  [77, 2],
  [76, 1],
  [74, 1],
  [72, 1],
  [71, 1],
  [69, 4],
];
const tune = [...A, ...B, ...C, ...A.slice(0, -1), [69, 4]];

function paints() {
  // Sun-faded cherry fibreglass with a cream pinstripe, chipped to primer.
  canvas("duetRidePaint", 256, 128, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#c96a5d");
    g.addColorStop(0.45, "#b54a3e");
    g.addColorStop(1, "#8e3128");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#efe2c4";
    c.fillRect(0, h * 0.52, w, 4);
    const r = variation(4767);
    for (let k = 0; k < 26; k++) {
      const x = r(0, w),
        y = r(h * 0.15, h * 0.95),
        s = r(1.5, 5.5);
      c.fillStyle = r() < 0.6 ? "#9a9691" : "#d9d3c6";
      c.beginPath();
      c.ellipse(x, y, s * r(1, 1.8), s, r(0, pi), 0, 2 * pi);
      c.fill();
    }
    // Grime along the bottom where hands and shoes go.
    c.fillStyle = "#3b221c44";
    c.fillRect(0, h * 0.82, w, h * 0.18);
  });
  // Red and cream two-inch tiles on the base, several chipped or missing.
  canvas("duetRideTiles", 256, 136, (c, w, h) => {
    c.fillStyle = "#6d625a";
    c.fillRect(0, 0, w, h);
    const n = 15,
      m = 8,
      tw = w / n,
      th = h / m,
      r = variation(1967);
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        if (r() < 0.05) continue; // a tile gone, the grey bed showing
        c.fillStyle = (i + j) % 2 ? "#a3382c" : "#e3d6b8";
        c.fillRect(i * tw + 1.2, j * th + 1.2, tw - 2.4, th - 2.4);
        if (r() < 0.12) {
          c.fillStyle = "#8b827a";
          c.beginPath();
          c.moveTo(i * tw + r(1, tw - 1), j * th + 1.2);
          c.lineTo(i * tw + tw - 1.2, j * th + r(2, th - 2));
          c.lineTo(i * tw + tw - 1.2, j * th + 1.2);
          c.fill();
        }
      }
    // A worn path where small feet climbed on.
    const g = c.createRadialGradient(
      w * 0.55,
      h * 0.75,
      4,
      w * 0.55,
      h * 0.75,
      w * 0.35,
    );
    g.addColorStop(0, "#00000033");
    g.addColorStop(1, "#00000000");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
  // The coin plate: chrome, the price in red, the slot and the return.
  canvas("duetRideCoin", 128, 280, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, "#9c9c9a");
    g.addColorStop(0.45, "#e9e9e6");
    g.addColorStop(1, "#8d8d8a");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.textAlign = "center";
    c.fillStyle = "#a3241c";
    c.font = "bold 34px Georgia";
    c.fillText("RIDE", w / 2, 44);
    c.font = "bold 46px Georgia";
    c.fillText("25¢", w / 2, 96);
    c.fillStyle = "#2a2826";
    c.fillRect(w / 2 - 4, 122, 8, 34);
    c.strokeStyle = "#555350";
    c.lineWidth = 3;
    c.strokeRect(w / 2 - 14, 116, 28, 46);
    c.font = "bold 12px Arial";
    c.fillStyle = "#3a3836";
    c.fillText("INSERT QUARTER", w / 2, 184);
    c.fillStyle = "#2a2826";
    c.fillRect(w / 2 - 20, 214, 40, 26);
    c.font = "bold 10px Arial";
    c.fillText("COIN RETURN", w / 2, 262);
  });
  // Luca's card, taped up years ago. Only the top left strip still holds.
  canvas("duetRideCard", 200, 140, (c, w, h) => {
    c.fillStyle = "#f2ead6";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#d9c69c55";
    c.fillRect(0, h * 0.62, w, h * 0.38);
    write(c, "OUT OF|ORDER", 22, 52, {
      who: "luca",
      px: 40,
      tool: "felt",
      color: "#1d1a2b",
    });
    write(c, "sorry kids  - L.", 40, 128, {
      who: "luca",
      px: 20,
      tool: "felt",
      color: "#1d1a2b",
    });
  });
  // The pizza box on the rack.
  canvas("duetRideBox", 160, 160, (c, w, h) => {
    c.fillStyle = "#e6dcc3";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#b5a37e";
    c.lineWidth = 3;
    c.strokeRect(6, 6, w - 12, h - 12);
    c.textAlign = "center";
    c.fillStyle = "#983024";
    c.font = "bold 36px Georgia";
    c.fillText("LUCA’S", w / 2, 72);
    c.font = "italic 20px Georgia";
    c.fillText("pronto!", w / 2, 108);
  });
  canvas("duetRidePlate", 160, 56, (c, w, h) => {
    c.fillStyle = "#c9a259";
    c.fillRect(0, 0, w, h);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "italic bold 38px Georgia";
    c.fillStyle = "#f0d79a";
    c.fillText("Mara", w / 2 + 1, h / 2 + 1);
    c.fillStyle = "#5d4520";
    c.fillText("Mara", w / 2, h / 2);
  });
}

// The scooter, built about the ride's own origin: nose to +x, the street
// side to +z. Everything here rides on the rocker.
function scooter() {
  const paint = "duetRidePaint";
  // The stem from the rubber boot, the floorboard and the rear body.
  add("pole", 0, pivotY + 0.035, 0, 0.07, 0.07, 0.07, rubber);
  add("box", -0.02, 0.38, 0, 0.3, 0.035, 0.24, 0x2f2b29);
  add("ball", -0.17, 0.47, 0, 0.4, 0.3, 0.32, tint, paint);
  // The split seat, taped across with silver tape.
  add("box", -0.17, 0.63, 0, 0.3, 0.05, 0.2, 0x7a5a44);
  add(
    "box",
    -0.12,
    0.6565,
    0.02,
    0.09,
    0.004,
    0.032,
    0xb4b6b8,
    "white",
    0,
    0.5,
    0,
  );
  add(
    "box",
    -0.23,
    0.6565,
    -0.03,
    0.07,
    0.004,
    0.03,
    0xb4b6b8,
    "white",
    0,
    -0.3,
    0,
  );
  // Brass name plate on both sides.
  for (const s of [-1, 1]) {
    add(
      "box",
      -0.16,
      0.48,
      s * 0.157,
      0.11,
      0.04,
      0.008,
      brass,
      "white",
      0,
      0,
      0,
      "metal",
    );
    plane(
      -0.16,
      0.48,
      s * 0.1615,
      0.1,
      0.035,
      0xffffff,
      "duetRidePlate",
      s > 0 ? 0 : pi,
    );
  }
  // Wheels, the rear one half hidden by the body.
  for (const [x, d] of [
    [0.25, 0.16],
    [-0.22, 0.15],
  ]) {
    add("pole", x, 0.36, 0, d, 0.05, d, rubber, "white", pi / 2, 0, 0);
    add(
      "pole",
      x,
      0.36,
      0,
      d * 0.45,
      0.056,
      d * 0.45,
      chrome,
      "white",
      pi / 2,
      0,
      0,
      "alloy",
    );
  }
  add("box", 0.26, 0.45, 0, 0.18, 0.025, 0.075, tint, paint, 0, 0, -0.18);
  // The leg shield leans back towards the rider.
  add("box", 0.16, 0.53, 0, 0.05, 0.4, 0.3, tint, paint, 0, 0, 0.25);
  // Headset, headlamp and handlebar.
  add("pole", 0.115, 0.8, 0, 0.04, 0.12, 0.04, tint, paint);
  add("ball", 0.155, 0.81, 0, 0.075, 0.075, 0.075, 0xf2e6c2);
  add(
    "pole",
    0.11,
    0.865,
    0,
    0.022,
    0.4,
    0.022,
    chrome,
    "white",
    pi / 2,
    0,
    0,
    "alloy",
  );
  for (const s of [-1, 1])
    add(
      "pole",
      0.11,
      0.865,
      s * 0.2,
      0.03,
      0.07,
      0.03,
      rubber,
      "white",
      pi / 2,
      0,
      0,
    );
  // The chrome rack and its pizza box.
  add(
    "box",
    -0.37,
    0.55,
    0,
    0.2,
    0.012,
    0.2,
    chrome,
    "white",
    0,
    0,
    0,
    "alloy",
  );
  add("box", -0.36, 0.59, 0, 0.26, 0.055, 0.26, 0xe6dcc3);
  plane(-0.36, 0.6178, 0, 0.25, 0.25, 0xffffff, "duetRideBox", 0, -pi / 2);
}

function base() {
  // Tiled platform with a painted steel edge.
  add("box", -0.06, 0.04, 0, 1.16, 0.08, 0.6, 0x7a2a22);
  plane(-0.06, 0.0805, 0, 1.15, 0.59, 0xffffff, "duetRideTiles", 0, -pi / 2);
  // The rubber boot over the rocker.
  add("pole", 0, 0.2, 0, 0.13, 0.24, 0.13, rubber);
  for (const y of [0.13, 0.19, 0.25])
    add("pole", 0, y, 0, 0.15, 0.018, 0.15, rubber);
  // The coin box at the back end, facing the street.
  add("box", -0.52, 0.27, 0, 0.18, 0.38, 0.18, enamel);
  add(
    "box",
    -0.52,
    0.47,
    0,
    0.2,
    0.025,
    0.2,
    chrome,
    "white",
    0,
    0,
    0,
    "alloy",
  );
  plane(-0.52, 0.29, 0.0905, 0.14, 0.31, 0xffffff, "duetRideCoin");
  // The card hangs from its last strip of tape, top left, tipped over.
  group(-0.585, 0.435, 0.09, 0, () => {
    plane(
      0.035,
      -0.054,
      0.006,
      0.105,
      0.074,
      0xffffff,
      "duetRideCard",
      0,
      -0.08,
      -0.38,
    );
    add("box", 0, 0, 0.003, 0.03, 0.012, 0.001, 0xe9e2c8, "white", 0, 0, 0.7);
  });
  // Dark bulbs set in the front edge of the base.
  for (let k = 0; k < bulbs.length; k++)
    add("ball", bulbs[k], 0.04, 0.302, 0.024, 0.024, 0.012, 0xb9ab8c);
}
const bulbs = Array.from({ length: 9 }, (_, k) => -0.56 + k * 0.125);

export function kiddieRide() {
  paints();
  const state = { start: false, t0: null, found: false };
  const one = new T.Vector3(1, 1, 1),
    p = new T.Vector3(),
    q = new T.Quaternion(),
    e = new T.Euler(0, 0, 0, "YXZ");
  const restQ = new T.Quaternion().setFromEuler(new T.Euler(0, 0, rest, "YXZ"));
  const running = () => state.t0 !== null || state.start;

  const body = (m, time) => {
    if (state.start) {
      state.start = false;
      state.t0 = time;
    }
    if (
      state.t0 === null ||
      time < state.t0 ||
      time - state.t0 > run + settle
    ) {
      state.t0 = null;
      m.compose(p.set(0, 0, 0), restQ, one);
      return true;
    }
    const u = time - state.t0;
    const amp = min(1, u / 1.2) * (u > run ? max(0, 1 - (u - run) / 0.4) : 1);
    let pitch = rest + amp * 0.07 * sin((2 * pi * u) / 1.5),
      bob = (amp * 0.012 * (1 - cos((2 * pi * u) / 0.75))) / 2;
    if (u > run) {
      // The motor lets go in three knocks and the scooter shudders still.
      const k = u - run,
        d = exp(-3 * k);
      pitch += 0.03 * d * sin(2 * pi * 7 * k);
      bob += 0.006 * d * abs(sin(2 * pi * 5 * k));
    }
    e.set(
      amp * 0.025 * sin((2 * pi * u) / 2.4),
      amp * 0.02 * sin((2 * pi * u) / 3.1),
      pitch,
    );
    m.compose(p.set(0, bob, 0), q.setFromEuler(e), one);
    return false;
  };
  // Two sets of lit bulbs chase each other while it runs. Off, they sink
  // back into the base behind the dark ones.
  const light = (parity) => (m, time) => {
    let on = false,
      done = false;
    if (state.t0 === null || time < state.t0) done = !state.start;
    else {
      const u = time - state.t0;
      if (u < run) on = floor(u * 5) % 2 === parity;
      else if (u < run + 0.9) on = sin(u * 61.7 + parity * 2.1) > 0.2;
      else done = u > run + settle;
    }
    m.compose(p.set(0, 0, on ? 0 : -0.05), q.identity(), one);
    return done;
  };

  group(15.35, 0, 2, -pi / 2, () => {
    group(spot.x, 0, spot.z, 0, () => {
      base();
      solid(-0.06, 0.04, 0, 1.16, 0.08, 0.6);
      solid(-0.52, 0.27, 0, 0.18, 0.38, 0.18);
      solid(0.02, 0.5, 0, 0.9, 0.84, 0.44);
      const rigs = [animateParts(0, pivotY, 0, body, scooter, 30)];
      for (const parity of [0, 1])
        rigs.push(
          animateParts(
            0,
            0.04,
            0.31,
            light(parity),
            () => {
              bulbs.forEach((x, k) => {
                if (k % 2 !== parity) return;
                add(
                  "ball",
                  x,
                  0.04,
                  0.304,
                  0.028,
                  0.028,
                  0.016,
                  k % 4 < 2 ? 0xffd36b : 0xff9a6a,
                  "white",
                  0,
                  0,
                  0,
                  "glow",
                );
              });
            },
            30,
          ),
        );
      touch(
        -0.52,
        0.33,
        0.1,
        0.07,
        0.9,
        () => "Put a quarter in",
        (audio) => {
          state.start = true;
          for (const r of rigs) r.asleep = false;
          audio?.toy?.("marble", [[93, 1]], 0.1);
          audio?.toy?.("whirr");
          audio?.toy?.("comb", tune, beat);
          // A clunk as the motor takes, then two as it lets go at the end.
          audio?.toy?.(
            "crank",
            [
              [40, 66],
              [38, 0.6],
              [36, 0],
            ],
            beat,
          );
          if (!state.found) {
            state.found = true;
            worked.listen?.("egg", {
              id: "kiddie-ride",
              name: "Out of order",
              line: "Put a quarter in the little red scooter outside Luca’s. The card has said out of order since anyone can remember. It ran anyway.",
            });
          }
        },
        () => !running(),
      );
    });
  });
}
