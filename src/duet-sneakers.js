// Sneakers on the drop ladder at 49. Some kid on the block tied an old
// pair of red canvas high-tops together by the laces and slung them up at
// the Night Owl's fire escape until they caught on the bottom rung of the
// drop ladder, stowed out of reach above the sidewalk. They have hung there
// since, one lower than the other, swinging and slowly turning in the wind.
// Both rubber toe caps are scuffed grey, the left one is worn through at
// the toe, and the owner wrote his name on the side of the sole in marker,
// the way you do when everyone at school has the same shoes.
// From the sidewalk you can lob a pebble up at them. It ticks the low one
// and falls back, and the pair swings harder for a while.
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
import { swing } from "./washline.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";

const { sin, cos, exp, max, min } = Math;

// The bottom rung of the drop ladder at 49 (facades.js platform, building
// 5, floor 1: rung at local (-2.13, y - 0.205, 1.543) in the building frame
// group(15.35, 0, -8, -pi/2)), so world x = 15.35 - 1.543, z = -8 + x.
// The laces cross the top of the rung a little south of its middle.
const at = { x: 13.807, y: 4.154, z: -10.1 };
// The frame below has local x along the rung (world +z) and local +z out
// over the sidewalk towards the street (world -x).
const toLocal = (p) => new T.Vector3(p.z - at.z, p.y - at.y, at.x - p.x);

const red = 0x9a3b31,
  rubber = 0xe6e0d0,
  scuff = 0xb9b4a7,
  stripe = 0x2b3550,
  lace = 0xd9d2c1,
  inside = 0x221d1a;

// [lace length, the side of the rung it hangs on, base twist, the name].
const pair = [
  {
    L: 0.52,
    side: 1,
    twist: 0.45,
    phase: 0,
    words: ["MIKEY R.", "8-B"],
    hole: true,
  },
  {
    L: 0.4,
    side: -1,
    twist: 2.55,
    phase: 0.35,
    words: ["MIKEY", "★"],
    hole: false,
  },
];
const lean = 0.16; // the V the two laces make over the rung

function sides() {
  if (shapes.duetSneakerDisc) return;
  shapes.duetSneakerDisc = new T.CircleGeometry(0.5, 16);
  pair.forEach((s, i) =>
    canvas("duetSneakerName" + i, 256, 48, (c, w, h) => {
      c.fillStyle = "#e6e0d0";
      c.fillRect(0, 0, w, h);
      // Rubber foxing: a little grime along the bottom edge.
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "rgba(120,112,100,0)");
      g.addColorStop(1, "rgba(120,112,100,0.45)");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#1f2230";
      c.font = 'bold 30px "Comic Sans MS", "Marker Felt", sans-serif';
      c.textBaseline = "middle";
      c.save();
      c.translate(20, h / 2 + 2);
      c.rotate(-0.04);
      c.fillText(s.words[0], 0, 0);
      c.restore();
      c.font = 'bold 26px "Comic Sans MS", "Marker Felt", sans-serif';
      c.fillText(s.words[1], w - 64, h / 2 + 1);
    }),
  );
}

// One high-top in its own frame: sole on y = 0, toe towards +x, heel at
// -x, the outer side towards +z. 'i' says which name it carries.
function shoe(i, hole) {
  const outer = i === 0 ? 1 : -1;
  // Sole and the stripe round it.
  add("box", 0.005, 0.014, 0, 0.27, 0.028, 0.098, rubber);
  add("ball", 0.115, 0.014, 0, 0.07, 0.028, 0.098, rubber);
  add("ball", -0.13, 0.014, 0, 0.05, 0.028, 0.09, rubber);
  add("box", 0.005, 0.03, 0, 0.272, 0.006, 0.1, stripe);
  // Upper: the vamp rounds down onto the toe cap; the shaft rises behind.
  add("ball", 0.03, 0.052, 0, 0.2, 0.07, 0.092, red);
  add("box", -0.05, 0.06, 0, 0.17, 0.06, 0.092, red);
  add("box", -0.085, 0.118, 0, 0.11, 0.11, 0.088, red, "white", 0, 0, 0.07);
  // Rubber toe cap, scuffed grey across the front.
  add("ball", 0.1, 0.038, 0, 0.105, 0.052, 0.098, rubber);
  add("ball", 0.137, 0.042, 0, 0.035, 0.04, 0.085, scuff);
  // The collar opening and the tongue standing out of it.
  add("box", -0.088, 0.174, 0, 0.09, 0.004, 0.066, inside, "white", 0, 0, 0.07);
  add("box", -0.035, 0.14, 0, 0.03, 0.07, 0.066, red, "white", 0, 0, -0.45);
  // Laces, crossed up the vamp from the toe to the collar.
  for (let k = 0; k < 5; k++) {
    const x0 = 0.03 - k * 0.022,
      y0 = 0.084 + k * 0.016;
    line(x0, y0, -0.03, x0 - 0.02, y0 + 0.015, 0.03, 0.0035, lace);
    line(x0, y0, 0.03, x0 - 0.02, y0 + 0.015, -0.03, 0.0035, lace);
  }
  // The heel tab.
  add("box", -0.142, 0.05, 0, 0.006, 0.05, 0.04, rubber);
  // Worn through at the toe: a dark gap where the canvas met the cap.
  if (hole)
    add(
      "duetSneakerDisc",
      0.07,
      0.0855,
      0.016,
      0.034,
      0.022,
      1,
      inside,
      "white",
      -pi / 2 - 0.42,
      0,
      0,
    );
  // The name, in marker on the outer side of the sole.
  plane(
    0.0,
    0.03,
    outer * 0.0505,
    0.2,
    0.026,
    0xffffff,
    "duetSneakerName" + i,
    outer > 0 ? 0 : pi,
  );
}

export function sneakers() {
  sides();
  const state = { throw: null, hit: -1e9, audio: null, found: false };
  const q = new T.Quaternion(),
    qa = new T.Quaternion(),
    ax = new T.Vector3(1, 0, 0),
    ay = new T.Vector3(0, 1, 0),
    zero = new T.Vector3(),
    one = new T.Vector3(1, 1, 1);
  // How hard the last pebble set them going, fading.
  const knock = (time, scale) => {
    const d = time - state.hit;
    if (d < 0 || d > 14) return [0, 0];
    const f = exp(-d / 2.6);
    return [scale * 0.42 * f * sin(4.2 * d), scale * 1.1 * f * sin(1.4 * d)];
  };

  group(at.x, at.y, at.z, -pi / 2, () => {
    // The knot where the laces cross the top of the rung.
    line(0, 0.004, -0.026, 0, 0.012, 0, 0.004, lace);
    line(0, 0.012, 0, 0, 0.004, 0.026, 0.004, lace);
    add("ball", 0.006, 0.012, 0.004, 0.016, 0.012, 0.014, lace);

    pair.forEach((s, i) => {
      animateParts(
        0,
        0,
        0,
        (m, time) => {
          const t = time - s.phase;
          const [kick, spin] = knock(time - 0.12 * i, i === 0 ? 1 : 0.55);
          const phi = -s.side * lean + 1.25 * swing(t) + kick;
          const psi =
            s.twist +
            0.5 * sin(0.21 * t + i) +
            0.22 * sin(0.57 * t + 2 * i) +
            spin;
          q.setFromAxisAngle(ax, phi).multiply(qa.setFromAxisAngle(ay, psi));
          m.compose(zero, q, one);
          return false;
        },
        () => {
          // The lace from the rung down to the collar, and its bow.
          line(0, 0, 0, 0, -s.L, 0, 0.0035, lace);
          add("ball", 0, -s.L, 0, 0.018, 0.012, 0.014, lace);
          line(0, -s.L, 0, 0.012, -s.L - 0.035, 0.008, 0.003, lace);
          // Hanging from the collar, toe down: the collar point of the
          // shoe sits at the end of the lace.
          group(
            0,
            -s.L,
            0,
            0,
            () => group(0.088, -0.176, 0, 0, () => shoe(i, s.hole)),
            1,
            0,
            -0.78,
          );
        },
        26,
      );
    });

    // The pebble: thrown from the hand, up to the low shoe, and back down.
    const aim = new T.Vector3(0, -pair[0].L - 0.1, pair[0].side * 0.1);
    const flight = 0.75,
      ground = -at.y + 0.012;
    const p = new T.Vector3(),
      scale = new T.Vector3();
    const pebble = animateParts(
      0,
      0,
      0,
      (m, time) => {
        const th = state.throw;
        if (!th) {
          m.compose(zero, q.identity(), scale.set(1e-4, 1e-4, 1e-4));
          return true;
        }
        if (th.t0 === null) {
          th.t0 = time;
          state.hit = time + flight;
        }
        const u = time - th.t0;
        if (u < flight) {
          const k = u / flight;
          p.lerpVectors(th.from, aim, k);
          p.y += max(0.5, 0.35 * th.from.distanceTo(aim)) * 4 * k * (1 - k);
        } else {
          if (!th.ticked) {
            th.ticked = true;
            state.audio?.toy?.(
              "marble",
              [
                [93, 0.3],
                [86, 0],
              ],
              0.4,
            );
          }
          // Off the canvas and back down, towards the street, with one hop.
          const d = u - flight,
            v0 = 0.6,
            fall = (v0 + Math.sqrt(v0 * v0 + 2 * 9.8 * (aim.y - ground))) / 9.8;
          p.copy(aim);
          p.z += 0.9 * min(d, fall + 0.4) * (d < fall ? 1 : 0.8);
          if (d < fall) p.y += v0 * d - 4.9 * d * d;
          else {
            const e = d - fall;
            p.y = ground + max(0, 0.9 * e - 4.9 * e * e);
          }
          if (d > fall + 2.5) {
            state.throw = null;
            m.compose(zero, q.identity(), scale.set(1e-4, 1e-4, 1e-4));
            return true;
          }
        }
        m.compose(p, q.setFromAxisAngle(ax, 7 * u), one);
        return false;
      },
      () => add("pebble", 0, 0, 0, 0.024, 0.019, 0.021, 0x8d877b),
      40,
    );

    // In this frame, so the hand finds the low shoe where it hangs.
    touch(
      0,
      -pair[0].L - 0.12,
      0.08,
      0.32,
      5.2,
      "Throw a pebble at the sneakers",
      (audio) => {
        state.audio = audio;
        const hand = eye.position.clone();
        hand.y -= 0.25;
        state.throw = { from: toLocal(hand), t0: null, ticked: false };
        pebble.asleep = false;
        audio?.toy?.("wind", [], 0.4);
        if (!state.found) {
          state.found = true;
          worked.listen?.("egg", {
            id: "sneakers",
            name: "Up on the ladder",
            line: "Lobbed a pebble at the red high-tops slung over the drop ladder at 49 and set them swinging.",
          });
        }
      },
      () => !state.throw,
    );
  });
}
