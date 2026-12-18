// Two cicada shells on the bark of the plane tree outside 51. In July the
// nymphs came up out of the pit after seventeen years or four or one, no
// one on the block knows which, climbed the trunk in the dark and split
// down the back, and all August the street rang with them. The cicadas
// are long gone. Their shells are still here at the end of October,
// amber and hollow, hooked on by the big digging forelegs: one at about
// shoulder height, split clean along the back with the white breathing
// threads hanging out of the slit, and one lower down that has lost its
// head and a leg to the rain. The high one shivers in the gusts.
// Lift it off and it comes away light as nothing, turns in the hand,
// crackles, and goes back exactly where it was.
import * as T from "three";
import { add, line, group, animateParts, pi } from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { beds } from "./garden-height.js";
import { variation } from "./street-trees.js";

const { sin, cos, min, max, atan2, hypot, round } = Math;

// ---- The trunk, exactly as street.js turns the lathe and street-trees.js
// sizes and spins it. The tree group is scaled by the bed's size too.
const profile = [
  [0.334, 0.0],
  [0.303, 0.045],
  [0.293, 0.093],
  [0.29, 0.183],
  [0.232, 0.403],
  [0.203, 0.932],
  [0.202, 1.481],
  [0.215, 1.97],
  [0.161, 2.41],
  [0.15, 2.73],
  [0, 2.81],
];
const tree = 7; // the pit at (10.6, -17.1), outside 51
const [bx, bz, scale] = beds[tree];
const grown = variation(16283 + tree * 7634);
const spin = grown(-pi, pi),
  height = grown(0.946, 1.077); // east side: no lift

// The lathe vertex at segment k (of 19) on profile row i, in the trunk's
// own frame before it is sized and spun.
function vertex(k, i) {
  const a = (k / 19) * 2 * pi,
    [r, y] = profile[i];
  const m = 1 + 0.079 * cos(a * 7 + y * 0.86) + 0.057 * sin(a * 4 - y * 1.75);
  return [
    r * m * sin(a) + 0.055 * sin(y * 1.9),
    y,
    r * m * cos(a) - 0.067 * sin(y * 1.1),
  ];
}
// A point on the bark at lathe vertex column k and world height y, as the
// mesh has it: straight between profile rows, so it lies on the faces.
// Returns the world point and the outward yaw (facing away from the axis).
function onBark(k, y) {
  const Y = y / (scale * height);
  let i = 0;
  while (i < profile.length - 2 && profile[i + 1][1] < Y) i++;
  const t = min(
    1,
    max(0, (Y - profile[i][1]) / (profile[i + 1][1] - profile[i][1])),
  );
  const p = vertex(k, i),
    q = vertex(k, i + 1);
  const lx = p[0] + (q[0] - p[0]) * t,
    lz = p[2] + (q[2] - p[2]) * t;
  // The axis drifts with the same bend.
  const cx =
      0.055 * sin(profile[i][1] * 1.9) * (1 - t) +
      0.055 * sin(profile[i + 1][1] * 1.9) * t,
    cz =
      -0.067 * sin(profile[i][1] * 1.1) * (1 - t) -
      0.067 * sin(profile[i + 1][1] * 1.1) * t;
  const c = cos(spin),
    s = sin(spin);
  const wx = bx + scale * (lx * c + lz * s),
    wz = bz + scale * (-lx * s + lz * c);
  const ax = bx + scale * (cx * c + cz * s),
    az = bz + scale * (-cx * s + cz * c);
  return { x: wx, y, z: wz, yaw: atan2(wx - ax, wz - az) };
}
// The column of vertices that faces the sidewalk and the doors of 51 (+x),
// a little turned toward the north so it catches the light.
const column = (offset) => {
  const k = round(((pi / 2 - spin + offset) / (2 * pi)) * 19);
  return ((k % 19) + 19) % 19;
};

// ---- The shell -----------------------------------------------------------
// Built facing out of the bark: +y up the trunk, +z away from it (its back),
// -z the bark its legs hook into. The body is about three centimetres.
const amber = 0xb57a33,
  band = 0x7c4a1b,
  leg = 0x8d5726,
  eyes = 0x5b3517,
  thread = 0xf1ede2;

function legs(sx, broken) {
  // The digging forelegs, thick, reaching up and hooking the bark.
  line(
    sx * 0.0048,
    0.0062,
    0.0036,
    sx * 0.0092,
    0.0118,
    0.0018,
    0.0011,
    leg,
    "pole",
    "white",
  );
  line(
    sx * 0.0092,
    0.0118,
    0.0018,
    sx * 0.0098,
    0.0158,
    0.0004,
    0.0008,
    leg,
    "pole",
    "white",
  );
  line(
    sx * 0.0098,
    0.0158,
    0.0004,
    sx * 0.0093,
    0.0176,
    -0.0003,
    0.00045,
    band,
    "pole",
    "white",
  );
  // The spine on the forelimb's underside, the cicada's pick.
  line(
    sx * 0.0094,
    0.0128,
    0.0016,
    sx * 0.0106,
    0.0132,
    0.0006,
    0.0004,
    band,
    "pole",
    "white",
  );
  if (broken) return;
  // The middle and hind legs, thin, braced down and out.
  line(
    sx * 0.0048,
    0.0003,
    0.0036,
    sx * 0.0108,
    -0.0035,
    0.0014,
    0.0006,
    leg,
    "pole",
    "white",
  );
  line(
    sx * 0.0108,
    -0.0035,
    0.0014,
    sx * 0.0118,
    -0.0078,
    0.0002,
    0.00045,
    leg,
    "pole",
    "white",
  );
  line(
    sx * 0.0042,
    -0.0032,
    0.0034,
    sx * 0.0098,
    -0.0118,
    0.0013,
    0.0006,
    leg,
    "pole",
    "white",
  );
  line(
    sx * 0.0098,
    -0.0118,
    0.0013,
    sx * 0.0088,
    -0.0172,
    0.0002,
    0.00045,
    leg,
    "pole",
    "white",
  );
}

function shell(broken) {
  // The abdomen, ringed, its tip toward the ground.
  add("ball", 0, -0.0085, 0.0048, 0.0108, 0.0175, 0.0088, amber, "white");
  for (let j = 0; j < 5; j++) {
    const y = -0.0025 - 0.0029 * j,
      w = 0.0112 - 0.0008 * j * j * 0.45;
    add("ball", 0, y, 0.0049, w, 0.0013, 0.0091 - 0.0003 * j, band, "white");
  }
  // The thorax, humped, with the wing pads folded at its sides.
  add("ball", 0, 0.0038, 0.0057, 0.0118, 0.0102, 0.0094, amber, "white");
  for (const sx of [-1, 1]) {
    add(
      "ball",
      sx * 0.0052,
      0.0002,
      0.0072,
      0.0038,
      0.0078,
      0.0026,
      band,
      "white",
      0,
      0,
      sx * 0.32,
    );
    legs(sx, broken && sx > 0);
  }
  if (!broken) {
    // The head, the bulging eyes and the stubs of antennae.
    add("ball", 0, 0.0112, 0.0054, 0.0094, 0.0058, 0.0074, amber, "white");
    for (const sx of [-1, 1]) {
      add(
        "ball",
        sx * 0.0044,
        0.0118,
        0.0062,
        0.0027,
        0.0027,
        0.0027,
        eyes,
        "white",
      );
      line(
        sx * 0.0018,
        0.0136,
        0.0074,
        sx * 0.0034,
        0.0156,
        0.0066,
        0.0002,
        leg,
        "pole",
        "white",
      );
    }
  } else {
    // Rain took the head; the hollow shows dark where it was.
    add("ball", 0, 0.0082, 0.0056, 0.0078, 0.0022, 0.0062, 0x2b1a0b, "white");
  }
  // The split down the back where the adult climbed out: the dark slit,
  // its edges curled up, and the white tracheal threads hanging out.
  add("box", 0, 0.0042, 0.0103, 0.0019, 0.0098, 0.0012, 0x24170b, "white");
  for (const sx of [-1, 1])
    add(
      "box",
      sx * 0.0015,
      0.0042,
      0.0106,
      0.0008,
      0.0094,
      0.0011,
      amber,
      "white",
      0,
      0,
      sx * -0.5,
    );
  line(
    -0.0003,
    0.0016,
    0.0104,
    0.0004,
    -0.0018,
    0.0122,
    0.00028,
    thread,
    "pole",
    "white",
  );
  line(
    0.0004,
    -0.0018,
    0.0122,
    0.0012,
    -0.0048,
    0.0114,
    0.00024,
    thread,
    "pole",
    "white",
  );
  line(
    0.0004,
    0.0024,
    0.0105,
    -0.0012,
    -0.0006,
    0.0128,
    0.00024,
    thread,
    "pole",
    "white",
  );
  line(
    -0.0012,
    -0.0006,
    0.0128,
    -0.0009,
    -0.0036,
    0.0121,
    0.0002,
    thread,
    "pole",
    "white",
  );
}

export function cicadaShell() {
  // The whole one at about shoulder height, the broken one lower and a
  // couple of columns round.
  const high = onBark(column(0.33), 1.27),
    low = onBark(column(-0.33), 0.74);

  // How the high one moves: a shiver in gusts, hinged at the claws, and
  // when lifted, out into the air, turned over in the hand and set back.
  const state = { lift: -1, seen: false };
  const gust = (t) => {
    const g = sin((2 * pi * t) / 23 + 0.6 * sin((2 * pi * t) / 61));
    return max(0, g) ** 5;
  };
  const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
  const hinge = 0.017,
    r = new T.Matrix4(),
    tr = new T.Matrix4(),
    e = new T.Euler();
  let clock = 0;

  group(high.x, high.y, high.z, high.yaw, () => {
    animateParts(
      0,
      0,
      0,
      (m, time) => {
        clock = time;
        // Held: up and out over 1 s, turned for 2.4 s, back over 1.2 s.
        let k = 0,
          turn = 0;
        if (state.lift >= 0) {
          const u = time - state.lift;
          if (u > 4.6) state.lift = -1;
          else {
            k = u < 1 ? ease(u) : u < 3.4 ? 1 : 1 - ease((u - 3.4) / 1.2);
            turn = u < 1 ? 0 : u < 3.4 ? sin(((u - 1) / 2.4) * pi) : 0;
          }
        }
        const shiver = (0.06 * gust(time) + 0.008) * sin(time * 23) * (1 - k);
        // Shiver: a small rock about the claws.
        tr.makeTranslation(0, hinge, 0);
        m.copy(tr).multiply(r.makeRotationX(shiver));
        m.multiply(tr.makeTranslation(0, -hinge, 0));
        if (k > 0) {
          e.set(-0.25 * k + 0.5 * turn, 0.9 * turn, 0.35 * turn, "YXZ");
          r.makeRotationFromEuler(e).setPosition(0.01 * k, 0.015 * k, 0.07 * k);
          m.premultiply(r);
        }
        return false;
      },
      () => shell(false),
      5,
    );
  });
  group(low.x, low.y, low.z, low.yaw, () => shell(true), 1, 0, 0.12);

  const hand = touch(
    high.x + 0.008 * sin(high.yaw),
    high.y,
    high.z + 0.008 * cos(high.yaw),
    0.02,
    0.5,
    () => "Lift the cicada shell off the bark",
    (audio) => {
      state.lift = clock;
      audio?.toy?.("wind");
      if (!state.seen) {
        state.seen = true;
        worked.listen?.("egg", {
          id: "cicada-shell",
          name: "All August",
          line: "Lifted an empty cicada shell off the plane tree outside 51, split down the back, light as paper. All August the street rang with the one that climbed out of it.",
        });
      }
    },
    () => state.lift < 0,
  );
  return hand;
}
