// A praying mantis on the street-cleaning sign pole at the curb. It is the end
// of October and she is a big Chinese mantis gone half to straw colour,
// clinging head-up to the green post at eye height, rocking a little in
// the wind the way mantises do to pass for a leaf. A hand's breadth
// below her is the frothy tan egg case she laid on the pole last week.
// She watches people go by: walk past and the triangular head turns on
// its thin neck to follow you, the dark false pupils in her eyes always
// looking straight back. Reach out and she raises her folded forelegs,
// cocks her head, and lowers them again.
import * as T from "three";
import { add, line, group, animateParts, eye, pi } from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";

const { sin, cos, min, max, hypot, atan2, exp } = Math;

// The regulation sign pole (street-furniture.js: regulations(10.274,
// -1.749, 1, false)), radius 0.041. Our frame is turned so that local +z
// points out of the pole towards the sidewalk and the houses (world +x),
// on the side under the sign face that people stop to read.
const post = { x: 10.274, z: -1.749, r: 0.041 };
const yaw = pi / 2;
const body = 0x8c9353,
  straw = 0xb3a46b,
  leaf = 0x6d8a3c,
  joint = 0x6f6a3f,
  eyeTint = 0xcfc883,
  pupil = 0x15140f,
  froth = 0xc7ad86,
  seam = 0x8f7655;

const R = post.r;
const head = new T.Vector3(0, 1.458, 0.057);
const shoulder = new T.Vector3(0, 1.448, 0.058);

const state = { last: null, a: 0, e: 0.35, raise: 0, poke: -100 };
const swayOf = (t) =>
  0.045 * sin(t * 1.63) * (0.55 + 0.45 * sin(t * 0.31 + 1.2)) +
  0.012 * sin(t * 4.1);

// Where the visitor's eye is, in the pole's frame.
function toLocal(v) {
  return new T.Vector3(post.z - v.z, v.y, v.x - post.x);
}
const look = new T.Matrix4(),
  roll = new T.Matrix4(),
  turn = new T.Matrix4(),
  there = new T.Matrix4(),
  back = new T.Matrix4(),
  dir = new T.Vector3(),
  zero = new T.Vector3(),
  up = new T.Vector3(0, 1, 0);

// Sway about the pole axis, carried into a pivot frame centred on p.
function swayAbout(m, p, s) {
  back.makeTranslation(-p.x, -p.y, -p.z);
  turn.makeRotationY(s);
  there.makeTranslation(p.x, p.y, p.z);
  return m.copy(back).multiply(turn).multiply(there);
}

// Ease the head towards the visitor once per frame, whichever pose runs.
function think(t) {
  if (state.last === t) return;
  const dt = state.last === null ? 0 : min(0.1, max(0, t - state.last));
  state.last = t;
  const v = toLocal(eye.position).sub(head);
  const near = v.length() < 3.2;
  let a = 0,
    e = 0.35;
  if (near) {
    a = max(-1.25, min(1.25, atan2(v.x, v.z)));
    e = max(-0.85, min(0.95, atan2(v.y, hypot(v.x, v.z))));
  }
  const k = 1 - exp(-dt * (near ? 3.2 : 1.1));
  state.a += (a - state.a) * k;
  state.e += (e - state.e) * k;
  const since = t - state.poke;
  const goal = since >= 0 && since < 3.4 ? 1 : 0;
  state.raise += (goal - state.raise) * (1 - exp(-dt * (goal ? 5 : 1.6)));
}

function leg(a, b, c, r) {
  line(a[0], a[1], a[2], b[0], b[1], b[2], r, joint, "twig");
  line(b[0], b[1], b[2], c[0], c[1], c[2], r * 0.8, joint, "twig");
}

function eggCase() {
  // The ootheca: a bun of hardened froth, a pale seam down its middle
  // where the hatchlings will come out in May.
  const y = 1.08,
    phi = 0.5,
    z = R + 0.008;
  group(0, 0, 0, phi, () => {
    add("ball", 0, y, z, 0.024, 0.036, 0.017, froth, "white");
    add("ball", 0, y + 0.004, z + 0.006, 0.006, 0.028, 0.006, seam, "white");
    for (let k = -3; k <= 3; k++)
      add(
        "ball",
        0.0065,
        y + k * 0.0045,
        z + 0.0035,
        0.005,
        0.0042,
        0.004,
        0xd6bf98,
        "white",
      );
    for (let k = -3; k <= 3; k++)
      add(
        "ball",
        -0.0065,
        y + k * 0.0045,
        z + 0.0035,
        0.005,
        0.0042,
        0.004,
        0xd6bf98,
        "white",
      );
  });
}

export function mantis() {
  group(post.x, 0, post.z, yaw, () => {
    eggCase();

    // Abdomen, wings and the six legs that grip the pole sway together
    // about the pole's axis.
    animateParts(
      0,
      0,
      0,
      (m, t) => {
        think(t);
        m.makeRotationY(swayOf(t));
      },
      () => {
        // Swollen with eggs no longer, but still broad.
        add("ball", 0, 1.385, 0.052, 0.015, 0.052, 0.012, body, "white");
        add("ball", 0, 1.36, 0.051, 0.01, 0.014, 0.008, body, "white");
        // Folded wings lie flat over the abdomen, a green rim on the
        // forewing's leading edge.
        add(
          "box",
          0,
          1.392,
          0.0585,
          0.0125,
          0.054,
          0.0016,
          straw,
          "white",
          0.03,
        );
        add(
          "box",
          0.0058,
          1.392,
          0.0588,
          0.0022,
          0.052,
          0.0018,
          leaf,
          "white",
          0.03,
        );
        add("ball", 0, 1.419, 0.054, 0.01, 0.022, 0.009, body, "white");
        // The long prothorax, her neck.
        line(0, 1.426, 0.054, 0, 1.455, 0.056, 0.0021, body, "pole");
        for (const s of [-1, 1]) {
          // Middle legs reach up and round the pole, hind legs down.
          const fm = 0.75,
            fh = 0.86;
          leg(
            [s * 0.004, 1.421, 0.051],
            [s * 0.021, 1.428, 0.058],
            [s * R * sin(fm), 1.437, R * cos(fm)],
            0.0009,
          );
          leg(
            [s * 0.004, 1.412, 0.05],
            [s * 0.023, 1.394, 0.057],
            [s * R * sin(fh), 1.368, R * cos(fh)],
            0.0009,
          );
        }
      },
      9,
    );

    // The raptorial forelegs, folded as if in prayer. They lift on a touch.
    animateParts(
      shoulder.x,
      shoulder.y,
      shoulder.z,
      (m, t) => {
        think(t);
        const r = state.raise;
        swayAbout(m, shoulder, swayOf(t));
        m.multiply(roll.makeRotationX(-0.95 * r + 0.06 * sin(t * 0.9)));
      },
      () => {
        for (const s of [-1, 1]) {
          const c = [s * 0.006, 1.436, 0.064],
            f = [s * 0.0065, 1.453, 0.072],
            tb = [s * 0.0055, 1.439, 0.0685];
          line(s * 0.002, 1.448, 0.058, ...c, 0.0016, body, "twig");
          line(...c, ...f, 0.0019, body, "twig");
          line(...f, ...tb, 0.0011, joint, "twig");
          // The black-ringed spot inside the coxa she flashes when she rears.
          add(
            "ball",
            s * 0.0045,
            1.441,
            0.0615,
            0.0022,
            0.0028,
            0.0018,
            pupil,
            "white",
          );
        }
      },
      9,
    );

    // The head, turning on its neck to keep the visitor in view.
    animateParts(
      head.x,
      head.y,
      head.z,
      (m, t) => {
        think(t);
        dir.set(
          sin(state.a) * cos(state.e),
          sin(state.e),
          cos(state.a) * cos(state.e),
        );
        swayAbout(m, head, swayOf(t));
        look.lookAt(dir, zero, up);
        const cock = 0.32 * state.raise + 0.08 * sin(t * 0.53);
        m.multiply(look).multiply(roll.makeRotationZ(cock));
      },
      () => {
        const [x, y, z] = [head.x, head.y, head.z];
        // A wide triangle of a face, compound eyes at the corners.
        add(
          "ball",
          x,
          y - 0.0005,
          z + 0.0015,
          0.011,
          0.008,
          0.006,
          body,
          "white",
        );
        add(
          "ball",
          x,
          y - 0.0045,
          z + 0.0025,
          0.0045,
          0.005,
          0.0035,
          straw,
          "white",
        );
        for (const s of [-1, 1]) {
          add(
            "ball",
            x + s * 0.0056,
            y + 0.0014,
            z + 0.0016,
            0.0048,
            0.0052,
            0.0046,
            eyeTint,
            "white",
          );
          // The false pupil, which always seems to look straight at you.
          add(
            "ball",
            x + s * 0.0058,
            y + 0.0014,
            z + 0.0038,
            0.0014,
            0.0016,
            0.0008,
            pupil,
            "white",
          );
          line(
            x + s * 0.0015,
            y + 0.003,
            z + 0.003,
            x + s * 0.011,
            y + 0.033,
            z + 0.012,
            0.00028,
            joint,
            "pole",
          );
        }
      },
      9,
    );
  });

  const hand = touch(
    post.x + R + 0.014,
    1.43,
    post.z,
    0.04,
    1.0,
    () => "Look closer at the mantis",
    (audio) => {
      state.poke = state.last ?? 0;
      audio?.toy?.("whirr", [[86, 0.2]], 0.18);
      if (!state.seen) {
        state.seen = true;
        worked.listen?.("egg", {
          id: "mantis",
          name: "She is watching",
          line: "A praying mantis on the parking sign pole turned her head to watch me go by and raised her forelegs when I came close. The tan bun below her on the pole is her egg case. In May a hundred mantises the size of eyelashes will come out of it.",
        });
      }
    },
    () => state.raise < 0.2,
  );
  return hand;
}
