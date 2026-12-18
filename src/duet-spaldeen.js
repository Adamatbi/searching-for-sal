// Up on the awning. A pink rubber ball, the high-bounce kind the stoop and
// stickball games on Hudson Street have always run on, has bounced up onto
// the striped awning of the Hudson Market and rolled down into the fold
// behind the valance, where the fabric meets the lip and nothing comes back.
// Its top just shows over the edge from the fire escape and from upstairs
// across the street. Beside it, half sunk in old leaves, is another one that
// went up years ago and has been bleached by the sun to the colour of a
// sugared almond. Below, leaning on the door pier, is the market's corn
// broom, which someone has plainly already fetched out to try.
//
// Take the broom and knock the ball down: two thumps on the underside of the
// valance and the fresh ball hops the lip, drops three metres to the flags
// and bounces, and bounces, and bounces, out across the sidewalk and off the
// curb into the gutter, where the crown of the road rolls it back against the
// kerb. The old one only shivers. It is never coming down.
//
// Pick the ball up from the gutter and it goes straight back up where it
// came from, the way they always do. Left in the gutter while nobody is
// looking, it is up there again by the time anyone comes back.
import * as T from "three";
import { add, group, animateParts, eye, pi } from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";

const { sin, abs, max, min, sqrt, hypot } = Math;

// The awning belongs to the market at 46 (block.js): its frame sits at
// x -4, z 2, turned a quarter so local x runs to world -z and local z to
// world +x. The fabric falls at 0.4 rad to the valance, whose inner face is
// local z 1.775 (world x -2.225) and whose top is at y 3.08. A ball of
// radius r touching both the fabric and that face sits with its centre at
// local z 1.743, y 3.100.
const r = 0.032,
  slope = 0.4,
  lip = -4 + 1.775, // inner face of the valance, world x
  // The live ball, above the market door, and the old one over the flowers.
  U = new T.Vector3(-4 + 1.743, 3.1, 3.25),
  O = new T.Vector3(-4 + 1.743, 3.093, 2.58);
// Height of the top of the fabric at world x, on the run down to the lip.
const fabric = (x) => 3.4108 - (x + 4 - 0.9249) * Math.tan(slope);

// The kerb on the west side: the flags stop at x 1.66, where the curb's road
// face drops 0.12 m to the gutter strip.
const curb = 1.66,
  gutter = -0.1175;

const pink = 0xf2779a,
  bleached = 0xecd3cc;

// The fall, worked out once: from the hop over the lip to rest. Samples at
// 60 a second: position and turn. 'hits' are the impact times for the sound.
function fall() {
  const g = 9.8,
    bounce = 0.78,
    dt = 1 / 600,
    path = [],
    hits = [];
  let x = U.x,
    y = U.y,
    z = U.z,
    vx = 0.86,
    vy = 1.8,
    vz = 0.085;
  const q = new T.Quaternion(),
    dq = new T.Quaternion(),
    w = new T.Vector3(0.6, 0.4, -11),
    axis = new T.Vector3();
  let rest = false;
  for (let n = 0; n < 600 * 16 && !rest; n++) {
    vy -= g * dt;
    x += vx * dt;
    y += vy * dt;
    z += vz * dt;
    // Dropping past the kerb edge, the ball meets its road face.
    if (y < -0.004 && x - r < curb && x > curb - r * 0.5) {
      x = curb + r;
      if (vx < 0) vx = -vx * 0.35;
    }
    const inGutter = x >= curb,
      floor = (inGutter ? gutter : 0) + r;
    let grounded = false;
    if (y <= floor) {
      y = floor;
      if (vy < -0.4) {
        hits.push([n * dt, -vy]);
        vy = -vy * bounce;
        vx *= 0.9;
        vz *= 0.88;
      } else {
        vy = 0;
        grounded = true;
      }
      w.set(vz / r, 0, -vx / r);
    }
    if (grounded) {
      // Rolling resistance, and in the gutter the crown of the road leans
      // the ball back against the kerb.
      const s = hypot(vx, vz),
        k = s > 1e-6 ? max(0, s - 0.3 * dt) / s : 0;
      vx *= k;
      vz *= k;
      if (inGutter) {
        vx -= 0.4 * dt;
        vz *= 1 - 1.5 * dt;
      }
      if (x - r < curb + 0.0005 && inGutter && vx < 0) vx = 0;
      rest = hypot(vx, vz) < 0.004 && (!inGutter || x - r < curb + 0.002);
    }
    const spin = w.length();
    if (spin > 1e-6) {
      dq.setFromAxisAngle(axis.copy(w).divideScalar(spin), spin * dt);
      q.premultiply(dq);
    }
    if (n % 10 === 0 || rest) path.push([x, y, z, q.x, q.y, q.z, q.w]);
  }
  return {
    path,
    hits,
    end: new T.Vector3(...path.at(-1).slice(0, 3)),
    span: (path.length - 1) / 60,
  };
}

// The broom in its own frame: the cut end of the straw at the origin, the
// handle up +y, the fan of straw broad along x.
const L = 1.48;
function broom() {
  const straw = 0xd7b25c,
    worn = 0xb48f45,
    thread = 0x9c2b22;
  // The straw fan, wide at the floor and gathered up to the binding.
  add("cap", 0, 0.18, 0, 0.3, 0.36, 0.044, straw);
  add("box", 0, 0.012, 0, 0.292, 0.024, 0.046, worn);
  // Three rows of stitching, narrowing with the fan.
  for (const y of [0.2, 0.255, 0.305])
    add("box", 0, y, 0, 0.3 - 0.567 * y + 0.006, 0.007, 0.05, thread);
  // The tin collar and the handle, painted green and worn back to wood
  // where hands go.
  add("cap", 0, 0.385, 0, 0.06, 0.05, 0.03, 0x8f8b80, "white", 0, 0, pi);
  add("pole", 0, 0.94, 0, 0.025, 1.08, 0.025, 0x2f6648);
  add("pole", 0, 1.12, 0, 0.026, 0.2, 0.026, 0xb08a5c, "wood");
  add("ball", 0, L - 0.004, 0, 0.026, 0.016, 0.026, 0x2f6648);
}

// A frame that puts the broom's +y along 'dir' with its fan broad along the
// world 'across'.
function aim(dir, across) {
  const y = dir.clone().normalize(),
    x = across.clone().addScaledVector(y, -across.dot(y)).normalize(),
    z = new T.Vector3().crossVectors(x, y);
  return new T.Quaternion().setFromRotationMatrix(
    new T.Matrix4().makeBasis(x, y, z),
  );
}

export function spaldeen() {
  const { path, hits, end, span } = fall();

  // The broom at rest: the straw on the flags beside the door, the handle
  // on the face of the door pier (world x -3.885).
  const foot = new T.Vector3(-3.5, 0.002, 3.42),
    top = new T.Vector3(-3.872, 0, 3.54);
  top.y = sqrt(L * L - (top.x - foot.x) ** 2 - (top.z - foot.z) ** 2);
  const along = new T.Vector3(0, 0, 1),
    restQ = aim(top.clone().sub(foot), along),
    // Held up from the sidewalk, straw end up, just under the valance.
    tip = new T.Vector3(-2.195, 2.574, 3.13),
    pokeQ = aim(new T.Vector3(0.35, -0.937, 0), along),
    hover = tip.clone().setY(tip.y - 0.09),
    mid = new T.Vector3(0, L / 2, 0),
    restC = mid.clone().applyQuaternion(restQ).add(foot),
    hoverC = mid.clone().applyQuaternion(pokeQ).add(hover);
  const rest = new T.Matrix4().compose(foot, restQ, new T.Vector3(1, 1, 1)),
    unrest = rest.clone().invert();

  // When things happen after the broom is taken, in seconds.
  const LIFT = 0.95,
    TAP1 = 1.15,
    TAP2 = 1.55,
    BACK0 = 2.0,
    BACK1 = 3.05,
    THROW = 1.25;

  const state = {
    now: "up",
    at: 0,
    ask: null,
    last: -1,
    seen: false,
    lastSeen: 0,
  };
  const rigs = [];
  function think(time) {
    if (time === state.last) return;
    state.last = time;
    if (state.ask) {
      state.now = state.ask;
      state.at = time;
      state.ask = null;
    }
    if (time < state.at) state.at = time - 1000; // the clock went back: settle
    const u = time - state.at;
    if (state.now === "knock" && u > max(BACK1, TAP2 + span)) {
      state.now = "down";
      state.at = time;
      state.lastSeen = time;
    } else if (state.now === "throw" && u > THROW + 0.4) state.now = "up";
    else if (state.now === "down") {
      // Nobody watching for two minutes: a kid has been by and it is back up.
      const away = eye.position.distanceTo(end) > 12;
      if (!away) state.lastSeen = time;
      if (u > 120 && away && time - state.lastSeen > 20) {
        state.now = "up";
        state.at = time;
      }
    }
  }
  const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
  const one = new T.Vector3(1, 1, 1),
    p = new T.Vector3(),
    c = new T.Vector3(),
    q = new T.Quaternion(),
    d = new T.Matrix4();

  // Where the broom is at u seconds into a knock.
  function lifted(k) {
    const kp = ease(k),
      kr = ease((k - 0.12) / 0.83);
    c.lerpVectors(restC, hoverC, kp);
    c.y += 0.25 * sin(pi * kp);
    q.slerpQuaternions(restQ, pokeQ, kr);
    p.copy(mid).applyQuaternion(q).negate().add(c);
  }
  const thump = (u, at) => max(0, 1 - abs(u - at) / 0.2) ** 2;
  function broomPose(m, time) {
    think(time);
    const u = time - state.at;
    if (state.now !== "knock" || u >= BACK1) {
      m.identity();
      return true;
    }
    if (u < LIFT) lifted(u / LIFT);
    else if (u < BACK0) {
      q.copy(pokeQ);
      p.copy(hover);
      p.y += 0.09 * max(thump(u, TAP1), thump(u, TAP2));
    } else lifted(1 - (u - BACK0) / (BACK1 - BACK0));
    m.multiplyMatrices(unrest, d.compose(p, q, one));
    return false;
  }
  // Built already turned to its rest, so it leans right from afar too.
  const lean = new T.Euler().setFromQuaternion(restQ, "YXZ");
  group(
    foot.x,
    foot.y,
    foot.z,
    lean.y,
    () => rigs.push(animateParts(0, 0, 0, broomPose, broom, 30)),
    1,
    lean.x,
    lean.z,
  );

  // The fresh ball, and where it is.
  const fromPath = (s) => {
    const f = min(path.length - 1, max(0, s * 60)),
      i = Math.floor(f),
      j = min(path.length - 1, i + 1),
      a = path[i],
      b = path[j],
      t = f - i;
    p.set(
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
      a[2] + (b[2] - a[2]) * t,
    );
    q.set(a[3], a[4], a[5], a[6]).slerp(
      new T.Quaternion(b[3], b[4], b[5], b[6]),
      t,
    );
  };
  const endQ = new T.Quaternion(...path.at(-1).slice(3)),
    toss = new T.Quaternion();
  function ballPose(m, time) {
    think(time);
    const u = time - state.at;
    let settled = false;
    if (state.now === "up") {
      p.copy(U);
      q.identity();
      settled = true;
    } else if (state.now === "knock") {
      if (u < TAP2) {
        p.copy(U);
        p.y +=
          0.014 *
          max(0, sin((pi * (u - TAP1)) / 0.2)) *
          (u > TAP1 && u < TAP1 + 0.2 ? 1 : 0);
        q.identity();
      } else fromPath(u - TAP2);
    } else if (state.now === "down") {
      p.copy(end);
      q.copy(endQ);
    } else {
      // Thrown back up: a plain arc from the gutter into the fold.
      const s = min(u, THROW);
      p.lerpVectors(end, U, s / THROW);
      p.y += 0.5 * 9.8 * s * (THROW - s);
      // Settling in the fold: a last small hop against the valance.
      if (u > THROW)
        p.y +=
          0.012 *
          abs(sin(((u - THROW) / 0.4) * 2 * pi)) *
          (1 - (u - THROW) / 0.4);
      q.copy(endQ).slerp(toss.identity(), ease(s / THROW));
      q.multiply(toss.setFromAxisAngle(along, -9 * s * (1 - s / THROW)));
    }
    m.compose(p.sub(U), q, one);
    return settled;
  }
  rigs.push(
    animateParts(
      U.x,
      U.y,
      U.z,
      ballPose,
      () => {
        add("ball", U.x, U.y, U.z, 2 * r, 2 * r, 2 * r, pink);
        // A grey scuff from the street, which shows the turn.
        add("ball", U.x, U.y + r - 0.0016, U.z, 0.026, 0.005, 0.019, 0xa9637a);
        add(
          "ball",
          U.x + 0.004,
          U.y - r + 0.003,
          U.z + 0.01,
          0.016,
          0.004,
          0.012,
          0xb76b82,
        );
      },
      30,
    ),
  );

  // The old ball: sun-bleached and a little soft, so it sits lower. It only
  // shivers when the valance is thumped.
  function oldPose(m, time) {
    think(time);
    const u = time - state.at;
    if (state.now !== "knock" || u > TAP2 + 0.4) {
      m.identity();
      return true;
    }
    const k = max(thump(u, TAP1 + 0.05), thump(u, TAP2 + 0.05));
    m.makeRotationZ(0.06 * k * sin(u * 70)).setPosition(0, 0.004 * k, 0);
    return false;
  }
  rigs.push(
    animateParts(
      O.x,
      O.y - 0.028,
      O.z,
      oldPose,
      () => {
        add("ball", O.x, O.y, O.z, 2 * r, 2 * r * 0.88, 2 * r, bleached);
        add(
          "ball",
          O.x + 0.012,
          O.y - 0.012,
          O.z - 0.006,
          0.036,
          0.022,
          0.03,
          0x9e9a86,
        );
        add(
          "ball",
          O.x - 0.008,
          O.y + 0.02,
          O.z + 0.01,
          0.022,
          0.012,
          0.018,
          0xdcb8b6,
        );
      },
      30,
    ),
  );

  // Leaves in the fold, lying on the fabric just above the lip, most of
  // them round the old ball, where they have built up for years.
  const leaves = [
    [2.47, 0.06, 0.4, 0x8b5a2b],
    [2.53, 0.045, 2.1, 0x9c6e33],
    [2.66, 0.07, 1.2, 0x6f4a26],
    [2.71, 0.035, 2.8, 0xa47a3c],
    [2.62, 0.105, 0.9, 0x7d5530],
    [3.31, 0.05, 2.5, 0x93642f],
    [3.06, 0.04, 0.2, 0x7a5129],
  ];
  for (const [z, back, yaw, col] of leaves) {
    const x = lip - 0.012 - back;
    group(
      x,
      fabric(x) + 0.0014,
      z,
      0,
      () => {
        add("box", 0, 0, 0, 0.052, 0.0018, 0.03, col, "white", 0, yaw, 0);
        add(
          "box",
          0,
          0.0009,
          0,
          0.036,
          0.0012,
          0.003,
          0x5d3c1e,
          "white",
          0,
          yaw,
          0,
        );
      },
      1,
      0,
      -slope,
    );
  }

  const wake = (now) => {
    state.ask = now;
    for (const rig of rigs) rig.asleep = false;
  };
  // Impacts after the pop, as notes: a bright pock that drops as it tires.
  const knocks = [
    [55, TAP1],
    [57, TAP2 - TAP1],
    [58, 0],
  ];
  let t = TAP2;
  for (const [at, speed] of hits) {
    knocks[knocks.length - 1][1] = TAP2 + at - t;
    t = TAP2 + at;
    knocks.push([Math.round(72 + 2.2 * min(speed, 8)), 0]);
  }
  touch(
    (foot.x + top.x) / 2,
    0.75,
    (foot.z + top.z) / 2,
    0.12,
    0.7,
    "Knock the ball down",
    (audio) => {
      wake("knock");
      audio?.toy?.("marble", knocks, 1);
      if (!state.seen) {
        state.seen = true;
        worked.listen?.("egg", {
          id: "spaldeen",
          name: "Up on the awning",
          line: "Knocked a pink rubber ball off the Hudson Market awning with the market broom. It bounced all the way to the gutter. The sun-bleached one up there beside it stayed put.",
        });
      }
    },
    () => state.now === "up" && !state.ask,
  );
  touch(
    end.x,
    end.y,
    end.z,
    0.06,
    0.6,
    "Throw the ball back up",
    (audio) => {
      wake("throw");
      audio?.toy?.(
        "marble",
        [
          [64, THROW],
          [79, 0.2],
          [76, 0],
        ],
        1,
      );
    },
    () => state.now === "down" && !state.ask,
  );
}
