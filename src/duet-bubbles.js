// Soap bubbles off the landing at 49. Bernice's twins left their bottle of
// bubbles on Kay and Rosie's fire escape on Sunday, cap off, in a label
// Rosie lettered for them in her picket-sign colours. Every few minutes
// someone leaning out of the third-floor window takes the wand out of the
// bottle and blows a few breaths of bubbles over the rail. They catch the
// street's breeze, wobble down towards Hudson Street in the afternoon light
// and pop one by one, against a sign, on the grating, or on nothing at all.
import * as T from "three";
import {
  add,
  line,
  ring,
  plane,
  group,
  canvas,
  animateParts,
  eye,
  pi,
} from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

const { sin, cos, min, max, hypot, atan2, sqrt } = Math;

// 49 Hudson (block.js: group(15.35, 0, -8, -pi/2), id 5): world x is
// 15.35 - local z and world z is -8 + local x. The third-floor landing
// (facades.js platform, j 2) has its grating top at 7.544. The bottle stands
// at local (2.2, 0.95), past the foot of the stair up and clear of the bay
// at 1.237, a hand's width from the end rail.
const deck = 7.544;
const jar = new T.Vector3(15.35 - 0.95, deck, -8 + 2.2);
// Where a hand out of the right-hand window holds the wand to blow: out
// over the landing at the height of the top rail.
const hold = new T.Vector3(14.55, 8.55, -6.2);
const bottle = { r: 0.031, h: 0.112 };

// The same gusts that work the washing line (washline.js), so the bubbles
// lift and lean when the line does.
function gust(time) {
  const s = sin((2 * pi * time) / 23 + 0.6 * sin((2 * pi * time) / 61));
  return max(0, s) ** 5;
}
const wind = (time, out) => {
  const g = gust(time);
  return out.set(
    -0.16 - 0.12 * g,
    0.06 * g - 0.01,
    0.18 + 0.42 * sin(time * 0.021 + 1.1) + 0.55 * g,
  );
};

// The film: nearly clear in the middle, a fringe of interference colour
// thickening to the rim, the window reflected large at the top left and
// small at the bottom right.
function paintBubble() {
  canvas("duetBubble", 128, 128, (c, w, h) => {
    const img = c.createImageData(w, h),
      d = img.data;
    const spot = (x, y, cx, cy, rx, ry) => {
      const u = (x - cx) / rx,
        v = (y - cy) / ry;
      return max(0, 1 - (u * u + v * v)) ** 2;
    };
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const x = (i + 0.5) / (w / 2) - 1,
          y = (j + 0.5) / (h / 2) - 1,
          r = hypot(x, y),
          k = (j * w + i) * 4;
        if (r > 1) {
          d[k + 3] = 0;
          continue;
        }
        const a = atan2(y, x);
        const phase =
          5.6 * r * r + 1.4 * sin(3 * a + 4 * r) + 0.9 * sin(a + 1.3) + 0.6 * y;
        const tone = (o) => 0.62 + 0.38 * cos(2 * pi * (0.37 * phase + o));
        let R = tone(0),
          G = tone(0.33),
          B = tone(0.67);
        // Fresnel: the film is seen edge-on at the rim.
        let alpha =
          0.035 + 0.1 * (0.5 + 0.5 * sin(phase * 2.6)) * r + 0.62 * r ** 7;
        alpha *= min(1, (1 - r) * 30);
        const shine =
          spot(x, y, -0.36, -0.42, 0.3, 0.2) * 0.95 +
          spot(x, y, -0.5, -0.12, 0.08, 0.16) * 0.6 +
          spot(x, y, 0.44, 0.46, 0.13, 0.08) * 0.55;
        R = R * (1 - shine) + shine;
        G = G * (1 - shine) + shine;
        B = B * (1 - shine) + shine;
        alpha = min(1, alpha + shine);
        d[k] = 255 * R;
        d[k + 1] = 255 * G;
        d[k + 2] = 255 * B;
        d[k + 3] = 255 * alpha;
      }
    c.putImageData(img, 0, 0);
  });
  // Rosie's label: cream on red, the same as the cashiers' sign.
  canvas("duetBubbleLabel", 96, 160, (c, w, h) => {
    c.fillStyle = "#b33428";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#f2e6c9";
    c.textAlign = "center";
    c.font = "bold 21px Georgia, serif";
    c.fillText("THE", w / 2, 30);
    c.fillText("TWINS'", w / 2, 54);
    c.font = "bold 26px Georgia, serif";
    c.save();
    c.translate(w / 2, 96);
    c.scale(0.78, 1);
    c.fillText("BUBBLES", 0, 0);
    c.restore();
    c.fillRect(14, 108, w - 28, 3);
    c.font = "italic 14px Georgia, serif";
    c.fillText("put the cap", w / 2, 130);
    c.fillText("back on!", w / 2, 148);
  });
}

export function bubbles() {
  paintBubble();
  const N = 22,
    R = 42;
  const rnd = variation(4949);
  const pool = Array.from({ length: N }, (_, i) => ({
    i,
    live: false,
    pop: 0,
    p: new T.Vector3(),
    v: new T.Vector3(),
    r: 0.02,
    born: 0,
    dies: 0,
    wob: rnd(0, 2 * pi),
  }));
  const S = {
    last: -1,
    next: 25,
    start: -1e9,
    puffs: [],
    seq: 0,
    nearest: null,
    popped: 0,
    found: false,
    wand: new T.Matrix4(),
  };
  globalThis.__duetBubbles = {
    release: () => {
      S.next = 0;
      S.start = -1e9;
    },
  };
  const w = new T.Vector3(),
    tmp = new T.Vector3(),
    up = new T.Vector3(0, 1, 0),
    q = new T.Quaternion(),
    E = new T.Euler();
  const D = 9.2;
  // A session: lift the wand, three or four breaths, dip it back.
  function begin(time) {
    if (time - S.start < D) return;
    const r = variation(811 + S.seq++ * 37);
    S.start = time;
    S.puffs = [];
    let t = 1.6;
    const n = 3 + (r() < 0.4 ? 1 : 0);
    for (let k = 0; k < n; k++) {
      S.puffs.push([t, 0.45 + r(0, 0.35), 4 + Math.floor(r(0, 4))]);
      t += 1.05 + r(0, 0.4);
    }
    S.next = time + 130 + r(0, 110);
  }
  const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
  const loop = new T.Vector3(),
    restAt = new T.Vector3(),
    backAt = new T.Vector3(),
    size = new T.Vector3();
  function wandAt(time, out) {
    const u = time - S.start;
    const rest = restAt.set(jar.x, jar.y + 0.03, jar.z);
    let k, tilt, yaw;
    if (u < 0 || u > D) {
      out.copy(rest);
      k = 0;
    } else if (u < 1.4) {
      // Up out of the neck, then across to the window.
      const a = ease(u / 0.5),
        b = ease((u - 0.45) / 0.95);
      out.copy(rest).y += 0.13 * a;
      out.lerp(hold, b);
      k = b;
    } else if (u < D - 1.6) {
      out.copy(hold);
      out.y += 0.02 * sin(u * 2.3);
      out.z += 0.03 * sin(u * 1.1);
      k = 1;
    } else {
      // Back, and two dips to wet it for next time.
      const b = ease((u - (D - 1.6)) / 0.9);
      out.copy(hold).lerp(backAt.set(jar.x, jar.y + 0.16, jar.z), b);
      const dip = u - (D - 0.7);
      if (dip > 0) out.y -= 0.13 * (0.5 - 0.5 * cos(dip * 2 * pi * 1.45));
      k = 1 - b;
    }
    tilt = 0.25 * k;
    yaw = -(pi / 2) * k;
    S.wand.makeRotationFromEuler(E.set(tilt, yaw, 0, "YXZ"));
    return out;
  }
  function release(time, b, r) {
    b.live = true;
    b.pop = 0;
    b.born = time;
    b.r = r(0.011, 0.024) + (r() < 0.18 ? r(0.01, 0.02) : 0);
    b.dies = time + r(4, 21) * (b.r > 0.03 ? 0.6 : 1);
    b.p.copy(loop);
    b.p.z += r(-0.01, 0.01);
    b.v.set(-r(0.65, 1.15), r(0.02, 0.22), r(-0.28, 0.28));
  }
  function think(time) {
    if (time === S.last) return;
    const dt = S.last < 0 ? 0 : min(0.1, max(0, time - S.last));
    S.last = time;
    if (time >= S.next) begin(time);
    wandAt(time, loop);
    // Breathe through the loop, a handful each breath.
    const u = time - S.start;
    for (const [t0, len, n] of S.puffs) {
      if (u < t0 || u - dt >= t0 + len) continue;
      const a = max(0, (u - dt - t0) / len),
        b = min(1, (u - t0) / len);
      const from = Math.floor(a * n),
        to = Math.floor(b * n);
      for (let k = from; k < to; k++) {
        const free = pool.find((p) => !p.live);
        if (free)
          release(time, free, variation(97 + S.seq * 131 + t0 * 17 + k));
      }
    }
    wind(time, w);
    let best = 1e9;
    S.nearest = null;
    for (const b of pool) {
      if (!b.live) continue;
      if (b.pop) {
        if (time - b.pop > 0.07) b.live = false;
        continue;
      }
      // Drag towards the moving air, a slow sink, and the drunken wander
      // of a bubble in the eddies off the cornices.
      const drag = 1.1 / (1 + 30 * b.r);
      b.v.x += (w.x - b.v.x) * drag * dt;
      b.v.z += (w.z - b.v.z) * drag * dt;
      b.v.y += (w.y - 0.13 - 2.2 * b.r - b.v.y) * drag * dt;
      const age = time - b.born;
      b.p.addScaledVector(b.v, dt);
      b.p.x += 0.05 * sin(age * 1.9 + b.wob) * dt;
      b.p.z += 0.06 * sin(age * 1.3 + 2 * b.wob) * dt;
      b.p.y += 0.04 * sin(age * 2.7 + b.wob) * dt;
      const ground = b.p.x > 9.72 || b.p.x < 1.58 ? 0 : -0.12;
      if (
        time > b.dies ||
        b.p.y < ground + b.r ||
        b.p.x > 15.33 - b.r ||
        b.p.x < -3.95 ||
        b.p.y > 14
      )
        b.pop = time;
      const d = b.p.distanceTo(eye.position);
      if (d < best) {
        best = d;
        S.nearest = b;
      }
    }
    if (S.nearest) hand.at.copy(S.nearest.p);
  }

  const look = new T.Matrix4();
  group(jar.x, jar.y, jar.z, 0, () => {
    // The bottle, a little squat and pink, cap off on the grating beside it.
    add(
      "pole",
      0,
      bottle.h / 2 + 0.002,
      0,
      bottle.r * 2,
      bottle.h,
      bottle.r * 2,
      0xd9558f,
    );
    add("pole", 0, bottle.h + 0.008, 0, 0.034, 0.016, 0.034, 0xd9558f);
    ring(0, bottle.h + 0.016, 0, 0.0155, 0.0018, 0xc04a7e, pi / 2);
    // Rosie's label on the street side.
    plane(
      -bottle.r - 0.0015,
      0.058,
      0,
      0.03,
      0.05,
      0xffffff,
      "duetBubbleLabel",
      -pi / 2,
    );
    add(
      "cap",
      0.05,
      0.012,
      0.045,
      0.04,
      0.022,
      0.04,
      0xf3f0ea,
      "white",
      0,
      0.4,
      pi / 2,
    );

    // The wand: a pink plastic loop on a stick, built with the loop at the
    // origin facing +z.
    animateParts(
      0,
      0,
      0,
      (m, time) => {
        think(time);
        const p = wandAt(time, tmp);
        m.copy(S.wand).setPosition(p.x - jar.x, p.y - jar.y, p.z - jar.z);
        return false;
      },
      () => {
        ring(0, 0, 0, 0.0175, 0.0022, 0xe8649f);
        line(0, -0.019, 0, 0, -0.024, 0, 0.004, 0xe8649f);
        line(0, 0.019, 0, 0, 0.175, 0, 0.0055, 0xe8649f);
        add("pole", 0, 0.17, 0, 0.012, 0.012, 0.012, 0xe8649f);
      },
      R,
    );

    // The bubbles: a unit disc turned to the eye, swelling as it pops.
    for (const b of pool)
      animateParts(
        0,
        0,
        0,
        (m, time) => {
          think(time);
          if (!b.live) return (m.makeScale(1e-4, 1e-4, 1e-4), false);
          let s = 2 * b.r,
            sx = 1,
            sy = 1;
          if (b.pop) s *= 1 + 2.4 * min(1, (time - b.pop) / 0.07);
          else {
            const age = time - b.born;
            // Fresh off the wand a bubble is long and closing; then it
            // rounds and keeps a gentle wobble.
            const fresh = max(0, 1 - age / 0.35);
            sx = 1 - 0.25 * fresh + 0.04 * sin(age * 11 + b.wob);
            sy = 1 + 0.25 * fresh - 0.04 * sin(age * 11 + b.wob);
          }
          look.lookAt(eye.position, b.p, up);
          q.setFromRotationMatrix(look);
          m.compose(
            tmp.set(b.p.x - jar.x, b.p.y - jar.y, b.p.z - jar.z),
            q,
            size.set(s * sx, s * sy, s),
          );
          return false;
        },
        () => plane(0, 0, 0, 1, 1, 0xffffff, "duetBubble", 0, 0, 0, "powder"),
        R,
      );
  });

  // Catch one: the touch follows whichever bubble floats nearest.
  const hand = touch(
    hold.x,
    hold.y,
    hold.z,
    0.05,
    0.9,
    "Pop the bubble",
    (audio) => {
      const b = S.nearest;
      if (!b || !b.live || b.pop) return;
      b.pop = S.last;
      S.popped++;
      audio?.toy?.("pop");
      if (!S.found) {
        S.found = true;
        worked.listen?.("egg", {
          id: "bubbles",
          name: "Pop",
          line: "Caught one of the bubbles drifting down from the fire escape at 49. Bernice's twins left their bottle on Kay and Rosie's landing on Sunday, in a label Rosie lettered red and cream like a picket sign.",
        });
      }
    },
    () => !!S.nearest && S.nearest.live && !S.nearest.pop,
  );

  // From the landing, anyone small enough to stand by the bottle can blow
  // the next lot themselves.
  touch(
    jar.x,
    jar.y + bottle.h + 0.02,
    jar.z,
    0.04,
    0.6,
    "Blow some bubbles",
    (audio) => {
      begin(S.last);
      audio?.toy?.("wind");
    },
    () => S.last - S.start > D,
  );
}
