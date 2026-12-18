// A steel water bowl for dogs, set out on the flags against the bulkhead of
// Lenox Books, just right of the shop door. An index card is taped to the
// bulkhead above it in the bookseller's hand, with a pencil tally of the
// regulars this week. A ginkgo leaf has come down into the water and turns
// slowly round the bowl. A chewed tennis ball has been left beside it, and
// the flag in front is still dark where somebody drank in a hurry.
// Every minute, when the express goes under the avenue, faint rings tremble
// up in the water before you can hear the train.
import * as T from "three";
import {
  add,
  plane,
  ring,
  group,
  canvas,
  shapes,
  animateParts,
  pi,
} from "./render.js";
import { write } from "./handwriting.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { surge } from "./survey.js";
import { variation } from "./street-trees.js";

const { sin, cos, exp, min, max } = Math;
const steel = 0xb9bec2;
// The shop frame of Lenox Books: +z towards the street, +x right on approach
// (towards Perry Street). The bulkhead's street face is at z = 0.1125.
const bowl = { x: 1.3, z: 0.27 },
  water = 0.049, // height of the water surface
  face = 0.1125;

const state = {
  now: 0,
  touched: -99,
  n: 0,
  found: false,
  from: 0,
  to: 0,
  spinFrom: 0,
  spinTo: 0,
  kick: -99,
};

function canvases() {
  canvas(
    "duetBowlSign",
    512,
    384,
    (c, w, h) => {
      const r = variation(5017);
      c.fillStyle = "#f4efe0";
      c.fillRect(0, 0, w, h);
      // Faint blue rules of an index card, and the red header line.
      c.fillStyle = "#9fb7cf";
      for (let y = 118; y < h; y += 38) c.fillRect(0, y, w, 1.6);
      c.fillStyle = "#d7837b";
      c.fillRect(0, 78, w, 2.2);
      write(c, "WATER for dogs", 26, 62, {
        who: "lenox owner",
        px: 52,
        tool: "felt",
        color: "#1f3b2e",
      });
      write(
        c,
        "help yourself.|biscuits at the desk -|just ask for the jar",
        30,
        150,
        {
          who: "lenox owner",
          px: 36,
          leading: 38,
          color: "#23302a",
        },
      );
      // The tally, in pencil, added to all week.
      const pencil = "#5b5a57";
      write(c, "this week:", 30, 296, {
        who: "lenox owner",
        px: 26,
        tool: "pencil",
        color: pencil,
      });
      const dogs = [
        ["Pepper", 4],
        ["Juno", 2],
        ["Mr. Fitz", 3],
        ["Otto", 1],
      ];
      dogs.forEach(([name, n], i) => {
        const x = 170 + (i % 2) * 168,
          y = 296 + Math.floor(i / 2) * 40;
        write(c, name, x, y, {
          who: "lenox owner",
          px: 25,
          tool: "pencil",
          color: pencil,
        });
        c.strokeStyle = pencil;
        c.lineWidth = 2.2;
        c.lineCap = "round";
        const x0 = x + 24 + name.length * 11;
        for (let k = 0; k < n; k++) {
          c.beginPath();
          c.moveTo(x0 + k * 9 + r(-1, 1), y - 20 + r(-1, 1));
          c.lineTo(x0 + k * 9 + r(-1, 1), y + r(-1, 1));
          c.stroke();
        }
      });
      // Damp at the bottom edge, where the splashing reached it.
      for (let i = 0; i < 9; i++) {
        c.fillStyle = "rgba(150,140,110,0.12)";
        c.beginPath();
        c.ellipse(
          r(20, w - 20),
          h - r(0, 14),
          r(8, 26),
          r(4, 10),
          0,
          0,
          pi * 2,
        );
        c.fill();
      }
    },
    false,
    90000,
  );
  // A ginkgo leaf, gone butter yellow: a fan with a notch, veins splaying
  // from the stalk.
  canvas("duetGinkgoLeaf", 256, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const cx = w / 2,
      cy = h * 0.86;
    const fan = new Path2D();
    fan.moveTo(cx, cy);
    fan.lineTo(cx - 98, cy - 112);
    fan.quadraticCurveTo(cx - 70, cy - 190, cx - 8, cy - 178);
    fan.lineTo(cx, cy - 150);
    fan.lineTo(cx + 8, cy - 180);
    fan.quadraticCurveTo(cx + 72, cy - 192, cx + 100, cy - 108);
    fan.closePath();
    const g = c.createRadialGradient(cx, cy, 10, cx, cy, 200);
    g.addColorStop(0, "#c99a2a");
    g.addColorStop(0.6, "#ecc845");
    g.addColorStop(1, "#d9a531");
    c.fillStyle = g;
    c.fill(fan);
    c.save();
    c.clip(fan);
    c.strokeStyle = "rgba(150,105,20,0.35)";
    c.lineWidth = 1.1;
    for (let k = -14; k <= 14; k++) {
      const a = (k / 14) * 0.72;
      c.beginPath();
      c.moveTo(cx, cy);
      c.lineTo(cx + 210 * sin(a), cy - 210 * cos(a));
      c.stroke();
    }
    // A brown freckle or two at the rim.
    c.fillStyle = "rgba(120,70,20,0.5)";
    c.beginPath();
    c.ellipse(cx + 52, cy - 158, 9, 5, 0.4, 0, pi * 2);
    c.fill();
    c.restore();
    c.strokeStyle = "#a77d24";
    c.lineWidth = 5;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(cx, cy);
    c.quadraticCurveTo(cx + 4, cy + 14, cx - 2, h - 4);
    c.stroke();
  });
  // A tennis ball that has been chewed bald in places: felt, its seam,
  // grime and two grey patches worn through to the rubber.
  canvas("duetTennisBall", 256, 128, (c, w, h) => {
    const r = variation(4410);
    c.fillStyle = "#c8d23f";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1800; i++) {
      c.fillStyle =
        r() < 0.5 ? "rgba(255,255,210,0.25)" : "rgba(90,100,20,0.18)";
      c.fillRect(r(0, w), r(0, h), 1.2, 1.2);
    }
    c.strokeStyle = "#f2f1e6";
    c.lineWidth = 4;
    c.beginPath();
    for (let x = 0; x <= w; x += 2) {
      const y = h / 2 + 0.3 * h * sin((x / w) * pi * 4);
      x ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.stroke();
    for (const [x, y, rx, ry] of [
      [70, 40, 22, 13],
      [180, 88, 16, 10],
    ]) {
      c.fillStyle = "rgba(105,110,85,0.85)";
      c.beginPath();
      c.ellipse(x, y, rx, ry, 0.3, 0, pi * 2);
      c.fill();
    }
    for (let i = 0; i < 14; i++) {
      c.fillStyle = "rgba(80,65,40,0.2)";
      c.beginPath();
      c.ellipse(r(0, w), r(h * 0.5, h), r(6, 20), r(3, 8), 0, 0, pi * 2);
      c.fill();
    }
  });
}

// The bowl itself: a flared non-tip skirt, an open steel wall, a rolled rim
// and the water. All in the bowl's own frame, its foot at y 0.
function steelBowl() {
  shapes.duetBowlWall ??= new T.CylinderGeometry(0.5, 0.42, 1, 28, 1, true);
  shapes.duetBowlWater ??= new T.CircleGeometry(0.5, 28).rotateX(-pi / 2);
  add(
    "cap",
    0,
    0.011,
    0,
    0.232,
    0.022,
    0.232,
    steel,
    "white",
    0,
    0,
    0,
    "metal",
  );
  add(
    "duetBowlWall",
    0,
    0.0345,
    0,
    0.17,
    0.045,
    0.17,
    steel,
    "white",
    0,
    0,
    0,
    "metal",
  );
  ring(0, 0.0575, 0, 0.0855, 0.0035, 0xc9ced1, pi / 2, 0, "metal");
  add(
    "duetBowlWater",
    0,
    water,
    0,
    0.158,
    1,
    0.158,
    0x6f787d,
    "white",
    0,
    0,
    0,
    "rainpool",
  );
}

// Where somebody drank in a hurry: the flag still dark in front of the bowl,
// with a few drops further out. Drawn in the flag's own stone, darker.
function splash() {
  shapes.duetBowlSplash ??= new T.CircleGeometry(0.5, 18).rotateX(-pi / 2);
  const r = variation(6023),
    lift = 0.0025;
  for (let i = 0; i < 5; i++) {
    const a = r(-0.9, 0.9),
      d = r(0.12, 0.17);
    add(
      "duetBowlSplash",
      bowl.x + d * sin(a),
      lift,
      bowl.z + d * cos(a),
      r(0.05, 0.09),
      1,
      r(0.03, 0.05),
      i % 2 ? 0xaaa59d : 0xb4afa7,
      "stone",
      0,
      a,
      0,
    );
  }
  for (let i = 0; i < 11; i++) {
    const a = r(-1.2, 1.2),
      d = r(0.2, 0.33),
      s = r(0.006, 0.016);
    add(
      "duetBowlSplash",
      bowl.x + d * sin(a),
      lift,
      bowl.z + d * cos(a),
      s,
      1,
      s,
      0xa39e96,
      "stone",
    );
  }
}

// Rings on the water. Touched, three spread out from the middle to the rim
// and sink. When the express passes, they stand trembling at fixed radii.
function ripples() {
  const R = 0.075;
  for (let k = 0; k < 3; k++) {
    animateParts(
      bowl.x,
      water,
      bowl.z,
      (m, t) => {
        const age = t - state.touched - k * 0.3;
        if (age > 0 && age < 1.5) {
          const f = (age / 1.5) ** 0.7,
            s = 0.08 + 0.92 * f;
          m.makeScale(s, 1, s).setPosition(0, f > 0.9 ? -0.004 : 0.0004, 0);
          return;
        }
        const a = surge(t);
        const s = [0.32, 0.6, 0.88][k] + 0.025 * sin(t * 37 + k * 2.1) * a;
        m.makeScale(s, 1, s).setPosition(
          0,
          -0.0035 + 0.004 * min(1, a * 1.6),
          0,
        );
      },
      () =>
        group(bowl.x, water, bowl.z, 0, () =>
          ring(0, 0, 0, R, 0.0009, 0xe3e9ec, pi / 2, 0, "dew"),
        ),
      6,
    );
  }
}

// The leaf goes slowly round the bowl, turning as it goes. Blown on, it
// skates a third of the way round. It bobs when the water moves.
function leaf() {
  animateParts(
    bowl.x,
    water,
    bowl.z,
    (m, t) => {
      state.now = t;
      const e = min(1, max(0, (t - state.kick) / 2.4)),
        ease = 1 - (1 - e) ** 3;
      const extra = state.from + (state.to - state.from) * ease,
        twist = state.spinFrom + (state.spinTo - state.spinFrom) * ease;
      const th = 0.6 + 0.045 * t + extra,
        rr = 0.03 + 0.006 * sin(0.13 * t),
        age = t - state.touched,
        bob =
          0.0007 * surge(t) * sin(t * 23) +
          (age > 0 && age < 3 ? 0.0012 * exp(-age * 2) * sin(age * 15) : 0);
      m.makeRotationY(th * 0.6 + 0.4 * sin(0.07 * t) + twist).setPosition(
        rr * cos(th),
        0.0009 + bob,
        rr * sin(th),
      );
    },
    () =>
      group(bowl.x, water, bowl.z, 0, () =>
        plane(
          0,
          0,
          0,
          0.036,
          0.036,
          0xffffff,
          "duetGinkgoLeaf",
          0,
          -pi / 2,
          0,
          "lit",
        ),
      ),
    6,
  );
}

export function dogBowl() {
  canvases();
  group(-4, 0, -18, pi / 2, () => {
    group(bowl.x, 0, bowl.z, 0.3, steelBowl);
    splash();
    ripples();
    leaf();
    // The chewed ball, a little squashed, against the bulkhead.
    add(
      "ball",
      1.63,
      0.03,
      0.19,
      0.066,
      0.06,
      0.066,
      0xffffff,
      "duetTennisBall",
      0.5,
      0.9,
      0.25,
      "fur",
    );
    // The card on the bulkhead, held by two strips of tape.
    plane(
      1.47,
      0.4,
      face + 0.0012,
      0.13,
      0.0975,
      0xffffff,
      "duetBowlSign",
      0,
      0,
      0.025,
    );
    for (const s of [-1, 1])
      plane(
        1.47 + s * 0.058,
        0.447 + s * 0.0015,
        face + 0.0018,
        0.03,
        0.011,
        0xf0e8cf,
        "white",
        0,
        0,
        s * 0.55,
      );

    touch(
      bowl.x,
      water,
      bowl.z,
      0.09,
      0.6,
      () => (state.n % 2 ? "Blow on the leaf" : "Ripple the water"),
      (audio) => {
        const t = state.now;
        state.touched = t;
        if (state.n % 2) {
          // Settle the last push where it ended, then start the next.
          const e = min(1, max(0, (t - state.kick) / 2.4)),
            ease = 1 - (1 - e) ** 3;
          state.from += (state.to - state.from) * ease;
          state.spinFrom += (state.spinTo - state.spinFrom) * ease;
          state.to = state.from + 2.1;
          state.spinTo = state.spinFrom + 2.6;
          state.kick = t;
        }
        state.n++;
        audio?.toy?.(
          "marble",
          [
            [93, 0.35],
            [88, 0.35],
            [91, 0],
          ],
          0.4,
        );
        if (!state.found) {
          state.found = true;
          worked.listen?.("egg", {
            id: "dog-bowl",
            name: "Help yourself",
            line: "Rippled the dog bowl outside Lenox Books. The card over it keeps a tally of the regulars: Pepper has been four times this week.",
          });
        }
      },
    );
  });
}
