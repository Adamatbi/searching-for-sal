// A crack that runs across a flag outside 45, filled with a river of broken
// china. Lottie Ramos dropped Mrs Park's blue-and-white platter going down
// the stoop one Thursday; Mrs Park said the flag outside had been cracked
// since the Lindsay administration and might as well be good for something.
// The two of them set it on their knees with a bag of grout and the pearl
// buttons left over from forty years of bridal alterations, a pocketful of
// Coney Island sea glass from Lottie, and tile in the three colours on Mrs
// Park's flannel wall: the green of the delivery entrance, the red of the
// cheese wax, and the orange you see with your eyes shut on the Manhattan
// Bridge. It runs cool from the joint, warms as it goes and ends in a heart.
// The one piece with a letter on it is Lottie's L.
import * as T from "three";
import {
  add,
  plane,
  canvas,
  shapes,
  pi,
  capture,
  tintPart,
  animateParts,
} from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

const { sin, cos, hypot, exp, min, max, round, atan2, sqrt, abs } = Math;

// The flag: the middle row on the east side, x 11.56 to 13.47, between the
// joints at z 12.415 and 14.325. The vault lights are a flag further north.
const lift = 0.0025;
const course = [
  [13.16, 12.43],
  [13.02, 12.62],
  [12.96, 12.84],
  [12.99, 13.02],
  [12.84, 13.2],
  [12.62, 13.3],
  [12.43, 13.37],
  [12.3, 13.55],
  [12.22, 13.7],
  [12.08, 13.8],
];

// Grout and the broken lip of the crack, in the flags' own stone grain.
const rim = 0x857f75,
  grout = 0xb3ada1;

// Cool near the joint, warm at the heart.
const cool = [
    0xf1eee6, 0xf1eee6, 0x2b4c97, 0x9db7d8, 0xa9d3c2, 0x8fbfa8, 0xc4dbe0,
    0xe9dfc6,
  ],
  middle = [
    0x2f5a3c, 0x2f5a3c, 0xb3262a, 0xf1eee6, 0x2b4c97, 0xd9a83a, 0x7a4a22,
    0x8fbfa8,
  ],
  warm = [
    0xe8742a, 0xe8742a, 0xb3262a, 0xd9a83a, 0xb5603d, 0xf1eee6, 0xd4561f,
    0x2f5a3c,
  ];

function canvases() {
  // A shard off the rim of the platter: a band of scallops along the plate's
  // edge, a drooping branch, the end of an arched footbridge and two
  // swallows. Drawn freehand in cobalt, the way the old transfer patterns
  // went, but nobody's pattern in particular.
  canvas("duetMosaicShard", 256, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const shard = [
      [30, 40],
      [150, 18],
      [232, 70],
      [214, 190],
      [120, 236],
      [40, 176],
    ];
    c.save();
    c.beginPath();
    shard.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
    c.fillStyle = "#f4f2ea";
    c.fill();
    c.clip();
    const blue = "#2a4a8f";
    // The rim band: a broad stroke and scallops under it.
    c.strokeStyle = blue;
    c.fillStyle = blue;
    c.lineWidth = 16;
    c.beginPath();
    c.moveTo(0, 30);
    c.quadraticCurveTo(128, 6, 256, 40);
    c.stroke();
    c.lineWidth = 4;
    for (let i = 0; i < 9; i++) {
      const x = 14 + i * 28,
        y = 46 + 0.0009 * (x - 128) ** 2 - 8;
      c.beginPath();
      c.arc(x, y, 11, 0, pi);
      c.stroke();
      c.beginPath();
      c.arc(x, y + 3, 3, 0, 2 * pi);
      c.fill();
    }
    // The branch, with leaves hanging off it.
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(40, 80);
    c.bezierCurveTo(90, 70, 120, 96, 150, 140);
    c.stroke();
    c.lineWidth = 2;
    for (let i = 0; i < 11; i++) {
      const t = i / 10,
        x = 40 + 110 * t,
        y = 80 + 60 * t * t - 6 * sin(t * 3);
      for (const k of [-1, 1]) {
        c.beginPath();
        c.ellipse(x + k * 5, y + 14, 3, 10, k * 0.35, 0, 2 * pi);
        c.fill();
      }
    }
    // The end of a footbridge, with a railing.
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(110, 222);
    c.quadraticCurveTo(170, 160, 240, 196);
    c.stroke();
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(118, 202);
    c.quadraticCurveTo(170, 146, 236, 178);
    c.stroke();
    for (let i = 0; i < 6; i++) {
      const x = 128 + i * 20;
      c.beginPath();
      c.moveTo(x, 200 - 0.9 * i * 6 + (i > 3 ? (i - 3) * 9 : 0));
      c.lineTo(x, 218 - 0.9 * i * 8 + (i > 3 ? (i - 3) * 11 : 0));
      c.stroke();
    }
    // Two swallows.
    c.lineWidth = 3;
    for (const [x, y, s] of [
      [178, 92, 1],
      [204, 120, 0.8],
    ]) {
      c.beginPath();
      c.moveTo(x - 14 * s, y - 6 * s);
      c.quadraticCurveTo(x - 4 * s, y - 2 * s, x, y + 4 * s);
      c.quadraticCurveTo(x + 4 * s, y - 2 * s, x + 14 * s, y - 7 * s);
      c.stroke();
    }
    c.restore();
    // The fired edge, a hair darker where it broke.
    c.strokeStyle = "rgba(120,116,106,0.8)";
    c.lineWidth = 3;
    c.beginPath();
    shard.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
    c.stroke();
  });
  // Lottie's L, off a set of alphabet tiles from a junk shop on Atlantic
  // Avenue, glazed in cheese-wax red.
  canvas("duetMosaicLetter", 128, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = "#b3262a";
    c.font = "bold 104px Georgia";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("L", w / 2 + 4, h / 2 + 6);
  });
}

// Arc-length walk along the course.
function river() {
  const legs = [];
  let total = 0;
  for (let i = 1; i < course.length; i++) {
    const [ax, az] = course[i - 1],
      [bx, bz] = course[i],
      len = hypot(bx - ax, bz - az);
    legs.push({
      ax,
      az,
      dx: (bx - ax) / len,
      dz: (bz - az) / len,
      s: total,
      len,
    });
    total += len;
  }
  const at = (s) => {
    s = min(max(s, 0), total);
    let leg = legs[0];
    for (const l of legs) if (s >= l.s) leg = l;
    // Ease the corners by blending the heading with the next leg's.
    const k = (s - leg.s) / leg.len,
      next = legs[legs.indexOf(leg) + 1] ?? leg,
      w = max(0, k - 0.7) / 0.3,
      dx = leg.dx * (1 - w) + next.dx * w,
      dz = leg.dz * (1 - w) + next.dz * w,
      n = hypot(dx, dz);
    return {
      x: leg.ax + leg.dx * (s - leg.s),
      z: leg.az + leg.dz * (s - leg.s),
      dx: dx / n,
      dz: dz / n,
    };
  };
  return { at, total };
}

// Width of the river: narrow at the joint where the crack starts, wider
// where the flag broke out in the middle, narrowing again into the heart.
const breadth = (t) =>
  0.026 +
  0.04 * sin(pi * min(1, t * 1.15)) +
  0.008 * sin(t * 23) +
  0.005 * sin(t * 41 + 1);

export function mosaicCrack() {
  canvases();
  for (const n of [3, 4, 5, 6])
    shapes["duetMosaic" + n] ??= new T.CircleGeometry(0.5, n);
  shapes.duetMosaicDot ??= new T.CircleGeometry(0.5, 12);

  const r = variation(4519);
  const { at, total } = river();
  // Everything that catches the light when the glint goes by, with where
  // along the river it sits.
  const glints = [];
  const keep = (s, build) => {
    for (const part of capture(build)) glints.push({ part, s });
  };
  // A flat piece lying on the flag: rx -π/2 lays a circle down, ry turns it.
  const chip = (kind, x, z, w, h, turn, colour, y = lift + 0.0007) =>
    add(kind, x, y, z, w, h, 1, colour, "white", -pi / 2, turn, 0, "porcelain");

  // The broken lip and the grout bed, as runs of overlapping discs.
  for (let s = -0.01; s <= total + 0.005; s += 0.009) {
    const p = at(s),
      w = breadth(s / total);
    add(
      "duetMosaicDot",
      p.x,
      lift,
      p.z,
      w + 0.014,
      w + 0.01,
      1,
      rim,
      "stone",
      -pi / 2,
      atan2(-p.dx, -p.dz),
      0,
    );
    add(
      "duetMosaicDot",
      p.x,
      lift + 0.0003,
      p.z,
      w + 0.003,
      w,
      1,
      grout,
      "stone",
      -pi / 2,
      atan2(-p.dx, -p.dz),
      0,
    );
  }

  // The special pieces, by how far along the river they lie.
  const shardAt = 0.36 * total,
    letterAt = 0.63 * total,
    buttons = [0.17, 0.49, 0.77, 0.9].map((t) => t * total);
  const clear = (s) =>
    abs(s - shardAt) < 0.04 ||
    abs(s - letterAt) < 0.022 ||
    buttons.some((b) => abs(s - b) < 0.016);

  // The run of tesserae.
  for (let s = 0.008; s < total - 0.006; s += 0.0135) {
    if (clear(s)) continue;
    const t = s / total,
      p = at(s),
      w = breadth(t),
      nx = p.dz,
      nz = -p.dx,
      across = max(1, round(w / 0.0165));
    const set = t < 0.35 ? cool : t < 0.7 ? middle : warm;
    for (let j = 0; j < across; j++) {
      const o =
          (-w / 2 + ((j + 0.5) * w) / across) * 0.92 + (r() - 0.5) * 0.004,
        a = (r() - 0.5) * 0.005,
        x = p.x + nx * o + p.dx * a,
        z = p.z + nz * o + p.dz * a,
        size = 0.0095 + r() * 0.0055;
      // Now and then a piece from the next stretch strays upstream.
      const from = r() < 0.15 ? (t < 0.5 ? middle : cool) : set;
      const colour = from[(r() * from.length) | 0];
      const kind = "duetMosaic" + [3, 4, 4, 5, 5, 6][(r() * 6) | 0];
      keep(s, () =>
        chip(
          kind,
          x,
          z,
          size * (0.85 + 0.3 * r()),
          size * (0.8 + 0.3 * r()),
          r() * 2 * pi,
          colour,
        ),
      );
    }
  }

  // The big shard of platter, set across the widest stretch.
  {
    const p = at(shardAt),
      turn = atan2(-p.dx, -p.dz) + 0.4;
    keep(shardAt, () => {
      chip("duetMosaic5", p.x, p.z, 0.05, 0.046, turn, 0xf4f2ea);
      plane(
        p.x,
        lift + 0.0012,
        p.z,
        0.05,
        0.05,
        0xffffff,
        "duetMosaicShard",
        turn,
        -pi / 2,
      );
    });
  }
  // The L, set to be read from the curb: with rx -π/2 and ry a the canvas
  // top points along (-sin a, -cos a), and a of -π/2 points it at the
  // buildings.
  {
    const p = at(letterAt);
    keep(letterAt, () => {
      chip("duetMosaic4", p.x, p.z, 0.026, 0.026, -pi / 2 + pi / 4, 0xefe6cf);
      plane(
        p.x,
        lift + 0.0012,
        p.z,
        0.017,
        0.017,
        0xffffff,
        "duetMosaicLetter",
        -pi / 2 + 0.06,
        -pi / 2,
      );
    });
  }
  // Pearl buttons off the bridal shop's cutting table, four holes each.
  for (const b of buttons) {
    const p = at(b),
      size = 0.011 + 0.003 * r(),
      turn = r() * pi;
    keep(b, () => {
      chip("duetMosaicDot", p.x, p.z, size, size, turn, 0xf3efe4);
      for (const [u, v] of [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ]) {
        const q = size * 0.16;
        add(
          "duetMosaicDot",
          p.x + (u * cos(turn) + v * sin(turn)) * q,
          lift + 0.0011,
          p.z + (-u * sin(turn) + v * cos(turn)) * q,
          size * 0.13,
          size * 0.13,
          1,
          0x6f675b,
          "white",
          -pi / 2,
          0,
          0,
        );
      }
    });
  }

  // The heart the river runs into, its tip where the river ends.
  const end = at(total),
    scale = 0.048,
    cx = end.x + end.dx * scale,
    cz = end.z + end.dz * scale;
  const heart = [];
  // Inside the heart curve (x²+y²-1)³ ≤ x²y³, lobes forward, tip back.
  for (let v = -1.15; v <= 1.3; v += 0.25) {
    for (let u = -1.35; u <= 1.35; u += 0.25) {
      const q = (u * u + v * v - 1) ** 3 - u * u * v ** 3;
      if (q > 0) continue;
      const x = cx + (end.dx * v - end.dz * u) * scale * 0.95,
        z = cz + (end.dz * v + end.dx * u) * scale * 0.95;
      add(
        "duetMosaicDot",
        x,
        lift + 0.0003,
        z,
        0.016,
        0.016,
        1,
        grout,
        "stone",
        -pi / 2,
        0,
        0,
      );
      add(
        "duetMosaicDot",
        x,
        lift,
        z,
        0.022,
        0.022,
        1,
        rim,
        "stone",
        -pi / 2,
        0,
        0,
      );
      heart.push([x, z, sqrt(u * u + v * v)]);
    }
  }
  const heartParts = [];
  for (const [x, z, d] of heart) {
    const colour = d > 1.05 && r() < 0.5 ? 0xd4561f : 0xe8742a;
    for (const part of capture(() =>
      chip(
        "duetMosaic4",
        x,
        z,
        0.0105,
        0.0105,
        atan2(-end.dx, -end.dz) + (r() - 0.5) * 0.3,
        colour,
      ),
    ))
      heartParts.push(part);
  }

  // The glint: each piece brightens as it passes, then the heart glows.
  let start = null,
    running = false;
  const sweep = 1.9,
    hold = 1.3;
  const clock = animateParts(
    cx,
    0,
    cz,
    (m, time) => {
      if (!running) return true;
      if (start === null) start = time;
      const u = time - start;
      const reach = (u / sweep) * (total + 0.1) - 0.05;
      for (const { part, s } of glints) {
        const d = (s - reach) / 0.06;
        tintPart(part, 1 + 0.85 * exp(-d * d));
      }
      const glow =
        u < sweep ? 0 : sin((pi * min(1, (u - sweep) / hold)) ** 0.7) * 0.75;
      for (const part of heartParts) tintPart(part, 1 + glow);
      if (u > sweep + hold) {
        for (const { part } of glints) tintPart(part, 1);
        for (const part of heartParts) tintPart(part, 1);
        running = false;
        start = null;
        return true;
      }
      return false;
    },
    () => {},
    30,
  );
  clock.asleep = true;

  let seen = false;
  touch(
    cx,
    0.005,
    cz,
    0.09,
    0.6,
    () => "Follow the mosaic river",
    (audio) => {
      audio?.toy?.(
        "comb",
        [
          [67, 0.22],
          [69, 0.22],
          [72, 0.22],
          [74, 0.22],
          [76, 0.22],
          [79, 0.22],
          [81, 0.22],
          [84, 0.9],
        ],
        0.24,
      );
      running = true;
      start = null;
      clock.asleep = false;
      if (!seen) {
        seen = true;
        worked.listen?.("egg", {
          id: "mosaic-crack",
          name: "Acapulco",
          line: "Followed a river of broken platter, bridal buttons and Coney Island sea glass across a cracked flag outside 45, into a heart the orange you see with your eyes shut on the Manhattan Bridge.",
        });
      }
    },
  );
}
