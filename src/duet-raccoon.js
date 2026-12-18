// A raccoon in the back yard of 48. It sleeps by day in the dark slot
// between the bin bay and the back wall, curled nose to tail, and all you
// see of it from the yard is the trail of little muddy hands it left on
// the pavers coming home, an apple core it dropped, and the red bungee
// Luis hooked over the compost lid hanging loose again. When the lamps
// come on it wakes: two eyes shine out of the gap, it puts its head round
// the corner of the bay to look at the yard, squeezes out past the fern
// bed, sits up on the pavers and washes its supper between its hands,
// noses at the bay gate, and goes back in. Say hello and it freezes,
// stares, eyes shining, and then goes under in a hurry.
import * as T from "three";
import {
  add,
  line,
  plane,
  group,
  canvas,
  shapes,
  animateParts,
  eye,
  pi,
} from "./render.js";
import { lampPower } from "./moment.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

const { sin, cos, min, max, hypot, atan2, abs } = Math;

// The bin bay of 48's yard (street-furniture.js binBay(4), inside 48's
// building frame group(-4,0,-8,pi/2) and the bay's own group(1.112,0,-11.747,pi)).
// In the bay's frame +z is out through the slatted gate into the yard and
// +x is towards the iron fern bed; the back wall of 48 is at z -0.667.
const bay = { x: -15.747, z: -9.112, ry: -pi / 2 };
const toWorld = (bx, bz, y = 0, out = new T.Vector3()) =>
  out.set(bay.x - bz, y, bay.z + bx);
const toBay = (wx, wz) => [wz - bay.z, bay.x - wx];

// Where it goes, in the bay's frame. The slot behind the bay is 0.3 m deep;
// the passage between the bay's side slats and the fern bed is 0.28 wide.
const den = [0.06, -0.52],
  peek = [0.42, -0.52],
  corner = [0.76, -0.46],
  mouth = [0.76, 0.46],
  seat = [0.6, 1.02],
  far = [0.24, 1.42],
  wide = [-0.3, 1.28],
  gate = [-0.16, 0.6];

function path(pts) {
  const segs = [];
  let L = 0;
  for (let i = 1; i < pts.length; i++) {
    const l = hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    segs.push(l);
    L += l;
  }
  const at = (s) => {
    s = max(0, min(L, s));
    let i = 0;
    while (i < segs.length - 1 && s > segs[i]) s -= segs[i++];
    const k = segs[i] ? s / segs[i] : 0,
      a = pts[i],
      b = pts[i + 1];
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  };
  return { L, at };
}
// Heading 'a' turns the raccoon's nose (local +x) to (cos a, 0, -sin a).
const heading = (dx, dz) => atan2(-dz, dx);

// A night: about a minute round, starting in the den.
const night = [
  { d: 8, hold: den, a: 0, shine: 1, look: 1 },
  { d: 2.5, path: path([den, peek]), shine: 1 },
  { d: 4.5, hold: peek, a: 0, shine: 1, yaw: -0.95 },
  { d: 6.5, path: path([peek, corner, mouth, seat]), carry: 1 },
  { d: 14, hold: seat, a: -pi / 2, sit: 1, wash: 1, carry: 1 },
  { d: 4, path: path([seat, far, wide]) },
  { d: 3, path: path([wide, gate]) },
  { d: 3.5, hold: gate, a: pi / 2, sniff: 1 },
  { d: 3, path: path([gate, seat]) },
  { d: 7.5, path: path([seat, mouth, corner, peek, den]) },
  { d: 6, hold: den, a: pi, shine: 1 },
];
const round = night.reduce((s, g) => s + g.d, 0);
const ease = (k) => k * k * (3 - 2 * k);

function shaped() {
  if (shapes.duetCoonPad) return;
  shapes.duetCoonPad = new T.CircleGeometry(0.5, 12);
}

// ---- The animal, nose along +x, standing on the ground at the origin ----
const grey = 0x7f7972,
  haunch = 0x726c66,
  pale = 0xd8d2c7,
  black = 0x14110f,
  dark = 0x2c2825;
const neck = new T.Vector3(0.19, 0.25, 0),
  hip = new T.Vector3(-0.12, 0.1, 0),
  rump = new T.Vector3(-0.2, 0.2, 0),
  shoulder = new T.Vector3(0.12, 0.2, 0);

function body() {
  add("ball", 0.03, 0.2, 0, 0.36, 0.2, 0.22, grey, "white", 0, 0, 0, "fur");
  add("ball", -0.1, 0.19, 0, 0.25, 0.23, 0.25, haunch, "white", 0, 0, 0, "fur");
  add("ball", 0.02, 0.15, 0, 0.3, 0.1, 0.18, 0xb5aea2, "white", 0, 0, 0, "fur");
  // A darker saddle down the back.
  add(
    "ball",
    -0.03,
    0.27,
    0,
    0.3,
    0.06,
    0.12,
    0x4f4a45,
    "white",
    0,
    0,
    0,
    "fur",
  );
  for (const s of [-1, 1]) {
    add(
      "ball",
      -0.13,
      0.07,
      s * 0.085,
      0.075,
      0.14,
      0.055,
      dark,
      "white",
      0,
      0,
      0,
      "fur",
    );
    add("ball", -0.1, 0.009, s * 0.085, 0.075, 0.018, 0.042, black);
  }
}
function head() {
  add(
    "ball",
    0.255,
    0.255,
    0,
    0.13,
    0.115,
    0.14,
    0xa29c93,
    "white",
    0,
    0,
    0,
    "fur",
  );
  add("ball", 0.25, 0.235, 0, 0.1, 0.09, 0.17, pale, "white", 0, 0, 0, "fur");
  add(
    "ball",
    0.32,
    0.235,
    0,
    0.09,
    0.055,
    0.06,
    0xcfc8bb,
    "white",
    0,
    0,
    0,
    "fur",
  );
  add("ball", 0.365, 0.24, 0, 0.022, 0.018, 0.024, 0x0c0a09);
  // The bandit's mask, white brows over it and a dark blaze up the middle.
  add("ball", 0.3, 0.262, 0, 0.065, 0.045, 0.13, black);
  add(
    "ball",
    0.293,
    0.288,
    0,
    0.055,
    0.022,
    0.12,
    0xeae5da,
    "white",
    0,
    0,
    0,
    "fur",
  );
  add("ball", 0.28, 0.292, 0, 0.075, 0.02, 0.026, 0x3a3532);
  for (const s of [-1, 1]) {
    add("ball", 0.325, 0.268, s * 0.033, 0.018, 0.018, 0.018, 0x050404);
    add(
      "ball",
      0.218,
      0.318,
      s * 0.052,
      0.034,
      0.056,
      0.032,
      0xe6e0d4,
      "white",
      0,
      0,
      0,
      "fur",
    );
    add(
      "ball",
      0.225,
      0.315,
      s * 0.05,
      0.03,
      0.05,
      0.04,
      0x5f5953,
      "white",
      0,
      0,
      0,
      "fur",
    );
  }
}
// The eyes catching the yard light: only when it is looking out of the dark.
function shine() {
  for (const s of [-1, 1])
    add(
      "ball",
      0.328,
      0.268,
      s * 0.033,
      0.016,
      0.016,
      0.016,
      0xd4ff86,
      "white",
      0,
      0,
      0,
      "neon",
    );
}
function tail() {
  for (let k = 0; k < 6; k++) {
    const r = 0.088 - k * 0.006;
    add(
      "ball",
      -0.245 - k * 0.052,
      0.19 - k * 0.013,
      0,
      0.075,
      r,
      r,
      k % 2 ? 0x1d1916 : 0x9a938a,
      "white",
      0,
      0,
      0,
      "fur",
    );
  }
}
function hands() {
  for (const s of [-1, 1]) {
    add(
      "ball",
      0.13,
      0.1,
      s * 0.07,
      0.05,
      0.2,
      0.05,
      0x3b3631,
      "white",
      0,
      0,
      0,
      "fur",
    );
    add("ball", 0.145, 0.011, s * 0.07, 0.055, 0.02, 0.042, 0x1a1715);
    // Five long fingers, the reason the prints look like a child's.
    for (let f = -2; f <= 2; f++)
      add(
        "ball",
        0.17,
        0.008,
        s * 0.07 + f * 0.009,
        0.022,
        0.008,
        0.006,
        0x1a1715,
      );
  }
}
// An apple core, held between the hands while it is washed.
function core(x, y, z, rx, rz) {
  group(x, y, z, 0, () => {
    add("ball", 0, 0, 0, 0.024, 0.05, 0.024, 0xeadcb2, "white", rx, 0, rz);
    for (const e of [-1, 1]) {
      const ex = -sin(rz) * e * 0.022,
        ey = cos(rz) * cos(rx) * e * 0.022,
        ez = cos(rz) * sin(rx) * e * 0.022;
      add("ball", ex, ey, ez, 0.04, 0.014, 0.04, 0xa5342a, "white", rx, 0, rz);
    }
    add("ball", 0.004, 0, 0.011, 0.005, 0.009, 0.004, 0x3c2416);
  });
}

// ---- The day's clues ---------------------------------------------------
function note() {
  canvas("duetCoonNote", 200, 140, (c, w, h) => {
    c.fillStyle = "#f2ecd9";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(120,100,60,.18)";
    c.fillRect(0, 0, w, 14);
    c.fillStyle = "#23315e";
    c.font = '600 26px "Comic Sans MS", "Marker Felt", cursive';
    c.textAlign = "center";
    c.fillText("BUNGEE THE", w / 2, 46);
    c.fillText("LID PLEASE!!", w / 2, 78);
    c.font = '22px "Comic Sans MS", cursive';
    c.fillText("he opens the latch", w / 2, 106);
    c.fillText("— L. (3F)", w / 2, 130);
  });
}

function prints(r) {
  // Muddy from the slot, wearing off along the way out to the seat.
  const trail = path([corner, mouth, seat]);
  const paver = new T.Color(0x987d67),
    mud = new T.Color(0x3b2d20),
    c = new T.Color();
  let side = 1;
  for (let s = 0.28, n = 0; s < trail.L - 0.02; s += 0.105, n++) {
    const [px, pz] = trail.at(s),
      [qx, qz] = trail.at(s + 0.05);
    const th = atan2(qz - pz, qx - px),
      nx = -sin(th),
      nz = cos(th);
    const fade = min(1, s / (trail.L + 0.1));
    c.copy(mud).lerp(paver, 0.15 + 0.72 * fade);
    const col = c.getHex();
    side = -side;
    for (const hind of [false, true]) {
      const off = (hind ? -side : side) * 0.05 + r(-0.008, 0.008),
        back = hind ? -0.035 : 0,
        x = px + nx * off + cos(th) * back,
        z = pz + nz * off + sin(th) * back,
        t = th + r(-0.25, 0.25);
      if (hind && fade > 0.7) continue;
      const fwd = (d, u, w, h) =>
        add(
          "duetCoonPad",
          x + cos(t) * d - sin(t) * u,
          0.0025,
          z + sin(t) * d + cos(t) * u,
          w,
          h,
          1,
          col,
          "stone",
          -pi / 2,
          -t,
          0,
        );
      // Palm (or heel), then five long fingers fanned ahead.
      if (hind) fwd(-0.006, 0, 0.044, 0.022);
      else fwd(0, 0, 0.026, 0.023);
      for (let f = -2; f <= 2; f++) {
        const ang = f * 0.42,
          reach = hind ? 0.026 : 0.022;
        const d = cos(ang) * reach + (hind ? 0.006 : 0),
          u = sin(ang) * reach;
        add(
          "duetCoonPad",
          x + cos(t) * d - sin(t) * u,
          0.0026,
          z + sin(t) * d + cos(t) * u,
          0.017,
          0.006,
          1,
          col,
          "stone",
          -pi / 2,
          -(t + ang),
          0,
        );
      }
    }
  }
}

// ---- Putting it in the yard ----------------------------------------------
export function raccoon() {
  shaped();
  note();
  const r = variation(48771);
  let hello = null;

  // Pose state, worked out once a frame and shared by every part.
  const S = {
    t: -1,
    x: den[0],
    z: den[1],
    a: 0,
    sit: 0,
    lie: 1,
    yaw: 0,
    pitch: 0,
    walk: 0,
    wash: 0,
    sniff: 0,
    shine: 0,
    carry: 0,
    nightAt: null,
    alarm: null,
    wakeAt: -99,
    forced: false,
  };
  const target = { a: 0, sit: 0, lie: 0, yaw: 0, pitch: 0 };
  const turn = (from, to, k) => {
    let d = to - from;
    while (d > pi) d -= 2 * pi;
    while (d < -pi) d += 2 * pi;
    return from + d * k;
  };
  const towardEye = () => {
    const [ex, ez] = toBay(eye.position.x, eye.position.z);
    return heading(ex - S.x, ez - S.z);
  };

  function plan(t) {
    const dark = S.forced || lampPower.value > 0.5;
    S.walk = S.wash = S.sniff = S.carry = 0;
    target.yaw = 0;
    target.pitch = 0;
    target.sit = 0;
    target.lie = 0;
    if (!dark) {
      // Asleep in the slot, curled round, tail over its nose.
      S.nightAt = null;
      S.alarm = null;
      S.x = den[0];
      S.z = den[1];
      target.a = 0;
      target.lie = 1;
      S.shine = t - S.wakeAt < 3.5 ? 1 : 0;
      if (S.shine) target.lie = 0.6;
      return;
    }
    if (S.nightAt === null) S.nightAt = t;
    // Hello: freeze, stare, then run for the slot.
    if (S.alarm) {
      const A = S.alarm,
        u = t - A.at;
      if (u < 2.4) {
        S.x = A.p[0];
        S.z = A.p[1];
        target.a = A.a;
        target.sit = A.inside ? 0 : 0.55;
        target.yaw = max(-1.2, min(1.2, turn(0, towardEye() - A.a, 1)));
        target.pitch = 0.15;
        S.shine = 1;
        return;
      }
      const run = A.run;
      const k = (u - 2.4) / run.d;
      if (k < 1) {
        const s = run.path.L * k,
          [x, z] = run.path.at(s),
          [nx, nz] = run.path.at(s + 0.04),
          [bx, bz] = run.path.at(s - 0.04);
        S.x = x;
        S.z = z;
        target.a = heading(nx - bx, nz - bz);
        S.walk = 2;
        S.shine = 0;
        return;
      }
      if (u < 2.4 + run.d + 14) {
        S.x = den[0];
        S.z = den[1];
        target.a = pi;
        S.shine = 1;
        return;
      }
      // Coast clear: the night starts over from the den.
      S.alarm = null;
      S.nightAt = t;
    }
    let u = (((t - S.nightAt) % round) + round) % round;
    let g = night[0];
    for (g of night) {
      if (u <= g.d) break;
      u -= g.d;
    }
    S.shine = g.shine || 0;
    S.carry = g.carry || 0;
    if (g.path) {
      const k = ease(min(1, u / g.d)),
        s = g.path.L * k,
        [x, z] = g.path.at(s),
        [nx, nz] = g.path.at(s + 0.04),
        [bx, bz] = g.path.at(s - 0.04);
      S.x = x;
      S.z = z;
      target.a = heading(nx - bx, nz - bz);
      S.walk = 1;
      return;
    }
    S.x = g.hold[0];
    S.z = g.hold[1];
    target.a = g.a;
    target.sit = g.sit || 0;
    S.wash = g.wash || 0;
    S.sniff = g.sniff || 0;
    if (g.yaw) target.yaw = g.yaw;
    if (g.look) target.yaw = 0.6 * sin(t * 0.7) * (sin(t * 0.23) > 0 ? 1 : 0);
    if (g.wash) {
      // Between scrubs it looks round the yard.
      target.yaw = 0.5 * sin(t * 0.45);
      target.pitch = -0.35;
    }
    if (g.sniff) target.pitch = -0.45 + 0.08 * sin(t * 13);
  }
  function step(t) {
    if (t === S.t) return;
    const dt = S.t < 0 ? 1 : max(0, min(0.25, t - S.t));
    S.t = t;
    plan(t);
    const k = 1 - Math.exp(-dt * 5);
    S.a = turn(
      S.a,
      target.a,
      S.walk ? 1 - Math.exp(-dt * 12) : 1 - Math.exp(-dt * 3),
    );
    S.sit += (target.sit - S.sit) * k;
    S.lie += (target.lie - S.lie) * (1 - Math.exp(-dt * 1.5));
    S.yaw = turn(S.yaw, target.yaw, k);
    S.pitch += (target.pitch - S.pitch) * k;
    if (hello) {
      const h = 0.25 + 0.16 * S.sit;
      toWorld(S.x + cos(S.a) * 0.3, S.z - sin(S.a) * 0.3, h, hello.at);
    }
  }

  const ry = new T.Matrix4(),
    rz = new T.Matrix4(),
    rx = new T.Matrix4(),
    a = new T.Matrix4(),
    b = new T.Matrix4(),
    none = new T.Matrix4().makeScale(0, 0, 0);
  const about = (m, p, rot) =>
    m
      .multiply(a.makeTranslation(p.x, p.y, p.z))
      .multiply(rot)
      .multiply(b.makeTranslation(-p.x, -p.y, -p.z));

  function basePose(m, t) {
    step(t);
    const gait = S.walk ? t * (S.walk > 1 ? 16 : 8) : 0;
    const bob = S.walk ? 0.008 * abs(sin(gait)) : 0.002 * sin(t * 2.2);
    m.makeTranslation(S.x, bob - 0.045 * S.lie, S.z).multiply(
      ry.makeRotationY(S.a),
    );
    // The waddle: the whole back end rolls from side to side.
    if (S.walk) m.multiply(rx.makeRotationX(0.07 * sin(gait * 0.5)));
    return m;
  }
  function bodyPose(m, t) {
    basePose(m, t);
    return about(m, hip, rz.makeRotationZ(1.05 * S.sit - 0.08 * S.lie));
  }
  function headPose(m, t) {
    bodyPose(m, t);
    // Tucked down under the tail asleep; level and looking about awake.
    const yaw = S.yaw + 0.9 * S.lie,
      pitch = S.pitch - 0.9 * S.sit - 0.55 * S.lie;
    return about(
      m,
      neck,
      ry.makeRotationY(yaw).multiply(rz.makeRotationZ(pitch)),
    );
  }
  function shinePose(m, t) {
    headPose(m, t);
    if (!S.shine) m.copy(none);
  }
  function tailPose(m, t) {
    bodyPose(m, t);
    const swing = S.walk
      ? 0.16 * sin(t * (S.walk > 1 ? 8 : 4))
      : 0.05 * sin(t * 0.9);
    const lift = -1.05 * S.sit - 0.12 + (S.walk > 1 ? 0.25 : 0);
    return about(
      m,
      rump,
      ry
        .makeRotationY(swing + 1.85 * S.lie)
        .multiply(rz.makeRotationZ(lift * (1 - S.lie))),
    );
  }
  function handsPose(m, t) {
    bodyPose(m, t);
    let p = 0;
    if (S.walk) p = 0.3 * sin(t * (S.walk > 1 ? 16 : 8));
    p += S.sit * (0.95 + (S.wash ? 0.14 * sin(t * 7.3) : 0)) + 1.1 * S.lie;
    const rub = S.wash ? 0.3 * sin(t * 7.3 + 1.2) : 0;
    return about(
      m,
      shoulder,
      rz.makeRotationZ(p).multiply(ry.makeRotationY(rub)),
    );
  }
  function corePose(m, t) {
    handsPose(m, t);
    if (!S.carry || S.alarm) m.copy(none);
  }

  group(bay.x, 0, bay.z, bay.ry, () => {
    prints(r);
    // The apple core it dropped on the way home: there by day.
    animateParts(
      0,
      0,
      0,
      (m, t) => {
        step(t);
        if (S.forced || lampPower.value > 0.5) m.copy(none);
      },
      () => core(0.52, 0.012, 1.1, 0, pi / 2 - 0.4),
      16,
    );
    // Luis's red bungee, unhooked again, slung off the compost lid and over
    // the gate. Its far hook is still on the bin's handle.
    const red = 0xb8322a;
    line(-0.43, 0.758, 0.215, -0.42, 0.822, 0.362, 0.008, red, "twig");
    line(-0.42, 0.822, 0.362, -0.405, 0.8, 0.398, 0.008, red, "twig");
    line(-0.405, 0.8, 0.398, -0.39, 0.57, 0.402, 0.008, red, "twig");
    line(-0.39, 0.57, 0.402, -0.383, 0.54, 0.393, 0.004, 0x8b8a86, "twig");
    line(-0.11, 0.756, 0.2, -0.1, 0.735, 0.23, 0.004, 0x8b8a86, "twig");
    // The note on the gate, at the yard's eye level.
    plane(0.3, 0.56, 0.377, 0.1, 0.07, 0xffffff, "duetCoonNote", 0, 0, 0.04);
    add("box", 0.3, 0.594, 0.3774, 0.03, 0.009, 0.0006, 0xd8d0b2);

    const parts = [
      [bodyPose, body],
      [headPose, head],
      [shinePose, shine],
      [tailPose, tail],
      [handsPose, hands],
      [corePose, () => core(0.16, 0.022, 0, 0.3, 0.2)],
    ];
    for (const [pose, build] of parts)
      animateParts(0, 0, 0, (m, t) => void pose(m, t), build, 16);
  });

  // Say hello at night, wherever it is; by day, follow the hands home.
  let seen = false;
  const egg = (line) => {
    if (seen) return;
    seen = true;
    worked.listen?.("egg", { id: "raccoon", name: "Night shift", line });
  };
  const out = () => (S.forced || lampPower.value > 0.5) && !S.alarm;
  hello = touch(
    ...toWorld(den[0], den[1], 0.25).toArray(),
    0.12,
    1.3,
    () => "Say hello to the raccoon",
    (audio) => {
      audio?.toy?.(
        "whirr",
        [
          [88, 0.12],
          [91, 0.12],
          [86, 0.2],
        ],
        0.12,
      );
      const inside = S.z < -0.3;
      const p = [S.x, S.z];
      const pts = inside ? [p, peek, den] : [p, mouth, corner, peek, den];
      const run = path(pts);
      S.alarm = {
        at: S.t,
        p,
        a: S.a,
        inside,
        run: { path: run, d: run.L / 1.3 },
      };
      egg(
        "Said hello to the raccoon that lives behind the bin bay in 48's yard. It stared back with shining eyes, then went under in a hurry. The bungee on the compost lid is unhooked again.",
      );
    },
    out,
  );
  const [px, pz] = path([corner, mouth]).at(0.6);
  touch(
    ...toWorld(px, pz, 0.01).toArray(),
    0.16,
    0.8,
    () => "Look at the little handprints",
    (audio) => {
      audio?.toy?.(
        "comb",
        [
          [69, 0.3],
          [64, 0.5],
        ],
        0.28,
      );
      S.wakeAt = S.t;
      egg(
        "Followed little muddy handprints across 48's yard to the dark slot behind the bin bay. Something curled up in there opened two shining eyes, and shut them again.",
      );
    },
    () => !(S.forced || lampPower.value > 0.5),
  );

  // For looking at it on a review camera: night falls here, and it comes
  // out to sit and wash in a few seconds.
  globalThis.__duetRaccoon = {
    night(on = true) {
      S.forced = on;
      S.nightAt = on ? S.t - 25 : null;
    },
  };
}
