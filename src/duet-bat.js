// A little brown bat sleeps under the cap of the lamp outside 47. By day it
// hangs head down from the cap's rim, wrapped in its own wings like a folded
// umbrella, breathing slowly; seen from below it is a small brown fig
// against the iron. When the photocells light this lamp (it is the first on
// the street to come on) the bat wakes, opens an eye, stretches its wings
// wide, lets go and drops, and then goes hunting round the light it slept
// on: fast ragged loops, sudden dips after insects, swings out along the
// street and back. Now and then it comes home, flips, hangs a while with its
// eyes open, and goes out again. The lamp is its house by day and its
// larder by night.
import * as T from "three";
import { add, line, group, shapes, animateParts, eye, pi } from "./render.js";
import { lampPower } from "./moment.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

const { sin, cos, min, max, atan2, hypot, abs } = Math;

// The lamp on the east curb outside 47 (street.js: lamp(10.26, 6)). Its cap
// is a cone frustum: underside at y 4.4915 with radius 0.353, the lantern
// glass below it reaching radius 0.278 at its top.
const post = { x: 10.26, z: 6 };
const capUnder = 4.4915;
// Roosting on the sidewalk side of the cap, its back to 47.
const outward = new T.Vector3(1, 0, 0);
const roost = new T.Vector3(0.318, capUnder - 0.04, 0);
// Lamps here switch on first (moment.js lanternPower: trigger 0 for z > 4).
const lit = () => lampPower.value > 0.3;

const brown = 0x7a5a3e,
  dark = 0x3c2c22,
  skin = 0x4a3428,
  membrane = 0x4b382d;

// Wing membranes, built in the body's x-z plane (x out along the span, z
// forward), from a shape drawn in x-y with y forward. The lit mode draws both
// faces. s = 1 is the bat's right wing, s = -1 its left.
const wrist = 0.055;
function membranes() {
  if (shapes.duetBatArm1) return;
  const arm = [
    [0, 0.006],
    [0.03, 0.012],
    [0.055, 0.008],
    [0.057, -0.004],
    [0.046, -0.028],
    [0.032, -0.031],
    [0.016, -0.044],
    [0, -0.041],
  ];
  // The hand, from the wrist: thumb, three long fingers, a scalloped edge.
  const hand = [
    [0, 0.008],
    [0.035, 0.006],
    [0.071, -0.004],
    [0.064, -0.016],
    [0.05, -0.019],
    [0.046, -0.034],
    [0.032, -0.031],
    [0.022, -0.046],
    [0.009, -0.032],
    [0.001, -0.006],
  ];
  const build = (pts, s) => {
    const shape = new T.Shape(pts.map(([x, y]) => new T.Vector2(s * x, y)));
    const g = new T.ShapeGeometry(shape);
    g.rotateX(pi / 2);
    return g;
  };
  for (const s of [-1, 1]) {
    shapes["duetBatArm" + (s + 1)] = build(arm, s);
    shapes["duetBatHand" + (s + 1)] = build(hand, s);
  }
  shapes.duetBatBall = new T.SphereGeometry(0.5, 10, 8);
  const ear = new T.ConeGeometry(0.5, 1, 7);
  ear.translate(0, 0.5, 0);
  shapes.duetBatEar = ear;
}

// The bat's own frame: nose +z, back +y, right wing +x. Body centre at 0.
const eyeAt = (s) => new T.Vector3(s * 0.0055, 0.0035, 0.034);
const mouthAt = new T.Vector3(0, -0.0035, 0.0405);
function torso() {
  add(
    "duetBatBall",
    0,
    0,
    0,
    0.022,
    0.02,
    0.05,
    brown,
    "white",
    0,
    0,
    0,
    "fur",
  );
  // Darker shoulders and a paler belly.
  add(
    "duetBatBall",
    0,
    0.003,
    0.012,
    0.02,
    0.016,
    0.024,
    0x6b4c34,
    "white",
    0,
    0,
    0,
    "fur",
  );
  add(
    "duetBatBall",
    0,
    -0.004,
    -0.004,
    0.017,
    0.012,
    0.036,
    0x9a7a5a,
    "white",
    0,
    0,
    0,
    "fur",
  );
  // Head and muzzle.
  add(
    "duetBatBall",
    0,
    0.001,
    0.029,
    0.017,
    0.015,
    0.018,
    brown,
    "white",
    0,
    0,
    0,
    "fur",
  );
  add("duetBatBall", 0, -0.0015, 0.0385, 0.009, 0.0075, 0.009, skin);
  add("duetBatBall", 0, 0.0005, 0.0428, 0.004, 0.003, 0.0025, 0x2a1d17);
  // Ears, up and a little out and back.
  for (const s of [-1, 1])
    add(
      "duetBatEar",
      s * 0.0048,
      0.0055,
      0.03,
      0.0065,
      0.012,
      0.004,
      skin,
      "white",
      -0.35,
      0,
      -0.38 * s,
    );
  // Feet behind, little hooked toes; the tail membrane between the legs.
  for (const s of [-1, 1]) {
    line(s * 0.006, -0.002, -0.022, s * 0.007, 0.0, -0.039, 0.0011, skin);
    for (const k of [-1, 0, 1])
      line(
        s * 0.007,
        0,
        -0.039,
        s * 0.007 + k * 0.0014,
        0.0016,
        -0.0425,
        0.0005,
        0x241812,
      );
  }
  add("duetBatBall", 0, -0.001, -0.03, 0.014, 0.003, 0.016, membrane);
}
function wraps() {
  // The wings folded round the body like a cloak, closed over the belly.
  for (const s of [-1, 1])
    add(
      "duetBatBall",
      s * 0.0085,
      -0.0035,
      -0.001,
      0.0125,
      0.017,
      0.056,
      dark,
      "white",
      0,
      0,
      s * 0.25,
    );
}
function wing(s, part) {
  if (part === "arm") {
    add("duetBatArm" + (s + 1), 0, 0, 0, 1, 1, 1, membrane);
    // Forearm along the leading edge, upper arm at the shoulder.
    line(s * 0.004, 0.0006, 0.006, s * 0.03, 0.0006, 0.012, 0.0012, skin);
    line(s * 0.03, 0.0006, 0.012, s * wrist, 0.0006, 0.008, 0.0011, skin);
  } else {
    add("duetBatHand" + (s + 1), s * wrist, 0, 0, 1, 1, 1, membrane);
    // Thumb claw and the finger bones fanning out from the wrist.
    line(
      s * wrist,
      0.0008,
      0.008,
      s * (wrist + 0.006),
      0.0012,
      0.013,
      0.0008,
      0x241812,
    );
    for (const [x, z] of [
      [0.071, -0.004],
      [0.046, -0.034],
      [0.022, -0.046],
    ])
      line(s * wrist, 0.0007, 0.004, s * (wrist + x), 0.0007, z, 0.0006, skin);
  }
}
function eyeball(s) {
  const e = eyeAt(s);
  add("duetBatBall", e.x, e.y, e.z, 0.003, 0.003, 0.0026, 0x0b0908);
  // A pin of light in it.
  add(
    "duetBatBall",
    e.x + s * 0.0004,
    e.y + 0.0008,
    e.z + 0.0012,
    0.0008,
    0.0008,
    0.0006,
    0xf2ece2,
  );
}
function mouth() {
  const m = mouthAt;
  add("duetBatBall", m.x, m.y, m.z, 0.0058, 0.0042, 0.0034, 0xa84e60);
  // Four tiny teeth, the canines longest.
  for (const s of [-1, 1])
    for (const d of [-1, 1])
      line(
        m.x + s * 0.0021,
        m.y + d * 0.0018,
        m.z + 0.0012,
        m.x + s * 0.0019,
        m.y + d * (0.0018 - (s > 0 ? 0.0011 : 0.0009)),
        m.z + 0.0014,
        0.00045,
        0xf4efe4,
      );
}

const smooth = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const bump = (u, a, b) => smooth((u - a) / (b - a));

// The hunt, in the lamp's own frame: ragged loops round the light, a slow
// swing out along the curb and back, dives after insects and quick jinks.
function path(t, out) {
  const phi = 3.0 * t + 0.9 * sin(1.3 * t) + 0.5 * sin(0.41 * t);
  const R = 1.15 + 0.6 * sin(0.83 * t + 0.6 * sin(2.1 * t));
  const jink = 0.18 * sin(11 * t) * max(0, sin(0.5 * t)) ** 12;
  out.set(
    R * sin(phi) + 0.8 * sin(0.17 * t + 1.0) + jink,
    4.0 +
      0.5 * sin(0.66 * t) +
      0.2 * sin(2.7 * t + 1) -
      0.4 * max(0, sin(0.9 * t + 2)) ** 8,
    R * cos(phi) + 1.6 * sin(0.12 * t + 0.4),
  );
  out.x = min(3.2, max(-3.2, out.x));
  return out;
}

export function bat() {
  membranes();
  const r = variation(4117);
  const b = {
    mode: lit() ? "hunt" : "sleep",
    since: 0,
    until: 0,
    last: -1,
    pos: roost.clone(),
    q: new T.Quaternion(),
    heading: 0,
    roll: 0,
    eyes: [0.12, 0.12], // left, right: 0 shut, 1 open
    yawn: 0,
    wings: 0, // 0 folded away, 1 out
    a1: 0,
    a2: 0,
    breathe: 1,
    peek: -1,
    swoop: -1,
    swoopTo: new T.Vector3(),
    from: new T.Vector3(),
    fromQ: new T.Quaternion(),
    seen: false,
  };
  const hangQ = new T.Quaternion().setFromRotationMatrix(
    new T.Matrix4().makeBasis(
      new T.Vector3(0, 0, -1),
      outward.clone(),
      new T.Vector3(0, -1, 0),
    ),
  );
  b.q.copy(hangQ);
  const p = new T.Vector3(),
    prev = new T.Vector3(),
    tmpV = new T.Vector3(),
    E = new T.Euler(),
    fq = new T.Quaternion(),
    B = new T.Matrix4(),
    M = new T.Matrix4(),
    S = new T.Matrix4(),
    one = new T.Vector3(1, 1, 1);
  let follow = () => {};
  // A hunt clock that starts where the drop leaves off.
  let huntT0 = r() * 50;

  function flightQ(v, dt) {
    if (v.lengthSq() < 1e-8) return fq;
    const h = atan2(v.x, v.z);
    let dh = h - b.heading;
    while (dh > pi) dh -= 2 * pi;
    while (dh < -pi) dh += 2 * pi;
    b.heading = h;
    const turn = dt > 0 ? dh / dt : 0;
    b.roll += (min(0.9, max(-0.9, -turn * 0.14)) - b.roll) * min(1, dt * 8);
    const pitch = -atan2(v.y, hypot(v.x, v.z)) * 0.7;
    return fq.setFromEuler(E.set(pitch, h, b.roll, "YXZ"));
  }

  function hunting(time, out) {
    const t = time - huntT0;
    path(t, out);
    if (b.swoop >= 0) {
      const u = (time - b.swoop) / 2.4;
      if (u >= 1) b.swoop = -1;
      else out.lerp(b.swoopTo, sin(pi * u) ** 1.4);
    }
    return out;
  }

  function think(time) {
    if (time === b.last) return;
    const dt = b.last < 0 ? 0 : min(0.1, max(0, time - b.last));
    b.last = time;
    const on = lit();
    const u = time - b.since;
    follow();
    b.breathe = 1 + 0.045 * sin(time * 1.3);
    prev.copy(b.pos);

    if (b.mode === "sleep" || b.mode === "rest") {
      b.pos.copy(roost);
      b.q.copy(hangQ);
      b.wings = 0;
      const awake = b.mode === "rest";
      let left = awake ? 1 : 0.12,
        right = awake ? 1 : 0.12;
      b.yawn = 0;
      // A peek: one eye opens, a long yawn with the teeth showing, then the
      // eye shuts and the bat shuffles deeper into its wings.
      if (b.peek >= 0) {
        const k = time - b.peek;
        if (k > 4.2) b.peek = -1;
        else {
          left = max(left, bump(k, 0.1, 0.6) * (1 - bump(k, 3.3, 3.9)));
          b.yawn = bump(k, 1.2, 1.8) * (1 - bump(k, 2.6, 3.1));
          b.breathe *= 1 + 0.08 * b.yawn;
        }
      }
      b.eyes[0] = left;
      b.eyes[1] = right;
      if (b.mode === "sleep" && on) {
        if (!b.until) b.until = time + 5 + r() * 4;
        if (time > b.until && b.peek < 0) {
          b.mode = "wake";
          b.since = time;
        }
      } else if (b.mode === "rest" && time > b.until) {
        if (on) drop(time);
        else {
          b.mode = "sleep";
          b.until = 0;
        }
      }
    } else if (b.mode === "wake") {
      // Eyes open, a stretch: the wings come out of the cloak and spread
      // wide, beat twice slowly while it hangs, fold, and it lets go.
      b.pos.copy(roost);
      b.q.copy(hangQ);
      b.eyes[0] = b.eyes[1] = max(0.12, bump(u, 0.2, 0.7));
      b.yawn = bump(u, 0.6, 0.9) * (1 - bump(u, 1.2, 1.5)) * 0.7;
      b.wings = bump(u, 1.0, 1.5) * (1 - bump(u, 3.4, 3.8) * 0.4);
      b.a1 =
        -0.25 +
        0.35 * sin((u - 1.5) * 4) * bump(u, 1.6, 2.0) * (1 - bump(u, 2.9, 3.2));
      b.a2 = 0.2 * sin((u - 1.6) * 4);
      if (u > 3.9) drop(time);
    } else if (b.mode === "drop") {
      // Falls half a metre while the wings find the air, then flies.
      const k = smooth(u / 1.4);
      hunting(time, tmpV);
      p.copy(b.from).addScaledVector(outward, 0.25 * k).y -=
        0.55 * sin(min(1, u / 0.8) * pi * 0.5);
      b.pos.lerpVectors(p, tmpV, k);
      b.eyes[0] = b.eyes[1] = 1;
      b.wings = 1;
      b.yawn = 0;
      flap(time, 0.6 + 0.4 * k);
      const v = tmpV.copy(b.pos).sub(prev);
      flightQ(v, dt);
      b.q.slerpQuaternions(b.fromQ, fq, smooth(u / 0.5));
      if (u > 1.4) {
        b.mode = "hunt";
        b.since = time;
        b.until = time + 55 + r() * 40;
      }
    } else if (b.mode === "hunt") {
      if (!b.until) b.until = time + 40 + r() * 40;
      hunting(time, b.pos);
      b.eyes[0] = b.eyes[1] = 1;
      b.wings = 1;
      flap(time, 1);
      flightQ(tmpV.copy(b.pos).sub(prev), dt);
      b.q.copy(fq);
      if ((time > b.until || !on) && b.swoop < 0) {
        b.mode = "home";
        b.since = time;
        b.from.copy(b.pos);
      }
    } else if (b.mode === "home") {
      // Back to the cap: swings in from below and outside, flips, hangs.
      const k = smooth(u / 2.2);
      hunting(time, tmpV);
      tmpV.lerp(
        p
          .copy(roost)
          .addScaledVector(outward, 0.3)
          .setY(roost.y - 0.25),
        k,
      );
      if (u > 2.2) tmpV.copy(p).lerp(roost, smooth((u - 2.2) / 0.5));
      b.pos.copy(tmpV);
      b.wings = 1 - bump(u, 2.55, 2.9);
      b.eyes[0] = b.eyes[1] = 1;
      flap(time, 1 - 0.5 * bump(u, 2.2, 2.7));
      flightQ(tmpV.copy(b.pos).sub(prev), dt);
      b.q.copy(fq).slerp(hangQ, bump(u, 2.15, 2.7));
      if (u > 2.95) {
        b.mode = "rest";
        b.since = time;
        b.until = time + 12 + r() * 14;
      }
    }
  }

  function drop(time) {
    b.mode = "drop";
    b.since = time;
    b.from.copy(roost);
    b.fromQ.copy(hangQ);
    huntT0 = time - r() * 60 - 1.4;
  }

  function flap(time, strength) {
    const w = time * 52;
    b.a1 = strength * (0.15 + 0.85 * sin(w));
    b.a2 = strength * 0.55 * sin(w - 0.7);
  }

  // Parts are posed relative to the lamp's foot.
  const hidden = (m) => (m.makeScale(1e-4, 1e-4, 1e-4), false);
  const base = (m, time) => {
    think(time);
    return m.compose(b.pos, b.q, one);
  };
  const about = (m, at, s) =>
    m
      .multiply(M.makeTranslation(at.x, at.y, at.z))
      .multiply(s)
      .multiply(M.makeTranslation(-at.x, -at.y, -at.z));
  const origin = new T.Vector3();
  const shoulder = new T.Vector3();

  const R = 32;
  group(post.x, 0, post.z, 0, () => {
    animateParts(
      0,
      0,
      0,
      (m, time) => {
        base(m, time);
        return (m.multiply(S.makeScale(b.breathe, b.breathe, 1)), false);
      },
      torso,
      R,
    );
    animateParts(
      0,
      0,
      0,
      (m, time) => {
        base(m, time);
        const f = 1 - b.wings;
        if (f < 0.02) return hidden(m);
        return (
          about(
            m,
            origin,
            S.makeScale(
              0.6 + 0.4 * f * b.breathe,
              0.6 + 0.4 * f,
              0.85 + 0.15 * f,
            ),
          ),
          false
        );
      },
      wraps,
      R,
    );
    for (const s of [-1, 1]) {
      const wristAt = new T.Vector3(s * wrist, 0, 0);
      animateParts(
        0,
        0,
        0,
        (m, time) => {
          base(m, time);
          if (b.wings < 0.02) return hidden(m);
          m.multiply(M.makeRotationZ(s * b.a1));
          return (
            about(m, shoulder, S.makeScale(b.wings, 1, 0.3 + 0.7 * b.wings)),
            false
          );
        },
        () => wing(s, "arm"),
        R,
      );
      animateParts(
        0,
        0,
        0,
        (m, time) => {
          base(m, time);
          if (b.wings < 0.02) return hidden(m);
          m.multiply(M.makeRotationZ(s * b.a1));
          about(m, shoulder, S.makeScale(b.wings, 1, 0.3 + 0.7 * b.wings));
          return (about(m, wristAt, M.clone().makeRotationZ(s * b.a2)), false);
        },
        () => wing(s, "hand"),
        R,
      );
      // s = -1 is the left eye, which is the one a peek opens.
      animateParts(
        0,
        0,
        0,
        (m, time) => {
          base(m, time);
          const open = b.eyes[s < 0 ? 0 : 1];
          return (
            about(m, eyeAt(s), S.makeScale(1, max(0.08, open), 1)),
            false
          );
        },
        () => eyeball(s),
        R,
      );
    }
    animateParts(
      0,
      0,
      0,
      (m, time) => {
        base(m, time);
        if (b.yawn < 0.02) return hidden(m);
        return (
          about(m, mouthAt, S.makeScale(0.5 + 0.5 * b.yawn, b.yawn, b.yawn)),
          false
        );
      },
      mouth,
      R,
    );
  });

  // The hand follows the bat: at the cap by day, on the wing at night.
  const hand = touch(
    post.x + roost.x,
    roost.y,
    post.z + roost.z,
    0.09,
    3.6,
    () =>
      b.mode === "hunt" || b.mode === "drop"
        ? "Watch the bat"
        : b.mode === "sleep"
          ? "Peek at the sleeping bat"
          : "Look at the bat",
    (audio) => {
      const time = b.last;
      if (b.mode === "hunt") {
        if (b.swoop >= 0) return;
        // A close pass: in toward you at head height and away again.
        tmpV.copy(eye.position).sub(new T.Vector3(post.x, 0, post.z));
        const side = new T.Vector3(-tmpV.z, 0, tmpV.x)
          .normalize()
          .multiplyScalar(0.45);
        b.swoopTo.copy(tmpV).add(side);
        b.swoopTo.y = max(1.2, eye.position.y + 0.25);
        b.swoop = time;
        audio?.toy?.("wind");
      } else if (b.mode === "sleep" || b.mode === "rest") {
        if (b.peek >= 0) return;
        b.peek = time;
        audio?.toy?.(
          "comb",
          [
            [98, 0.15],
            [101, 0.15],
            [96, 0.4],
          ],
          0.1,
        );
      } else return;
      if (!b.seen) {
        b.seen = true;
        worked.listen?.("egg", {
          id: "bat",
          name: "Lamplight supper",
          line: "Found the little brown bat that sleeps under the cap of the lamp outside 47, and hunts round it once it lights.",
        });
      }
    },
  );
  // Keep the hand on the bat, a little wider while it is flying.
  follow = () => {
    hand.at.set(post.x + b.pos.x, b.pos.y, post.z + b.pos.z);
    hand.radius = b.mode === "hunt" || b.mode === "drop" ? 0.35 : 0.09;
  };
  // For the review harness: force the evening and the hunt.
  if (typeof window !== "undefined")
    window.__duetBat = {
      state: b,
      wake: () => {
        b.mode = "sleep";
        b.until = 0.0001;
      },
      peek: () => (b.peek = b.last),
    };
}
