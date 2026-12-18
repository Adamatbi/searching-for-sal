// A sock for the pole. Overnight somebody knitted the parking sign pole on
// the west curb (street-furniture.js: regulations(1.022, 7.987)) a cozy and
// sewed it on: stripes of rust, mustard, plum and pumpkin, one stripe of the
// same bottle green as the sock Luis's sister once knit for his father's
// music stand, a cream cable band, a little knitted pumpkin stitched to the
// sidewalk side, and a laminated tag on a loop of yarn. The cast-on tail
// was never darned in; it hangs from the bottom edge and blows about.
// Pull it and a few centimetres of crinkled yarn come away. Tuck it back.
import * as T from "three";
import {
  add,
  line,
  ring,
  plane,
  group,
  canvas,
  shapes,
  animateParts,
  pi,
} from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

const { sin, cos, max, min, hypot } = Math;

// The pole: a green 82 mm post; the sign frame is turned so its local +z
// faces the buildings (the sidewalk side) and local +x faces north (+z).
const post = { x: 1.022, z: 7.987, yaw: -pi / 2 };
const R = 0.0475, // the cozy over the 41 mm radius pole and its stud row
  y0 = 0.62,
  y1 = 1.3,
  rows = 75,
  rowH = (y1 - y0) / rows;

// Stripes from the top row down: [first row, colour].
const stripes = [
  [0, "#5a3a26", "rib"],
  [5, "#6b3550"],
  [10, "#c9962b"],
  [13, "#e3d8bf", "cable"],
  [22, "#c9962b"],
  [25, "#a8481e"],
  [32, "#e3d8bf"],
  [34, "#3f6b3a"],
  [41, "#e3d8bf"],
  [43, "#d8711f"],
  [51, "#7a2430"],
  [56, "#c9962b"],
  [60, "#8a7a68", "seed"],
  [65, "#a8481e"],
  [70, "#93401c", "rib"],
];
const stripeAt = (r) => {
  let s = stripes[0];
  for (const t of stripes) if (r >= t[0]) s = t;
  return s;
};
const shadeOf = (hex, k) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => max(0, min(255, Math.round(v * k)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
};
const tailColour = 0x93401c;

function canvases() {
  // Stocking stitch: columns of Vs, each a little uneven, as hand knitting is.
  canvas(
    "duetYarnCozy",
    256,
    600,
    (c, w, h) => {
      const rnd = variation(4417);
      const cols = 32,
        sw = w / cols,
        sh = h / rows;
      for (let r = 0; r < rows; r++) {
        const [, col, kind] = stripeAt(r);
        c.fillStyle = shadeOf(col, 0.62);
        c.fillRect(0, r * sh, w, sh + 1);
        for (let k = 0; k < cols; k++) {
          const X = k * sw,
            Y = r * sh;
          const rib = kind === "rib" && k % 2 === 1;
          const purl = kind === "cable" && k % 4 === 3;
          const seed = kind === "seed" && (k + r) % 2 === 1;
          const tone = 0.9 + rnd(0, 0.22);
          if (rib || purl || seed) {
            // A purl bump: a short horizontal bar.
            c.fillStyle = shadeOf(col, 0.78 * tone);
            c.beginPath();
            c.ellipse(
              X + sw / 2,
              Y + sh / 2,
              sw * 0.44,
              sh * 0.3,
              0,
              0,
              2 * pi,
            );
            c.fill();
            continue;
          }
          c.strokeStyle = shadeOf(col, tone);
          c.lineWidth = sw * 0.36;
          c.lineCap = "round";
          const j = rnd(-0.6, 0.6);
          c.beginPath();
          c.moveTo(X + sw * 0.14, Y + sh * 0.05 + j);
          c.lineTo(X + sw * 0.5, Y + sh * 0.92);
          c.lineTo(X + sw * 0.86, Y + sh * 0.05 - j);
          c.stroke();
        }
      }
      // A fuzzy halo over everything: stray fibres catch the light.
      for (let i = 0; i < 900; i++) {
        c.strokeStyle = `rgba(255,248,230,${rnd(0.04, 0.12)})`;
        c.lineWidth = 0.7;
        const x = rnd(0, w),
          y = rnd(0, h),
          a = rnd(0, 2 * pi);
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + 3 * cos(a), y + 3 * sin(a));
        c.stroke();
      }
      // The seam where the two edges were sewn up round the pole, in a
      // whip stitch of brown yarn.
      for (const X of [1.5, w - 1.5]) {
        c.strokeStyle = "rgba(50,30,20,0.55)";
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(X, 0);
        c.lineTo(X, h);
        c.stroke();
      }
      for (let y = 4; y < h; y += 11) {
        c.strokeStyle = "#4a2f1f";
        c.lineWidth = 2.4;
        c.beginPath();
        c.moveTo(w - 5, y);
        c.lineTo(w, y + 4);
        c.moveTo(0, y + 4);
        c.lineTo(5, y + 8);
        c.stroke();
      }
    },
    false,
    153600,
  );
  // The pumpkin: orange stocking stitch drawn in eight ribbed sections.
  canvas("duetYarnPumpkin", 128, 64, (c, w, h) => {
    const rnd = variation(77);
    c.fillStyle = "#b4561a";
    c.fillRect(0, 0, w, h);
    for (let k = 0; k < 16; k++)
      for (let r = 0; r < 8; r++) {
        const X = k * 8,
          Y = r * 8;
        c.strokeStyle = shadeOf("#e07a24", 0.9 + rnd(0, 0.2));
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(X + 1, Y);
        c.lineTo(X + 4, Y + 7);
        c.lineTo(X + 7, Y);
        c.stroke();
      }
    c.fillStyle = "rgba(90,35,10,0.6)";
    for (let k = 0; k < 8; k++) c.fillRect(k * 16 - 1, 0, 2.5, h);
  });
  // The tag: an index card cut in half, written on in marker, laminated
  // with the kitchen iron (the film is a little cloudy at the edges).
  canvas("duetYarnTag", 300, 210, (c, w, h) => {
    c.fillStyle = "#f2ede0";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(255,255,255,0.7)";
    c.lineWidth = 10;
    c.strokeRect(5, 5, w - 10, h - 10);
    c.fillStyle = "#d9cfba";
    c.beginPath();
    c.arc(w / 2, 20, 7, 0, 2 * pi);
    c.fill();
    c.fillStyle = "#a34a1e";
    c.textAlign = "center";
    c.font = "bold 30px Arial";
    c.fillText("THIS POLE WAS COLD", w / 2, 66, 270);
    c.fillStyle = "#2f2a26";
    c.font = "italic 27px Georgia";
    c.fillText("so I knit it a sock.", w / 2, 104, 270);
    c.fillText("Please leave it be.", w / 2, 140, 270);
    c.font = "italic 20px Georgia";
    c.fillText("~ Luis's sister, visiting from Ludlow St.", w / 2, 182, 280);
    // The lamination's glare.
    const g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0.3, "rgba(255,255,255,0)");
    g.addColorStop(0.42, "rgba(255,255,255,0.28)");
    g.addColorStop(0.5, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
}

// ---- The wind ----------------------------------------------------------
// The gusts that work the washing lines, and a direction that wanders.
function gust(time) {
  const s = sin((2 * pi * time) / 23 + 0.6 * sin((2 * pi * time) / 61));
  return max(0, s) ** 5;
}

// ---- The loose end -------------------------------------------------------
const N = 18, // segments of 7.5 mm
  L = 0.0075,
  rootAngle = 1.0, // round from the sidewalk face toward the north side
  root = new T.Vector3(
    (R + 0.0015) * sin(rootAngle),
    y0 + 0.002,
    (R + 0.0015) * cos(rootAngle),
  ),
  out = new T.Vector2(sin(rootAngle), cos(rootAngle));
// How much tail is out: hanging loose, pulled (the crinkled yarn of the
// unravelled row comes away with it), or tucked back under the ribbing.
const tail = {
  state: "rest",
  ask: null,
  length: 8,
  target: 8,
  tuckedAt: null,
  time: -1,
  points: Array.from({ length: N + 1 }, () => new T.Vector3()),
};
function settle(time) {
  if (tail.time === time) return;
  const dt = tail.time < 0 ? 0 : min(0.1, max(0, time - tail.time));
  tail.time = time;
  if (tail.ask) {
    tail.state = tail.ask;
    tail.target = tail.ask === "pulled" ? N : 2;
    tail.tuckedAt = tail.ask === "tucked" ? time : null;
    tail.ask = null;
  }
  // A tucked end works its way out again in the wind over ten minutes.
  if (tail.state === "tucked" && time - tail.tuckedAt > 600) {
    tail.state = "rest";
    tail.target = 8;
  }
  const rate =
    tail.state === "pulled" ? 9 : tail.state === "tucked" ? 14 : 0.02;
  const d = tail.target - tail.length;
  tail.length += Math.sign(d) * min(Math.abs(d), rate * dt);
  if (dt === 0) tail.length = tail.target;
  // The chain: each piece hangs a little further off the vertical than the
  // one above it, pushed by the wind and always out away from the pole.
  const g = gust(time),
    dir = 1.9 + 0.5 * sin(time / 37) + 0.3 * sin(time / 13.3);
  let wx = cos(dir) + 1.2 * out.x,
    wz = sin(dir) + 1.2 * out.y;
  const wl = hypot(wx, wz);
  wx /= wl;
  wz /= wl;
  const p = tail.points;
  p[0].copy(root);
  for (let k = 0; k < N; k++) {
    const f = (k + 1) / N;
    let a =
      0.12 +
      (0.25 + 1.1 * g) * f +
      (0.1 + 0.35 * g) * sin(5.3 * time - 0.7 * k) * f;
    // The unravelled part keeps the crimp of the stitches it came out of.
    const kink = k >= 8 ? (k % 2 ? 0.55 : -0.55) : 0;
    a = min(1.45, max(0.02, a));
    const h = sin(a);
    const sx = wx * h + kink * -wz * 0.6,
      sz = wz * h + kink * wx * 0.6,
      sy = -cos(a);
    const n = hypot(sx, sy, sz);
    p[k + 1].set(
      p[k].x + (L * sx) / n,
      p[k].y + (L * sy) / n,
      p[k].z + (L * sz) / n,
    );
  }
}
const down = new T.Vector3(0, -1, 0),
  seg = new T.Vector3(),
  q = new T.Quaternion(),
  sc = new T.Vector3();

function cozy() {
  shapes.duetCozy ??= new T.CylinderGeometry(0.5, 0.5, 1, 28, 1, true);
  // Turned so the seam faces the road.
  add(
    "duetCozy",
    0,
    (y0 + y1) / 2,
    0,
    2 * R,
    y1 - y0,
    2 * R,
    0xffffff,
    "duetYarnCozy",
    0,
    pi,
    0,
  );
  // The rolled cast-on and cast-off edges.
  ring(0, y1, 0, R + 0.0006, 0.0034, 0x5a3a26, pi / 2);
  ring(0, y0, 0, R + 0.0006, 0.0034, 0x93401c, pi / 2);
  // Six cables round the cream band, each two strands crossing over.
  const band0 = y1 - 22 * rowH,
    band1 = y1 - 13 * rowH;
  for (let c = 0; c < 6; c++) {
    const th = pi / 6 + (c * pi) / 3;
    for (let j = 0; j < 6; j++) {
      const y = band0 + 0.006 + j * ((band1 - band0 - 0.012) / 5);
      for (const s of [-1, 1]) {
        const a = th + s * 0.11 * (j % 2 ? 1 : -1);
        add(
          "ball",
          (R + 0.0022) * sin(a),
          y,
          (R + 0.0022) * cos(a),
          0.0105,
          0.0145,
          0.0065,
          s > 0 ? 0xe9dfc7 : 0xdcd0b4,
          "white",
          0,
          a,
          s * (j % 2 ? 0.55 : -0.55),
        );
      }
    }
  }
}

function pumpkin() {
  // Stitched on the sidewalk side, a little toward the north.
  group(0, 0, 0, 0.42, () => {
    const z = R + 0.0105,
      y = 0.8;
    add(
      "ball",
      0,
      y,
      z,
      0.05,
      0.038,
      0.024,
      0xffffff,
      "duetYarnPumpkin",
      0,
      0,
      0,
    );
    // An i-cord stem, a knitted leaf and a curl of green tendril.
    line(
      0,
      y + 0.016,
      z + 0.001,
      0.003,
      y + 0.029,
      z + 0.004,
      0.0035,
      0x4a5a2a,
    );
    add(
      "ball",
      0.011,
      y + 0.021,
      z + 0.003,
      0.018,
      0.0035,
      0.011,
      0x557a35,
      "white",
      0.4,
      0.3,
      -0.5,
    );
    let px = -0.003,
      py = y + 0.024,
      pz = z + 0.004;
    for (let k = 0; k < 6; k++) {
      const a = 1.2 * k;
      const nx = px - 0.0045 + 0.003 * cos(a),
        ny = py + 0.003 * sin(a),
        nz = pz + 0.0008;
      line(px, py, pz, nx, ny, nz, 0.0009, 0x4a6a2c);
      px = nx;
      py = ny;
      pz = nz;
    }
    // The big tacking stitches that hold it on.
    for (const [x, yy] of [
      [-0.024, 0],
      [0.024, 0.002],
      [0, -0.018],
    ])
      line(
        x * 1.05,
        y + yy * 1.1,
        z - 0.006,
        x * 1.25,
        y + yy * 1.35,
        z - 0.009,
        0.0011,
        0xe3d8bf,
      );
  });
}

function tag() {
  // Tied through the knit just under the cable band on the sidewalk side.
  const tie = y1 - 23 * rowH,
    hole = tie - 0.018,
    W = 0.06,
    H = 0.042,
    z = R + 0.005;
  line(-0.003, tie, R + 0.001, -0.0015, hole, z, 0.0009, 0x3f6b3a);
  line(0.003, tie, R + 0.001, 0.0015, hole, z, 0.0009, 0x3f6b3a);
  ring(0, tie, R + 0.0008, 0.0035, 0.0009, 0x3f6b3a, 0, pi / 2);
  const swing = new T.Euler(),
    sq = new T.Quaternion(),
    one = new T.Vector3(1, 1, 1),
    back = new T.Vector3();
  animateParts(
    0,
    hole,
    z,
    (m, time) => {
      const g = gust(time);
      swing.set(
        -(0.1 + 0.45 * g + 0.06 * sin(1.7 * time)),
        0,
        (0.08 + 0.25 * g) * sin(1.13 * time + 0.4) + 0.05 * sin(3.1 * time),
      );
      sq.setFromEuler(swing);
      m.compose(back.set(0, 0, 0), sq, one);
      return false;
    },
    () => {
      add("box", 0, hole - H / 2 - 0.001, z, W, H, 0.0009, 0xece6d6);
      plane(
        0,
        hole - H / 2 - 0.001,
        z + 0.0006,
        W,
        H,
        0xffffff,
        "duetYarnTag",
        0,
        0,
        0,
        "label",
      );
    },
    14,
  );
}

function loose() {
  const one = new T.Vector3(1, 1, 1);
  for (let k = 0; k < N; k++)
    animateParts(
      0,
      0,
      0,
      (m, time) => {
        settle(time);
        const shown = tail.length - k;
        const p = tail.points;
        if (shown <= 0.02) {
          m.compose(root, q.identity(), sc.set(1e-4, 1e-4, 1e-4));
          return false;
        }
        seg.subVectors(p[k + 1], p[k]).normalize();
        q.setFromUnitVectors(down, seg);
        m.compose(p[k], q, shown >= 1 ? one : sc.set(1, shown, 1));
        return false;
      },
      () =>
        add(
          "pole",
          0,
          -L / 2,
          0,
          0.0032,
          L * 1.08,
          0.0032,
          tailColour,
          "white",
        ),
      14,
    );
}

export function yarnBomb() {
  canvases();
  group(post.x, 0, post.z, post.yaw, () => {
    cozy();
    pumpkin();
    tag();
    loose();
    let found = false;
    touch(
      root.x * 1.25,
      y0 - 0.04,
      root.z * 1.25,
      0.06,
      0.7,
      () =>
        tail.state === "pulled"
          ? "Tuck the yarn back in"
          : "Pull the loose thread",
      (audio) => {
        if (tail.state === "pulled") {
          tail.ask = "tucked";
          audio?.toy?.("pop");
          return;
        }
        tail.ask = "pulled";
        audio?.toy?.("wind");
        audio?.toy?.(
          "comb",
          [
            [79, 0.12],
            [77, 0.12],
            [74, 0.3],
          ],
          0.12,
        );
        if (!found) {
          found = true;
          worked.listen?.("egg", {
            id: "yarn-bomb",
            name: "A sock for the pole",
            line: "Found the parking sign pole on Hudson Street wearing a sweater. Luis's sister knit it. She once knit a green sock for a music stand and thought she could make a living at it.",
          });
        }
      },
    );
  });
}
