// Ed Vega's tomatoes. Outside his front windows at 51, on the lowest
// landing of the fire escape, the end of a summer's container garden: a
// five-gallon pickle bucket with one tomato plant staked to an old broom
// handle and tied up with strips cut from two pairs of tights, nude and
// black. It is the end of October. The leaves have mostly gone yellow and
// some have dropped through the grating, and what is left is three green
// tomatoes that will never make it and one that finally has.
//
// Beside it a pot of basil gone to seed, a coffee can of marigolds against
// the rail, and a milk jug with holes punched in its cap for a watering
// can. The seed came from his father's window box on Broadway. Ed keeps
// the official score of the season on an index card clothes-pinned to the
// rail, facing the window, so he can read it from his desk: tomatoes by
// the week, a rainout, and two errors charged to a squirrel.
//
// From inside Ed's apartment, at the window, the ripe one can be picked.
// It is a long while before another one turns.
import * as T from "three";
import {
  add,
  ball,
  box,
  line,
  plane,
  pole,
  ring,
  group,
  canvas,
  animateParts,
  pi,
} from "./render.js";
import { hand } from "./handwriting.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

const { sin, cos } = Math;

// The facade of 51 (block.js: group(15.35, 0, 2 - 2 * 10, -pi / 2), id 7)
// and its second-floor landing (facades.js platform(): floors[1] + 0.24,
// with the bar grating's top 0.054 above that). Local +z is the street,
// +x is north along the front. The stair to the next landing starts at
// x = +1.73 and climbs over toward -x; the drop ladder hangs outside the
// rail at x = -2.13. The windows are at x = +-1.192, 1.27 wide, so the
// garden stands on the pier between them and in front of the left one.
const front = { x: 15.35, z: -18, yaw: -pi / 2 };
const deckTop = 4.1 + 0.24 + 0.054;

const bucketWhite = 0xe6e1d3,
  soil = 0x3a2c22,
  stemCol = 0x6f7238,
  handle = 0x8c3a2b,
  nude = 0xc59c7a,
  black = 0x2b2627,
  greenFruit = 0x86a23f,
  paleFruit = 0x9bb34c,
  redFruit = 0xc2301d,
  calyx = 0x4c6527;

// The tomato plant: bucket, stake, stem.
const pot = { x: -0.78, z: 0.56, r: 0.145, h: 0.37 };
const stake = [
  [-0.74, pot.h - 0.02, 0.54],
  [-0.725, 1.43, 0.525],
];
// The ripe one, hanging on its own truss toward the street.
const ripe = { x: -0.68, y: 0.735, z: 0.69, r: 0.034 };

function card() {
  canvas("duetEdTomatoCard", 256, 360, (c, w, h) => {
    c.fillStyle = "#f4efe2";
    c.fillRect(0, 0, w, h);
    // Ruled index card, weathered at the bottom where the rain gets it.
    c.strokeStyle = "rgba(90,130,170,0.45)";
    c.lineWidth = 1.2;
    for (let y = 70; y < h; y += 26) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
    }
    c.strokeStyle = "rgba(190,70,70,0.5)";
    c.beginPath();
    c.moveTo(0, 52);
    c.lineTo(w, 52);
    c.stroke();
    const g = c.createLinearGradient(0, h * 0.7, 0, h);
    g.addColorStop(0, "rgba(160,130,80,0)");
    g.addColorStop(1, "rgba(160,130,80,0.28)");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#26324a";
    c.textBaseline = "alphabetic";
    c.font = hand("ed", 25, "pencil");
    c.fillText("POP'S TOMATOES  '26", 12, 40);
    c.font = hand("ed", 17, "pencil");
    const rows = [
      ["", "1", "2", "3", "4", "5", "R"],
      ["JUL", "2", "4", "5", "3", "6", "20"],
      ["AUG", "7", "9", "6", "8", "5", "35"],
      ["SEP", "4", "3", "PPD", "2", "1", "10"],
      ["OCT", "1", "0", "1", "0", "", "2"],
    ];
    const cols = [12, 66, 94, 122, 158, 192, 222];
    rows.forEach((r, j) =>
      r.forEach((t, i) =>
        c.fillText(t, cols[i] - (t === "PPD" ? 8 : 0), 90 + j * 26),
      ),
    );
    // The column rule before the runs.
    c.strokeStyle = "rgba(38,50,74,0.7)";
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(212, 62);
    c.lineTo(212, 196);
    c.stroke();
    c.font = hand("ed", 16, "pencil");
    c.fillText("E — SQUIRREL 2  (8/3, 8/17)", 12, 232);
    c.fillText("RAINOUT 9/19", 12, 258);
    c.fillText("SEED: POP, B'WAY WINDOW", 12, 284);
    c.fillText("LAST ONE GREEN. WAIT.", 12, 310);
  });
}

// A compound tomato leaf: leaflets along a drooping petiole.
function leaf(r, x, y, z, yaw, len, tone) {
  const dx = -sin(yaw),
    dz = -cos(yaw);
  const droop = 0.35 + 0.4 * r();
  const n = 5;
  let px = x,
    py = y,
    pz = z;
  for (let k = 1; k <= n; k++) {
    const t = k / n;
    const qx = x + dx * len * t,
      qz = z + dz * len * t,
      qy = y + len * (0.25 * t - droop * t * t);
    line(px, py, pz, qx, qy, qz, 0.0025, stemCol);
    const size = (k === n ? 0.05 : 0.038) * (0.8 + 0.4 * r());
    const col = tone(r);
    const curl = col === 0x7a5c33 ? 0.6 : 1;
    if (k === n)
      add(
        "ball",
        qx,
        qy,
        qz,
        size * 0.55,
        size * 0.12,
        size * curl,
        col,
        "white",
        -0.3 - droop,
        yaw,
        0,
        "petal",
      );
    else
      for (const s of [-1, 1])
        add(
          "ball",
          qx + s * 0.018 * cos(yaw),
          qy - 0.006,
          qz - s * 0.018 * sin(yaw),
          size * 0.5,
          size * 0.12,
          size * curl,
          col,
          "white",
          -0.25 - droop * t,
          yaw + s * 1.1,
          s * 0.3,
          "petal",
        );
    px = qx;
    py = qy;
    pz = qz;
  }
}

function tomato(x, y, z, rad, col, from) {
  // From the truss to the shoulder, then the fruit and its dried calyx.
  line(from[0], from[1], from[2], x, y + rad * 0.85, z, 0.0018, stemCol);
  ball(x, y, z, rad * 2, rad * 1.7, rad * 2, col, "white", "porcelain");
  for (let k = 0; k < 5; k++) {
    const a = (k * 2 * pi) / 5 + 0.3;
    line(
      x,
      y + rad * 0.85,
      z,
      x + 0.017 * cos(a),
      y + rad * 0.72,
      z + 0.017 * sin(a),
      0.0014,
      calyx,
    );
  }
}

function plant() {
  const r = variation(5104);
  // The bucket, with the faded red band of a pickle bucket from the deli
  // and its wire bail flopped down on the wall side.
  pole(pot.x, pot.h / 2, pot.z, pot.r, pot.h, bucketWhite);
  pole(pot.x, 0.25, pot.z, pot.r + 0.0012, 0.04, 0xb25a43);
  ring(pot.x, pot.h, pot.z, pot.r, 0.006, bucketWhite, pi / 2);
  pole(pot.x, pot.h + 0.001, pot.z, pot.r - 0.006, 0.004, soil);
  for (const s of [-1, 1])
    box(pot.x + s * pot.r, pot.h - 0.04, pot.z, 0.01, 0.02, 0.02, 0x9a9994);
  let prev = [pot.x - pot.r, pot.h - 0.04, pot.z];
  for (let k = 1; k <= 6; k++) {
    const a = (k / 6) * pi;
    const p = [
      pot.x - pot.r * cos(a),
      pot.h - 0.04 - 0.11 * sin(a),
      pot.z - 0.03 * sin(a),
    ];
    line(...prev, ...p, 0.0015, 0x8c8b86);
    prev = p;
  }
  // A few dropped leaves on the soil, dry and curled.
  for (let k = 0; k < 4; k++) {
    const a = r() * pi * 2,
      d = 0.03 + 0.08 * r();
    add(
      "ball",
      pot.x + d * cos(a),
      pot.h + 0.006,
      pot.z + d * sin(a),
      0.022,
      0.006,
      0.04,
      0x7a5c33,
      "white",
      0,
      r() * pi,
      0,
      "petal",
    );
  }

  // The broom handle, red paint worn to the wood at the top, and its hole.
  line(...stake[0], ...stake[1], 0.011, handle);
  line(
    stake[1][0],
    stake[1][1] - 0.08,
    stake[1][2],
    ...stake[1],
    0.0112,
    0xa07a52,
  );
  ball(stake[1][0], stake[1][1], stake[1][2], 0.022, 0.012, 0.022, 0xa07a52);

  // The stem winds up the stake, tied at three places.
  const stem = [
    [pot.x - 0.03, pot.h, pot.z + 0.02],
    [-0.765, 0.56, 0.56],
    [-0.705, 0.74, 0.535],
    [-0.755, 0.93, 0.55],
    [-0.7, 1.1, 0.53],
    [-0.745, 1.24, 0.545],
    [-0.72, 1.31, 0.53],
  ];
  for (let k = 1; k < stem.length; k++)
    line(...stem[k - 1], ...stem[k], k < 3 ? 0.0075 : 0.0055, stemCol);
  [
    [0.62, nude],
    [0.86, black],
    [1.15, nude],
  ].forEach(([y, col], j) => {
    const x = -0.735 + 0.002 * j,
      z = 0.54;
    add(
      "ball",
      x,
      y,
      z,
      0.04,
      0.016,
      0.03,
      col,
      "white",
      0,
      0.4 * j,
      0,
      "petal",
    );
    // The knot's two loose ends.
    line(x + 0.012, y, z + 0.014, x + 0.02, y - 0.05, z + 0.03, 0.0035, col);
    line(x + 0.01, y, z + 0.016, x + 0.004, y - 0.035, z + 0.032, 0.0035, col);
  });

  // Leaves: mostly yellow and brown below, a little green left at the top.
  const low = (r) => {
    const u = r();
    return u < 0.45 ? 0xc6ab47 : u < 0.75 ? 0x7a5c33 : 0xa59d4a;
  };
  const high = (r) => {
    const u = r();
    return u < 0.45 ? 0x5a7631 : u < 0.8 ? 0x9a9a45 : 0xc6ab47;
  };
  for (let k = 1; k < stem.length; k++) {
    const [x, y, z] = stem[k];
    for (const side of [0, 1]) {
      // Out toward the street or along the front, never into the wall.
      const yaw = side ? pi * (0.55 + 0.35 * r()) : pi * (1.15 + 0.35 * r());
      leaf(r, x, y - 0.02 * side, z, yaw, 0.17 + 0.1 * r(), k < 4 ? low : high);
    }
  }

  // The trusses and the last of the fruit.
  const truss1 = [-0.77, 0.86, 0.6],
    truss2 = [-0.7, 1.08, 0.55];
  line(...stem[2], ...truss1, 0.003, stemCol);
  line(...stem[4], ...truss2, 0.003, stemCol);
  tomato(-0.85, 0.77, 0.64, 0.03, greenFruit, truss1);
  tomato(-0.81, 0.735, 0.7, 0.025, paleFruit, truss1);
  tomato(-0.66, 1.0, 0.6, 0.024, greenFruit, truss2);
  // A truss already picked clean: two bare pedicels.
  line(...truss2, -0.64, 1.05, 0.52, 0.0016, stemCol);
  line(...truss2, -0.66, 1.04, 0.5, 0.0016, stemCol);
}

function others() {
  const r = variation(5105);
  // Basil in a clay pot on the pier, long past pinching: woody stems, a
  // few leaves, and spikes of seed whorls gone brown.
  const b = { x: -0.22, z: 0.46 };
  add("cap", b.x, 0.075, b.z, 0.16, 0.15, 0.16, 0xb8653f, "white", pi);
  ring(b.x, 0.15, b.z, 0.078, 0.008, 0xb06040, pi / 2);
  pole(b.x, 0.151, b.z, 0.072, 0.004, soil);
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * 2 * pi + r(),
      d = 0.02 + 0.03 * r();
    const x0 = b.x + d * cos(a) * 0.5,
      z0 = b.z + d * sin(a) * 0.5;
    const top = 0.33 + 0.16 * r(),
      x1 = b.x + d * cos(a) * 1.6,
      z1 = b.z + d * sin(a) * 1.6;
    line(x0, 0.152, z0, x1, top, z1, 0.0025, 0x7d7447);
    // Seed whorls up the spike.
    for (let j = 0; j < 6; j++) {
      const t = 0.45 + j * 0.1;
      const y = 0.152 + (top - 0.152) * t,
        x = x0 + (x1 - x0) * t,
        z = z0 + (z1 - z0) * t;
      ball(
        x,
        y,
        z,
        0.014 - j * 0.0012,
        0.007,
        0.014 - j * 0.0012,
        j < 3 ? 0x8a7650 : 0xb3a684,
        "white",
        "petal",
      );
    }
    // Two leaves low on the stem, cupped, the green going dull.
    for (const s of [-1, 1]) {
      const y = 0.2 + 0.03 * r();
      add(
        "ball",
        x0 + s * 0.02,
        y,
        z0 + 0.01,
        0.024,
        0.008,
        0.036,
        r() < 0.6 ? 0x4f6e2c : 0x8a8a3e,
        "white",
        0.3,
        a + s,
        0,
        "petal",
      );
    }
  }

  // A coffee can of marigolds against the front rail, still going.
  const m = { x: -0.42, z: 1.28 };
  pole(m.x, 0.075, m.z, 0.064, 0.15, 0xa3a39c, "white", "metal");
  for (const y of [0.04, 0.11])
    ring(m.x, y, m.z, 0.0645, 0.003, 0x8f8f88, pi / 2);
  pole(m.x, 0.151, m.z, 0.06, 0.004, soil);
  for (let k = 0; k < 9; k++) {
    const a = r() * pi * 2,
      d = 0.045 * r();
    const x = m.x + d * cos(a),
      z = m.z + d * sin(a),
      y = 0.2 + 0.1 * r();
    line(
      m.x + d * 0.4 * cos(a),
      0.152,
      m.z + d * 0.4 * sin(a),
      x,
      y,
      z,
      0.002,
      0x4a6427,
    );
    if (k < 6) {
      const col = [0xe2781c, 0xd89a1c, 0xc8501a][k % 3];
      ball(x, y + 0.012, z, 0.038, 0.024, 0.038, col, "white", "petal");
      ball(
        x,
        y + 0.022,
        z,
        0.018,
        0.012,
        0.018,
        k % 3 === 2 ? 0x8a2f12 : 0xe9a630,
        "white",
        "petal",
      );
    } else ball(x, y, z, 0.03, 0.02, 0.03, 0x3f5a24, "white", "petal");
  }

  // The watering can: a gallon milk jug, a dozen holes in its red cap.
  const j = { x: 0.16, z: 1.25 };
  group(j.x, 0, j.z, 0.35, () => {
    box(0, 0.12, 0, 0.15, 0.22, 0.15, 0xe9e6dd, "white", 0, 0, 0, "porcelain");
    add(
      "cap",
      0,
      0.255,
      0,
      0.16,
      0.06,
      0.16,
      0xe9e6dd,
      "white",
      0,
      0,
      0,
      "porcelain",
    );
    pole(0, 0.293, 0.025, 0.018, 0.022, 0xc0392b);
    line(0, 0.27, -0.06, 0, 0.21, -0.088, 0.011, 0xe9e6dd);
    line(0, 0.21, -0.088, 0, 0.13, -0.088, 0.011, 0xe9e6dd);
    // About a cupful left in it, seen through the plastic.
    box(
      0,
      0.025,
      0,
      0.152,
      0.045,
      0.152,
      0xc4cfd2,
      "white",
      0,
      0,
      0,
      "porcelain",
    );
  });

  // The score card, clothes-pinned under the top rail, face to the window.
  card();
  const c = { x: -0.1, y: 0.835, z: 1.428 };
  plane(c.x, c.y, c.z, 0.076, 0.107, 0xffffff, "duetEdTomatoCard", pi);
  plane(c.x, c.y, c.z + 0.0008, 0.076, 0.107, 0xe9e3d3);
  box(c.x, c.y + 0.07, c.z, 0.012, 0.06, 0.012, 0xc9a673, "wood");
  ring(c.x, c.y + 0.07, c.z, 0.006, 0.0012, 0x9a9a94);
}

export function fireEscapeGarden() {
  let picked = false,
    pickedAt = null,
    told = false;
  const away = 900;
  group(front.x, 0, front.z, front.yaw, () => {
    group(0, deckTop, 0, 0, () => {
      plant();
      others();
      // The ripe one: shrinks to nothing when picked and, a long while
      // later, another has turned on the same truss.
      const truss = [-0.73, 0.86, 0.62];
      line(-0.755, 0.93, 0.55, ...truss, 0.003, stemCol);
      const rig = animateParts(
        ripe.x,
        ripe.y,
        ripe.z,
        (mat, time) => {
          if (!picked) return true;
          if (pickedAt === null) pickedAt = time;
          if (time - pickedAt > away) {
            picked = false;
            pickedAt = null;
            mat.identity();
            return true;
          }
          mat.makeScale(1e-4, 1e-4, 1e-4);
          return false;
        },
        () => tomato(ripe.x, ripe.y, ripe.z, ripe.r, redFruit, truss),
        30,
      );
      // From inside Ed's apartment, at the left-hand window.
      touch(
        ripe.x,
        ripe.y,
        ripe.z,
        0.045,
        1.7,
        () => "Pick the red tomato",
        (audio) => {
          picked = true;
          pickedAt = null;
          rig.asleep = false;
          audio?.toy?.("pop");
          if (!told) {
            told = true;
            worked.listen?.("egg", {
              id: "eds-tomato",
              name: "Bottom of the ninth",
              line: "Picked the last ripe tomato off Ed Vega’s fire escape at 51, grown from his father’s seed. Ed keeps the season’s score on a card on the rail: 67 runs, one rainout, two errors charged to a squirrel.",
            });
          }
        },
        () => !picked,
      );
    });
  });
}
