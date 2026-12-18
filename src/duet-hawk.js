// A red-tailed hawk on the cornice of 47. New York has kept its hawks for
// decades now, and this one has the Ferrara's cornice for a lookout: high
// over the street, back to the sun, turning its head in quick little jerks
// to look up and down the block. Now and then it rouses, shaking every
// feather out and settling them again, or stretches a wing down past its
// tail. Every few minutes it drops off the lip, opens out on flat wings
// and circles the street once or twice above the roofs, the rusty tail
// fanned and catching the light, before it sweeps back in, flares, lands
// facing the wall and hops round to face the street again.
//
// Ruth Ellison across the way at 44 does its scream. So does every film
// with an eagle in it.
import * as T from "three";
import { add, group, animateParts, eye } from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

const { sin, cos, min, max, atan2, hypot, floor, PI } = Math;

// 47 Hudson (building 3, east side) stands in group(15.35, 0, 2, -pi/2):
// world x = 15.35 - local z, world z = 2 + local x. The top of its cornice
// cap is at 14.62 and its front edge 0.714 out from the wall (facades.js).
// The hawk grips the front of the cap near the north end of the run.
const P = { x: 15.35 - 0.66, y: 14.62, z: 2 + 3.6 };
// Facing out over the street, -x. A heading h points the bird's nose along
// (cos h, 0, -sin h).
const OUT = PI;
// Body centre above the feet, in the bird's own frame (nose +x, up +y);
// perched upright, the body pitched nose-up by UPRIGHT.
const C = new T.Vector3(-0.02, 0.26, 0);
const UPRIGHT = 1.0;
const NECK = new T.Vector3(0.12, 0.035, 0);
const TAIL = new T.Vector3(-0.14, 0, 0);
const SHOULDER = (s) => new T.Vector3(0.03, 0.035, s * 0.06);

const back = 0x5a3f2a,
  breast = 0xe9dcc3,
  band = 0x4a3424,
  crown = 0x5e4430,
  throat = 0xe6d8bd,
  bill = 0x2d2b2a,
  cere = 0xd9b34a,
  dark = 0x24170e,
  legs = 0xd8b13c,
  rust = 0xb4502a,
  rustUnder = 0xdcb49a,
  wingTop = 0x56402c,
  wingUnder = 0xe3d6c0,
  bar = 0x3a2a1e,
  tips = 0x2a1f18;

const ball = (x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0) =>
  add("ball", x, y, z, w, h, d, c, "white", rx, ry, rz);

// ---- The bird, built at its feet, body centred on C, nose along +x -------

function body() {
  const { x, y } = C;
  ball(x, y, 0, 0.3, 0.17, 0.18, back);
  // Cream breast underneath and forward, with the dark belly band across it.
  ball(x + 0.025, y - 0.022, 0, 0.25, 0.135, 0.165, breast);
  ball(x - 0.035, y - 0.04, 0, 0.12, 0.07, 0.168, band);
  for (const s of [-1, 1])
    ball(x - 0.01, y - 0.035, s * 0.05, 0.05, 0.03, 0.07, band);
  // Shoulders, a shade darker, where the wings tuck in.
  ball(x + 0.06, y + 0.04, 0, 0.12, 0.07, 0.17, 0x4e3624);
}

function head() {
  const { x, y } = NECK.clone().add(C);
  ball(x + 0.03, y + 0.025, 0, 0.085, 0.075, 0.075, crown);
  ball(x + 0.045, y + 0.0, 0, 0.06, 0.05, 0.06, throat);
  // Brow, eye and the dark line back from it.
  for (const s of [-1, 1]) {
    ball(x + 0.052, y + 0.032, s * 0.027, 0.016, 0.014, 0.012, dark);
    ball(x + 0.054, y + 0.041, s * 0.024, 0.024, 0.008, 0.014, crown);
    ball(x + 0.03, y + 0.022, s * 0.032, 0.03, 0.012, 0.008, 0x3e2b1d);
  }
  // Yellow cere and the hooked bill.
  ball(x + 0.073, y + 0.02, 0, 0.016, 0.018, 0.022, cere);
  ball(x + 0.088, y + 0.012, 0, 0.03, 0.02, 0.016, bill);
  ball(x + 0.1, y - 0.003, 0, 0.012, 0.022, 0.01, bill, 0, 0, -0.5);
}

// The wings as they sit on a perched bird: long brown blades down the
// flanks, the dark tips crossing over the tail.
function folded(s) {
  const { x, y } = C;
  ball(x - 0.07, y + 0.02, s * 0.078, 0.32, 0.12, 0.035, wingTop, 0, 0, 0.12);
  ball(x - 0.22, y + 0.04, s * 0.06, 0.12, 0.05, 0.025, tips, 0, 0, 0.12);
}

// An open wing, flat, along +z for s = 1 and -z for s = -1: brown above,
// pale below with the dark bar along the leading edge and the dark comma
// at the wrist, and five slotted primaries fanned at the tip.
function wing(s) {
  const S = SHOULDER(s).add(C);
  ball(S.x - 0.01, S.y + 0.004, S.z + s * 0.17, 0.2, 0.02, 0.34, wingTop);
  ball(S.x - 0.01, S.y - 0.004, S.z + s * 0.17, 0.19, 0.016, 0.33, wingUnder);
  ball(S.x + 0.065, S.y - 0.007, S.z + s * 0.16, 0.035, 0.01, 0.28, bar);
  ball(S.x - 0.03, S.y + 0.003, S.z + s * 0.43, 0.16, 0.017, 0.26, wingTop);
  ball(S.x - 0.03, S.y - 0.004, S.z + s * 0.43, 0.15, 0.013, 0.25, wingUnder);
  ball(S.x + 0.01, S.y - 0.008, S.z + s * 0.33, 0.04, 0.008, 0.035, bar);
  for (let k = 0; k < 5; k++) {
    const a = (k - 2) * 0.16;
    add(
      "box",
      S.x - 0.03 - 0.06 * sin(a),
      S.y,
      S.z + s * (0.6 + 0.02 * cos(k)),
      0.022,
      0.005,
      0.11,
      tips,
      "white",
      0,
      -s * a,
      0,
    );
  }
}

function tail() {
  const R = TAIL.clone().add(C);
  ball(R.x - 0.1, R.y + 0.003, 0, 0.2, 0.014, 0.1, rust);
  ball(R.x - 0.1, R.y - 0.003, 0, 0.19, 0.01, 0.095, rustUnder);
  add("box", R.x - 0.175, R.y + 0.009, 0, 0.012, 0.003, 0.085, dark);
  ball(R.x - 0.012, R.y + 0.002, 0, 0.05, 0.03, 0.08, back);
}

// Legs straight down from the body to the cap, feathered trousers, yellow
// toes round the edge of the stone.
function stance() {
  for (const s of [-1, 1]) {
    add("pole", 0.005, 0.07, s * 0.026, 0.017, 0.14, 0.017, legs);
    ball(0.0, 0.15, s * 0.03, 0.06, 0.08, 0.055, breast);
    for (const a of [-0.5, 0, 0.5])
      add(
        "box",
        0.025 * cos(a) + 0.005,
        0.006,
        s * 0.026 + 0.025 * sin(a),
        0.045,
        0.011,
        0.013,
        legs,
        "white",
        0,
        -a,
        0,
      );
    add("box", -0.018, 0.006, s * 0.026, 0.03, 0.01, 0.012, legs);
    for (const a of [-0.5, 0, 0.5])
      ball(
        0.05 * cos(a) + 0.005,
        0.003,
        s * 0.026 + 0.05 * sin(a),
        0.012,
        0.01,
        0.008,
        dark,
      );
  }
}

// ---- Where it goes when it goes --------------------------------------------

const start = new T.Vector3(P.x + C.x * cos(OUT), P.y + C.y, P.z);
const ring = { x: 6.2, y: 18, z: 1.5, r: 6.8 };
const path = (() => {
  const pts = [
    start.clone(),
    new T.Vector3(13.6, 14.25, 5.25),
    new T.Vector3(12.4, 14.7, 3.7),
  ];
  // Round the street anticlockwise from above, a lap and two thirds,
  // riding up and down a little on the air off the roofs.
  for (let a = 0; a <= 2 * PI + 4.4 + 1e-6; a += 0.62)
    pts.push(
      new T.Vector3(
        ring.x + ring.r * cos(a) * (1 + 0.06 * sin(a * 1.3)),
        ring.y + 0.9 * sin(a * 0.7 + 0.6) - (a < 0.7 ? 0.8 : 0),
        ring.z - ring.r * sin(a),
      ),
    );
  pts.push(
    new T.Vector3(9.3, 16.5, 7.4),
    new T.Vector3(12.4, 15.5, 6.1),
    new T.Vector3(13.95, 15.05, 5.68),
    start.clone(),
  );
  return new T.CatmullRomCurve3(pts, false, "centripetal");
})();
const speed = 6.2;
const flight = path.getLength() / speed;
const every = 190;
const first = 45;
// Seconds since the last take-off, or -1 if it has never flown.
const since = (t) => (t < first ? -1 : (t - first) % every);
const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

// Short, sharp head turns: a new place to look every second or two, got to
// in a tenth of a second.
function scan(t) {
  const k = floor(t / 1.3);
  const at = (j) => {
    const r = variation(9011 + j * 37);
    r();
    return {
      look: (r() - 0.5) * 3.0,
      tilt: (r() - 0.6) * 0.5,
      hold: 0.55 + r() * 0.9,
    };
  };
  const a = at(k - 1),
    b = at(k);
  const u = ease((t - k * 1.3 - (1.3 - b.hold) * 0.3) / 0.11);
  return {
    look: a.look + (b.look - a.look) * u,
    tilt: a.tilt + (b.tilt - a.tilt) * u,
  };
}

export function hawk() {
  const state = { poke: -1, stare: -1, last: 0 };
  const M = new T.Matrix4(),
    A = new T.Matrix4(),
    B = new T.Matrix4(),
    q = new T.Quaternion(),
    E = new T.Euler(),
    v = new T.Vector3(),
    w = new T.Vector3(),
    one = new T.Vector3(1, 1, 1),
    tiny = new T.Vector3(1e-4, 1e-4, 1e-4);
  const now = { t: -1 };
  let pose = null;

  // Everything the parts need, worked out once per frame.
  function think(t) {
    if (t === now.t) return pose;
    now.t = t;
    state.last = t;
    if (state.poke >= 0) {
      state.stare = t;
      state.poke = -1;
    }
    const s = since(t);
    const p = {
      flying: s >= 0 && s < flight,
      heading: OUT,
      pitch: UPRIGHT,
      roll: 0,
      at: start.clone(),
      spread: 0,
      flap: 0,
      tailUp: -0.2,
      fan: 0.8,
      look: 0,
      tilt: 0,
      rouse: 0,
      stretch: 0,
      shiver: 0,
    };
    if (p.flying) {
      const u = s / flight;
      p.at.copy(path.getPointAt(u));
      path.getTangentAt(u, v);
      path.getTangentAt(min(1, u + 0.01), w);
      p.heading = atan2(-v.z, v.x);
      let turn = atan2(-w.z, w.x) - p.heading;
      turn = ((turn + 3 * PI) % (2 * PI)) - PI;
      p.roll = max(-0.55, min(0.55, (turn / (0.01 * path.getLength())) * 4.2));
      const level = atan2(v.y, hypot(v.x, v.z)) * 0.7;
      // Off the lip and into the air, and the same backwards to land:
      // upright and wings shut at either end.
      const off = ease(s / 0.7),
        on = ease((flight - s) / 0.9);
      const open = min(off, on);
      p.pitch = UPRIGHT + (level - UPRIGHT) * open;
      p.spread = ease(min(s / 0.35, (flight - s) / 0.25));
      // A few slow beats to get going and to brake; then fixed wings.
      p.flap =
        0.55 * sin(s * 8.5) * max(0, 1 - s / 1.8) +
        0.6 * sin(s * 9.5) * max(0, 1 - (flight - s) / 1.6);
      p.tailUp = -0.2 + 0.2 * open;
      p.fan = 0.8 + 0.8 * open;
      p.look = 0.25 * sin(s * 0.9);
      p.tilt = -0.35 * open;
    } else {
      // Just down: landed facing the wall, then a hop round to the street.
      if (s >= flight)
        p.heading = OUT - PI * (1 - ease((s - flight - 0.5) / 0.6));
      const sc = scan(t);
      p.look = sc.look;
      p.tilt = sc.tilt;
      const r = (t + 7) % 29;
      if (r < 1.1) {
        p.rouse = sin((r / 1.1) * PI);
        p.shiver = 0.07 * sin(r * 70) * p.rouse;
      }
      const w2 = (t + 19) % 53;
      if (w2 < 2.4) p.stretch = sin((w2 / 2.4) * PI);
      // Looked at: the whole head comes round to the visitor and stays.
      if (state.stare >= 0 && t - state.stare < 4.5) {
        v.set(P.x, P.y + 0.36, P.z);
        w.copy(eye.position).sub(v);
        let look = atan2(-w.z, w.x) - p.heading;
        look = ((look + 3 * PI) % (2 * PI)) - PI;
        const k =
          ease((t - state.stare) / 0.15) *
          ease((4.5 - (t - state.stare)) / 0.3);
        p.look += (max(-2.3, min(2.3, look)) - p.look) * k;
        p.tilt +=
          (max(-0.9, min(0.5, atan2(w.y, hypot(w.x, w.z)))) - p.tilt) * k;
        p.rouse = 0;
        p.stretch = 0;
      }
    }
    pose = p;
    return p;
  }

  // The body's matrix relative to the feet: where it is, which way it
  // faces, how upright it stands and how it banks.
  function bodyMatrix(p, out) {
    if (p.flying)
      out
        .makeTranslation(p.at.x - P.x, p.at.y - P.y, p.at.z - P.z)
        .multiply(A.makeRotationY(p.heading));
    else
      out.makeRotationY(p.heading).multiply(A.makeTranslation(C.x, C.y, C.z));
    out.multiply(A.makeRotationZ(p.pitch));
    out.multiply(A.makeRotationX(p.roll + p.shiver));
    const f = 1 + 0.09 * p.rouse;
    out.multiply(A.makeScale(f, f, f));
    // The parts were built around C; bring C to the origin first.
    return out.multiply(A.makeTranslation(-C.x, -C.y, -C.z));
  }
  const about = (out, o, R) =>
    out
      .multiply(A.makeTranslation(o.x, o.y, o.z))
      .multiply(R)
      .multiply(A.makeTranslation(-o.x, -o.y, -o.z));

  const rig = (fn) => (mat, time) => {
    const p = think(time);
    fn(mat, p);
    return false;
  };
  const parts = {
    body: rig((m, p) => bodyMatrix(p, m)),
    head: rig((m, p) => {
      bodyMatrix(p, m);
      const n = NECK.clone().add(C);
      B.makeRotationZ(-p.pitch * 0.9)
        .multiply(A.makeRotationY(p.look))
        .multiply(new T.Matrix4().makeRotationZ(p.tilt));
      about(m, n, B);
    }),
    tail: rig((m, p) => {
      bodyMatrix(p, m);
      const r = TAIL.clone().add(C);
      B.makeRotationZ(p.tailUp).multiply(
        A.makeScale(1, 1, p.fan + 0.5 * p.stretch),
      );
      about(m, r, B);
    }),
    stance: rig((m, p) => {
      if (p.flying) return m.compose(v.set(0, -0.5, 0), q.identity(), tiny);
      m.makeRotationY(p.heading);
    }),
    folded: (s) =>
      rig((m, p) => {
        const out = p.spread > 0.4 || (s > 0 && p.stretch > 0.15);
        if (out) return m.compose(v.set(0, -0.5, 0), q.identity(), tiny);
        bodyMatrix(p, m);
      }),
    wing: (s) =>
      rig((m, p) => {
        const stretching = !p.flying && s > 0 && p.stretch > 0.15;
        if (p.spread < 0.4 && !stretching)
          return m.compose(v.set(0, -0.5, 0), q.identity(), tiny);
        bodyMatrix(p, m);
        const S = SHOULDER(s).add(C);
        if (stretching) {
          // Down and back past the tail, the primaries splayed.
          const k = p.stretch;
          B.makeRotationY(-1.25 * k)
            .multiply(A.makeRotationX(0.75 * k))
            .multiply(new T.Matrix4().makeScale(1, 1, 0.55 + 0.4 * k));
        } else {
          // A shallow dihedral, the beat, and the wing opening out.
          const lift = 0.1 + p.flap;
          E.set(-s * lift, 0, 0);
          B.makeRotationFromEuler(E).multiply(
            A.makeScale(max(0.3, p.spread), 1, max(0.05, p.spread)),
          );
        }
        about(m, S, B);
      }),
  };

  const reach = 80;
  group(P.x, P.y, P.z, 0, () => {
    animateParts(0, 0, 0, parts.stance, stance, reach);
    animateParts(0, 0, 0, parts.body, body, reach);
    animateParts(0, 0, 0, parts.head, head, reach);
    animateParts(0, 0, 0, parts.tail, tail, reach);
    for (const s of [-1, 1]) {
      animateParts(0, 0, 0, parts.folded(s), () => folded(s), reach);
      animateParts(0, 0, 0, parts.wing(s), () => wing(s), reach);
    }
  });

  return touch(
    P.x - 0.03,
    P.y + 0.3,
    P.z,
    0.35,
    18,
    () => "Watch the hawk",
    (audio) => {
      state.poke = 1;
      audio?.toy?.(
        "wind",
        [
          [93, 0.12],
          [90, 0.45],
          [86, 0.55],
        ],
        0.2,
      );
      if (!state.seen) {
        state.seen = true;
        worked.listen?.("egg", {
          id: "hawk",
          name: "Kee-eeeer",
          line: "A red-tailed hawk keeps watch from the cornice of 47, turning its head in little jerks. When I looked up it swung its whole head round, stared straight down at me and screamed, the hoarse cry every film gives its eagles. Every few minutes it circles the street above the roofs. Ruth Ellison across the way can do the call, and the pigeons can't tell them apart.",
        });
      }
    },
    () => !pose || !pose.flying,
  );
}
