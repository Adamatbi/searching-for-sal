// A late monarch on Side B's window ledge. The last of the fall migration
// still come down Hudson Street at the end of October, and on a cold
// morning they can't fly until they've warmed up. This one has found the
// brass ledge under Side B's south window, where the low sun comes down the
// street, and sits with its back to it and its wings spread flat, closing
// them now and then and opening them again. Somebody up north has put a
// small round tag on its left hindwing. Shade it with your hand and it
// shivers, takes one lap out over the sidewalk, and comes straight back to
// the warm brass: it has two thousand miles to go and isn't ready yet.
import * as T from "three";
import { add, line, plane, canvas, group, animateParts, pi } from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { sunBearing } from "./weather.js";

const { sin, cos, min, max, atan2, hypot, exp } = Math;

// Side B (44 Hudson), shop frame group(-4, 0, 12, pi/2): world x = -4 + local
// z, world z = 12 - local x. The south bay runs local x 0.875..4.5 and its
// metal ledge (shopfronts.js bay(), id 0, base 0.567) is 0.072 thick and
// reaches out to local z 0.197, so its top is at 0.603. The glass is at
// local z 0, which is world x -4.
const rest = { x: -3.895, y: 0.6045, z: 9.7 };
// Backs to the sun: the nose points away from it along the ledge.
const restHeading = atan2(-sunBearing[0], -sunBearing[2]);
const span = 0.048; // one wing, base to apex

const smooth = (a, b, x) => {
  const u = min(1, max(0, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
};

// One side, drawn with the hinge on the left and the head end at the top:
// a forewing out to the apex and the rounder hindwing behind it.
function paintWing(under) {
  return (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.scale(w / 256, h / 256);
    const fore = () => {
      c.beginPath();
      c.moveTo(4, 98);
      c.bezierCurveTo(60, 60, 170, 24, 246, 22);
      c.bezierCurveTo(236, 70, 222, 120, 196, 150);
      c.bezierCurveTo(140, 150, 60, 142, 4, 140);
      c.closePath();
    };
    const hind = () => {
      c.beginPath();
      c.moveTo(4, 126);
      c.bezierCurveTo(70, 126, 150, 132, 176, 160);
      c.bezierCurveTo(186, 196, 160, 240, 104, 248);
      c.bezierCurveTo(60, 250, 22, 214, 4, 178);
      c.closePath();
    };
    const black = "#17120f";
    const body = under ? ["#e5a24f", "#f0c98a"] : ["#e8731c", "#ec7f22"];
    // Hindwing first, tucked under the forewing.
    for (const [shape, fill, i] of [
      [hind, body[1], 1],
      [fore, body[0], 0],
    ]) {
      c.save();
      shape();
      c.fillStyle = fill;
      c.fill();
      c.clip();
      // The black veins, fanning out from the base.
      c.strokeStyle = black;
      c.lineCap = "round";
      c.lineWidth = i ? 5 : 6;
      const veins = i
        ? [
            [40, 150, 110, 240],
            [40, 150, 150, 220],
            [40, 150, 176, 186],
            [60, 140, 170, 160],
            [30, 160, 60, 236],
          ]
        : [
            [8, 104, 250, 24],
            [20, 120, 200, 70],
            [20, 124, 220, 110],
            [24, 130, 196, 146],
            [60, 128, 150, 100],
          ];
      for (const [a, b, x, y] of veins) {
        c.beginPath();
        c.moveTo(a, b);
        c.quadraticCurveTo((a + x) / 2 + 6, (b + y) / 2 - 8, x, y);
        c.stroke();
      }
      // The broad black margin with its two rows of white spots.
      c.lineWidth = 26;
      shape();
      c.stroke();
      c.fillStyle = under ? "#f6f1e6" : "#f3eee2";
      const dots = i
        ? [
            [176, 176],
            [170, 204],
            [150, 228],
            [122, 242],
            [92, 244],
            [180, 192],
          ]
        : [
            [238, 34],
            [232, 60],
            [224, 88],
            [214, 116],
            [200, 140],
            [170, 146],
          ];
      for (const [x, y] of dots) {
        c.beginPath();
        c.arc(x, y, 3.4, 0, pi * 2);
        c.fill();
      }
      if (!i) {
        // The black tip of the forewing with its orange and white patches.
        c.fillStyle = black;
        c.beginPath();
        c.moveTo(250, 20);
        c.lineTo(170, 34);
        c.quadraticCurveTo(190, 80, 236, 92);
        c.closePath();
        c.fill();
        c.fillStyle = under ? "#f6f1e6" : "#f2a246";
        for (const [x, y, r] of [
          [206, 46, 6],
          [222, 60, 5],
          [196, 64, 5],
        ]) {
          c.beginPath();
          c.arc(x, y, r, 0, pi * 2);
          c.fill();
        }
      }
      c.restore();
    }
  };
}
function mirror(paint) {
  return (c, w, h) => {
    c.translate(w, 0);
    c.scale(-1, 1);
    paint(c, w, h);
  };
}
function art() {
  canvas("duetMonarchTop", 256, 256, paintWing(false));
  canvas("duetMonarchTopM", 256, 256, mirror(paintWing(false)));
  canvas("duetMonarchUnder", 256, 256, paintWing(true));
  canvas("duetMonarchUnderM", 256, 256, mirror(paintWing(true)));
  // The tag: a white disc the size of a lentil, with a code on it.
  canvas("duetMonarchTag", 64, 64, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = "#fbfaf4";
    c.beginPath();
    c.arc(32, 32, 30, 0, pi * 2);
    c.fill();
    c.fillStyle = "#1b2a55";
    c.font = "bold 15px Helvetica, Arial, sans-serif";
    c.textAlign = "center";
    c.fillText("MW", 32, 28);
    c.fillText("4417", 32, 46);
  });
}

// The body, nose toward +z, legs toward -y.
function body() {
  const black = 0x15110f;
  add("ball", 0, 0.002, -0.0125, 0.0042, 0.0042, 0.019, black, "white");
  add(
    "ball",
    0,
    0.0024,
    0.0015,
    0.0055,
    0.005,
    0.0095,
    black,
    "white",
    0,
    0,
    0,
    "fur",
  );
  add("ball", 0, 0.0024, 0.0075, 0.0042, 0.004, 0.0038, black, "white");
  // White freckles on the thorax and the head.
  for (const [x, z] of [
    [-0.0016, 0.0012],
    [0.0016, 0.0012],
    [-0.0012, 0.0042],
    [0.0012, 0.0042],
    [-0.0014, 0.0078],
    [0.0014, 0.0078],
  ])
    add("ball", x, 0.0049, z, 0.0008, 0.0005, 0.0008, 0xf4efe4, "white");
  // Antennae with clubbed tips.
  for (const s of [-1, 1]) {
    line(s * 0.0008, 0.0035, 0.009, s * 0.0045, 0.006, 0.021, 0.00035, black);
    add("ball", s * 0.0045, 0.006, 0.021, 0.001, 0.001, 0.0018, black, "white");
    // Four walking legs; the front pair is folded up.
    for (const z of [-0.001, 0.003]) {
      line(s * 0.0015, 0.001, z, s * 0.005, 0.0009, z - 0.002, 0.0003, black);
      line(
        s * 0.005,
        0.0009,
        z - 0.002,
        s * 0.0062,
        -0.0016,
        z - 0.003,
        0.00025,
        black,
      );
    }
  }
}
function wing(s, tag) {
  // Lying flat from the hinge out to s*span, head end forward.
  const x = s * span * 0.5;
  const z = -0.0045;
  const left = s < 0;
  plane(
    x,
    0.0026,
    z,
    span,
    span,
    0xffffff,
    left ? "duetMonarchTop" : "duetMonarchTopM",
    pi,
    -pi / 2,
  );
  plane(
    x,
    0.0022,
    z,
    span,
    span,
    0xe9dcc4,
    left ? "duetMonarchUnderM" : "duetMonarchUnder",
    0,
    pi / 2,
  );
  if (tag) {
    // On the hindwing, top and bottom, just behind the forewing.
    plane(
      s * 0.0145,
      0.00275,
      -0.011,
      0.0042,
      0.0042,
      0xffffff,
      "duetMonarchTag",
      pi,
      -pi / 2,
    );
    plane(
      s * 0.0145,
      0.00205,
      -0.011,
      0.0042,
      0.0042,
      0xf0ece0,
      "duetMonarchTag",
      0,
      pi / 2,
    );
  }
}

export function monarch() {
  art();
  const state = { go: false, start: -1, last: -1 };
  const B = new T.Matrix4(),
    E = new T.Euler(),
    W = new T.Matrix4();
  const flight = 11;
  let theta = 0,
    pos = new T.Vector3(),
    heading = restHeading,
    pitch = 0,
    roll = 0;

  // Out over the sidewalk and back: a lap that leaves the ledge, climbs
  // past the sign, swings round towards the curb and drops in again.
  const lap = (s) => {
    const a = sin(pi * s);
    return new T.Vector3(
      1.05 * a * (1 - 0.25 * sin(2 * pi * s)),
      1.25 * a ** 0.8 + 0.18 * sin(3 * pi * s) * a,
      -0.75 * sin(2 * pi * s) - 0.25 * a,
    );
  };

  function think(time) {
    if (time === state.last) return;
    state.last = time;
    if (state.go && state.start < 0) state.start = time;
    const u = state.start < 0 ? -1 : (time - state.start) / flight;
    if (u >= 1) {
      state.go = false;
      state.start = -1;
    }
    if (u < 0 || u >= 1) {
      // Basking. Every eleven seconds or so the wings come slowly up over
      // the back and go down again.
      const k = ((time + 3) % 11) / 11;
      const bump = smooth(0.0, 0.12, k) * (1 - smooth(0.2, 0.34, k));
      theta = 0.09 + 1.42 * bump + 0.02 * sin(time * 0.7);
      pos.set(0, 0, 0);
      heading = restHeading + 0.12 * sin(time * 0.11);
      pitch = 0;
      roll = 0;
    } else if (u < 0.1) {
      // Shivering to warm up before it goes.
      theta = 0.5 + 0.35 * sin(time * 70);
      pos.set(0, 0, 0);
    } else {
      const s = smooth(0.1, 1, u);
      const p = lap(s),
        q = lap(min(1, s + 0.01));
      const v = q.clone().sub(p);
      if (v.lengthSq() > 1e-10) {
        heading = atan2(v.x, v.z);
        pitch = -atan2(v.y, hypot(v.x, v.z)) * 0.5;
      }
      // The last stretch it floats in on spread wings and turns its back to
      // the sun again.
      const land = smooth(0.86, 1, u);
      const flap = 0.85 * sin(time * 33) * (0.55 + 0.45 * sin(time * 1.9));
      theta = (0.35 + flap) * (1 - land) + 0.12 * land;
      const turn = atan2(
        sin(restHeading - heading),
        cos(restHeading - heading),
      );
      heading += turn * land;
      pitch *= 1 - land;
      roll = -0.3 * sin(2 * pi * s) * (1 - land);
      pos.copy(p);
      pos.y += 0.04 * sin(time * 5.3) * (1 - land) * (1 - exp(-6 * s));
    }
    B.makeRotationFromEuler(E.set(pitch, heading, roll, "YXZ")).setPosition(
      pos,
    );
  }

  const R = 26;
  group(rest.x, rest.y, rest.z, 0, () => {
    const pose = (s) => (mat, time) => {
      think(time);
      mat.copy(B);
      if (s) mat.multiply(W.makeRotationZ(s * theta));
      return false;
    };
    animateParts(0, 0, 0, pose(0), body, R);
    animateParts(0, 0, 0, pose(-1), () => wing(-1, true), R);
    animateParts(0, 0, 0, pose(1), () => wing(1, false), R);
  });

  let seen = false;
  touch(
    rest.x,
    rest.y + 0.01,
    rest.z,
    0.06,
    1.4,
    () => "Shade the monarch with your hand",
    (audio) => {
      if (state.go) return;
      state.go = true;
      audio?.toy?.("wind");
      if (!seen) {
        seen = true;
        worked.listen?.("egg", {
          id: "monarch",
          name: "Late for Mexico",
          line: "Shaded a monarch basking on Side B’s ledge. It took one lap of the sidewalk and came straight back to the warm brass. There’s a tag on its hindwing: MW 4417. Someone up north is waiting to hear where it got to.",
        });
      }
    },
    () => !state.go,
  );
}
