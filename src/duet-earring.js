// A lost earring at the foot of the third lamp on the east sidewalk, the
// one across from Village Coffee. A small gold hoop with a pearl drop came
// off somebody's ear and stuck upright in the joint between two flags,
// half a hoop showing, the pearl lying on the next flag over. It catches
// the light: walk past and it winks at you, a little star that comes and
// goes as the angle changes.
//
// Somebody noticed it before you did. Taped to the lamp at eye height is
// an index card in blue ballpoint: FOUND: one earring? If it's yours, it's
// in the crack by the foot of this lamp. Didn't want to move it in case
// you came back for it.
//
// A house sparrow has noticed it too. Every minute or so he drops out of
// the plane tree up the block, hops over, cocks his head at the shiny
// thing, tugs at it three times, fails, and goes off again.
//
// A visitor can pick the earring up and set it on the ledge of the lamp's
// cast-iron foot, where the owner will see it, and the sparrow, finding
// nothing to steal, stops coming.
import * as T from "three";
import {
  add,
  animateParts,
  ball,
  box,
  canvas,
  eye,
  line,
  pi,
  ring,
  shapes,
} from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { write } from "./handwriting.js";

const { sin, cos, max, min, atan2, sqrt, PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);

// The lamp (street.js, lamp(10.26, -12.62)) and the joint between the
// flags at k = -7 and k = -6 (block.js paving), 1 cm wide at z -12.415.
const LAMP = V(10.26, 0, -12.62);
const E = V(10.75, 0, -12.415);
const R = 0.0095, // hoop radius
  TUBE = 0.0011,
  TILT = 0.35, // the hoop leans out of the joint
  PEARL = 0.0031;
const gold = 0xe2b654,
  pearl = 0xf6efe2;

// ---- Where everything sits, in the crack and on the ledge.
const hc0 = V(E.x, 0.0035, E.z);
const tilt = new T.Quaternion().setFromAxisAngle(V(1, 0, 0), TILT);
// The point on the rim where the hoop meets the paving on its +x side:
// the bail of the pearl drop hangs from there.
const theta = Math.acos(0.0035 / (R * cos(TILT)));
const att0 = V(R * sin(theta), -R * cos(theta), 0)
  .applyQuaternion(tilt)
  .add(hc0);
const pc0 = V(E.x + 0.0128, PEARL, E.z + 0.0072);
// The top of the hoop, where it shines.
const g0 = V(0, R, 0).applyQuaternion(tilt).add(hc0);

// On the ledge of the foot (municipal.js lampPedestal: the base drum's top
// at y 0.1665, between r 0.209 and 0.265), between two of the eight nuts,
// the hoop lies flat with its pearl beside it.
const LEDGE = 0.1665;
const at = (3 * pi) / 8;
const hc1 = V(LAMP.x + 0.233 * sin(at), LEDGE + TUBE, LAMP.z + 0.233 * cos(at));
const flat = new T.Quaternion()
  .setFromAxisAngle(V(0, 1, 0), pi / 2)
  .multiply(new T.Quaternion().setFromAxisAngle(V(1, 0, 0), -pi / 2 - TILT));
const att1 = att0.clone().sub(hc0).applyQuaternion(flat).add(hc1);
const v0 = pc0.clone().sub(att0);
const out = att1.clone().sub(hc1).setY(0).normalize();
const dy = LEDGE + PEARL - att1.y;
const v1 = out
  .clone()
  .multiplyScalar(sqrt(max(0, v0.lengthSq() - dy * dy)))
  .setY(dy);
const pc1 = att1.clone().add(v1);
const swing = new T.Quaternion().setFromUnitVectors(
  v0.clone().normalize(),
  v1.clone().normalize(),
);
const g1 = V(0, R, 0).applyQuaternion(tilt).applyQuaternion(flat).add(hc1);

// ---- The sparrow's visits. One every P seconds of street time.
const P = 52,
  PHASE = 9;
const visit = (time) => {
  const t = time + PHASE;
  return { u: t - P * Math.floor(t / P), n: Math.floor(t / P) };
};
// The three tugs, which the earring feels.
const TUG0 = 5.6,
  TUG1 = 8.6;
const tugging = (u) => u > TUG0 && u < TUG1;

const state = { start: false, at: null, moved: false, picked: -1 };
const ease = (t) => t * t * (3 - 2 * t);
// Progress of the move to the ledge, 0 in the crack and 1 on the ledge.
function progress(time) {
  if (state.start) {
    state.start = false;
    state.at = time;
    state.picked = visit(time).n;
  }
  if (state.at === null) return state.moved ? 1 : 0;
  return min(1, max(0, (time - state.at) / 1.1));
}
// A short arc up off the paving and down onto the ledge.
function carry(a, b, k, out) {
  out.lerpVectors(a, b, ease(k));
  out.y += 0.12 * sin(pi * k);
  return out;
}

function hoop() {
  const q = new T.Quaternion(),
    wob = new T.Quaternion(),
    p = new T.Vector3(),
    one = V(1, 1, 1),
    I = new T.Quaternion(),
    Z = V(0, 0, 1);
  const rig = animateParts(
    hc0.x,
    hc0.y,
    hc0.z,
    (m, time) => {
      const k = progress(time);
      carry(hc0, hc1, k, p).sub(hc0);
      q.slerpQuaternions(I, flat, ease(k));
      if (k === 0) {
        // Rocked in the joint by a sparrow's beak.
        const { u } = visit(time);
        if (tugging(u) && !state.moved) {
          const s = (u - TUG0) * 2 * pi;
          wob.setFromAxisAngle(Z, 0.07 * max(0, sin(s)) * sin(17 * u));
          q.multiply(wob);
        }
      }
      // The hoop was built tilted; turn about its own centre.
      m.compose(p, q, one);
      if (k >= 1 && state.at !== null) {
        state.at = null;
        state.moved = true;
      }
      return state.moved && state.at === null;
    },
    () => {
      ring(hc0.x, hc0.y, hc0.z, R, TUBE, gold, TILT, 0, "metal");
      // The little hinged post of a hoop, at the top of the rim.
      const top = V(0, R, 0).applyQuaternion(tilt).add(hc0);
      ball(top.x, top.y, top.z, 0.0022, 0.0022, 0.0022, gold, "white", "metal");
    },
    10,
  );
  return rig;
}

function drop() {
  const q = new T.Quaternion(),
    p = new T.Vector3(),
    one = V(1, 1, 1),
    I = new T.Quaternion(),
    Z = V(0, 0, 1);
  return animateParts(
    pc0.x,
    pc0.y,
    pc0.z,
    (m, time) => {
      const k = progress(time);
      carry(pc0, pc1, k, p).sub(pc0);
      q.slerpQuaternions(I, swing, ease(k));
      if (k === 0) {
        const { u } = visit(time);
        if (tugging(u) && !state.moved) {
          p.x += 0.0012 * max(0, sin((u - TUG0) * 2 * pi));
          q.multiply(
            new T.Quaternion().setFromAxisAngle(Z, 0.05 * sin(23 * u)),
          );
        }
      }
      m.compose(p, q, one);
      return state.moved && state.at === null;
    },
    () => {
      ball(
        pc0.x,
        pc0.y,
        pc0.z,
        2 * PEARL,
        2 * PEARL * 1.08,
        2 * PEARL,
        pearl,
        "white",
        "metal",
      );
      const cap = att0
        .clone()
        .sub(pc0)
        .normalize()
        .multiplyScalar(PEARL * 0.9)
        .add(pc0);
      ball(cap.x, cap.y, cap.z, 0.0021, 0.0016, 0.0021, gold, "white", "metal");
      line(cap.x, cap.y, cap.z, att0.x, att0.y, att0.z, 0.00038, gold);
    },
    10,
  );
}

// ---- The glint: a little star that faces you and comes and goes with
// the angle you see the gold from.
function glint() {
  const q = new T.Quaternion(),
    twist = new T.Quaternion(),
    p = new T.Vector3(),
    g = new T.Vector3(),
    d = new T.Vector3(),
    s = new T.Vector3(),
    Z = V(0, 0, 1);
  const glowing = 0xfffbe6;
  animateParts(
    g0.x,
    g0.y,
    g0.z,
    (m, time) => {
      const k = progress(time);
      carry(g0, g1, k, g);
      d.copy(eye.position).sub(g);
      const far = d.length();
      d.normalize();
      const az = atan2(d.x, d.z),
        el = Math.asin(min(1, max(-1, d.y)));
      // Bright bands as the view swings round, sharpened, with a slow
      // shimmer of the air over the paving.
      const band = 0.5 + 0.5 * cos(5 * az + 7 * el + 0.6 * sin(time * 0.7));
      let shine = band ** 14 * (0.75 + 0.25 * sin(time * 3.1));
      shine *= 1 - min(1, max(0, (far - 7) / 2));
      // Being carried, it flashes as it turns.
      if (k > 0 && k < 1) shine = max(shine, 0.6 + 0.4 * sin(k * 19));
      const size = 0.0001 + shine * min(2.2, 1 + far * 0.25);
      q.setFromUnitVectors(Z, d);
      twist.setFromAxisAngle(Z, time * 0.4);
      q.multiply(twist);
      p.copy(g).sub(g0);
      s.set(size, size, size);
      m.compose(p, q, s);
      return false;
    },
    () => {
      const { x, y, z } = g0;
      for (const [rz, l] of [
        [0, 0.016],
        [pi / 2, 0.016],
        [pi / 4, 0.008],
        [(3 * pi) / 4, 0.008],
      ])
        add(
          "box",
          x,
          y,
          z,
          l,
          0.0011,
          0.0002,
          glowing,
          "white",
          0,
          0,
          rz,
          "glow",
        );
      ball(x, y, z, 0.003, 0.003, 0.003, glowing, "white", "glow");
    },
    10,
  );
}

// ---- The house sparrow, a cock bird: grey crown, chestnut nape, black
// bib. Built at his spot beside the earring, facing +x; he stands there
// facing it, to the west.
function sparrow() {
  const A = V(E.x + 0.085, 0.034, E.z + 0.012);
  const brown = 0x86643f;
  // The plane tree up the block (street-trees, bed at 10.6, -6.12), and
  // the bare paving he lands on before hopping over.
  const F = V(-0.3, 3.3, 5.9),
    lift = V(0.7, 1.7, 2.6),
    S = V(0.75, 0, 0.3),
    hops = [
      S,
      V(0.55, 0, 0.22),
      V(0.36, 0, 0.15),
      V(0.18, 0, 0.07),
      V(0, 0, 0),
    ],
    off = V(0.3, 0, 0.12),
    home = V(0, 0, 0);
  const pos = new T.Vector3(),
    tmp = new T.Vector3(),
    q = new T.Quaternion(),
    e = new T.Euler(0, 0, 0, "YXZ"),
    sc = new T.Vector3();
  const bez = (a, b, c, t, o) =>
    o.set(
      (1 - t) ** 2 * a.x + 2 * (1 - t) * t * b.x + t * t * c.x,
      (1 - t) ** 2 * a.y + 2 * (1 - t) * t * b.y + t * t * c.y,
      (1 - t) ** 2 * a.z + 2 * (1 - t) * t * b.z + t * t * c.z,
    );
  const heading = (from, to) => atan2(-(to.z - from.z), to.x - from.x);
  animateParts(
    A.x,
    A.y,
    A.z,
    (m, time) => {
      const { u, n } = visit(time);
      let yaw = pi,
        pitch = 0,
        roll = 0,
        k = 1;
      // Once the earring is safe on the lamp he finishes the visit he is
      // on and does not come back.
      const gone = state.picked >= 0 && n > state.picked;
      if (gone || u >= 12.2) {
        pos.copy(F);
        k = 0.0001;
      } else if (u < 1.8) {
        const t = ease(u / 1.8);
        bez(F, lift, S, t, pos);
        bez(F, lift, S, min(1, t + 0.02), tmp);
        yaw = heading(pos, tmp);
        pitch = 0.25 * (1 - t);
      } else if (u < 3.8) {
        // Four hops in, half a second each.
        const h = (u - 1.8) / 0.5,
          i = min(3, Math.floor(h)),
          t = min(1, (h - i) / 0.7);
        pos.lerpVectors(hops[i], hops[i + 1], ease(t));
        pos.y += 0.03 * sin(pi * t);
        yaw = heading(hops[i], hops[i + 1]);
        if (i === 3 && t >= 1) yaw = pi;
      } else if (u < TUG0) {
        // Head on one side, then the other, at the shiny thing.
        const t = u - 3.8;
        pos.copy(home);
        yaw = pi + 0.3 * sin(t * 2.3);
        roll = (t < 0.9 ? 0.32 : -0.28) * min(1, t * 4, (1.8 - t) * 4);
        pos.y += 0.006 * max(0, sin(t * 11)) * (t > 1.2 ? 1 : 0);
      } else if (u < TUG1) {
        // Three tugs: lean in, grip, haul back, let go.
        const t = u - TUG0,
          c = t - Math.floor(t),
          lean =
            c < 0.35
              ? ease(c / 0.35)
              : c < 0.75
                ? 1
                : 1 - ease((c - 0.75) / 0.25);
        const haul = c > 0.4 && c < 0.75 ? sin(((c - 0.4) / 0.35) * pi) : 0;
        pos.set(-0.014 * lean + 0.01 * haul, -0.006 * lean, 0);
        pitch = -0.55 * lean + 0.2 * haul;
        yaw = pi + 0.05 * sin(t * 9);
      } else if (u < 9.4) {
        // Indignation. A shake, a look round.
        const t = u - TUG1;
        pos.copy(home);
        yaw = pi + 0.9 * sin(t * 4) * (1 - t / 0.8);
        roll = 0.12 * sin(t * 30) * max(0, 1 - t * 2);
      } else if (u < 10.4) {
        const h = (u - 9.4) / 0.5,
          i = min(1, Math.floor(h)),
          t = min(1, (h - i) / 0.7),
          a = i ? off.clone().multiplyScalar(0.5) : home,
          b = i ? off : off.clone().multiplyScalar(0.5);
        pos.lerpVectors(a, b, ease(t));
        pos.y += 0.03 * sin(pi * t);
        yaw = heading(a, b);
      } else {
        const t = ease((u - 10.4) / 1.8);
        bez(off, lift, F, t, pos);
        bez(off, lift, F, min(1, t + 0.02), tmp);
        yaw = heading(pos, tmp);
        pitch = 0.3 * t;
        k = 1 - 0.25 * t;
      }
      e.set(roll, yaw, pitch);
      q.setFromEuler(e);
      sc.set(k, k, k);
      m.compose(pos, q, sc);
      return false;
    },
    () => {
      const { x, y, z } = A;
      ball(x, y, z, 0.075, 0.05, 0.048, brown);
      ball(x + 0.008, y - 0.012, z, 0.055, 0.03, 0.04, 0xc8bba6);
      ball(x + 0.038, y + 0.024, z, 0.04, 0.038, 0.036, 0x7c7a74);
      for (const s of [-1, 1])
        ball(x + 0.034, y + 0.022, z + s * 0.012, 0.03, 0.026, 0.016, 0x7a4a2a);
      ball(x + 0.046, y + 0.006, z, 0.026, 0.028, 0.03, 0x26211d);
      add(
        "cap",
        x + 0.064,
        y + 0.022,
        z,
        0.012,
        0.018,
        0.012,
        0x3a332c,
        "white",
        0,
        0,
        -pi / 2,
      );
      for (const s of [-1, 1]) {
        ball(x + 0.05, y + 0.03, z + s * 0.016, 0.007, 0.007, 0.005, 0x0e0e0e);
        add(
          "box",
          x - 0.006,
          y + 0.006,
          z + s * 0.022,
          0.06,
          0.022,
          0.008,
          0x6e4c2c,
          "white",
          0,
          0,
          0.12,
        );
        add(
          "box",
          x - 0.004,
          y + 0.001,
          z + s * 0.025,
          0.012,
          0.012,
          0.004,
          0xe9e2d2,
        );
        // Legs and feet.
        line(
          x - 0.002,
          y - 0.018,
          z + s * 0.008,
          x + 0.001,
          y - 0.034,
          z + s * 0.009,
          0.0012,
          0xa58a6a,
        );
        box(
          x + 0.006,
          y - 0.0335,
          z + s * 0.009,
          0.014,
          0.001,
          0.003,
          0xa58a6a,
        );
      }
      add(
        "box",
        x - 0.06,
        y + 0.012,
        z,
        0.05,
        0.006,
        0.026,
        0x5b4128,
        "white",
        0,
        0,
        0.3,
      );
    },
    16,
  );
}

// ---- The index card, taped round the post at eye height, facing the
// sidewalk. It follows the curve of the iron (r 0.078 there).
function card() {
  canvas("duetEarringCard", 256, 384, (c, w, h) => {
    c.fillStyle = "#f7f3e8";
    c.fillRect(0, 0, w, h);
    // Ruled like an index card: a red head line, blue lines under it.
    c.fillStyle = "rgba(200,70,70,0.55)";
    c.fillRect(0, 62, w, 2);
    c.fillStyle = "rgba(90,130,190,0.35)";
    for (let y = 92; y < h - 8; y += 28) c.fillRect(0, y, w, 1.4);
    write(c, "FOUND: one earring?", 18, 46, {
      who: "neighbor walking the dog",
      px: 27,
      tool: "pen",
      color: "#1d2a5a",
    });
    write(
      c,
      "Gold hoop, a pearl on it.|If it's yours, it's in the crack by the foot of this lamp. Didn't want to move it in case you came back for it.|— a neighbor",
      18,
      88,
      {
        who: "neighbor walking the dog",
        px: 20,
        width: 224,
        leading: 28,
        tool: "pen",
        color: "#1d2a5a",
      },
    );
    // Two strips of tape across the top corners.
    c.fillStyle = "rgba(236,233,220,0.75)";
    for (const [x, a] of [
      [26, -0.5],
      [w - 26, 0.5],
    ]) {
      c.save();
      c.translate(x, 10);
      c.rotate(a);
      c.fillRect(-28, -9, 56, 18);
      c.restore();
    }
  });
  const r = 0.0795,
    width = 0.051,
    height = 0.076,
    half = width / r / 2;
  // Facing +x, the sidewalk side; along the arc the text runs toward -z,
  // which is a reader's right as they face the post.
  shapes.duetEarringCard ??= new T.CylinderGeometry(
    r,
    r,
    height,
    10,
    1,
    true,
    pi / 2 - half,
    2 * half,
  );
  add(
    "duetEarringCard",
    LAMP.x,
    1.46,
    LAMP.z,
    1,
    1,
    1,
    0xffffff,
    "duetEarringCard",
    0,
    0,
    0,
    "label",
  );
}

export function earring() {
  card();
  const rigs = [hoop(), drop()];
  glint();
  sparrow();
  // For checking renders: carry it to the ledge without a visitor.
  if (typeof window !== "undefined")
    window.__duetEarring = {
      pick() {
        if (state.moved || state.at !== null) return;
        state.start = true;
        for (const r of rigs) r.asleep = false;
      },
    };
  touch(
    hc0.x,
    0.006,
    hc0.z,
    0.03,
    0.45,
    "Pick up the earring",
    (audio) => {
      if (state.moved || state.at !== null) return;
      state.start = true;
      for (const r of rigs) r.asleep = false;
      // A clink as it comes free, and another as it lands on the iron.
      audio?.toy?.(
        "marble",
        [
          [93, 2.6],
          [98, 0],
        ],
        0.4,
      );
      worked.listen?.("egg", {
        id: "lost-earring",
        name: "In case you came back",
        line: "Lifted a lost gold earring out of a crack in the sidewalk and set it on the foot of the lamp, where its owner will see it.",
      });
    },
    () => !state.moved && state.at === null && !state.start,
  );
}
