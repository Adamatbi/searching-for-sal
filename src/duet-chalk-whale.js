// Barry, the chalk whale. The film unit closed the north end of the block
// with navy concrete barriers for NIGHT FARE, and the kids from Room 104
// noticed that the plain one on the east sidewalk, by the curb cut, is
// exactly the colour of a blue whale. So they drew the rest: a round head
// at the curb end, a long smile, a flipper, throat pleats down the sloped
// face, a tail at the far end and a sea of chalk waves along the foot. The
// barrier's own reflector became his eye, with a chalk ring, lashes and a
// pupil drawn right on the plastic. Along the foot, in pink: PLEASE DO NOT
// MOVE BARRY, HE IS SLEEPING, and in blue, with an arrow up at the open
// eye: WHALES SLEEP WITH 1 EYE OPEN. The tail end is older, drawn on Monday
// before the rain, and has gone soft.
//
// The crew answered on a strip of white camera tape stuck to the top of
// the barrier, in the director's felt pen: "Barry stays in shot. — K. Osei"
// (the name on the slate on the cases by the work light).
//
// Pat Barry and he blows: a puff of chalk-dust spray from the blowhole on
// top, and another tally goes up beside PATS.
//
// Barrier frame (ends.js): barricade(9.64, 15.439, 0, 16.745, ..., film),
// k = 0, so width 1.933, group(10.6065, 0, 16.745, pi). Local +z faces the
// block (world -z) and local +x is world -x, which is the right-hand side
// to someone standing in the street facing the barrier. In local terms:
// upper face z 0.128, clear from y 0.4485 to 0.78; sloped face from
// (y 0.206, z 0.279) to (y 0.4485, z 0.153), rx -0.48; base face z 0.261,
// y 0 to 0.259, under the slope's overhang above about y 0.2; reflectors
// at x ±0.8385, y 0.613, front z 0.141, with a pale blue insert at y 0.606
// whose front is z 0.147. Top at y 0.78, lifting lugs at x ±0.273.
// The ground in front dips into the curb ramp, so nothing is drawn on it.
import * as T from "three";
import { add, plane, group, canvas, animateParts, pi } from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";
import { hand, pen } from "./handwriting.js";

const { sin, cos, min, max } = Math;

const X0 = 10.6065,
  Z0 = 16.745;
const PX = 500; // canvas units a metre on the barrier faces
const FACE_W = 1.92;
const U = { y: 0.614, z: 0.1295, h: 0.33 }; // upper face, y 0.449..0.779
const S = { y: 0.3281, z: 0.2169, h: 0.27, rx: -0.48 }; // sloped face
const B = { y: 0.13, z: 0.2625, h: 0.25 }; // base face, y 0.005..0.255
const EYE = { x: 0.8385, y: 0.606, z: 0.148 };
const BLOW = { x: 0.6, y: 0.7, z: 0 }; // inside the concrete, under the top

// Canvas columns and rows on the upper face for a local point.
const ux = (x) => (x + FACE_W / 2) * PX;
const uy = (y) => (U.y + U.h / 2 - y) * PX;

const kidA = "whale kid aged 7 room 104";
const kidB = "whale kid aged 9 room 104";
const chalk = {
  white: "#f4f2ea",
  yellow: "#f6e38a",
  pink: "#f5a9c4",
  sky: "#9fd3f0",
  orange: "#f7b880",
  mint: "#a8e6c0",
};

// A stick of sidewalk chalk dragged through some points: a firm first
// pass and two lighter, wobblier ones over it.
function stroke(c, r, pts, w, color, a = 0.85) {
  c.save();
  c.strokeStyle = color;
  c.lineCap = "round";
  c.lineJoin = "round";
  for (let pass = 0; pass < 3; pass++) {
    c.globalAlpha = a * (pass === 0 ? 0.78 : 0.34);
    c.lineWidth = w * (pass === 0 ? 1 : r(0.5, 1.25));
    const j = () => r(-1.3, 1.3);
    c.beginPath();
    c.moveTo(pts[0][0] + j(), pts[0][1] + j());
    for (let i = 1; i < pts.length - 1; i++) {
      const [x, y] = pts[i],
        [nx, ny] = pts[i + 1];
      c.quadraticCurveTo(x + j(), y + j(), (x + nx) / 2, (y + ny) / 2);
    }
    const [lx, ly] = pts[pts.length - 1];
    c.lineTo(lx + j(), ly + j());
    c.stroke();
  }
  c.restore();
}
function circle(c, r, x, y, rad, w, color, a = 0.85, from = 0, to = 2 * pi) {
  const pts = [];
  const n = max(8, Math.round((rad * (to - from)) / 6));
  for (let i = 0; i <= n; i++) {
    const t = from + ((to - from) * i) / n;
    pts.push([x + rad * cos(t), y + rad * sin(t)]);
  }
  stroke(c, r, pts, w, color, a);
}
function words(c, text, x, y, who, px, color, a = 0.9, tilt = 0) {
  c.save();
  c.globalAlpha = a;
  c.translate(x, y);
  c.rotate(tilt);
  c.font = hand(who, px, "chalk");
  c.fillStyle = color;
  c.fillText(text, 0, 0);
  c.restore();
}
// Chalk sits on the tops of the grain: knock specks out of everything.
function dust(c, r, w, h, n, amount) {
  c.save();
  c.globalCompositeOperation = "destination-out";
  for (let i = 0; i < n; i++) {
    c.fillStyle = `rgba(0,0,0,${(r(0.15, 0.85) * amount).toFixed(3)})`;
    c.fillRect(r(0, w), r(0, h), r(0.5, 2.4), r(0.5, 2.4));
  }
  c.restore();
}
// Monday's end, softened by the rain: faded, with faint runs down.
function rained(c, r, w, h, upTo) {
  c.save();
  c.globalCompositeOperation = "destination-out";
  const g = c.createLinearGradient(0, 0, upTo, 0);
  g.addColorStop(0, "rgba(0,0,0,0.42)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, upTo, h);
  c.restore();
  c.save();
  c.strokeStyle = chalk.white;
  for (let i = 0; i < 26; i++) {
    const x = r(6, upTo * 0.9);
    c.globalAlpha = r(0.03, 0.08);
    c.lineWidth = r(1.5, 4);
    c.beginPath();
    c.moveTo(x, r(20, 90));
    c.lineTo(x + r(-1, 1), r(110, h));
    c.stroke();
  }
  c.restore();
}

const UW = FACE_W * PX,
  UH = U.h * PX;
function paintUpper(c) {
  const r = variation(10401);
  c.clearRect(0, 0, UW, UH);
  const ex = ux(EYE.x),
    ey = uy(0.613);
  // The body: round head at the curb end, the back, the belly.
  stroke(
    c,
    r,
    [
      [956, 122],
      [958, 70],
      [940, 30],
      [880, 13],
      [760, 9],
      [600, 11],
      [430, 19],
      [300, 36],
      [196, 62],
    ],
    7.5,
    chalk.white,
  );
  stroke(
    c,
    r,
    [
      [956, 122],
      [900, 142],
      [790, 152],
      [640, 157],
      [470, 153],
      [320, 130],
      [196, 100],
    ],
    7.5,
    chalk.white,
  );
  // The tail, around the other reflector: up, back to the notch, down.
  stroke(
    c,
    r,
    [
      [198, 62],
      [140, 52],
      [70, 30],
      [24, 20],
      [48, 50],
      [96, 76],
      [100, 84],
      [94, 92],
      [50, 120],
      [24, 148],
      [76, 132],
      [142, 112],
      [198, 100],
    ],
    7,
    chalk.white,
  );
  // The eye: a ring round the reflector, and lashes.
  circle(c, r, ex, ey, 41, 6, chalk.white);
  for (const k of [-0.6, -0.25, 0.1, 0.45])
    stroke(
      c,
      r,
      [
        [ex + 41 * sin(k), ey - 41 * cos(k)],
        [ex + 56 * sin(k * 1.25), ey - 56 * cos(k * 1.25)],
      ],
      4.5,
      chalk.white,
    );
  // A long smile under the eye, turning up at the end.
  stroke(
    c,
    r,
    [
      [957, 100],
      [900, 128],
      [830, 132],
      [776, 124],
      [756, 108],
    ],
    6,
    chalk.white,
  );
  circle(c, r, 750, 112, 6, 4, chalk.pink, 0.7);
  // The flipper.
  stroke(
    c,
    r,
    [
      [740, 140],
      [712, 150],
      [672, 162],
      [700, 146],
      [736, 132],
    ],
    6,
    chalk.white,
    0.8,
  );
  // Blowhole and the drawn spray (the real one comes when you pat him).
  stroke(
    c,
    r,
    [
      [772, 14],
      [786, 14],
    ],
    5,
    chalk.white,
  );
  for (const [dx, h] of [
    [-22, 0],
    [-8, -2],
    [8, -2],
    [22, 0],
  ])
    stroke(
      c,
      r,
      [
        [779 + dx * 0.3, 10],
        [779 + dx, 2 + h],
      ],
      3.5,
      chalk.sky,
      0.75,
    );
  // The mottling of a blue whale, in dots.
  for (let i = 0; i < 34; i++) {
    const x = r(230, 860),
      y = r(28, 140);
    if (Math.hypot(x - ex, y - ey) < 70) continue;
    if (x > 380 && x < 610 && y > 60 && y < 125) continue; // the name
    c.save();
    c.globalAlpha = r(0.18, 0.35);
    c.fillStyle = chalk.sky;
    c.beginPath();
    c.ellipse(x, y, r(3, 7), r(2, 5), r(0, pi), 0, 2 * pi);
    c.fill();
    c.restore();
  }
  // His name, and a heart.
  words(c, "BARRY", 392, 118, kidA, 66, chalk.yellow, 0.92, -0.03);
  const hx = 640,
    hy = 82;
  stroke(
    c,
    r,
    [
      [hx, hy + 14],
      [hx - 15, hy],
      [hx - 9, hy - 10],
      [hx, hy - 3],
      [hx + 9, hy - 10],
      [hx + 15, hy],
      [hx, hy + 14],
    ],
    4.5,
    chalk.pink,
  );
  // Sleeping, so: z z Z off the top of his head.
  words(c, "z", 852, 40, kidB, 16, chalk.mint, 0.85);
  words(c, "z", 866, 30, kidB, 20, chalk.mint, 0.85);
  words(c, "Z", 884, 20, kidB, 26, chalk.mint, 0.85);
  // A small fish someone added, keeping him company.
  stroke(
    c,
    r,
    [
      [290, 92],
      [300, 84],
      [318, 84],
      [330, 92],
      [318, 100],
      [300, 100],
      [290, 92],
      [280, 84],
      [280, 100],
      [290, 92],
    ],
    3.5,
    chalk.orange,
  );
  rained(c, r, UW, UH, 260);
  dust(c, r, UW, UH, 9000, 0.9);
}

const SW = FACE_W * PX,
  SH = S.h * PX;
function paintSlope(c) {
  const r = variation(10402);
  c.clearRect(0, 0, SW, SH);
  // Throat pleats running back from under the chin.
  for (let k = 0; k < 8; k++) {
    const y = 12 + k * 14;
    stroke(
      c,
      r,
      [
        [940 - y * 0.25, y],
        [820, y + 2],
        [700, y + 3],
        [590 + y * 0.6, y + 2],
      ],
      4,
      chalk.white,
      0.55 - k * 0.03,
    );
  }
  // Bubbles going up from the sea below.
  for (let i = 0; i < 9; i++)
    circle(c, r, r(120, 540), r(30, 120), r(4, 10), 3, chalk.sky, 0.6);
  rained(c, r, SW, SH, 220);
  dust(c, r, SW, SH, 6000, 0.9);
}

const BW = FACE_W * PX,
  BH = B.h * PX;
const st = { pats: 17, req: 0, egg: false };
const rigs = [];
function tally(c, r, x, y, n) {
  const shown = min(n, 30);
  for (let g = 0; g * 5 < shown; g++) {
    const left = shown - g * 5,
      gx = x + g * 52;
    for (let i = 0; i < min(4, left); i++)
      stroke(
        c,
        r,
        [
          [gx + i * 9, y - 24],
          [gx + i * 9 + r(-1, 1), y],
        ],
        3.5,
        chalk.yellow,
      );
    if (left >= 5)
      stroke(
        c,
        r,
        [
          [gx - 5, y - 4],
          [gx + 33, y - 21],
        ],
        3.5,
        chalk.yellow,
      );
  }
  if (n > 30) words(c, "+ LOTS!!", x + 6 * 52, y, kidB, 20, chalk.yellow);
}
function paintBase(c) {
  const r = variation(10403);
  c.clearRect(0, 0, BW, BH);
  // The sea along the foot.
  for (const [y, col, a] of [
    [100, chalk.sky, 0.85],
    [116, chalk.white, 0.6],
  ]) {
    const pts = [];
    for (let x = 4; x <= BW - 4; x += 8)
      pts.push([x, y + 6 * sin((x + y * 3) / 19)]);
    stroke(c, r, pts, 4.5, col, a);
  }
  words(c, "PLEASE DO NOT MOVE BARRY", 28, 40, kidA, 26, chalk.pink);
  words(c, "HE IS SLEEPING", 56, 74, kidA, 27, chalk.pink);
  words(c, "- room 104", 262, 74, kidB, 16, chalk.white, 0.7);
  words(c, "WHALES SLEEP WITH 1 EYE OPEN", 520, 36, kidB, 21, chalk.sky);
  stroke(
    c,
    r,
    [
      [872, 30],
      [900, 12],
      [916, 2],
    ],
    4,
    chalk.sky,
  );
  stroke(
    c,
    r,
    [
      [902, 4],
      [916, 2],
      [913, 15],
    ],
    4,
    chalk.sky,
  );
  words(c, "PATS:", 520, 80, kidA, 24, chalk.yellow);
  tally(c, r, 612, 82, st.pats);
  // A crab on the sea floor at the tail end.
  const cx = 440,
    cy = 82;
  circle(c, r, cx, cy, 9, 3.5, chalk.orange);
  for (const s of [-1, 1]) {
    stroke(
      c,
      r,
      [
        [cx + s * 8, cy - 4],
        [cx + s * 18, cy - 14],
        [cx + s * 13, cy - 18],
      ],
      3,
      chalk.orange,
    );
    for (const k of [0, 1])
      stroke(
        c,
        r,
        [
          [cx + s * 7, cy + 3 + k * 4],
          [cx + s * 15, cy + 8 + k * 5],
        ],
        2.5,
        chalk.orange,
      );
  }
  rained(c, r, BW, BH, 120);
  dust(c, r, BW, BH, 6000, 0.9);
}

function paintPupil(c, w, h) {
  const r = variation(10404);
  c.clearRect(0, 0, w, h);
  c.fillStyle = "#1b2026";
  c.globalAlpha = 0.9;
  c.beginPath();
  c.arc(w / 2, h / 2, w * 0.36, 0, 2 * pi);
  c.fill();
  c.globalAlpha = 0.95;
  c.fillStyle = chalk.white;
  c.beginPath();
  c.arc(w * 0.62, h * 0.36, w * 0.1, 0, 2 * pi);
  c.fill();
  dust(c, r, w, h, 220, 0.8);
}

function paintTape(c, w, h) {
  c.fillStyle = "#ece8dd";
  c.fillRect(0, 0, w, h);
  // Torn ends.
  c.save();
  c.globalCompositeOperation = "destination-out";
  c.fillStyle = "#000";
  for (const x of [0, w]) {
    c.beginPath();
    c.moveTo(x, 0);
    for (let y = 0; y <= h; y += 5)
      c.lineTo(x + (x ? -1 : 1) * (2 + 3 * ((y * 7) % 3)), y);
    c.lineTo(x, h);
    c.fill();
  }
  c.restore();
  c.font = hand("k. osei film director", 19, "felt");
  c.fillStyle = "#16181c";
  c.fillText("Barry stays in shot.  - K. Osei", 14, h * 0.66);
}

export function chalkWhale() {
  const base = canvas(
    "duetWhaleBase",
    BW,
    BH,
    (c) => paintBase(c),
    false,
    BW * BH * 2,
    true,
  );
  canvas("duetWhaleUpper", UW, UH, (c) => paintUpper(c), false, UW * UH * 2);
  canvas("duetWhaleSlope", SW, SH, (c) => paintSlope(c), false, SW * SH * 2);
  canvas("duetWhalePupil", 48, 48, paintPupil, false, 48 * 48 * 4);
  canvas("duetWhaleTape", 320, 50, paintTape, false, 320 * 50 * 4);
  const repaintBase = () => {
    const c = base.image,
      ctx = pen(c.getContext("2d"));
    ctx.setTransform(c.width / BW, 0, 0, c.height / BH, 0, 0);
    paintBase(ctx);
    base.needsUpdate = true;
  };

  group(X0, 0, Z0, pi, () => {
    plane(
      0,
      U.y,
      U.z,
      FACE_W,
      U.h,
      0xffffff,
      "duetWhaleUpper",
      0,
      0,
      0,
      "powder",
    );
    plane(
      0,
      S.y,
      S.z,
      FACE_W,
      S.h,
      0xffffff,
      "duetWhaleSlope",
      0,
      S.rx,
      0,
      "powder",
    );
    plane(
      0,
      B.y,
      B.z,
      FACE_W,
      B.h,
      0xffffff,
      "duetWhaleBase",
      0,
      0,
      0,
      "powder",
    );
    // The pupil, drawn on the reflector itself, looking ahead and up.
    plane(
      EYE.x + 0.011,
      EYE.y + 0.006,
      EYE.z,
      0.036,
      0.036,
      0xffffff,
      "duetWhalePupil",
      0,
      0,
      0,
      "powder",
    );
    // The crew's camera tape on top, reading from the street.
    plane(
      -0.56,
      0.7812,
      0.035,
      0.32,
      0.05,
      0xffffff,
      "duetWhaleTape",
      0.05,
      -pi / 2,
      0,
    );

    // The blow: a V of chalk-dust spray, sixteen puffs, built inside the
    // concrete under the blowhole so they're hidden until he blows.
    const L = 1.15,
      g = 5.2;
    const q = new T.Quaternion(),
      v = new T.Vector3(),
      sc = new T.Vector3();
    for (let i = 0; i < 16; i++) {
      const r = variation(10500 + i * 13);
      const side = i % 2 ? 1 : -1;
      const p = {
        vx: side * r(0.1, 0.32),
        vz: r(-0.09, 0.09),
        vy: r(1.45, 2.05),
        delay: r(0, 0.22),
        size: r(0.02, 0.034),
        req: 0,
        t0: -1,
      };
      const rig = animateParts(
        BLOW.x,
        BLOW.y,
        BLOW.z,
        (m, time) => {
          if (p.req !== st.req) {
            p.req = st.req;
            p.t0 = time;
          }
          const t = p.t0 < 0 ? -1 : time - p.t0 - p.delay;
          if (p.t0 < 0 || t > L) {
            m.compose(v.set(0, 0, 0), q, sc.set(1e-4, 1e-4, 1e-4));
            if (t > L) p.t0 = -1;
            return true;
          }
          if (t < 0) {
            m.compose(v.set(0, 0, 0), q, sc.set(1e-4, 1e-4, 1e-4));
            return false;
          }
          const k = t / L;
          const s = (0.6 + 1.4 * k) * (1 - k * k);
          m.compose(
            v.set(p.vx * t, 0.1 + p.vy * t - 0.5 * g * t * t, p.vz * t),
            q,
            sc.set(s, s, s),
          );
          return false;
        },
        () =>
          add(
            "ball",
            BLOW.x,
            BLOW.y,
            BLOW.z,
            p.size,
            p.size,
            p.size,
            0xf3f4f1,
            "white",
          ),
        40,
      );
      rigs.push(rig);
    }

    touch(0.25, 0.6, 0.16, 0.95, 1.8, "Pat Barry", (audio) => {
      st.req++;
      st.pats++;
      repaintBase();
      wake();
      audio?.toy?.("wind");
      audio?.toy?.(
        "comb",
        [
          [43, 1],
          [50, 1.5],
          [47, 2],
        ],
        0.34,
      );
      if (!st.egg) {
        st.egg = true;
        worked.listen?.("egg", {
          id: "chalk-whale",
          name: "Barry",
          line: "Patted Barry, the blue whale the kids of Room 104 drew around the film crew's navy barrier at the north end, with its reflector for an eye, and he blew a puff of chalk dust.",
        });
      }
    });
  });

  // The puffs rest until he's patted: clear 'asleep' on every one.
  function wake() {
    for (const m of rigs) m.asleep = false;
  }
  if (typeof window !== "undefined")
    window.__duetWhale = {
      pat: () => {
        st.req++;
        st.pats++;
        repaintBase();
        wake();
      },
    };
}
