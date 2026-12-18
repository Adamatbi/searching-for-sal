// A grey squirrel in the tree pit outside the Night Owl. It is October, so
// it is burying acorns: digging at one end of the pit, sitting up to look
// round, scampering to the other end, then a turn up the trunk to hang head
// down and watch the street. Walk up to it at full height and it bolts for
// the far side of the trunk and waits up there, tail laid flat against the
// bark, until you have gone. To anyone small it pays no mind at all.
import * as T from 'three';
import { add, ball, line, group, shapes, animateParts, eye } from './render.js';
import { lens } from './lens.js';
import { beds, gardenHeight } from './garden-height.js';
import { variation } from './street-trees.js';
import { worked } from './works.js';

const { sin, cos, abs, min, max, atan2, hypot, PI } = Math;

// ---- The trunk, exactly as street.js turns and bends the lathe ----------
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
const tree = 6; // the pit at (10.6, -6.12)
const [bx, bz] = beds[tree];
const grown = variation(16283 + tree * 7634);
const spin = grown(-PI, PI),
  height = grown(0.946, 1.077);

// The bark at lathe angle a (radians) and world height y, in world space,
// with the outward normal across the trunk.
function bark(a, y, out = new T.Vector3(), normal = new T.Vector3()) {
  const Y = y / height;
  let i = 0;
  while (i < profile.length - 2 && profile[i + 1][1] < Y) i++;
  const t = min(1, max(0, (Y - profile[i][1]) / (profile[i + 1][1] - profile[i][1])));
  const r0 = profile[i][0] + (profile[i + 1][0] - profile[i][0]) * t;
  const m = 1 + 0.079 * cos(a * 7 + Y * 0.86) + 0.057 * sin(a * 4 - Y * 1.75);
  const cx = 0.055 * sin(Y * 1.9),
    cz = -0.067 * sin(Y * 1.1);
  const lx = r0 * m * sin(a) + cx,
    lz = r0 * m * cos(a) + cz;
  // Turned by the tree's spin about its own axis.
  const c = cos(spin),
    s = sin(spin);
  out.set(bx + lx * c + lz * s, y, bz - lx * s + lz * c);
  const nx = sin(a),
    nz = cos(a);
  normal.set(nx * c + nz * s, 0, -nx * s + nz * c);
  return out;
}
const soil = (x, z) => gardenHeight(x, z) ?? 0;

// ---- How it moves ---------------------------------------------------------
// Each leg of its round is a function of u from 0 to 1 that gives where the
// feet are, which way the nose points, which way is up (away from whatever
// it stands on), and what it is doing.
const UP = new T.Vector3(0, 1, 0);
function frame(p, fwd, up, act = 'run', hop = 0) {
  return { p, fwd, up, act, hop };
}
function still(p, yaw, act, length) {
  const f = new T.Vector3(cos(yaw), 0, -sin(yaw));
  return { length, at: () => frame(p, f, UP, act) };
}
function dash(a, b, length, hops) {
  const f = b.clone().sub(a).setY(0).normalize();
  return {
    length,
    at: (u) => {
      const p = a.clone().lerp(b, u);
      p.y = soil(p.x, p.z);
      return frame(p, f, UP, 'run', abs(sin(PI * hops * u)) * 0.035);
    },
  };
}
// Along the bark from (a0, y0) to (a1, y1), head up or head down.
function climb(a0, y0, a1, y1, length, headDown = false) {
  const p = new T.Vector3(),
    q = new T.Vector3(),
    n = new T.Vector3(),
    m = new T.Vector3();
  return {
    length,
    at: (u) => {
      const v = min(1, u + 0.02);
      bark(a0 + (a1 - a0) * u, y0 + (y1 - y0) * u, p, n);
      bark(a0 + (a1 - a0) * v, y0 + (y1 - y0) * v, q, m);
      let f = q.clone().sub(p);
      if (f.lengthSq() < 1e-10) f.set(0, y1 >= y0 ? 1 : -1, 0);
      f.normalize();
      if (headDown !== (y1 < y0)) f.negate();
      return frame(p.clone(), f, n.clone(), 'cling');
    },
  };
}
// Hanging on at one spot, turning from head up to head down.
function turn(a, y, length, toDown = true) {
  const p = new T.Vector3(),
    n = new T.Vector3();
  bark(a, y, p, n);
  return {
    length,
    at: (u) => {
      const k = toDown ? u : 1 - u;
      // Swing the nose about the normal, through the side.
      const side = new T.Vector3().crossVectors(n, UP).normalize();
      const f = UP.clone().multiplyScalar(cos(PI * k)).addScaledVector(side, sin(PI * k));
      return frame(p.clone(), f, n.clone(), 'cling');
    },
  };
}
function hang(a, y, length, headDown = true) {
  const p = new T.Vector3(),
    n = new T.Vector3();
  bark(a, y, p, n);
  const f = headDown ? UP.clone().negate() : UP.clone();
  return { length, at: () => frame(p, f, n, 'watch') };
}
// From the soil onto the bark at the foot of the trunk, or back.
function mount(from, a, length, off = false) {
  const p = new T.Vector3(),
    n = new T.Vector3();
  bark(a, 0.32, p, n);
  return {
    length,
    at: (u) => {
      const k = off ? 1 - u : u;
      const q = from.clone().lerp(p, k);
      if (k < 0.7) q.y = max(q.y, soil(q.x, q.z));
      const f = off ? n.clone().setY(0).normalize().lerp(new T.Vector3(0, -1, 0), 1 - u) : n.clone().negate().lerp(UP, k);
      const up = UP.clone().lerp(n, k).normalize();
      return frame(q, f.normalize(), up, 'run');
    },
  };
}

// Its round, about half a minute of street clock.
const A = new T.Vector3(bx + 0.12, 0, bz + 0.6),
  C = new T.Vector3(bx - 0.18, 0, bz - 0.62),
  foot = new T.Vector3();
A.y = soil(A.x, A.z);
C.y = soil(C.x, C.z);
// The angle on the lathe that faces a world point.
function facing(x, z) {
  const dx = x - bx,
    dz = z - bz,
    c = cos(spin),
    s = sin(spin);
  return atan2(dx * c - dz * s, dx * s + dz * c);
}
const a0 = facing(A.x, A.z);
bark(a0, 0.32, foot);
const round = [
  still(A, 2.2, 'dig', 4),
  still(A, 2.2, 'sit', 2.5),
  still(A, 2.2, 'dig', 3),
  dash(A, C, 1.3, 5),
  still(C, -1.2, 'dig', 3.5),
  still(C, -1.2, 'sit', 2),
  still(C, 0.4, 'dig', 2.5),
  dash(C, foot.clone().setY(soil(foot.x, foot.z)), 0.8, 3),
  mount(foot.clone().setY(soil(foot.x, foot.z)), a0, 0.25),
  climb(a0, 0.32, a0 + 1.4, 1.55, 1.4),
  turn(a0 + 1.4, 1.55, 0.5),
  hang(a0 + 1.4, 1.55, 5.5),
  climb(a0 + 1.4, 1.55, a0, 0.32, 1.5, true),
  mount(A, a0, 0.25, true),
  dash(foot.clone().setY(soil(foot.x, foot.z)), A, 0.7, 3),
];
const period = round.reduce((s, leg) => s + leg.length, 0);
function playRound(t) {
  let u = ((t % period) + period) % period;
  for (const leg of round) {
    if (u <= leg.length) return leg.at(u / leg.length);
    u -= leg.length;
  }
  return round[0].at(0);
}

// ---- The body ------------------------------------------------------------
// Built facing +x with its feet at the origin; the tail is a rig of its own.
const grey = 0x4b4743,
  cream = 0x938878,
  brown = 0x4f3a2a,
  dark = 0x1b1714;
const root = new T.Vector3(-0.085, 0.055, 0); // where the tail meets the rump
const hind = new T.Vector3(-0.05, 0, 0); // what it rocks about when it sits up

// One smooth piece from rump to nose: a body of revolution laid along +x,
// its spine arched up to the head and pressed a little narrow.
const along = (table, s) => {
  for (let i = 0; i < table.length - 1; i++) {
    const [s0, v0] = table[i],
      [s1, v1] = table[i + 1];
    if (s <= s1) return v0 + ((v1 - v0) * (s - s0)) / (s1 - s0 || 1);
  }
  return table[table.length - 1][1];
};
function shaped() {
  if (shapes.duetSquirrel) return;
  const girth = [
    [0, 0.0],
    [0.008, 0.028],
    [0.03, 0.047],
    [0.06, 0.05],
    [0.1, 0.042],
    [0.14, 0.037],
    [0.17, 0.034],
    [0.19, 0.025],
    [0.205, 0.028],
    [0.222, 0.031],
    [0.244, 0.025],
    [0.26, 0.015],
    [0.27, 0.0],
  ];
  const spine = [
    [0, 0.055],
    [0.06, 0.06],
    [0.12, 0.064],
    [0.17, 0.074],
    [0.2, 0.094],
    [0.23, 0.104],
    [0.27, 0.098],
  ];
  const g = new T.LatheGeometry(
    girth.map(([s, r]) => new T.Vector2(r, s)),
    18,
  );
  const a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const rx = a.getX(i),
      s = a.getY(i),
      rz = a.getZ(i);
    // A flatter belly than back.
    const y = rx < 0 ? rx * 0.82 : rx;
    a.setXYZ(i, s - 0.1, along(spine, s) + y, rz * 0.84);
  }
  g.computeVertexNormals();
  shapes.duetSquirrel = g;
  // The tail: a tube along a question mark, fattest in the middle.
  const curve = new T.CatmullRomCurve3(
    [
      [-0.085, 0.055],
      [-0.135, 0.07],
      [-0.165, 0.12],
      [-0.168, 0.185],
      [-0.145, 0.24],
      [-0.1, 0.262],
      [-0.066, 0.24],
    ].map(([x, y]) => new T.Vector3(x, y, 0)),
  );
  const rings = 28,
    sides = 12,
    tube = new T.TubeGeometry(curve, rings, 1, sides, false);
  const t = tube.attributes.position;
  for (let j = 0; j <= rings; j++) {
    const u = j / rings,
      c = curve.getPointAt(u),
      r = 0.016 + 0.034 * Math.sin(PI * min(1, u * 1.15)) ** 0.7;
    for (let k = 0; k <= sides; k++) {
      const i = j * (sides + 1) + k;
      const v = new T.Vector3(t.getX(i), t.getY(i), t.getZ(i)).sub(c);
      const n = v.length() || 1;
      // Pressed flat side to side, as a tail is held.
      v.multiplyScalar(r / n);
      v.z *= 0.72;
      t.setXYZ(i, c.x + v.x, c.y + v.y, c.z + v.z);
    }
  }
  tube.computeVertexNormals();
  shapes.duetSquirrelTail = tube;
}
function body() {
  add('duetSquirrel', 0, 0, 0, 1, 1, 1, grey, 'white', 0, 0, 0, 'fur');
  // A pale belly and throat, the brown wash along the back.
  ball(0.03, 0.045, 0, 0.13, 0.04, 0.062, cream, 'white', 'fur');
  ball(0.0, 0.098, 0, 0.13, 0.022, 0.05, brown, 'white', 'fur');
  ball(0.135, 0.088, 0, 0.06, 0.022, 0.034, cream, 'white', 'fur');
  ball(0.168, 0.099, 0, 0.008, 0.007, 0.011, dark, 'white', 'alloy');
  for (const s of [-1, 1]) {
    // Eyes ringed pale, small rounded ears.
    ball(0.137, 0.113, s * 0.02, 0.018, 0.015, 0.008, cream, 'white', 'fur');
    ball(0.139, 0.114, s * 0.0225, 0.011, 0.011, 0.007, dark, 'white', 'alloy');
    ball(0.112, 0.135, s * 0.017, 0.011, 0.02, 0.008, brown, 'white', 'fur');
    // Forelegs and paws, and the long hind feet under the haunch.
    line(0.07, 0.05, s * 0.017, 0.08, 0.004, s * 0.019, 0.006, grey, 'pole', 'white', 'fur');
    ball(0.083, 0.004, s * 0.019, 0.016, 0.008, 0.012, cream, 'white', 'fur');
    ball(-0.035, 0.008, s * 0.028, 0.058, 0.014, 0.02, grey, 'white', 'fur');
    ball(-0.045, 0.04, s * 0.03, 0.06, 0.055, 0.02, grey, 'white', 'fur');
  }
}
function tail() {
  add('duetSquirrelTail', 0, 0, 0, 1, 1, 1, 0x56514b, 'white', 0, 0, 0, 'fur');
}

// ---- Putting it in the pit -----------------------------------------------
export function squirrel() {
  shaped();
  const P = new T.Vector3(bx, 0, bz);
  const basis = new T.Matrix4(),
    side = new T.Vector3(),
    fwd = new T.Vector3(),
    up = new T.Vector3(),
    rock = new T.Matrix4(),
    flick = new T.Matrix4(),
    a = new T.Matrix4(),
    b = new T.Matrix4();
  let now = { p: A, fwd: new T.Vector3(1, 0, 0), up: UP, act: 'dig', hop: 0 };
  let last = -1;
  // Alarm: a full-sized visitor within a couple of metres sends it up the
  // far side of the trunk until they have gone.
  const alarm = { on: false, calm: 0, legs: null, at: 0, seen: false };
  const fleeFrom = (time, p) => {
    const away = facing(2 * bx - eye.position.x, 2 * bz - eye.position.z);
    const near = facing(p.x, p.z);
    const start = new T.Vector3(),
      n = new T.Vector3();
    bark(near, 0.32, start, n);
    const onBark = now.act === 'cling' || now.act === 'watch';
    const y0 = onBark ? max(0.32, now.p.y) : 0.32;
    alarm.legs = [
      onBark ? null : dash(p.clone(), start.clone().setY(soil(start.x, start.z)), 0.35, 2),
      onBark ? null : mount(start.clone().setY(soil(start.x, start.z)), near, 0.12),
      climb(near, y0, away, 2.05, 0.9),
    ].filter(Boolean);
    alarm.at = time;
    alarm.away = away;
  };
  function where(time) {
    const d = hypot(eye.position.x - now.p.x, eye.position.z - now.p.z);
    const big = lens.height > 0.6 && eye.position.y < 3.2;
    if (!alarm.on && big && d < 1.9) {
      alarm.on = true;
      fleeFrom(time, now.p);
      if (!alarm.seen) {
        alarm.seen = true;
        worked.listen?.('egg', {
          id: 'squirrel',
          name: 'Up the tree',
          line: 'Sent the squirrel outside the Night Owl up its tree.',
        });
      }
    }
    if (alarm.on) {
      let u = time - alarm.at;
      for (const leg of alarm.legs) {
        if (u <= leg.length) return leg.at(u / leg.length);
        u -= leg.length;
      }
      // Up the tree, nose down, waiting for the coast to clear.
      const hold = hang(alarm.away, 2.05, 1, true).at(0);
      if (!big || d > 3) alarm.calm += max(0, time - last);
      else alarm.calm = 0;
      if (alarm.calm > 6) {
        alarm.on = false;
        alarm.calm = 0;
        // Come down and take up the round where it digs.
        const down = climb(alarm.away, 2.05, a0, 0.32, 2.2, true);
        alarm.legs = [down, mount(A, a0, 0.25, true), dash(foot.clone().setY(soil(foot.x, foot.z)), A, 0.7, 3)];
        alarm.resume = time;
      }
      return hold;
    }
    if (alarm.resume !== undefined) {
      let u = time - alarm.resume;
      for (const leg of alarm.legs) {
        if (u <= leg.length) return leg.at(u / leg.length);
        u -= leg.length;
      }
      alarm.shift = time;
      alarm.resume = undefined;
    }
    return playRound(time - (alarm.shift ?? 0));
  }
  function bodyPose(m, time) {
    if (time !== last) {
      now = where(time);
      last = time;
    }
    up.copy(now.up).normalize();
    fwd.copy(now.fwd).addScaledVector(up, -now.fwd.dot(up)).normalize();
    side.crossVectors(fwd, up);
    basis.makeBasis(fwd, up, side);
    // Digging rocks the nose down in quick bobs; sitting up rocks it back.
    let pitch = 0;
    if (now.act === 'dig') pitch = -0.32 - 0.12 * abs(sin(time * 11));
    if (now.act === 'sit') pitch = 0.95 + 0.03 * sin(time * 3);
    a.makeTranslation(hind.x, hind.y, hind.z);
    rock.makeRotationZ(pitch);
    b.makeTranslation(-hind.x, -hind.y, -hind.z);
    const lift = up.clone().multiplyScalar(now.hop + 0.003);
    m.makeTranslation(now.p.x - P.x + lift.x, now.p.y - P.y + lift.y, now.p.z - P.z + lift.z)
      .multiply(basis)
      .multiply(a)
      .multiply(rock)
      .multiply(b);
    return m;
  }
  function tailPose(m, time) {
    bodyPose(m, time);
    // Flicks in little bursts on the ground; laid back flat on the bark.
    let k = 0;
    if (now.act === 'cling' || now.act === 'watch') k = -1.25;
    else if (now.act === 'run') k = -0.55;
    else k = 0.25 * max(0, sin(time * 2.1)) * sin(time * 26);
    // Sitting up, the body tips back; the tail stays up against its back.
    if (now.act === 'sit') k = -0.85 + 0.05 * sin(time * 3);
    a.makeTranslation(root.x, root.y, root.z);
    flick.makeRotationZ(k);
    b.makeTranslation(-root.x, -root.y, -root.z);
    m.multiply(a).multiply(flick).multiply(b);
  }
  animateParts(P.x, 0, P.z, (m, t) => void bodyPose(m, t), () => group(P.x, 0, P.z, 0, body), 30);
  animateParts(P.x, 0, P.z, (m, t) => void tailPose(m, t), () => group(P.x, 0, P.z, 0, tail), 30);
}
