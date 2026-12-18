// An honour-system flower stand against Tiny Town's bulkhead at 45, by the
// pier it shares with 47. Vera, on the fourth floor of 47, still rides the
// Staten Island boat most mornings to meet Dolly coming in to work, and in
// the fall Dolly sends her back with the mums out of her yard in St. George.
// Two galvanized buckets of them, one bunch already gone, an upturned milk
// crate with a coffee can taped shut but for a slot, a saucer of change and
// a card in Vera's hand: $5 A BUNCH, HONOR SYSTEM, make your own change.
// A newspaper cone of bittersweet leans against the crate. The heads stir
// when the wind comes down the street; lean in to smell them and a petal
// lets go and goes off over the sidewalk. A coin can go in the can.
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
import { variation } from "./street-trees.js";
import { swing } from "./washline.js";

const { sin, cos, exp, min, max, atan2, asin, hypot } = Math;

// Everything is in the frame of 45: local x runs along the bulkhead (north
// is +x), local +z points out to the street. The bulkhead face is at 0.1125,
// the window sill above it juts to 0.197 at 0.464 m up.
const zinc = 0x9ea4a6;
const pailA = { x: -4.12, z: 0.36 },
  pailB = { x: -3.24, z: 0.36 },
  crate = { x: -3.72, z: 0.33, w: 0.33, h: 0.28 },
  can = { x: -3.83, z: 0.27, r: 0.05, h: 0.13 },
  dish = { x: -3.63, z: 0.38 };
const pailH = 0.27,
  pailR = 0.13;

const state = {
  now: 0,
  petals: [-99, -99, -99],
  next: 0,
  coin: -99,
  sniffs: 0,
  found: false,
};

// A cylinder seen from inside: the same faces wound the other way.
function inside(geo) {
  const g = geo.clone(),
    idx = g.index.array;
  for (let i = 0; i < idx.length; i += 3) {
    const k = idx[i + 1];
    idx[i + 1] = idx[i + 2];
    idx[i + 2] = k;
  }
  const n = g.attributes.normal.array;
  for (let i = 0; i < n.length; i++) n[i] = -n[i];
  return g;
}

// A stick from a to b, for a Y-axis shape (twig, pole).
function stick(kind, a, b, r, col, mode = "lit") {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    dz = b[2] - a[2],
    L = hypot(dx, dy, dz);
  add(
    kind,
    (a[0] + b[0]) / 2,
    (a[1] + b[1]) / 2,
    (a[2] + b[2]) / 2,
    r,
    L,
    r,
    col,
    "white",
    atan2(dz, dy),
    0,
    -asin(dx / L),
    mode,
  );
}

function canvases() {
  canvas("duetHonestyCard", 512, 384, (c, w, h) => {
    const r = variation(7311);
    // Shirt cardboard, grey on the back, cut down with kitchen scissors.
    c.fillStyle = "#e9e1cf";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2400; i++) {
      c.fillStyle =
        r() < 0.5 ? "rgba(255,250,235,0.3)" : "rgba(120,105,80,0.1)";
      c.fillRect(r(0, w), r(0, h), 1.4, 1.4);
    }
    c.strokeStyle = "rgba(110,95,70,0.35)";
    c.lineWidth = 3;
    c.strokeRect(4, 4, w - 8, h - 8);
    const ink = "#1d2a44";
    write(c, "$5 A BUNCH", 20, 92, {
      who: "vera",
      px: 74,
      tool: "felt",
      color: "#8f2a1c",
      width: 472,
      align: "center",
    });
    write(c, "HONOR SYSTEM", 20, 172, {
      who: "vera",
      px: 56,
      tool: "felt",
      color: ink,
      width: 472,
      align: "center",
    });
    write(c, "make your own change", 20, 238, {
      who: "vera",
      px: 40,
      tool: "felt",
      color: ink,
      width: 472,
      align: "center",
    });
    write(
      c,
      "from a yard in St. George, came|over on the 8:10 boat.  - V.",
      34,
      300,
      {
        who: "vera",
        px: 27,
        tool: "pencil",
        color: "#55524c",
        leading: 32,
      },
    );
    // A ring from the bottom of the can.
    c.strokeStyle = "rgba(120,90,50,0.18)";
    c.lineWidth = 5;
    c.beginPath();
    c.arc(430, 330, 38, 0.4, pi * 1.7);
    c.stroke();
  });
  // A mum seen from above: rows of quilled petals curling in to the eye.
  // Drawn in greys so the head's colour tints it.
  canvas("duetMumHead", 128, 128, (c, w, h) => {
    const r = variation(7323);
    c.clearRect(0, 0, w, h);
    const cx = w / 2,
      cy = h / 2;
    for (let row = 0; row < 5; row++) {
      const R = 60 - row * 11,
        n = 22 - row * 3;
      for (let k = 0; k < n; k++) {
        const a = (k / n) * pi * 2 + row * 0.37 + r(-0.06, 0.06);
        const g = 200 + row * 11 + r(-12, 12);
        c.fillStyle = `rgb(${g},${g},${g})`;
        c.strokeStyle = `rgba(60,60,60,${0.35 - row * 0.04})`;
        c.lineWidth = 1.2;
        c.save();
        c.translate(cx + cos(a) * R * 0.52, cy + sin(a) * R * 0.52);
        c.rotate(a);
        c.beginPath();
        c.ellipse(0, 0, R * 0.48, 4.6 - row * 0.5, 0, 0, pi * 2);
        c.fill();
        c.stroke();
        c.restore();
      }
    }
    c.fillStyle = "rgb(170,170,160)";
    c.beginPath();
    c.arc(cx, cy, 6, 0, pi * 2);
    c.fill();
  });
  canvas("duetMumPetal", 64, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const g = c.createLinearGradient(0, h, 0, 0);
    g.addColorStop(0, "#d99a3a");
    g.addColorStop(0.5, "#c2602c");
    g.addColorStop(1, "#a9461f");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(w / 2, h - 6);
    c.quadraticCurveTo(w - 6, h * 0.55, w / 2 + 6, 8);
    c.quadraticCurveTo(w / 2, 2, w / 2 - 6, 8);
    c.quadraticCurveTo(6, h * 0.55, w / 2, h - 6);
    c.fill();
    c.strokeStyle = "rgba(120,50,20,0.4)";
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(w / 2, h - 10);
    c.lineTo(w / 2, 14);
    c.stroke();
  });
  // A coffee can's paper label: no name, just the red and the cream.
  canvas("duetCoffeeLabel", 256, 128, (c, w, h) => {
    c.fillStyle = "#9b2b22";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#efe2c2";
    c.fillRect(0, h * 0.36, w, h * 0.28);
    c.fillStyle = "#3a2418";
    for (let x = 12; x < w; x += 64) {
      c.beginPath();
      c.ellipse(x + 20, h * 0.5, 9, 6, 0.5, 0, pi * 2);
      c.fill();
    }
  });
}

function pail(px, pz, gap) {
  shapes.duetPailOut ??= new T.CylinderGeometry(0.5, 0.4, 1, 26, 1, true);
  shapes.duetPailIn ??= inside(shapes.duetPailOut);
  shapes.duetPailBottom ??= new T.CircleGeometry(0.5, 20).rotateX(-pi / 2);
  const d = pailR * 2;
  add(
    "duetPailOut",
    px,
    pailH / 2,
    pz,
    d,
    pailH,
    d,
    zinc,
    "white",
    0,
    0,
    0,
    "metal",
  );
  add(
    "duetPailIn",
    px,
    pailH / 2,
    pz,
    d * 0.985,
    pailH,
    d * 0.985,
    0x7f8486,
    "white",
    0,
    0,
    0,
    "metal",
  );
  // Water, dark in the bottom, where the stems stand.
  add(
    "duetPailBottom",
    px,
    pailH * 0.55,
    pz,
    d * 0.9,
    1,
    d * 0.9,
    gap ? 0x2f3532 : 0x3c403a,
    "white",
    0,
    0,
    0,
    "rainpool",
  );
  ring(px, pailH, pz, pailR, 0.006, 0xb3b8b9, pi / 2, 0, "metal");
  for (const y of [0.07, 0.18]) {
    const rr = pailR * (0.8 + 0.2 * (y / pailH)) + 0.002;
    ring(px, y, pz, rr, 0.004, 0x9aa0a2, pi / 2, 0, "metal");
  }
  // The ears of the bail, and the bail laid down against the wall side.
  for (const s of [-1, 1])
    add(
      "box",
      px + s * (pailR + 0.004),
      pailH - 0.03,
      pz,
      0.008,
      0.03,
      0.018,
      0xa2a7a9,
      "white",
      0,
      0,
      0,
      "metal",
    );
  group(px, pailH - 0.03, pz, 0, () => {
    shapes.duetBail ??= new T.TorusGeometry(1, 0.026, 5, 20, pi);
    const R = pailR * 1.12;
    add("duetBail", 0, 0, 0, R, R, R, 0x8e9496, "white", -2.0, 0, 0, "metal");
  });
}

// One bunch of mums standing in a pail, from its stems at 'base'.
function bunch(px, pz, ox, oz, col, seed, phase) {
  const r = variation(seed);
  shapes.duetMumBall ??= new T.SphereGeometry(0.5, 10, 6);
  const heads = [];
  for (let k = 0; k < 7; k++) {
    const a = k ? (k / 6) * pi * 2 + r(-0.3, 0.3) : 0,
      d = k ? r(0.03, 0.048) : 0;
    heads.push([
      ox + d * cos(a),
      0.4 - d * 0.9 + r(-0.008, 0.008),
      oz + d * sin(a),
      r(0.04, 0.05),
      r(0, 6),
    ]);
  }
  animateParts(
    px,
    0.05,
    pz,
    (m, t) => {
      const g = swing(t + phase),
        shiver = 0.012 * sin(t * 6.3 + phase * 3) * min(1, abs(g) * 12);
      m.makeRotationFromEuler(
        e.set(0.35 * g + shiver, 0, -0.8 * g - shiver),
      ).setPosition(0, 0, 0);
    },
    () => {
      for (const [x, y, z, s, a] of heads) {
        // Dark leaves tucked under each head, and the head itself.
        add(
          "pebble",
          px + x * 1.05,
          y - 0.03,
          pz + z * 1.05,
          s * 0.9,
          s * 0.5,
          s * 0.9,
          0x3a4c2c,
          "white",
          0.3,
          a,
          0.2,
        );
        add(
          "duetMumBall",
          px + x,
          y,
          pz + z,
          s,
          s * 0.55,
          s,
          col,
          "white",
          0,
          a,
          0,
        );
        plane(
          px + x,
          y + s * 0.26,
          pz + z,
          s * 1.12,
          s * 1.12,
          col,
          "duetMumHead",
          a,
          -pi / 2,
          0,
        );
      }
      stick(
        "twig",
        [px + ox, 0.18, pz + oz],
        [px + ox * 1.1, 0.34, pz + oz * 1.1],
        0.012,
        0x4f6a35,
      );
    },
    6,
  );
}
const e = new T.Euler(0, 0, 0, "YXZ"),
  sv = new T.Vector3();
const abs = Math.abs;

function milkCrate() {
  const { x, z, w, h } = crate,
    blue = 0x2d5a92,
    b = 0.016,
    half = w / 2;
  // Upturned: what was the bottom grid is the table top now.
  for (const s of [-1, 1]) {
    add("box", x + s * (half - b / 2), h - 0.01, z, b, 0.02, w, blue);
    add("box", x, h - 0.01, z + s * (half - b / 2), w, 0.02, b, blue);
  }
  for (let k = 1; k < 5; k++) {
    const f = -half + (k * w) / 5;
    add("box", x + f, h - 0.012, z, 0.01, 0.016, w - 0.02, blue);
    add("box", x, h - 0.012, z + f, w - 0.02, 0.016, 0.01, blue);
  }
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      add(
        "box",
        x + sx * (half - 0.013),
        h / 2,
        z + sz * (half - 0.013),
        0.026,
        h,
        0.026,
        blue,
      );
  // Each side: three rails and a lattice of uprights.
  for (const [ax, az, ry] of [
    [0, 1, 0],
    [0, -1, 0],
    [1, 0, pi / 2],
    [-1, 0, pi / 2],
  ]) {
    const cx = x + ax * (half - b / 2),
      cz = z + az * (half - b / 2);
    for (const y of [0.012, h * 0.52, h - 0.03])
      add("box", cx, y, cz, w - 0.03, 0.02, b, blue, "white", 0, ry, 0);
    for (let k = 1; k < 6; k++) {
      const f = -half + (k * w) / 6;
      add(
        "box",
        cx + (ax ? 0 : f),
        h / 2,
        cz + (az ? 0 : f),
        0.011,
        h - 0.02,
        b * 0.8,
        blue,
        "white",
        0,
        ry,
        0,
      );
    }
  }
}

function coffeeCan() {
  const { x, z, r, h } = can,
    top = crate.h;
  add(
    "pole",
    x,
    top + h / 2,
    z,
    r * 2,
    h,
    r * 2,
    0xffffff,
    "duetCoffeeLabel",
    0,
    2.1,
    0,
    "lit",
  );
  // The plastic lid, a band of masking tape round its rim, and a strip
  // over the top with the slot cut through it.
  add(
    "pole",
    x,
    top + h + 0.006,
    z,
    r * 2.08,
    0.012,
    r * 2.08,
    0x3b3330,
    "white",
    0,
    0,
    0,
    "glaze",
  );
  add("pole", x, top + h + 0.004, z, r * 2.11, 0.016, r * 2.11, 0xd9cfae);
  add(
    "box",
    x,
    top + h + 0.0125,
    z,
    0.03,
    0.0012,
    r * 2.12,
    0xddd3b4,
    "white",
    0,
    0.3,
    0,
  );
  for (const s of [-1, 1])
    add(
      "box",
      x + s * (r + 0.004) * sin(0.3),
      top + h - 0.012,
      z + s * (r + 0.004) * cos(0.3),
      0.03,
      0.035,
      0.0012,
      0xddd3b4,
      "white",
      0,
      0.3,
      0,
    );
  add(
    "box",
    x,
    top + h + 0.0133,
    z,
    0.034,
    0.0012,
    0.0055,
    0x0c0b0a,
    "white",
    0,
    0.3 + pi / 2,
    0,
  );
}

function changeDish() {
  const { x, z } = dish,
    top = crate.h;
  // A saucer with a blue line round it, from a set that broke years ago.
  add(
    "cap",
    x,
    top + 0.008,
    z,
    0.11,
    0.016,
    0.11,
    0xf2efe6,
    "white",
    pi,
    0,
    0,
    "glaze",
  );
  ring(x, top + 0.016, z, 0.05, 0.002, 0x3c5a8c, pi / 2, 0, "glaze");
  const r = variation(7349);
  const coins = [
    [0.012, 0.024, 0xc3c6c4],
    [-0.016, 0.008, 0xb9bcba],
    [0.004, -0.02, 0xb27a4a],
    [-0.022, -0.014, 0xc3c6c4],
  ];
  coins.forEach(([dx, dz, col], i) =>
    add(
      "pole",
      x + dx,
      top + 0.014 + i * 0.0018,
      z + dz,
      0.022,
      0.0016,
      0.022,
      col,
      "white",
      r(-0.08, 0.08),
      0,
      r(-0.08, 0.08),
      "metal",
    ),
  );
  // A dollar folded in four, opening a little.
  for (const s of [-1, 1])
    add(
      "box",
      x + 0.018 + s * 0.007,
      top + 0.022,
      z - 0.004,
      0.015,
      0.0012,
      0.03,
      0x9aa98c,
      "white",
      0,
      0.5,
      s * 0.35,
    );
}

function card() {
  const top = crate.h,
    lean = 0.3,
    tall = 0.15,
    zb = 0.17;
  plane(
    -3.66,
    top + (tall / 2) * cos(lean),
    zb - (tall / 2) * sin(lean),
    0.2,
    tall,
    0xffffff,
    "duetHonestyCard",
    0,
    -lean,
    0.02,
  );
}

// Bittersweet off a fence, in a cone of yesterday's paper.
function bittersweet() {
  shapes.duetCone ??= new T.CylinderGeometry(0.5, 0.14, 1, 12, 1, true);
  shapes.duetConeIn ??= inside(shapes.duetCone);
  const base = [-3.86, 0, 0.6],
    lean = -0.36,
    tilt = 0.14,
    L = 0.3;
  const ax = [-sin(tilt), cos(tilt) * cos(lean), cos(tilt) * sin(lean)];
  const mouth = base.map((v, i) => v + ax[i] * L);
  const mid = base.map((v, i) => v + (ax[i] * L) / 2);
  add(
    "duetCone",
    mid[0],
    mid[1],
    mid[2],
    0.12,
    L,
    0.12,
    0xd9d3c2,
    "white",
    lean,
    0,
    tilt,
  );
  add(
    "duetConeIn",
    mid[0],
    mid[1],
    mid[2],
    0.118,
    L,
    0.118,
    0xc8c1ae,
    "white",
    lean,
    0,
    tilt,
  );
  const r = variation(7333);
  for (let k = 0; k < 7; k++) {
    const a = r(-1.2, 1.2),
      out = [
        mouth[0] + 0.1 * sin(a) - 0.03 + r(-0.02, 0.02),
        mouth[1] + r(0.18, 0.3),
        mouth[2] + r(-0.06, 0.03),
      ];
    const from = [
      mouth[0] + r(-0.02, 0.02),
      mouth[1] - 0.06,
      mouth[2] + r(-0.02, 0.02),
    ];
    stick("twig", from, out, 0.006, 0x5a4532);
    // Berries along the last two thirds, split husks yellow, seeds orange.
    for (let j = 0; j < 5; j++) {
      const f = r(0.35, 1),
        p = from.map((v, i) => v + (out[i] - v) * f);
      const s = r(0.011, 0.015);
      add(
        "ball",
        p[0] + r(-0.012, 0.012),
        p[1] - 0.01,
        p[2] + r(-0.012, 0.012),
        s,
        s,
        s,
        0xd8571f,
      );
      if (r() < 0.6)
        add(
          "pebble",
          p[0] + r(-0.01, 0.01),
          p[1] - 0.003,
          p[2] + r(-0.01, 0.01),
          s * 0.9,
          s * 0.5,
          s * 0.9,
          0xd4a634,
          "white",
          r(0, 3),
          r(0, 3),
          0,
        );
    }
  }
}

// Petals let go when someone leans in. They lift, go off toward the curb,
// tumble down and lie on the flags for a while before they're gone.
function petals() {
  const from = { x: pailA.x + 0.02, y: 0.41, z: pailA.z + 0.04 };
  state.petals.forEach((_, k) =>
    animateParts(
      from.x,
      from.y,
      from.z,
      (m, t) => {
        if (k === 0) state.now = t;
        const age = t - state.petals[k];
        if (age < 0 || age > 14) {
          m.makeScale(0.0001, 0.0001, 0.0001).setPosition(0, -0.3, 0);
          return;
        }
        const s = k * 1.7,
          fly = min(age, 4.2);
        const dz = 1.15 * (1 - exp(-fly * 0.75)),
          dx =
            0.32 * (fly / 4.2) +
            0.06 * sin(fly * 3 + s) +
            0.2 * swing(t) * (age < 4.2 ? 1 : 0),
          dy = max(
            -from.y + 0.002,
            0.2 * (1 - exp(-fly * 2.4)) - 0.075 * fly ** 1.45,
          );
        const landed = dy <= -from.y + 0.0025 || age >= 4.2;
        const shrink = age > 11 ? max(0.0001, 1 - (age - 11) / 3) : 1;
        if (landed) e.set(-pi / 2, 0.8 + s, 0.15);
        else e.set(fly * 4.1 + s, fly * 2.3, fly * 3.2);
        m.makeRotationFromEuler(e)
          .scale(sv.set(shrink, shrink, shrink))
          .setPosition(dx, landed ? -from.y + 0.0025 : dy, dz);
      },
      () =>
        plane(
          from.x,
          from.y,
          from.z,
          0.014,
          0.028,
          0xffffff,
          "duetMumPetal",
          0,
          0,
          0,
        ),
      8,
    ),
  );
}

// A coin, edge on, dropped through the slot.
function coin() {
  const slot = { x: can.x, y: crate.h + can.h + 0.014, z: can.z };
  animateParts(
    slot.x,
    slot.y,
    slot.z,
    (m, t) => {
      const age = t - state.coin,
        T0 = 0.5;
      if (age < 0 || age > T0 + 0.06) {
        m.makeScale(0.0001, 0.0001, 0.0001);
        return;
      }
      const f = min(1, age / T0);
      e.set(0, 0.3, pi / 2 + 0.6 * (1 - f));
      m.makeRotationFromEuler(e).setPosition(
        0.06 * (1 - f),
        0.22 * (1 - f) * (1 - f) +
          0.05 * sin(pi * f) * (1 - f) -
          (age > T0 ? 0.03 : 0),
        0.24 * (1 - f),
      );
    },
    () =>
      add(
        "pole",
        slot.x,
        slot.y,
        slot.z,
        0.024,
        0.0018,
        0.024,
        0xc6c9c7,
        "white",
        0,
        0,
        0,
        "metal",
      ),
    6,
  );
}

export function honestyFlowers() {
  canvases();
  group(15.35, 0, 12, -pi / 2, () => {
    pail(pailA.x, pailA.z, false);
    pail(pailB.x, pailB.z, true);
    // Rust, gold and rust in the first pail.
    bunch(pailA.x, pailA.z, -0.045, 0.02, 0xb5552a, 7401, 0);
    bunch(pailA.x, pailA.z, 0.045, 0.03, 0xd9a12b, 7402, 0.4);
    bunch(pailA.x, pailA.z, 0.0, -0.05, 0xa9481f, 7403, 0.9);
    // Plum and cream in the second, and a gap where a bunch went home with
    // somebody: cut stems and the water showing.
    bunch(pailB.x, pailB.z, -0.04, -0.035, 0x7a2d4c, 7404, 0.2);
    bunch(pailB.x, pailB.z, 0.045, -0.02, 0xe6dcc2, 7405, 0.7);
    for (const [dx, dz] of [
      [0.0, 0.05],
      [0.02, 0.06],
      [-0.015, 0.045],
    ])
      stick(
        "twig",
        [pailB.x + dx, 0.14, pailB.z + dz],
        [pailB.x + dx * 1.3, 0.23, pailB.z + dz * 1.1],
        0.008,
        0x4f6a35,
      );
    add(
      "pebble",
      pailB.x + 0.04,
      0.2,
      pailB.z + 0.07,
      0.035,
      0.012,
      0.03,
      0x3a4c2c,
      "white",
      0.5,
      1,
      0.3,
    );
    milkCrate();
    coffeeCan();
    changeDish();
    card();
    bittersweet();
    // A head snapped off in the moving, and two petals by the pail.
    add(
      "duetMumBall",
      pailB.x + 0.2,
      0.013,
      pailB.z + 0.2,
      0.04,
      0.024,
      0.04,
      0xe6dcc2,
      "white",
      0.3,
      0.6,
      0.4,
    );
    plane(
      pailA.x + 0.16,
      0.002,
      pailA.z + 0.24,
      0.014,
      0.028,
      0xffffff,
      "duetMumPetal",
      0.6,
      -pi / 2,
      0,
    );
    plane(
      pailA.x + 0.05,
      0.002,
      pailA.z + 0.31,
      0.014,
      0.028,
      0xffffff,
      "duetMumPetal",
      2.4,
      -pi / 2,
      0,
    );
    petals();
    coin();

    const egg = () => {
      if (state.found) return;
      state.found = true;
      worked.listen?.("egg", {
        id: "honesty-flowers",
        name: "Make your own change",
        line: "Smelled the mums outside Tiny Town. Vera brings them over on the morning boat from Dolly's yard on Staten Island and leaves them on the honor system till she goes back for the 5:10.",
      });
    };
    touch(
      pailA.x,
      0.41,
      pailA.z,
      0.14,
      1.6,
      () => "Smell the mums",
      (audio) => {
        const t = state.now;
        state.petals[state.next] = t;
        state.next = (state.next + 1) % state.petals.length;
        state.sniffs++;
        audio?.toy?.("wind");
        egg();
      },
    );
    touch(
      can.x,
      crate.h + can.h,
      can.z,
      0.07,
      1.5,
      () => "Leave a coin",
      (audio) => {
        state.coin = state.now;
        audio?.toy?.(
          "marble",
          [
            [98, 1],
            [93, 0.5],
            [89, 0],
          ],
          0.22,
        );
        egg();
      },
      () => state.now - state.coin > 0.8,
    );
  });
}
