// A pine cone bird feeder in the tree outside 44. Room 104 at P.S. 3 made
// them on the last Friday before the clocks went back: a pine cone from the
// park, a plastic knife of peanut butter, a paper plate of seed to roll it
// in, and a loop of red yarn. Each child took one home to hang. This one
// went up on the low limb over the curb, as high as a father could reach,
// with the class's laminated tag still on it. A black-capped chickadee has
// found it. Every so often she drops in, hangs upside down off the bottom
// of the cone to pick out a seed, and carries it to the next limb to hold
// under her toes and hammer open. Then she's back. Hold a seed up and, if
// you keep still, she'll take it off your hand.
import * as T from "three";
import {
  add,
  line,
  plane,
  canvas,
  group,
  shapes,
  animateParts,
  eye,
  pi,
} from "./render.js";
import { lens } from "./lens.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";
import { gardenHeight } from "./garden-height.js";
import { swing } from "./washline.js";
import { lampPower } from "./moment.js";

const { sin, cos, min, max, hypot, atan2 } = Math;

// The tree pit at (1.06, 12.35). Its third scaffold limb leans out over the
// sidewalk; the yarn is knotted round it about 2.9 m up.
const bed = { x: 1.06, z: 12.35 };
// Limb axis and the knot, in the bed's frame (worked out from street-trees.js).
const limbDir = new T.Vector3(-0.371, 0.55, -0.198).normalize();
const knot = new T.Vector3(-0.387, 2.933, -0.134);
const limbR = 0.066;
// Where the yarn hangs from: the underside of the limb at the knot.
const under = new T.Vector3(0, -1, 0)
  .addScaledVector(limbDir, limbDir.y)
  .normalize();
const hang = knot.clone().addScaledVector(under, limbR + 0.002);
const yarnLen = 0.4,
  coneLen = 0.1;
// Her anvil: the top of the first scaffold limb, half a metre away.
const anvil = new T.Vector3(-0.127, 2.903, 0.23);
// Where she waits between visits, out of sight up in the crown.
const away = [
  new T.Vector3(-1.6, 4.6, 1.6),
  new T.Vector3(1.2, 4.9, -1.4),
  new T.Vector3(-1.2, 4.4, -2.2),
];

const grey = 0x8a8d88,
  greyDark = 0x5d605c,
  edge = 0xc9cbc6,
  black = 0x141312,
  white = 0xf3f1ea,
  buff = 0xe5dcc6,
  flank = 0xd6b386,
  leg = 0x3c3d40;
const yarn = 0xc02a2c,
  pb = 0xb7834a,
  scale = 0x6a4a2c,
  scaleTip = 0x8a6239;

function shapesFor() {
  if (shapes.duetChickQuill) return;
  const quill = (shapes.duetChickQuill = new T.SphereGeometry(0.5, 8, 5));
  const p = quill.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const q = 0.87 + 0.56 * p.getZ(i);
    p.setXYZ(i, p.getX(i) * q, p.getY(i) * q, p.getZ(i));
  }
  quill.computeVertexNormals();
  shapes.duetChickBeak = new T.CylinderGeometry(0.05, 0.5, 1, 7);
}

const ell = (x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0) =>
  add("ball", x, y, z, w, h, d, c, "white", rx, ry, rz);
const quill = (x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0) =>
  add("duetChickQuill", x, y, z, w, h, d, c, "white", rx, ry, rz);

// ---- The bird: feet at the origin, beak toward +z, about 12 cm long -------
const neck = new T.Vector3(0, 0.05, 0.022);
function body() {
  ell(0, 0.033, -0.004, 0.046, 0.042, 0.07, grey, -0.35);
  ell(0, 0.026, 0.01, 0.04, 0.034, 0.05, buff, -0.5);
  for (const s of [-1, 1])
    ell(s * 0.013, 0.029, -0.004, 0.02, 0.026, 0.046, flank, -0.4);
  // The long tail, darker, with pale outer edges.
  quill(0, 0.029, -0.06, 0.016, 0.004, 0.066, greyDark, -0.22);
  for (const s of [-1, 1])
    quill(s * 0.007, 0.029, -0.058, 0.006, 0.0035, 0.06, edge, -0.22, s * 0.1);
}
function perchedParts() {
  for (const s of [-1, 1]) {
    ell(s * 0.018, 0.037, -0.01, 0.014, 0.026, 0.058, grey, -0.38, s * 0.1);
    // The white edges of the secondaries that make the wing look striped.
    for (let j = 0; j < 3; j++)
      quill(
        s * 0.0235,
        0.038 - j * 0.004,
        -0.004 - j * 0.009,
        0.004,
        0.003,
        0.03,
        edge,
        -0.38,
        s * 0.1,
      );
    quill(
      s * 0.014,
      0.031,
      -0.038,
      0.011,
      0.004,
      0.04,
      greyDark,
      -0.3,
      s * 0.13,
    );
    line(s * 0.008, 0.019, 0.004, s * 0.009, 0.001, 0.006, 0.0014, leg, "twig");
    for (const a of [-0.5, 0, 0.5])
      line(
        s * 0.009,
        0.001,
        0.006,
        s * 0.009 + 0.01 * sin(a),
        0.0007,
        0.006 + 0.01 * cos(a),
        0.0008,
        leg,
        "twig",
      );
    line(
      s * 0.009,
      0.001,
      0.006,
      s * 0.009,
      0.0007,
      -0.003,
      0.0008,
      leg,
      "twig",
    );
  }
}
function head() {
  // The black cap and bib with the white cheek between them.
  ell(0, 0.063, 0.024, 0.036, 0.034, 0.036, black);
  ell(0, 0.047, 0.034, 0.024, 0.02, 0.016, black, -0.3);
  for (const s of [-1, 1]) {
    ell(s * 0.0125, 0.058, 0.028, 0.016, 0.017, 0.024, white, -0.15);
    add(
      "ball",
      s * 0.0152,
      0.067,
      0.036,
      0.0016,
      0.0016,
      0.0016,
      0xffffff,
      "white",
      0,
      0,
      0,
      "glow",
    );
  }
  add(
    "duetChickBeak",
    0,
    0.061,
    0.046,
    0.007,
    0.011,
    0.0065,
    black,
    "white",
    pi / 2,
  );
}
function wings(up) {
  const a = up ? 0.8 : -0.6;
  for (const s of [-1, 1]) {
    ell(
      s * (0.014 + 0.034 * cos(a)),
      0.042 + 0.034 * sin(a),
      -0.004,
      0.068,
      0.005,
      0.04,
      grey,
      0,
      0,
      s * a,
    );
    quill(
      s * (0.014 + 0.066 * cos(a)),
      0.042 + 0.066 * sin(a),
      -0.01,
      0.03,
      0.004,
      0.038,
      greyDark,
      0,
      s * 0.3,
      s * a,
    );
  }
}

// ---- The cone, hanging from the origin, tip down ------------------------
const profile = (t) => 0.029 * sin(pi * (0.1 + 0.86 * t)) ** 0.75;
function cone() {
  const r = variation(55127);
  // The red yarn, doubled, and a granny knot under the stem.
  line(0.0015, 0, 0, 0.0008, -yarnLen, 0, 0.0013, yarn, "twig");
  line(-0.0015, 0, 0, -0.0008, -yarnLen, 0, 0.0013, yarn, "twig");
  add("ball", 0, -yarnLen + 0.003, 0, 0.007, 0.006, 0.007, yarn);
  const top = -yarnLen - 0.004;
  line(0, top + 0.004, 0, 0, top - 0.008, 0, 0.0035, scale, "twig");
  // Peanut butter packed in between the scales.
  ell(0, top - coneLen * 0.5, 0, 0.05, coneLen * 0.9, 0.05, pb);
  // Scales, laid in the cone's spiral, pointing down and out.
  const n = 64;
  for (let k = 0; k < n; k++) {
    const t = (k + 0.5) / n,
      a = k * 2.39996,
      R = profile(t),
      y = top - coneLen * t;
    const tilt = 0.55 + 0.6 * t;
    add(
      "ball",
      (R + 0.002) * sin(a),
      y,
      (R + 0.002) * cos(a),
      0.017 * (0.6 + R / 0.05),
      0.005,
      0.012,
      k % 3 ? scale : scaleTip,
      "white",
      tilt,
      a,
      0,
    );
  }
  // Seed rolled on: millet, red millet and black oil sunflower.
  for (let k = 0; k < 46; k++) {
    const t = r(0.08, 0.92),
      a = r(-pi, pi),
      R = profile(t) + 0.004,
      y = top - coneLen * t;
    const kind = r();
    if (kind < 0.3)
      add(
        "ball",
        R * sin(a),
        y,
        R * cos(a),
        0.0062,
        0.0032,
        0.0042,
        0x221e1c,
        "white",
        r(-1, 1),
        a,
        r(-1, 1),
      );
    else
      add(
        "ball",
        R * sin(a),
        y,
        R * cos(a),
        0.003,
        0.0028,
        0.003,
        kind < 0.65 ? 0xe2cf97 : 0xb4703b,
      );
  }
  // The class tag, laminated, on its own bit of yarn above the cone.
  // It hangs side-on to the curb, so it reads from the sidewalk and the street.
  line(0, -0.31, 0, 0, -0.322, 0.012, 0.0008, yarn, "twig");
  add("box", 0, -0.338, 0.034, 0.0016, 0.037, 0.056, 0xf4f1e8);
  plane(
    -0.0009,
    -0.338,
    0.034,
    0.056,
    0.037,
    0xffffff,
    "duetFeederTag",
    -pi / 2,
  );
  plane(0.0009, -0.338, 0.034, 0.056, 0.037, 0xffffff, "duetFeederTag", pi / 2);
}

function tag() {
  canvas("duetFeederTag", 336, 222, (c, w, h) => {
    c.fillStyle = "#f7f3e6";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#2f6fb0";
    c.lineWidth = 6;
    c.strokeRect(8, 8, w - 16, h - 16);
    c.fillStyle = "#1d2a44";
    c.textAlign = "center";
    c.font = 'bold 40px "Comic Sans MS", "Chalkboard", sans-serif';
    c.fillText("FOR THE BIRDS", w / 2, 62);
    c.font = '26px "Comic Sans MS", "Chalkboard", sans-serif';
    c.fillText("Room 104  ·  P.S. 3", w / 2, 104);
    c.fillStyle = "#b1322a";
    c.font = '24px "Comic Sans MS", "Chalkboard", sans-serif';
    c.fillText("made by DARIEL, age 6", w / 2, 146);
    c.fillStyle = "#5a5a5a";
    c.font = "italic 19px sans-serif";
    c.fillText("(it is peanut butter. not for people)", w / 2, 186);
    // A crayon sun in the corner, and a bird that is mostly a circle.
    c.fillStyle = "#f2b51c";
    c.beginPath();
    c.arc(38, 40, 14, 0, 2 * pi);
    c.fill();
    c.fillStyle = "#222";
    c.beginPath();
    c.arc(298, 182, 12, 0, 2 * pi);
    c.fill();
  });
}

export function birdFeeder() {
  shapesFor();
  tag();
  const r = variation(31337);
  const feeder = { ax: 0, az: 0, vx: 0, vz: 0 };
  const bird = {
    mode: "away",
    at: 0,
    next: 8,
    pos: away[0].clone(),
    yaw: 0,
    flight: 0,
    flap: false,
    from: new T.Vector3(),
    to: new T.Vector3(),
    goal: "cone",
    slot: 0,
    visits: 0,
    seed: false,
    peck: 0,
    hand: new T.Vector3(),
    handYaw: 0,
    headYaw: 0,
    headTilt: 0,
    headNext: 0,
    last: -1,
    seen: false,
  };
  const B = new T.Matrix4(),
    P = new T.Matrix4(),
    E = new T.Euler(),
    Q = new T.Matrix4(),
    tmp = new T.Matrix4(),
    v = new T.Vector3(),
    w = new T.Vector3(),
    one = new T.Vector3(1, 1, 1),
    tiny = new T.Vector3(1e-4, 1e-4, 1e-4);

  // Two ways to hold on: upside down under the tip, or flat to the side.
  const slots = [
    {
      at: new T.Vector3(0, -yarnLen - 0.004 - coneLen, 0),
      yaw: 0.6,
      pitch: -0.75,
      roll: pi,
    },
    {
      at: new T.Vector3(0, -yarnLen - 0.05, 0),
      yaw: -1.2,
      pitch: -pi / 2,
      roll: 0,
      side: true,
    },
    {
      at: new T.Vector3(0, -yarnLen - 0.065, 0),
      yaw: 2.2,
      pitch: -pi / 2,
      roll: 0,
      side: true,
    },
  ];
  // The cone's frame in the bed's frame, swung.
  function coneFrame(m) {
    E.set(feeder.ax, 0, feeder.az, "YXZ");
    return m.makeRotationFromEuler(E).setPosition(hang);
  }
  function slotMatrix(m, s) {
    coneFrame(m);
    const at = v.copy(s.at);
    if (s.side) {
      // Feet on the scales, belly to the cone.
      const R = profile(0.5) + 0.006;
      at.x -= R * sin(s.yaw);
      at.z -= R * cos(s.yaw);
    }
    E.set(s.pitch, s.yaw, s.roll, "YXZ");
    tmp.makeRotationFromEuler(E).setPosition(at);
    return m.multiply(tmp);
  }
  function worldOfSlot(s, out) {
    return out.setFromMatrixPosition(slotMatrix(Q, s));
  }
  function fly(time, to, goal) {
    bird.mode = "fly";
    bird.at = time;
    bird.from.copy(bird.pos);
    bird.to.copy(to);
    bird.goal = goal;
    bird.flight = 1;
  }
  function kick(strength) {
    const a = r(-pi, pi);
    feeder.vx += strength * cos(a);
    feeder.vz += strength * sin(a);
  }

  function think(time) {
    if (time === bird.last) return;
    const dt = bird.last < 0 ? 0 : min(0.05, max(0, time - bird.last));
    bird.last = time;

    // The cone on its yarn: a pendulum pushed about by the street's gusts.
    const k = 9.8 / (yarnLen + coneLen * 0.5),
      gz = 0.5 * swing(time),
      gx = 0.3 * swing(time + 11.3);
    for (let n = 0; n < 2; n++) {
      const h = dt / 2;
      feeder.vz += (-k * (feeder.az - gz) - 1.1 * feeder.vz) * h;
      feeder.vx += (-k * (feeder.ax - gx) - 1.1 * feeder.vx) * h;
      feeder.az += feeder.vz * h;
      feeder.ax += feeder.vx * h;
    }

    const dusk = lampPower.value > 0.5;
    const big = lens.height > 0.6;
    const here = v.set(bird.pos.x + bed.x, bird.pos.y, bird.pos.z + bed.z);
    const near = hypot(
      eye.position.x - here.x,
      eye.position.y - here.y,
      eye.position.z - here.z,
    );

    if (bird.mode === "away" && !dusk && time > bird.next) {
      bird.slot = Math.floor(r(0, slots.length));
      fly(time, worldOfSlot(slots[bird.slot], w), "cone");
    }
    if (bird.mode === "fly") {
      const d = bird.from.distanceTo(bird.to),
        dur = 0.35 + 0.55 * min(1, d / 2.5),
        u = min(1, (time - bird.at) / dur),
        e = u * u * (3 - 2 * u);
      // Chickadees bound along: a dip and a rise between wingbeats.
      if (bird.goal === "cone") worldOfSlot(slots[bird.slot], bird.to);
      const p = w.lerpVectors(bird.from, bird.to, e);
      p.y += -0.12 * sin(pi * u) * min(1, d) + 0.025 * sin(u * 18);
      const dx = p.x - bird.pos.x,
        dz = p.z - bird.pos.z;
      if (dx * dx + dz * dz > 1e-8) bird.yaw = atan2(dx, dz);
      bird.pos.copy(p);
      bird.flap = (time * 26) % 2 < 1 || sin(u * 18) > 0.4;
      if (u >= 1) {
        bird.flight = 0;
        bird.at = time;
        if (bird.goal === "cone") {
          bird.mode = "cling";
          bird.next = time + r(2.2, 4.6);
          kick(0.9);
        } else if (bird.goal === "anvil") {
          bird.mode = "hammer";
          bird.yaw = -pi / 2 + r(-0.4, 0.4);
          bird.next = time + r(2.2, 3.6);
        } else if (bird.goal === "hand") {
          bird.mode = "hand";
          bird.next = time + 2.6;
        } else {
          bird.mode = "away";
          bird.next = time + r(16, 42);
        }
      }
    }
    // Frightened off the cone by a big face pushed right up to her.
    if (
      (bird.mode === "cling" || bird.mode === "hammer") &&
      big &&
      near < 0.45
    ) {
      bird.seed = false;
      fly(time, away[Math.floor(r(0, away.length))], "away");
    }
    if (bird.mode === "cling") {
      worldOfSlot(slots[bird.slot], bird.pos);
      bird.peck = max(0, sin((time - bird.at) * 11)) ** 3;
      if (time > bird.next) {
        bird.seed = true;
        bird.visits++;
        kick(0.6);
        fly(time, anvil, "anvil");
      }
    }
    if (bird.mode === "hammer") {
      // Seed under her toes, beak brought down on it, tap tap tap.
      bird.pos.copy(anvil);
      const u = time - bird.at;
      bird.peck = u > 0.5 ? max(0, sin(u * 17)) ** 2 : 0;
      if (time > bird.next) {
        bird.seed = false;
        if (bird.visits % 3 && !dusk) {
          bird.slot = Math.floor(r(0, slots.length));
          fly(time, worldOfSlot(slots[bird.slot], w), "cone");
        } else fly(time, away[Math.floor(r(0, away.length))], "away");
      }
    }
    if (bird.mode === "hand") {
      bird.pos.copy(bird.hand);
      bird.yaw = bird.handYaw;
      bird.peck = 0;
      if (time > bird.next) {
        bird.seed = true;
        bird.visits++;
        fly(time, anvil, "anvil");
      }
    }
    // She looks about in little jerks.
    if (time > bird.headNext) {
      bird.headYaw = r(-0.8, 0.8);
      bird.headTilt = r(-0.4, 0.4);
      bird.headNext = time + r(0.3, 0.9);
    }

    if (bird.mode === "cling") slotMatrix(B, slots[bird.slot]);
    else
      B.makeRotationFromEuler(
        E.set(bird.flight ? 0.35 : 0, bird.yaw, 0, "YXZ"),
      ).setPosition(bird.pos);
    if (bird.mode === "away") B.scale(tiny);
  }
  const about = (m, p, rot) =>
    m
      .multiply(tmp.makeTranslation(p.x, p.y, p.z))
      .multiply(rot)
      .multiply(tmp.makeTranslation(-p.x, -p.y, -p.z));
  const hide = (m) => m.scale(tiny);
  const headTurn = new T.Matrix4();
  function headMatrix(m) {
    const pecking = bird.mode === "cling" || bird.mode === "hammer";
    const yaw = bird.flight ? 0 : pecking ? 0 : bird.headYaw,
      tilt = bird.flight ? 0 : pecking ? 0 : bird.headTilt,
      nod = pecking ? 0.75 * bird.peck : bird.mode === "hand" ? 0.35 : 0;
    headTurn.makeRotationFromEuler(E.set(nod, yaw, tilt, "YXZ"));
    return about(m.copy(B), neck, headTurn);
  }

  group(bed.x, 0, bed.z, 0, () => {
    // The yarn knotted twice round the limb.
    const a = new T.Vector3(1, 0, 0).cross(limbDir).normalize(),
      b = new T.Vector3().crossVectors(limbDir, a);
    for (const off of [-0.006, 0.006]) {
      const c = knot.clone().addScaledVector(limbDir, off);
      for (let j = 0; j < 12; j++) {
        const p0 = c
          .clone()
          .addScaledVector(a, (limbR + 0.002) * cos((j * pi) / 6))
          .addScaledVector(b, (limbR + 0.002) * sin((j * pi) / 6));
        const p1 = c
          .clone()
          .addScaledVector(a, (limbR + 0.002) * cos(((j + 1) * pi) / 6))
          .addScaledVector(b, (limbR + 0.002) * sin(((j + 1) * pi) / 6));
        line(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z, 0.0016, yarn, "twig");
      }
    }
    // Spilled seed and split sunflower hulls on the soil underneath.
    const s = variation(8821);
    for (let k = 0; k < 34; k++) {
      const x = hang.x + s(-0.22, 0.22),
        z = hang.z + s(-0.22, 0.22);
      const y = gardenHeight(bed.x + x, bed.z + z);
      if (y === null) continue;
      if (k % 3 === 0) {
        // A hull, split in two halves lying open.
        const yaw = s(-pi, pi);
        add(
          "ball",
          x,
          y + 0.001,
          z,
          0.0062,
          0.0014,
          0.0034,
          0x2a2523,
          "white",
          0,
          yaw,
          0.2,
        );
        add(
          "ball",
          x + 0.004 * cos(yaw),
          y + 0.001,
          z - 0.004 * sin(yaw),
          0.0062,
          0.0014,
          0.0034,
          0x3a3330,
          "white",
          0,
          yaw + 0.5,
          -0.2,
        );
      } else
        add(
          "ball",
          x,
          y + 0.0013,
          z,
          0.003,
          0.0026,
          0.003,
          k % 4 ? 0xe2cf97 : 0xb4703b,
        );
    }

    const R = 28;
    animateParts(
      hang.x,
      hang.y,
      hang.z,
      (m, time) => {
        think(time);
        E.set(feeder.ax, 0, feeder.az, "YXZ");
        m.makeRotationFromEuler(E);
        return false;
      },
      cone,
      R,
    );
    animateParts(
      0,
      0,
      0,
      (m, time) => {
        think(time);
        m.copy(B);
        return false;
      },
      body,
      R,
    );
    animateParts(
      0,
      0,
      0,
      (m, time) => {
        think(time);
        m.copy(B);
        if (bird.flight) hide(m);
        return false;
      },
      perchedParts,
      R,
    );
    animateParts(
      0,
      0,
      0,
      (m, time) => {
        think(time);
        m.copy(B);
        if (!bird.flight || !bird.flap) hide(m);
        return false;
      },
      () => wings(true),
      R,
    );
    animateParts(
      0,
      0,
      0,
      (m, time) => {
        think(time);
        m.copy(B);
        if (!bird.flight || bird.flap) hide(m);
        return false;
      },
      () => wings(false),
      R,
    );
    animateParts(
      0,
      0,
      0,
      (m, time) => {
        think(time);
        headMatrix(m);
        return false;
      },
      head,
      R,
    );
    // The seed in her beak.
    animateParts(
      0,
      0,
      0,
      (m, time) => {
        think(time);
        headMatrix(m);
        if (!bird.seed) hide(m);
        return false;
      },
      () =>
        add(
          "ball",
          0,
          0.06,
          0.054,
          0.0058,
          0.003,
          0.0042,
          0x221e1c,
          "white",
          0,
          pi / 2,
          0,
        ),
      R,
    );
  });

  // Hold a seed up under the feeder and keep still.
  touch(
    bed.x + hang.x,
    hang.y - yarnLen - coneLen * 0.5,
    bed.z + hang.z,
    0.12,
    1.8,
    () => (bird.mode === "hand" ? "Keep still" : "Hold out a seed"),
    (audio) => {
      const time = bird.last;
      // Her call: the two clear notes, high then a step lower.
      audio?.toy?.(
        "comb",
        [
          [88, 0.45],
          [86, 0.6],
          [91, 0.12],
          [86, 0.12],
          [86, 0.12],
          [86, 0.12],
        ],
        0.2,
      );
      if (lampPower.value > 0.5 || bird.mode === "hand") return;
      // Your hand, a little in front of your face and below it.
      eye.getWorldDirection(v);
      v.y = min(0.2, v.y);
      v.normalize();
      const reach = min(0.34, max(0.06, lens.height * 0.2));
      bird.hand.set(
        eye.position.x + v.x * reach - bed.x,
        eye.position.y - reach * 0.35,
        eye.position.z + v.z * reach - bed.z,
      );
      bird.handYaw = atan2(
        eye.position.x - bed.x - bird.hand.x,
        eye.position.z - bed.z - bird.hand.z,
      );
      bird.seed = false;
      if (bird.mode === "cling") kick(0.6);
      fly(time, bird.hand, "hand");
      if (!bird.seen) {
        bird.seen = true;
        worked.listen?.("egg", {
          id: "bird-feeder",
          name: "For the birds",
          line: "Held a seed under Room 104’s pine cone feeder, and the chickadee came down and took it off your hand.",
        });
      }
    },
  );
}
