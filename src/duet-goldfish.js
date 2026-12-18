// Moon, the goldfish in the window at Side B Records. Theo keeps her in a
// round bowl on a shipping box against the glass, in the middle pane of
// the north window, where the morning sun finds her. She is named after
// the third of the eight paper fish Nell sent down for The Pelham Bay
// Hour: the lady with very good teeth who swallowed a small piece of the
// moon. Nell lettered the card. Moon circles, idles, rises now and then
// to nibble at the surface, and when somebody stops at the window she
// comes up to the glass and looks at them for as long as they stay.
import * as T from "three";
import {
  add,
  ball,
  pole,
  ring,
  line,
  plane,
  group,
  canvas,
  section,
  animateParts,
  eye,
  pi,
} from "./render.js";
import { hand } from "./handwriting.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

const { sin, cos, min, max, hypot, atan2, exp, sqrt, PI } = Math;

// Side B is shop 0 on the left (west) side: frame group(-4, 0, 12, pi/2),
// so world = (-4 + z, y, 12 - x). The right bay runs 0.875..4.5 with
// mullions at 2.083 and 3.292; its inside sill is at 0.603.
const bowl = { x: 2.69, top: 0.63, z: -0.3 };
const R = 0.1, // inside radius of the bowl
  C = 0.09, // its centre above the box top
  surface = 0.145;
const room = (y) => sqrt(max(0, R * R - (y - C) * (y - C))) - 0.026;

function card() {
  canvas("duetMoonCard", 300, 200, (c, w, h) => {
    c.fillStyle = "#f4ecd6";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(120,96,60,0.35)";
    c.lineWidth = 3;
    c.strokeRect(5, 5, w - 10, h - 10);
    c.fillStyle = "#1f3b63";
    c.textAlign = "center";
    c.font = hand("nell pelham bay", 70, "felt");
    c.fillText("MOON", w / 2, 78);
    // A small crescent beside the name.
    c.beginPath();
    c.arc(252, 50, 18, 0, pi * 2);
    c.fillStyle = "#e2a63a";
    c.fill();
    c.beginPath();
    c.arc(260, 44, 16, 0, pi * 2);
    c.fillStyle = "#f4ecd6";
    c.fill();
    c.fillStyle = "#1f3b63";
    c.font = hand("nell pelham bay", 26, "felt");
    c.fillText("swallowed a small piece of it", w / 2, 122);
    c.fillText("please tap gently", w / 2, 156);
    c.font = hand("nell pelham bay", 24, "felt");
    c.textAlign = "right";
    c.fillText("— N.", w - 24, 188);
  });
}

// Moon herself, nose toward +z, built round the middle of her body.
function body() {
  const gold = 0xe9772b,
    fin = 0xf3a258;
  add("ball", 0, 0, 0, 0.017, 0.02, 0.031, gold);
  add("ball", 0, -0.004, 0.001, 0.014, 0.012, 0.025, 0xf5b56e);
  add("ball", 0, 0.001, 0.012, 0.015, 0.016, 0.017, gold);
  // Gold eyes with black pupils, a little bulging.
  for (const s of [-1, 1]) {
    add("ball", s * 0.0065, 0.0035, 0.0155, 0.0048, 0.0048, 0.0042, 0xe9d49a);
    add("ball", s * 0.0084, 0.0035, 0.0162, 0.0026, 0.0028, 0.0024, 0x141210);
    // Pectoral fins.
    add(
      "ball",
      s * 0.0085,
      -0.0055,
      0.006,
      0.01,
      0.0012,
      0.008,
      fin,
      "white",
      0,
      0,
      s * 0.55,
    );
  }
  add("ball", 0, -0.0012, 0.0212, 0.0046, 0.0036, 0.003, 0xd25a34);
  // The dorsal fin, tall and soft.
  add("ball", 0, 0.0115, -0.002, 0.0014, 0.013, 0.021, fin, "white", -0.2);
  // A pale belly fin pair.
  for (const s of [-1, 1])
    add(
      "ball",
      s * 0.003,
      -0.01,
      -0.006,
      0.0012,
      0.007,
      0.01,
      fin,
      "white",
      0.3,
      0,
      s * 0.2,
    );
}
// The double fan tail, hinged at z = -0.014.
function tail() {
  for (const s of [-1, 1]) {
    add(
      "ball",
      s * 0.0065,
      0.002,
      -0.028,
      0.0013,
      0.022,
      0.027,
      0xf39a4a,
      "white",
      0,
      s * 0.34,
      0,
    );
    add(
      "ball",
      s * 0.0085,
      0.0025,
      -0.036,
      0.0011,
      0.016,
      0.014,
      0xf8c690,
      "white",
      0,
      s * 0.34,
      0,
    );
  }
  add("ball", 0, 0.001, -0.017, 0.008, 0.01, 0.008, 0xe9772b);
}

function crate() {
  const wood = 0xb88958;
  add("box", 0, bowl.top / 2, 0, 0.36, bowl.top, 0.33, wood, "wood");
  add("box", 0, bowl.top - 0.006, 0, 0.372, 0.012, 0.342, 0x9c7048, "wood");
  // A stencilled side, as on the shipping boxes behind the counter.
  for (let j = 0; j < 4; j++)
    add(
      "box",
      0,
      0.06 + j * 0.15,
      0.1658,
      0.36,
      0.006,
      0.002,
      0x8c6238,
      "wood",
    );
}

function castle() {
  const pink = 0xd6a3ad,
    dark = 0x3b2730;
  add("box", 0, 0.012, 0, 0.042, 0.024, 0.03, pink);
  for (const s of [-1, 1]) {
    pole(s * 0.018, 0.022, 0, 0.0075, 0.044, pink);
    for (let k = 0; k < 4; k++) {
      const a = (k * pi) / 2 + pi / 4;
      add(
        "box",
        s * 0.018 + 0.0062 * cos(a),
        0.0465,
        0.0062 * sin(a),
        0.0035,
        0.005,
        0.0035,
        pink,
      );
    }
  }
  for (let k = -1; k <= 1; k++)
    add("box", k * 0.009, 0.0265, 0.0135, 0.004, 0.005, 0.003, pink);
  add("box", 0, 0.007, 0.0152, 0.009, 0.013, 0.001, dark);
  add("ball", 0, 0.0135, 0.0152, 0.009, 0.006, 0.001, dark);
}

function weed() {
  const green = 0x3f7d3a;
  for (let k = 0; k < 3; k++) {
    const a = k * 2.1,
      tx = 0.008 * cos(a),
      tz = 0.008 * sin(a),
      h = 0.07 + 0.015 * k;
    line(0, 0, 0, tx, h, tz, 0.0013, green);
    for (let j = 1; j < 7; j++) {
      const u = j / 7;
      add(
        "ball",
        tx * u,
        h * u,
        tz * u,
        0.011,
        0.0015,
        0.004,
        0x4f9444,
        "white",
        0,
        a + j * 1.3,
        0.25,
      );
    }
  }
}

export function goldfish() {
  card();
  const r = variation(4410);
  const fish = {
    pos: new T.Vector3(0.04, 0.09, 0),
    yaw: 0,
    pitch: 0,
    mode: "roam",
    until: 0,
    theta: 0.4,
    dir: 1,
    flip: 12 + r() * 10,
    nibble: 18 + r() * 12,
    last: -1,
    wag: 0,
    swim: 0,
    body: new T.Matrix4(),
  };
  const E = new T.Euler(),
    Q = new T.Quaternion(),
    one = new T.Vector3(1, 1, 1),
    seen = new T.Vector3(),
    target = new T.Vector3(),
    step = new T.Vector3(),
    tmp = new T.Matrix4(),
    hinge = new T.Matrix4().makeTranslation(0, 0, -0.014),
    unhinge = new T.Matrix4().makeTranslation(0, 0, 0.014);
  const turn = (from, to, k) => {
    let d = to - from;
    while (d > PI) d -= 2 * PI;
    while (d < -PI) d += 2 * PI;
    return from + d * k;
  };

  function think(time) {
    if (time === fish.last) return;
    const dt = fish.last < 0 ? 0 : min(0.1, max(0, time - fish.last));
    fish.last = time;
    // Where the visitor's eye is, in the bowl's own frame.
    eye.getWorldPosition(seen);
    const ex = 12 - seen.z - bowl.x,
      ey = seen.y - bowl.top,
      ez = seen.x + 4 - bowl.z;
    const near = hypot(ex, ey - C, ez) < 1.7;
    let speed = 0.07,
      faceEye = false,
      wantPitch = 0;

    if (fish.mode === "dart") {
      fish.theta += fish.dir * dt * 7.5;
      target.set(
        0.056 * sin(fish.theta),
        0.092 + 0.012 * sin(time * 9),
        0.056 * cos(fish.theta),
      );
      speed = 0.45;
      if (time > fish.until) {
        fish.mode = "sulk";
        fish.until = time + 2.2;
      }
    } else if (fish.mode === "sulk") {
      // Low at the back, among the weed, gathering herself.
      target.set(0.02, 0.05, -0.045);
      speed = 0.12;
      if (time > fish.until) fish.mode = "roam";
    } else if (near) {
      // Up to the glass on the visitor's side, eye to eye as near as the
      // bowl allows, hanging there with small fin strokes.
      const h = hypot(ex, ez) || 1;
      const y = min(
        0.122,
        max(0.055, C + ((ey - C) / hypot(ex, ey - C, ez)) * 0.05),
      );
      const rr = room(y);
      target.set((ex / h) * rr, y + 0.002 * sin(time * 1.9), (ez / h) * rr);
      speed = 0.09;
      faceEye = true;
      wantPitch = -max(-0.35, min(0.35, atan2(ey - fish.pos.y, h))) * 0.6;
    } else {
      // Round and round, at her own pace, sometimes the other way, and now
      // and then up to the top for whatever floats there.
      if (time > fish.flip) {
        fish.dir = -fish.dir;
        fish.flip = time + 14 + r() * 16;
      }
      if (fish.mode === "nibble" && time > fish.until) {
        fish.mode = "roam";
        fish.nibble = time + 20 + r() * 20;
      }
      if (fish.mode === "roam" && time > fish.nibble) {
        fish.mode = "nibble";
        fish.until = time + 3;
      }
      fish.theta += fish.dir * dt * (0.7 + 0.45 * sin(time * 0.37));
      if (fish.mode === "nibble") {
        target.set(
          0.03 * sin(fish.theta),
          surface - 0.012,
          0.03 * cos(fish.theta),
        );
        wantPitch = -0.55;
      } else {
        const y = 0.09 + 0.022 * sin(time * 0.23),
          rr = min(room(y), 0.046 + 0.01 * sin(time * 0.31));
        target.set(rr * sin(fish.theta), y, rr * cos(fish.theta));
      }
    }

    // Glide toward the target, no faster than she likes.
    step.subVectors(target, fish.pos);
    const want = step.length(),
      most = speed * dt;
    if (want > most) step.multiplyScalar(most / want);
    else step.multiplyScalar(1 - exp(-dt * 3));
    fish.pos.add(step);
    // Keep her inside the glass.
    fish.pos.y = min(surface - 0.01, max(0.032, fish.pos.y));
    const lim = room(fish.pos.y),
      rad = hypot(fish.pos.x, fish.pos.z);
    if (rad > lim)
      fish.pos.set(
        (fish.pos.x * lim) / rad,
        fish.pos.y,
        (fish.pos.z * lim) / rad,
      );

    const moving = dt > 0 ? step.length() / dt : 0;
    let wantYaw = fish.yaw;
    if (faceEye) wantYaw = atan2(ex - fish.pos.x, ez - fish.pos.z);
    else if (moving > 0.004) wantYaw = atan2(step.x, step.z);
    const k = 1 - exp(-dt * (fish.mode === "dart" ? 14 : 3.5));
    fish.yaw = turn(fish.yaw, wantYaw, k);
    fish.pitch += (wantPitch - fish.pitch) * k;

    // The tail beats harder the faster she goes.
    const rate = fish.mode === "dart" ? 13 : faceEye ? 5 : 7;
    fish.swim += dt * rate;
    const amp =
      fish.mode === "dart"
        ? 0.55
        : faceEye
          ? 0.12
          : 0.22 + min(0.2, moving * 3);
    fish.wag = amp * sin(fish.swim);

    E.set(fish.pitch, fish.yaw + 0.05 * sin(fish.swim + 1.2), 0, "YXZ");
    fish.body.compose(fish.pos, Q.setFromEuler(E), one);
  }

  const wake = 16;
  group(-4, 0, 12, pi / 2, () =>
    section(-1, true, "shop", () =>
      group(bowl.x, 0, bowl.z, 0, () => {
        crate();
        group(0, bowl.top, 0, 0, () => {
          // Gravel, a castle and a sprig of weed on the floor of the bowl.
          for (let j = 0; j < 46; j++) {
            const a = j * 2.3999,
              d = 0.05 * sqrt((j + 0.5) / 46),
              s = 0.006 + 0.004 * r();
            add(
              "pebble",
              d * cos(a),
              0.006 + 0.003 * r(),
              d * sin(a),
              s,
              s * 0.7,
              s,
              [0x2d4f7a, 0xd9d2c3, 0x8c5a3c, 0x3f7a5b, 0xe2b04a][j % 5],
            );
          }
          group(-0.03, 0.01, -0.03, 0.5, castle);
          animateParts(
            0.034,
            0.012,
            -0.018,
            (m, time) => {
              m.makeRotationZ(0.1 * sin(time * 0.8));
              m.multiply(tmp.makeRotationX(0.07 * sin(time * 0.57 + 1)));
              return false;
            },
            weed,
            wake,
          );
          animateParts(
            0,
            0,
            0,
            (m, time) => {
              think(time);
              m.copy(fish.body);
              return false;
            },
            body,
            wake,
          );
          animateParts(
            0,
            0,
            0,
            (m, time) => {
              think(time);
              m.copy(fish.body)
                .multiply(hinge)
                .multiply(tmp.makeRotationY(fish.wag))
                .multiply(unhinge);
              return false;
            },
            tail,
            wake,
          );
          // The glass: a flat foot, the round bowl, the rolled lip and
          // the water's skin.
          pole(0, 0.003, 0, 0.05, 0.006, 0xd5e6df, "white", "bottleglass");
          ball(0, C, 0, 2 * R, 2 * R, 2 * R, 0xcfe3dc, "white", "bottleglass");
          ring(
            0,
            C + 0.077,
            0,
            0.064,
            0.0032,
            0xdcece6,
            pi / 2,
            0,
            "bottleglass",
          );
          pole(
            0,
            surface,
            0,
            sqrt(R * R - (surface - C) ** 2) - 0.002,
            0.0015,
            0x9cc7bf,
            "white",
            "bottleglass",
          );
          // Nell's card, propped against the bowl and facing the street.
          plane(
            -0.088,
            0.03,
            0.118,
            0.078,
            0.052,
            0xffffff,
            "duetMoonCard",
            0,
            -0.32,
            0.06,
            "label",
          );
          plane(
            -0.088,
            0.03,
            0.1175,
            0.078,
            0.052,
            0xe8dfc8,
            "white",
            pi,
            0.32,
            -0.06,
          );
        });
      }),
    ),
  );

  // Tap the window pane in front of her.
  let found = false;
  touch(
    -4 + 0.055,
    bowl.top + C,
    12 - bowl.x,
    0.11,
    0.9,
    () => "Tap the glass",
    (audio) => {
      audio?.toy?.(
        "marble",
        [
          [93, 0.5],
          [93, 1],
        ],
        0.09,
      );
      fish.mode = "dart";
      fish.dir = fish.pos.x >= 0 ? 1 : -1;
      fish.theta = atan2(fish.pos.x, fish.pos.z);
      fish.until = (fish.last > 0 ? fish.last : 0) + 1.4;
      if (!found) {
        found = true;
        worked.listen?.("egg", {
          id: "goldfish",
          name: "A small piece of the moon",
          line: "Theo named the shop's goldfish after the third of Nell's paper fish, the lady who swallowed a small piece of the moon. She comes to the glass for anyone who stops.",
        });
      }
    },
  );
}
