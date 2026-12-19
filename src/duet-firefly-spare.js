// The lamp outside 50 (street.js: lamp(1.11, -14.77)) has a little cast
// box at the foot of its shaft, on the side facing the houses, just above
// the iron foot ring. Most people take it for part of the casting. Its door
// is a newer coat than the post, a shade greener, held by two screws and
// lettered CITY OF N.Y. LIGHTING.
//
// Open it (F) and the door swings out on its hinge. Inside: three cloth
// wires with tape flags, an old porcelain fuse in brass clips, and on the
// floor of the box a jam jar with a punched tin lid and a twig and some
// grass in it, holding a dozen fireflies. A strip of masking tape on the
// jar says BACKUP. The inspection card on the back of the door has been
// initialled for seventy years: E. Morales in 1953 (whose brass tag is in
// the open lamp up the block), R.T. in 1987, and this year someone who only
// drew a question mark.
//
// The fireflies blink out of step while the box is shut. Leave it open and
// they fall into step, the way real ones do on a summer lawn, until they
// all flash together. At night, with the lamp lit above them, they flash
// bright and steady, standing by. In daylight they try anyway, faintly.
import * as T from "three";
import {
  add,
  line,
  plane,
  group,
  canvas,
  animateParts,
  point,
  material,
  scene,
  pi,
} from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { hand } from "./handwriting.js";
import { lampPower } from "./moment.js";
import { variation } from "./street-trees.js";

const { sin, cos, min, max, PI } = Math;
const tau = 2 * PI;

// The lamp and the box. The box is built in a frame turned so that local
// +z faces the houses (world -x): group(1.11, 0, -14.77, -pi / 2).
const LAMP = { x: 1.11, z: -14.77 };
// The shaft is graphite iron, 0.153 in radius, from the foot rings to the
// collar at 0.76. The box sits on it from 0.30 to 0.50.
const BOX = { w: 0.128, y0: 0.3, y1: 0.5, back: 0.156, front: 0.226 };
const DOOR = { w: 0.124, h: 0.194, t: 0.006, z: 0.229 };
const HINGE = -DOOR.w / 2;
const JAR = { x: 0.024, y: BOX.y0 + 0.005, z: 0.19, r: 0.019, h: 0.056 };

const graphite = 0x262725,
  newer = 0x30342e,
  inside = 0x3a3631,
  brass = 0xb58d45,
  oxide = 0x5a4a3a;

const state = { open: false, start: null, from: 0, seen: false };
let doorRig = null;

function paints() {
  // The door's cast lettering, raised: a light edge above, a dark one below.
  canvas("duetFireflyHatch", 124, 194, (c, w, h) => {
    c.fillStyle = "#30342e";
    c.fillRect(0, 0, w, h);
    const raised = (text, y, px) => {
      c.font = `bold ${px}px Georgia`;
      c.textAlign = "center";
      c.fillStyle = "rgba(255,255,255,0.18)";
      c.fillText(text, w / 2 - 1, y - 1);
      c.fillStyle = "rgba(0,0,0,0.55)";
      c.fillText(text, w / 2 + 1, y + 1);
      c.fillStyle = "#363a33";
      c.fillText(text, w / 2, y);
    };
    c.strokeStyle = "rgba(255,255,255,0.12)";
    c.lineWidth = 3;
    c.strokeRect(9, 9, w - 18, h - 18);
    c.strokeStyle = "rgba(0,0,0,0.5)";
    c.strokeRect(11, 11, w - 18, h - 18);
    raised("CITY OF", 52, 17);
    raised("N.Y.", 76, 19);
    raised("LIGHTING", 112, 16);
    raised("No 4417", 150, 14);
    // Where the old paint shows through round the screws.
    c.fillStyle = "rgba(38,39,37,0.9)";
    for (const y of [24, 170]) {
      c.beginPath();
      c.arc(w - 18, y, 9, 0, tau);
      c.fill();
    }
  });
  // The inspection card on the back of the door.
  canvas("duetFireflyCard", 96, 128, (c, w, h) => {
    c.fillStyle = "#e2cf9e";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(120,90,40,0.25)";
    c.fillRect(0, h - 18, w, 18);
    c.fillStyle = "#4a3820";
    c.font = "bold 13px Georgia";
    c.textAlign = "center";
    c.fillText("INSPECTED", w / 2, 18);
    c.fillRect(10, 24, w - 20, 1.5);
    c.textAlign = "left";
    c.fillStyle = "#2d2a52";
    c.font = hand("morales", 17, "pen");
    c.fillText("E.M. 10/53 ✓", 8, 48);
    c.fillStyle = "#3a3a3a";
    c.font = hand("r t", 17, "pencil");
    c.fillText("R.T. 4/87 ✓", 8, 76);
    c.fillStyle = "#1f5a2a";
    c.font = hand("anon", 20, "felt");
    c.fillText("?   10/26 ✓", 8, 106);
  });
  // Masking tape on the jar.
  canvas("duetFireflyTape", 96, 36, (c, w, h) => {
    c.fillStyle = "#e9dcb4";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(150,120,60,0.18)";
    c.fillRect(0, 0, 4, h);
    c.fillRect(w - 4, 0, 4, h);
    c.fillStyle = "#1c1c1c";
    c.font = hand("morales", 24, "grease");
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("BACKUP", w / 2, h / 2 + 1);
  });
}

// The flies keep their own clocks and nudge each other's toward their own,
// harder while the box is open (Kuramoto's way of falling into step).
const FLIES = 12;
const flies = [];
let lastTime = null;
function step(time) {
  if (lastTime === time) return;
  const dt = lastTime === null ? 0 : min(0.1, max(0, time - lastTime));
  lastTime = time;
  const night = lampPower.value > 0.3;
  const k = state.open ? (night ? 2.4 : 0.9) : 0;
  let sx = 0,
    sy = 0;
  for (const f of flies) {
    sx += cos(f.phase);
    sy += sin(f.phase);
  }
  for (const f of flies) {
    const pull =
      (k * (sin(Math.atan2(sy, sx) - f.phase) * Math.hypot(sx, sy))) / FLIES;
    f.phase = (f.phase + dt * (f.rate + pull)) % tau;
    if (f.phase < 0) f.phase += tau;
  }
}

function fly(i, r) {
  const f = {
    phase: r() * tau,
    rate: tau / (1.6 + r() * 0.9),
    a: r() * tau,
    b: r() * tau,
    wx: 0.35 + r() * 0.4,
    wy: 0.25 + r() * 0.3,
    wz: 0.3 + r() * 0.4,
    cy: 0.012 + r() * 0.03,
  };
  flies.push(f);
  animateParts(
    JAR.x,
    JAR.y,
    JAR.z,
    (m, time) => {
      step(time);
      const rad = 0.011;
      const x = rad * sin(time * f.wx + f.a),
        z = rad * cos(time * f.wz + f.b),
        y = f.cy + 0.006 * sin(time * f.wy + f.a);
      // A flash is the first sixth of each cycle.
      const u = f.phase / tau;
      const flash = u < 0.16 ? sin((u / 0.16) * PI) : 0;
      const night = lampPower.value > 0.3;
      // Between flashes a firefly still glows faintly; the flash swells it.
      const peak = state.open ? (night ? 1.5 : 1.1) : 0.9;
      const s = 0.62 + flash * peak;
      m.makeScale(s, s, s).setPosition(x, y, z);
      return false;
    },
    () => {
      // The lantern: the pale green-gold tail, lit from inside.
      add(
        "ball",
        JAR.x,
        JAR.y,
        JAR.z,
        0.0042,
        0.0036,
        0.0058,
        0xeaff7a,
        "white",
        0,
        0,
        0,
        "glow",
      );
    },
    6,
  );
}

function jar(r) {
  const { x, y, z, r: R, h } = JAR;
  // Glass, lid and rim.
  add(
    "pole",
    x,
    y + h / 2,
    z,
    2 * R,
    h,
    2 * R,
    0xdfeee6,
    "white",
    0,
    0,
    0,
    "bottleglass",
  );
  add(
    "pole",
    x,
    y + h + 0.004,
    z,
    2 * R + 0.003,
    0.008,
    2 * R + 0.003,
    0x9a978e,
    "white",
    0,
    0,
    0,
    "metal",
  );
  add(
    "pole",
    x,
    y + h - 0.002,
    z,
    2 * R + 0.001,
    0.005,
    2 * R + 0.001,
    0xd3d6cc,
    "white",
    0,
    0,
    0,
    "glass",
  );
  // The holes punched in the lid with a nail.
  for (let i = 0; i < 5; i++) {
    const a = (i * tau) / 5 + 0.3;
    add(
      "ball",
      x + 0.009 * cos(a),
      y + h + 0.0081,
      z + 0.009 * sin(a),
      0.0022,
      0.0008,
      0.0022,
      0x121212,
    );
  }
  add("ball", x, y + h + 0.0081, z, 0.0022, 0.0008, 0.0022, 0x121212);
  // Grass and a twig.
  for (let i = 0; i < 6; i++) {
    const a = r() * tau,
      d = r() * 0.012;
    const bx = x + d * cos(a),
      bz = z + d * sin(a);
    line(
      bx,
      y + 0.002,
      bz,
      bx + (r() - 0.5) * 0.012,
      y + 0.016 + r() * 0.016,
      bz + (r() - 0.5) * 0.012,
      0.0006,
      0x5f8a3a,
    );
  }
  line(
    x - 0.013,
    y + 0.004,
    z - 0.006,
    x + 0.012,
    y + 0.038,
    z + 0.004,
    0.0014,
    0x6b4a2e,
  );
  line(
    x + 0.004,
    y + 0.026,
    z,
    x + 0.012,
    y + 0.03,
    z - 0.008,
    0.0008,
    0x6b4a2e,
  );
  // The tape label, wrapped round the glass on the side facing out of the
  // box. A strip of cylinder just proud of the glass, so it curves with it.
  const o = point(0, 0, 0),
    basis = new T.Matrix4()
      .makeBasis(
        point(1, 0, 0).sub(o),
        point(0, 1, 0).sub(o),
        point(0, 0, 1).sub(o),
      )
      .setPosition(o),
    tr = R + 0.0007,
    arc = 0.03 / tr;
  const tape = new T.Mesh(
    new T.CylinderGeometry(tr, tr, 0.0112, 24, 1, true, -arc / 2, arc),
    material("duetFireflyTape", "label"),
  );
  tape.matrixAutoUpdate = false;
  tape.matrix
    .copy(basis)
    .multiply(new T.Matrix4().makeTranslation(x, y + 0.03, z));
  tape.name = "duet / firefly tape";
  scene.add(tape);
}

function box(r) {
  const { w, y0, y1, back, front } = BOX;
  const ym = (y0 + y1) / 2,
    hh = y1 - y0,
    d = front - 0.14,
    zm = (front + 0.14) / 2;
  // The casting: sides, a hood on top, a sill below, and the back plate.
  for (const s of [-1, 1])
    add(
      "box",
      s * (w / 2 - 0.004),
      ym,
      zm,
      0.008,
      hh,
      d,
      graphite,
      "white",
      0,
      0,
      0,
      "metal",
    );
  add(
    "box",
    0,
    y1 - 0.005,
    zm,
    w,
    0.01,
    d,
    graphite,
    "white",
    0,
    0,
    0,
    "metal",
  );
  add(
    "box",
    0,
    y1 + 0.006,
    zm + 0.004,
    w + 0.012,
    0.012,
    d + 0.01,
    graphite,
    "white",
    0,
    0,
    0,
    "metal",
  );
  add(
    "box",
    0,
    y0 + 0.002,
    zm,
    w,
    0.01,
    d,
    graphite,
    "white",
    0,
    0,
    0,
    "metal",
  );
  add(
    "box",
    0,
    y0 - 0.004,
    zm + 0.004,
    w + 0.008,
    0.008,
    d + 0.008,
    graphite,
    "white",
    0,
    0,
    0,
    "metal",
  );
  add("box", 0, ym, back, w - 0.01, hh - 0.012, 0.004, inside, "white");

  // The fuse, porcelain in brass clips, up on the left.
  const fy = y1 - 0.045,
    fz = back + 0.02;
  add(
    "pole",
    -0.018,
    fy,
    fz,
    0.011,
    0.04,
    0.011,
    0xeee8dc,
    "white",
    0,
    0,
    pi / 2,
    "glaze",
  );
  for (const s of [-1, 1]) {
    add(
      "pole",
      -0.018 + s * 0.021,
      fy,
      fz,
      0.012,
      0.006,
      0.012,
      brass,
      "white",
      0,
      0,
      pi / 2,
      "metal",
    );
    add(
      "box",
      -0.018 + s * 0.021,
      fy,
      back + 0.009,
      0.004,
      0.018,
      0.016,
      brass,
      "white",
      0,
      0,
      0,
      "metal",
    );
  }
  // Three cloth wires, from the top of the box to the fuse and down the
  // left side into the floor, each with a tape flag.
  const wires = [
    [0x8a2a22, -0.04, 0.0],
    [0x1d1c1b, -0.033, 0.006],
    [0x2f5a35, -0.026, 0.012],
  ];
  for (const [col, wx, dz] of wires) {
    line(
      wx + 0.034,
      y1 - 0.01,
      back + 0.006 + dz,
      -0.018 + 0.021,
      fy,
      fz,
      0.0022,
      col,
    );
    line(-0.018 - 0.021, fy, fz, wx, fy - 0.02, back + 0.008 + dz, 0.0022, col);
    line(
      wx,
      fy - 0.02,
      back + 0.008 + dz,
      wx,
      y0 + 0.007,
      back + 0.008 + dz,
      0.0022,
      col,
    );
  }
  const flags = [0xf2e7c2, 0xe8c64a, 0xf2e7c2];
  wires.forEach(([, wx, dz], i) =>
    add(
      "box",
      wx + 0.006,
      y0 + 0.06 + i * 0.022,
      back + 0.008 + dz,
      0.012,
      0.007,
      0.0015,
      flags[i],
    ),
  );
  jar(r);
}

function door() {
  // Parts are placed in the box's frame; the rig turns them about the hinge.
  const { w, h, t, z } = DOOR;
  const cx = HINGE + w / 2,
    cy = (BOX.y0 + BOX.y1) / 2;
  add("box", cx, cy, z, w, h, t, newer, "white", 0, 0, 0, "metal");
  plane(
    cx,
    cy,
    z + t / 2 + 0.0006,
    w - 0.004,
    h - 0.004,
    0xffffff,
    "duetFireflyHatch",
    0,
    0,
    0,
    "metal",
  );
  // Screws, on the free edge.
  for (const y of [h / 2 - 0.018, -h / 2 + 0.018])
    add(
      "nut",
      HINGE + w - 0.018,
      cy + y,
      z + t / 2 + 0.002,
      0.009,
      0.004,
      0.009,
      oxide,
      "white",
      pi / 2,
      0,
      0,
    );
  // Knuckles of the hinge.
  for (const y of [h / 2 - 0.03, -h / 2 + 0.03])
    add(
      "pole",
      HINGE,
      cy + y,
      z,
      0.007,
      0.03,
      0.007,
      graphite,
      "white",
      0,
      0,
      0,
      "metal",
    );
  // The card on the inside, reading the right way from the open side.
  plane(
    cx + 0.01,
    cy + 0.01,
    z - t / 2 - 0.0007,
    0.048,
    0.064,
    0xffffff,
    "duetFireflyCard",
    pi,
    0,
    0.04,
    "label",
  );
}

const ease = (u) => {
  u = min(1, max(0, u));
  return u * u * (3 - 2 * u);
};

function swing(open) {
  if (state.open === open) return;
  state.open = open;
  state.start = null;
  if (doorRig) doorRig.asleep = false;
}

export function fireflySpare() {
  paints();
  const r = variation(5817);
  group(LAMP.x, 0, LAMP.z, -pi / 2, () => {
    box(r);
    for (let i = 0; i < FLIES; i++) fly(i, r);
    const ym = (BOX.y0 + BOX.y1) / 2;
    doorRig = animateParts(
      HINGE,
      ym,
      DOOR.z,
      (m, time) => {
        if (state.start === null) {
          state.start = time;
          state.from = state.angle ?? 0;
        }
        const target = state.open ? 1.95 : 0;
        const u = ease((time - state.start) / 0.4);
        state.angle = state.from + (target - state.from) * u;
        m.makeRotationY(-state.angle);
        return u >= 1;
      },
      door,
      8,
    );
    touch(
      0,
      ym,
      DOOR.z + 0.01,
      0.08,
      0.9,
      () => (state.open ? "Close the hatch" : "Open the access hatch"),
      (audio) => {
        audio?.toy?.(
          "crank",
          [
            [40, 0.3],
            [43, 0.5],
          ],
          0.12,
        );
        swing(!state.open);
        if (state.open)
          setTimeout(
            () =>
              audio?.toy?.(
                "comb",
                [
                  [88, 0.25],
                  [91, 0.25],
                  [95, 0.6],
                ],
                0.1,
              ),
            450,
          );
        if (state.open && !state.seen) {
          state.seen = true;
          worked.listen?.("egg", {
            id: "firefly-spare",
            name: "Backup",
            line: "Opened the access hatch at the foot of the lamp outside 50. Behind the fuse is a jam jar of fireflies labelled BACKUP, and left open they start to flash together.",
          });
        }
      },
    );
  });
  if (typeof window !== "undefined")
    window.__duetFireflies = {
      open: () => swing(true),
      close: () => swing(false),
      state: () => ({ ...state, sync: flies.map((f) => +f.phase.toFixed(2)) }),
    };
}
