// WASH ME. The green sedan at the west curb, DUR 5171, has not moved in a
// long while, and its back window has become the block's notice board.
// Someone wrote WASH ME in the dust with a fingertip, someone else answered
// ME TOO, and a child reached up to the bottom of the glass to draw a cat
// and a rocket and sign it. Each touch adds a drawing of the visitor's own.
//
// The dust is one sheet laid over the rear screen, following the same curved
// surface the coachwork builds the glass from. Finger strokes are wiped out
// of the dust rather than drawn on it, so the dark cabin shows through them
// and the writing reads from across the street.
import * as T from "three";
import { add, group, canvas, shapes, pi } from "./render.js";
import { frame } from "./coachwork.js";
import { parking } from "./curb.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

// Design units of the dust sheet: about 1.4 mm to a unit on the glass.
const W = 1024,
  H = 600;

// A few capitals for a fingertip, in a box one unit tall (y down).
function arc(cx, cy, rx, ry, a0, a1, n = 14) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return pts;
}
const glyphs = {
  W: [
    0.82,
    [
      [
        [0, 0],
        [0.19, 1],
        [0.41, 0.34],
        [0.63, 1],
        [0.82, 0],
      ],
    ],
  ],
  A: [
    0.64,
    [
      [
        [0, 1],
        [0.32, 0],
        [0.64, 1],
      ],
      [
        [0.13, 0.62],
        [0.51, 0.62],
      ],
    ],
  ],
  S: [
    0.6,
    [
      [
        ...arc(0.3, 0.25, 0.28, 0.25, -0.35, -1.5 * pi),
        ...arc(0.3, 0.75, 0.3, 0.25, -pi / 2, pi - 0.35),
      ],
    ],
  ],
  H: [
    0.6,
    [
      [
        [0, 0],
        [0, 1],
      ],
      [
        [0.6, 0],
        [0.6, 1],
      ],
      [
        [0, 0.5],
        [0.6, 0.5],
      ],
    ],
  ],
  M: [
    0.74,
    [
      [
        [0, 1],
        [0, 0],
        [0.37, 0.56],
        [0.74, 0],
        [0.74, 1],
      ],
    ],
  ],
  E: [
    0.52,
    [
      [
        [0.52, 0],
        [0, 0],
        [0, 1],
        [0.52, 1],
      ],
      [
        [0, 0.5],
        [0.4, 0.5],
      ],
    ],
  ],
  T: [
    0.6,
    [
      [
        [0, 0],
        [0.6, 0],
      ],
      [
        [0.3, 0],
        [0.3, 1],
      ],
    ],
  ],
  O: [0.64, [arc(0.32, 0.5, 0.32, 0.5, -pi / 2, 1.5 * pi + 0.3, 22)]],
  L: [
    0.48,
    [
      [
        [0, 0],
        [0, 1],
        [0.48, 1],
      ],
    ],
  ],
  U: [
    0.6,
    [[[0, 0], [0, 0.62], ...arc(0.3, 0.64, 0.3, 0.36, pi, 0, 10), [0.6, 0]]],
  ],
  "?": [
    0.56,
    [
      [...arc(0.28, 0.26, 0.26, 0.24, -pi, 0.45, 12), [0.28, 0.5], [0.28, 0.7]],
      [
        [0.28, 0.95],
        [0.285, 0.96],
      ],
    ],
  ],
};

// One person's way of writing: size, lean, spacing and how much the line
// wanders. Returns the strokes in design units.
function letters(text, x, y, size, hand) {
  const r = variation(hand.seed),
    strokes = [];
  let pen = x;
  for (const ch of text) {
    if (ch === " ") {
      pen += size * 0.45;
      continue;
    }
    const [w, parts] = glyphs[ch];
    const grow = 1 + r(-hand.wobble, hand.wobble) * 0.6,
      rise = r(-1, 1) * hand.drift * size;
    for (const part of parts) {
      const dx = r(-1, 1) * hand.wobble * size * 0.04,
        dy = r(-1, 1) * hand.wobble * size * 0.04;
      strokes.push(
        part.map(([u, v]) => {
          const s = size * grow;
          return [
            pen +
              u * s * hand.narrow +
              hand.lean * (1 - v) * s +
              dx +
              r(-1, 1) * hand.shake,
            y - s + v * s + rise + dy + r(-1, 1) * hand.shake,
          ];
        }),
      );
    }
    pen += size * (w * hand.narrow + hand.gap);
  }
  return strokes;
}

// Drawn shapes, also as fingertip strokes.
const move = (pts, x, y, s, a = 0) =>
  pts.map(([u, v]) => [
    x + s * (u * Math.cos(a) - v * Math.sin(a)),
    y + s * (u * Math.sin(a) + v * Math.cos(a)),
  ]);
const dot = (x, y) => [
  [x, y],
  [x + 0.6, y + 0.3],
];
function cat(x, y, s) {
  return [
    arc(0, 0, 0.42, 0.36, -pi / 2, 1.5 * pi + 0.2, 18),
    [
      [-0.36, -0.16],
      [-0.32, -0.62],
      [-0.1, -0.35],
    ],
    [
      [0.36, -0.16],
      [0.32, -0.62],
      [0.1, -0.35],
    ],
    // A round body under the head, and a tail that curls up.
    arc(0.05, 0.92, 0.46, 0.55, -0.6 * pi, 1.6 * pi, 22),
    [
      [0.46, 1.22],
      [0.74, 1.3],
      [0.93, 1.1],
      [0.92, 0.82],
      [0.78, 0.68],
    ],
    dot(-0.15, -0.05),
    dot(0.15, -0.05),
    [
      [-0.05, 0.1],
      [0.05, 0.1],
    ],
    [
      [-0.12, 0.12],
      [-0.62, 0.02],
    ],
    [
      [-0.12, 0.17],
      [-0.6, 0.22],
    ],
    [
      [0.12, 0.12],
      [0.62, 0.02],
    ],
    [
      [0.12, 0.17],
      [0.6, 0.22],
    ],
  ].map((p) => move(p, x, y, s));
}
function rocket(x, y, s, a) {
  return [
    [
      [-0.18, 0.55],
      [-0.2, -0.1],
      [0, -0.6],
      [0.2, -0.1],
      [0.18, 0.55],
      [-0.18, 0.55],
    ],
    arc(0, -0.05, 0.08, 0.08, 0, 2 * pi + 0.3, 10),
    [
      [-0.19, 0.25],
      [-0.38, 0.62],
      [-0.18, 0.55],
    ],
    [
      [0.19, 0.25],
      [0.38, 0.62],
      [0.18, 0.55],
    ],
    [
      [-0.12, 0.62],
      [-0.06, 0.9],
      [0, 0.68],
      [0.07, 0.95],
      [0.12, 0.62],
    ],
  ]
    .map((p) => move(p, x, y, s, a))
    .concat([
      dot(x + 0.75 * s, y - 0.5 * s),
      dot(x - 0.6 * s, y - 0.7 * s),
      dot(x + 0.5 * s, y + 0.2 * s),
    ]);
}
function smiley(x, y, s) {
  return [
    arc(x, y, s, s, -pi / 2, 1.5 * pi + 0.25, 20),
    dot(x - 0.35 * s, y - 0.28 * s),
    dot(x + 0.35 * s, y - 0.28 * s),
    arc(x, y + 0.05 * s, 0.55 * s, 0.5 * s, 0.15 * pi, 0.85 * pi, 10),
  ];
}
// What the visitor adds, one drawing a touch, in spaces left for them.
const yours = [
  () => [
    [
      [70, 92],
      [190, 88],
    ],
    [
      [68, 132],
      [192, 130],
    ],
    [
      [108, 56],
      [106, 168],
    ],
    [
      [150, 54],
      [152, 166],
    ],
    [
      [118, 100],
      [142, 122],
    ],
    [
      [142, 100],
      [119, 124],
    ],
  ],
  () => [
    move(
      [0, 1, 2, 3, 4, 5].map((i) => {
        const a = -pi / 2 + (i * 4 * pi) / 5;
        return [Math.cos(a), Math.sin(a)];
      }),
      905,
      112,
      48,
    ),
  ],
  () => [
    [
      ...arc(470, 455, 62, 34, pi - 0.5, 0.1, 12),
      ...arc(470, 455, 62, 34, -0.1, -pi + 0.5, 12),
    ],
    [
      [412, 440],
      [384, 420],
      [384, 488],
      [412, 470],
    ],
    dot(505, 448),
  ],
  () => [
    Array.from({ length: 29 }, (_, i) => {
      const t = (i / 28) * 2 * pi;
      return [
        690 + 2.3 * 16 * Math.sin(t) ** 3,
        440 -
          2.3 *
            (13 * Math.cos(t) -
              5 * Math.cos(2 * t) -
              2 * Math.cos(3 * t) -
              Math.cos(4 * t)),
      ];
    }),
  ],
  () =>
    letters("SAL?", 60, 330, 58, {
      seed: 71,
      lean: 0.05,
      narrow: 0.95,
      gap: 0.2,
      wobble: 0.1,
      drift: 0.04,
      shake: 1.2,
    }),
];

// Wipe one path out of the dust with a fingertip, leaving a rim of the
// dust it pushed aside and a little heap where the finger lifted.
function wipe(c, pts, width, r) {
  const path = () => {
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  };
  c.lineCap = c.lineJoin = "round";
  c.globalCompositeOperation = "source-over";
  c.strokeStyle = "#8f8471";
  c.globalAlpha = 0.22;
  c.lineWidth = width * 1.7;
  path();
  c.stroke();
  c.globalCompositeOperation = "destination-out";
  c.globalAlpha = 0.5;
  c.lineWidth = width * 1.2;
  path();
  c.stroke();
  c.globalAlpha = 0.86;
  c.lineWidth = width * 0.78;
  path();
  c.stroke();
  // Fingerprint ridges dragged along the stroke catch a trace of dust.
  c.globalCompositeOperation = "source-over";
  c.globalAlpha = 0.09;
  c.strokeStyle = "#b5aa95";
  c.lineWidth = 0.7;
  for (const k of [-0.22, 0.05, 0.25]) {
    c.beginPath();
    pts.forEach(([x, y], i) => {
      const [px, py] = pts[Math.max(0, i - 1)],
        [nx, ny] = pts[Math.min(pts.length - 1, i + 1)],
        l = Math.hypot(nx - px, ny - py) || 1,
        ox = (-(ny - py) / l) * width * k,
        oy = ((nx - px) / l) * width * k;
      i ? c.lineTo(x + ox, y + oy) : c.moveTo(x + ox, y + oy);
    });
    c.stroke();
  }
  const [ex, ey] = pts.at(-1);
  c.globalAlpha = 0.35;
  c.fillStyle = "#9c9079";
  c.beginPath();
  c.ellipse(
    ex + r(-2, 2),
    ey + r(-2, 2),
    width * 0.55,
    width * 0.4,
    r(0, pi),
    0,
    2 * pi,
  );
  c.fill();
  c.globalAlpha = 1;
}

function paint(c, made) {
  const r = variation(5171);
  c.globalCompositeOperation = "source-over";
  c.globalAlpha = 1;
  c.clearRect(0, 0, W, H);
  // Months of city grime: lighter road dust over a grey film, heavier
  // towards the bottom where the wheels throw it up.
  c.fillStyle = "rgba(172,163,146,0.74)";
  c.fillRect(0, 0, W, H);
  const fall = c.createLinearGradient(0, 0, 0, H);
  fall.addColorStop(0, "rgba(150,140,124,0)");
  fall.addColorStop(0.6, "rgba(146,135,116,0.08)");
  fall.addColorStop(1, "rgba(128,117,98,0.3)");
  c.fillStyle = fall;
  c.fillRect(0, 0, W, H);
  // Denser where the screen meets its rubber seal.
  for (let i = 0; i < 6; i++) {
    c.strokeStyle = `rgba(120,110,94,${0.1 - i * 0.014})`;
    c.lineWidth = 10;
    c.strokeRect(i * 9, i * 9, W - i * 18, H - i * 18);
  }
  for (let j = 0; j < 420; j++) {
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1),
      light = j % 3 ? "196,188,170" : "110,100,86";
    g.addColorStop(0, `rgba(${light},${r(0.04, 0.12)})`);
    g.addColorStop(1, `rgba(${light},0)`);
    c.save();
    c.translate(r(0, W), r(0, H));
    c.scale(r(12, 70), r(8, 40));
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  // Grit, and the dried rings of the last rain.
  for (let j = 0; j < 1700; j++) {
    c.fillStyle = j % 5 ? "rgba(84,76,64,0.35)" : "rgba(220,214,200,0.4)";
    c.fillRect(r(0, W), r(0, H), r(0.6, 1.8), r(0.6, 1.8));
  }
  for (let j = 0; j < 170; j++) {
    const x = r(0, W),
      y = r(0, H),
      s = r(2, 7);
    c.globalCompositeOperation = "destination-out";
    c.fillStyle = "rgba(0,0,0,0.12)";
    c.beginPath();
    c.arc(x, y, s, 0, 2 * pi);
    c.fill();
    c.globalCompositeOperation = "source-over";
    c.strokeStyle = "rgba(104,94,78,0.28)";
    c.lineWidth = r(0.8, 1.6);
    c.stroke();
  }
  // A few runs where rain slid down the slope and left a tidemark.
  for (let j = 0; j < 9; j++) {
    let x = r(40, W - 40),
      y = r(10, 160);
    const end = y + r(120, 420);
    c.globalCompositeOperation = "destination-out";
    c.strokeStyle = "rgba(0,0,0,0.26)";
    c.lineWidth = r(1.5, 3.5);
    c.beginPath();
    c.moveTo(x, y);
    while (y < end) c.lineTo((x += r(-2.5, 2.5)), (y += 8));
    c.stroke();
    c.globalCompositeOperation = "source-over";
    c.fillStyle = "rgba(96,86,70,0.35)";
    c.beginPath();
    c.ellipse(x, y, 4, 3, 0, 0, 2 * pi);
    c.fill();
  }
  // The ghost of an older heart, wiped weeks ago and dusted over since.
  c.globalCompositeOperation = "destination-out";
  c.globalAlpha = 0.17;
  c.lineWidth = 12;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(560, 140);
  c.bezierCurveTo(520, 100, 600, 60, 620, 110);
  c.bezierCurveTo(640, 60, 720, 100, 680, 140);
  c.lineTo(620, 190);
  c.closePath();
  c.stroke();
  c.globalAlpha = 1;

  const finger = 11,
    small = 8.5;
  // WASH ME, in a grown-up's even capitals across the middle.
  for (const s of letters("WASH ME", 270, 262, 100, {
    seed: 3,
    lean: 0.03,
    narrow: 1,
    gap: 0.22,
    wobble: 0.06,
    drift: 0.025,
    shake: 0.8,
  }))
    wipe(c, s, finger, r);
  // The reply: smaller, leaning hard, written in a hurry.
  for (const s of letters("ME TOO", 400, 372, 62, {
    seed: 11,
    lean: 0.22,
    narrow: 0.86,
    gap: 0.16,
    wobble: 0.16,
    drift: 0.07,
    shake: 1.4,
  }))
    wipe(c, s, 9.5, r);
  for (const s of smiley(790, 338, 34)) wipe(c, s, 9, r);
  // Down at a child's reach, the bottom of the glass.
  for (const s of cat(190, 420, 64)) wipe(c, s, small, r);
  for (const s of letters("LOU", 232, 566, 32, {
    seed: 23,
    lean: -0.04,
    narrow: 1.1,
    gap: 0.35,
    wobble: 0.3,
    drift: 0.12,
    shake: 1.5,
  }))
    wipe(c, s, 7.5, r);
  for (const s of rocket(870, 470, 108, 0.35)) wipe(c, s, small, r);
  // And the hand that steadied it, pressed flat beside the rocket.
  c.globalCompositeOperation = "destination-out";
  for (const [x, y, a, b, t, k] of [
    [612, 540, 30, 34, 0, 0.62],
    [578, 506, 8, 20, -0.55, 0.55],
    [598, 486, 8, 22, -0.18, 0.6],
    [620, 482, 8, 22, 0.05, 0.6],
    [641, 488, 7.5, 20, 0.25, 0.58],
    [657, 506, 7, 16, 0.5, 0.52],
  ]) {
    c.globalAlpha = k;
    c.beginPath();
    c.ellipse(x, y, a, b, t, 0, 2 * pi);
    c.fill();
  }
  c.globalAlpha = 1;
  // Someone tried the dust on the way past.
  wipe(
    c,
    [
      [990, 240],
      [1002, 330],
    ],
    10,
    r,
  );
  for (let i = 0; i < made; i++) for (const s of yours[i]()) wipe(c, s, 10, r);
  c.globalCompositeOperation = "source-over";
  c.globalAlpha = 1;
}

// The rear screen of the sedan body, a few millimetres proud of the glass.
function pane() {
  const { wind } = frame(0),
    half = (1 - 0.123) * 0.965,
    cols = 26,
    rows = 12,
    pos = [],
    uv = [],
    index = [];
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const u = i / cols,
        v = 0.015 + (0.97 * j) / rows;
      // Canvas left is the left of someone standing behind the car.
      pos.push(...wind(half * (1 - 2 * u), v, true, 0.006));
      uv.push(u, j / rows);
      if (i && j) {
        const c = j * (cols + 1) + i,
          a = c - cols - 2;
        // Wound to face out of the car and up, the side powder draws.
        index.push(a, a + 1, c - 1, a + 1, c, c - 1);
      }
    }
  const g = (shapes.duetDustPane = new T.BufferGeometry());
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
}

export function washMe() {
  pane();
  let made = 0;
  const t = canvas("duetWashMe", W, H, (c) => paint(c, 0), false, 300000, true);
  const [x, z] = parking.jade;
  group(x, -0.12, z, pi, () =>
    add(
      "duetDustPane",
      0,
      0,
      0,
      1,
      1,
      1,
      0xffffff,
      "duetWashMe",
      0,
      0,
      0,
      "powder",
    ),
  );
  let seen = false;
  touch(
    x,
    1.12,
    z + 1.5,
    0.4,
    0.85,
    () =>
      made < yours.length
        ? "Write in the dust"
        : "Run a finger through the dust",
    (audio) => {
      // A fingertip squeaks on dirty glass.
      audio?.toy?.(
        "comb",
        [
          [91, 0.07],
          [88, 0.09],
          [93, 0.06],
        ],
        0.1,
      );
      if (made < yours.length) {
        made++;
        const img = t.image,
          c = img.getContext("2d");
        c.setTransform(img.width / W, 0, 0, img.height / H, 0, 0);
        paint(c, made);
        t.needsUpdate = true;
      }
      if (!seen) {
        seen = true;
        worked.listen?.("egg", {
          id: "wash-me",
          name: "Wash me",
          line: "Added a drawing to the back window of the green sedan at the west curb. It has not moved in so long that the dust holds a whole conversation: WASH ME, ME TOO, and a cat and a rocket signed by Lou.",
        });
      }
    },
  );
}
