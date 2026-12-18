// Celeste's bees. On the flat back deck of 48, behind the slate ridge where
// nobody on the sidewalk can see, Celeste from the fourth floor keeps two
// hives on cinder blocks: a pale yellow one with a little sun on its front
// and a sky blue one with a swan in a net tutu, both edged in a painted
// running stitch like a hem. Their top boxes carry their names in her hand,
// DOT and MADAME. A brick on each lid keeps the wind off.
//
// It is a cool afternoon at the end of October, just after a shower, so the
// traffic is thin and slow: a few foragers walk out to the edge of the
// landing board, lift off, climb over the iron cresting on the ridge and
// curve out over Hudson Street towards the street trees, and come back the
// same way, some of them with orange pollen on their legs. A few young bees
// hang in the air in front of the boxes learning where home is, two stand
// guard on each board and two drink at a saucer of pebbles. When the
// lanterns come on they all go in.
//
// Imani's order book at 46 has "honey 2 jars" against the cake for Ari and
// Luis. A third hexagonal jar waits on the party wall with a scrap of
// gingham over its lid and a label in Celeste's pencil.
import * as T from "three";
import {
  add,
  box,
  pole,
  ring,
  line,
  ball,
  plane,
  group,
  canvas,
  shapes,
  solid,
  animateParts,
  eye,
  pi,
} from "./render.js";
import { lampPower } from "./moment.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";
import { hand } from "./handwriting.js";

const { sin, cos, min, max, atan2, hypot, exp } = Math;

// 48 Hudson (building 4, west side) stands in group(-4, 0, -8, pi/2): world
// x = -4 + local z, world z = -8 - local x. Its roof deck is flat at 13.55
// from local z -4.52 (the foot of the slate's back fall) to the stair
// headhouse wall at -7.94. The slate rises to a ridge with iron cresting
// at z -3.61, about 1.25 above the deck at the tips. The party wall with 50
// runs along local x = 5 with its coping top at 0.3685 (headhouse.js).
const ROOF = { x: -4, y: 13.55, z: -8, yaw: pi / 2 };
const toLocal = (v) => new T.Vector3(-8 - v.z, v.y - ROOF.y, v.x + 4);

const HIVES = [
  {
    x: 1.95,
    z: -7.17,
    yaw: 0.05,
    paint: 0xe8d596,
    upper: 0xe2cc84,
    face: "duetHiveSun",
    name: "duetHiveDot",
  },
  {
    x: 2.82,
    z: -7.15,
    yaw: -0.04,
    paint: 0x9fc6de,
    upper: 0x94bcd6,
    face: "duetHiveSwan",
    name: "duetHiveMadame",
  },
];
// Heights in a hive's own frame: blocks, floor, brood box, super, cover.
const H = {
  block: 0.19,
  floor: 0.22,
  deep0: 0.24,
  deep1: 0.483,
  sup1: 0.653,
  lid: 0.718,
};
const SLOT = { y: 0.23, z: 0.258 }; // the reduced entrance
const BOARD = { y: 0.22, z: 0.31 }; // front edge of the landing board
const SAUCER = { x: 1.2, z: -6.42 };
const JAR = { x: 4.965, y: 0.3685, z: -5.3 };

function hivePoint(h, x, y, z, out = new T.Vector3()) {
  const c = cos(h.yaw),
    s = sin(h.yaw);
  return out.set(h.x + x * c + z * s, y, h.z - x * s + z * c);
}

// ---- Paint -----------------------------------------------------------------

function brushed(c, w, h, base, seed) {
  const r = variation(seed);
  c.fillStyle = base;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) {
    c.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.07)" : "rgba(60,40,20,0.06)";
    c.fillRect(r(-20, w), r(0, h), r(30, 140), r(1, 3));
  }
}
function stitch(c, w, h, colour) {
  c.save();
  c.strokeStyle = colour;
  c.lineWidth = 3;
  c.setLineDash([9, 6]);
  c.strokeRect(9, 9, w - 18, h - 18);
  c.restore();
}

function paint() {
  if (shapes.duetBeeDone) return;
  shapes.duetBeeDone = true;

  canvas("duetHiveSun", 256, 148, (c, w, h) => {
    brushed(c, w, h, "#e8d596", 4801);
    stitch(c, w, h, "#c4683a");
    const r = variation(4802);
    const cx = 128,
      cy = 74;
    c.fillStyle = "#ee9f33";
    for (let i = 0; i < 12; i++) {
      const a = (i * pi) / 6 + r(-0.08, 0.08),
        long = 44 + r(-4, 5);
      c.beginPath();
      c.moveTo(cx + 22 * cos(a - 0.17), cy + 22 * sin(a - 0.17));
      c.quadraticCurveTo(
        cx + 36 * cos(a + 0.12),
        cy + 36 * sin(a + 0.12),
        cx + long * cos(a),
        cy + long * sin(a),
      );
      c.lineTo(cx + 22 * cos(a + 0.17), cy + 22 * sin(a + 0.17));
      c.fill();
    }
    c.fillStyle = "#f6c23e";
    c.beginPath();
    c.arc(cx, cy, 25, 0, pi * 2);
    c.fill();
    // Asleep in the middle of the afternoon, and smiling about it.
    c.strokeStyle = "#7a3b1e";
    c.lineWidth = 2.5;
    c.lineCap = "round";
    for (const s of [-1, 1]) {
      c.beginPath();
      c.arc(cx + s * 9, cy - 4, 4.5, 0.15 * pi, 0.85 * pi);
      c.stroke();
    }
    c.beginPath();
    c.arc(cx, cy + 4, 9, 0.2 * pi, 0.8 * pi);
    c.stroke();
    c.fillStyle = "rgba(225,100,70,0.55)";
    for (const s of [-1, 1]) {
      c.beginPath();
      c.arc(cx + s * 16, cy + 6, 4, 0, pi * 2);
      c.fill();
    }
    // A dotted flight round the sun, and the little bee that flew it.
    c.fillStyle = "#6d4b2a";
    for (let i = 0; i < 22; i++) {
      const a = -0.6 + i * 0.24;
      c.beginPath();
      c.arc(cx + 72 * cos(a), cy + 46 * sin(a), 1.6, 0, pi * 2);
      c.fill();
    }
    const bx = cx + 72 * cos(-0.85),
      by = cy + 46 * sin(-0.85);
    c.fillStyle = "rgba(255,255,255,0.8)";
    for (const s of [-1, 1]) {
      c.beginPath();
      c.ellipse(bx + s * 4, by - 6, 4, 6, s * 0.5, 0, pi * 2);
      c.fill();
    }
    c.fillStyle = "#e0a12c";
    c.beginPath();
    c.ellipse(bx, by, 8, 5.5, -0.3, 0, pi * 2);
    c.fill();
    c.fillStyle = "#3a2716";
    for (const d of [-2.5, 2.5]) c.fillRect(bx + d - 1, by - 5, 2.2, 10);
  });

  canvas("duetHiveSwan", 256, 148, (c, w, h) => {
    brushed(c, w, h, "#9fc6de", 4803);
    stitch(c, w, h, "#f4efe4");
    // A ripple to sit on.
    c.strokeStyle = "#5f93b8";
    c.lineWidth = 3;
    c.beginPath();
    for (let x = 52; x <= 204; x += 4) c.lineTo(x, 116 + 3 * sin(x * 0.18));
    c.stroke();
    // The swan, white, with a neck like a question mark.
    c.fillStyle = "#fbfaf4";
    c.beginPath();
    c.moveTo(84, 104);
    c.bezierCurveTo(88, 80, 140, 78, 168, 96);
    c.bezierCurveTo(176, 88, 182, 92, 180, 100);
    c.bezierCurveTo(176, 112, 120, 118, 84, 104);
    c.fill();
    c.lineWidth = 9;
    c.strokeStyle = "#fbfaf4";
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(100, 96);
    c.bezierCurveTo(86, 70, 84, 46, 98, 36);
    c.bezierCurveTo(106, 30, 114, 36, 110, 44);
    c.stroke();
    c.fillStyle = "#e8873a";
    c.beginPath();
    c.moveTo(112, 40);
    c.lineTo(124, 46);
    c.lineTo(111, 47);
    c.fill();
    c.fillStyle = "#1d1a18";
    c.beginPath();
    c.arc(104, 39, 2, 0, pi * 2);
    c.fill();
    // Her tutu: pink net in scallops round the middle.
    c.fillStyle = "rgba(242,170,196,0.85)";
    c.strokeStyle = "rgba(205,110,150,0.9)";
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(96, 90);
    for (let i = 0; i <= 8; i++) {
      const x = 96 + i * 9;
      c.quadraticCurveTo(x - 4.5, 106 + (i % 2) * 3, x, 92 + i * 0.4);
    }
    c.lineTo(168, 86);
    c.lineTo(96, 86);
    c.fill();
    c.stroke();
    for (let i = 0; i < 9; i++) {
      c.beginPath();
      c.moveTo(100 + i * 8, 88);
      c.lineTo(98 + i * 8.4, 101);
      c.stroke();
    }
    // A crown of three dots, because she is the lead.
    c.fillStyle = "#f2d46b";
    for (const [x, y] of [
      [93, 28],
      [99, 25],
      [105, 27],
    ]) {
      c.beginPath();
      c.arc(x, y, 2.4, 0, pi * 2);
      c.fill();
    }
  });

  const nameBoard = (id, base, ink, seed, word, slipper) =>
    canvas(id, 256, 102, (c, w, h) => {
      brushed(c, w, h, base, seed);
      c.fillStyle = ink;
      c.font = hand("celeste", 52, "bold felt");
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(word, slipper ? 116 : 128, 54);
      if (slipper) {
        // A pink pointe shoe with its ribbons loose.
        c.fillStyle = "#eaa2b8";
        c.beginPath();
        c.ellipse(212, 58, 16, 8, -0.35, 0, pi * 2);
        c.fill();
        c.strokeStyle = "#d77a98";
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(206, 54);
        c.bezierCurveTo(196, 36, 222, 30, 214, 20);
        c.moveTo(210, 54);
        c.bezierCurveTo(226, 42, 236, 44, 238, 30);
        c.stroke();
      } else {
        // Three painted petals for a full stop.
        c.fillStyle = "#c4683a";
        for (let i = 0; i < 5; i++) {
          const a = (i * 2 * pi) / 5;
          c.beginPath();
          c.ellipse(208 + 6 * cos(a), 56 + 6 * sin(a), 5, 3, a, 0, pi * 2);
          c.fill();
        }
      }
    });
  nameBoard("duetHiveDot", "#e2cc84", "#8a4a24", 4804, "Dot", false);
  nameBoard("duetHiveMadame", "#94bcd6", "#f6f2ea", 4805, "Madame", true);

  canvas("duetHoneyLabel", 160, 200, (c, w, h) => {
    c.fillStyle = "#f3e9cf";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#b8503a";
    c.lineWidth = 4;
    c.strokeRect(7, 7, w - 14, h - 14);
    c.fillStyle = "#3a3330";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = hand("celeste", 30, "pencil");
    c.fillText("Hudson St", w / 2, 44);
    c.fillText("Rooftop", w / 2, 78);
    c.font = hand("celeste", 26, "pencil");
    c.fillText("fall 2026", w / 2, 114);
    // A hexagon, and a bee leaving it.
    c.strokeStyle = "#a8742a";
    c.lineWidth = 2.5;
    c.beginPath();
    for (let i = 0; i <= 6; i++) {
      const a = (i * pi) / 3;
      c.lineTo(62 + 13 * cos(a), 156 + 13 * sin(a));
    }
    c.stroke();
    c.setLineDash([3, 4]);
    c.beginPath();
    c.moveTo(76, 152);
    c.quadraticCurveTo(92, 136, 100, 150);
    c.stroke();
    c.setLineDash([]);
    c.fillStyle = "#d39a2a";
    c.beginPath();
    c.ellipse(104, 153, 6, 4, 0.3, 0, pi * 2);
    c.fill();
  });

  canvas("duetGingham", 64, 64, (c, w, h) => {
    c.fillStyle = "#f6f1ea";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(196,64,64,0.55)";
    for (let i = 0; i < 8; i += 2) {
      c.fillRect(i * 8, 0, 8, h);
      c.fillRect(0, i * 8, w, 8);
    }
  });

  canvas("duetBeeBands", 32, 64, (c, w, h) => {
    // Top of the drawing is the waist, bottom the sting.
    const bands = ["#c9902c", "#c9902c", "#3a2614", "#d09a36", "#33210f"];
    bands.push("#c08a32", "#2b1b0d", "#2b1b0d");
    bands.forEach((col, i) => {
      c.fillStyle = col;
      c.fillRect(0, (i * h) / bands.length, w, h / bands.length + 1);
    });
  });

  canvas("duetBeeWing", 64, 32, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = "rgba(226,234,238,0.78)";
    c.beginPath();
    c.ellipse(32, 16, 30, 12, 0.05, 0, pi * 2);
    c.fill();
    c.strokeStyle = "rgba(90,80,70,0.7)";
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(3, 15);
    c.lineTo(48, 9);
    c.moveTo(10, 16);
    c.lineTo(40, 20);
    c.lineTo(52, 14);
    c.stroke();
  });

  shapes.duetHoneyJar ??= new T.CylinderGeometry(0.5, 0.5, 1, 6);
}

// ---- The hives -------------------------------------------------------------

function cinder(x, z) {
  box(x, H.block / 2, z, 0.19, H.block, 0.39, 0x8f8b84, "stone");
  // Laid on their sides with the cores facing the deck.
  for (const v of [-0.088, 0.088])
    box(x, H.block / 2, z + v, 0.193, 0.12, 0.13, 0x3b3834, "stone");
}

function hive(h) {
  group(h.x, 0, h.z, h.yaw, () => {
    cinder(-0.12, 0);
    cinder(0.12, 0);
    const wood = 0xa07c57;
    // Floor and landing board, and the entrance reducer with its slot.
    box(0, 0.205, 0.03, 0.42, 0.03, 0.57, wood, "wood");
    for (const s of [-1, 1]) {
      box(s * 0.2, 0.23, -0.0, 0.02, 0.02, 0.51, wood, "wood");
      box(s * 0.13, SLOT.y, 0.248, 0.16, 0.02, 0.02, 0xb08c63, "wood");
    }
    box(0, 0.23, -0.248, 0.42, 0.02, 0.02, wood, "wood");
    box(0, SLOT.y, 0.244, 0.1, 0.019, 0.012, 0x130e0a);
    // The brood box and the super, with a dark seam between.
    const deepY = (H.deep0 + H.deep1) / 2,
      deepH = H.deep1 - H.deep0;
    const supY = (H.deep1 + 0.002 + H.sup1) / 2,
      supH = H.sup1 - H.deep1 - 0.002;
    box(0, deepY, 0, 0.42, deepH, 0.51, h.paint, "wood");
    box(0, supY, 0, 0.42, supH, 0.51, h.upper, "wood");
    box(0, H.deep1 + 0.001, 0, 0.416, 0.003, 0.506, 0x3a3026);
    plane(0, deepY, 0.2556, 0.42, deepH, 0xffffff, h.face);
    plane(0, supY, 0.2556, 0.42, supH, 0xffffff, h.name);
    for (const [y, ht] of [
      [deepY + 0.04, 0.03],
      [supY + 0.02, 0.025],
    ])
      for (const s of [-1, 1])
        box(s * 0.2105, y, 0, 0.004, ht, 0.12, 0x5d4632, "wood");
    // Telescoping cover in galvanised tin, and a brick for the wind.
    box(
      0,
      (H.sup1 + H.lid) / 2,
      0,
      0.47,
      H.lid - H.sup1,
      0.56,
      0x9c9d9b,
      "stone",
      0,
      0,
      0,
      "metal",
    );
    box(
      0.04,
      H.lid + 0.0285,
      -0.05,
      0.2,
      0.057,
      0.095,
      0x9c4a35,
      "stone",
      0.35,
    );
    solid(0, H.lid / 2, 0.02, 0.48, H.lid, 0.6);
  });
}

// Overturned pickle bucket with the smoker, its burlap still in the nozzle,
// and a hive tool with the red end worn to steel.
function kit() {
  const x = 3.74,
    z = -6.95;
  group(x, 0, z, 0.4, () => {
    pole(0, 0.18, 0, 0.145, 0.36, 0xded9cc, "white");
    ring(0, 0.012, 0, 0.152, 0.012, 0xd6d1c3, pi / 2);
    ring(0, 0.09, 0, 0.148, 0.007, 0xd6d1c3, pi / 2);
    solid(0, 0.18, 0, 0.3, 0.36, 0.3);
    const top = 0.36;
    // Smoker.
    pole(-0.03, top + 0.085, 0, 0.048, 0.17, 0xb2b0a8, "white", "metal");
    for (const y of [top + 0.04, top + 0.13])
      ring(-0.03, y, 0, 0.058, 0.0025, 0x8c8a84, pi / 2);
    add(
      "cap",
      -0.03,
      top + 0.2,
      0,
      0.1,
      0.06,
      0.1,
      0xa9a7a0,
      "white",
      0,
      0,
      0,
      "metal",
    );
    line(-0.03, top + 0.225, 0, 0.0, top + 0.265, 0.02, 0.009, 0xa09e97);
    ball(
      0.002,
      top + 0.268,
      0.022,
      0.018,
      0.012,
      0.018,
      0xb59a6a,
      "white",
      "fur",
    );
    for (const s of [0, 1])
      box(
        0.04 + s * 0.022,
        top + 0.09,
        0,
        0.006,
        0.13,
        0.075,
        0x7a5638,
        "wood",
        0,
        0,
        s ? -0.25 : 0,
      );
    box(0.051, top + 0.09, 0, 0.018, 0.1, 0.06, 0x5e3f2a, "white", 0, 0, -0.12);
    // Hive tool.
    group(0.07, top + 0.003, 0.09, 0.9, () => {
      box(0, 0, 0, 0.2, 0.004, 0.032, 0x8d8f91, "white", 0, 0, 0, "metal");
      box(-0.055, 0.0004, 0, 0.09, 0.0044, 0.0325, 0xa8372b, "white");
      box(
        0.1,
        0.008,
        0,
        0.012,
        0.004,
        0.032,
        0x8d8f91,
        "white",
        0,
        0,
        -0.9,
        "metal",
      );
    });
  });
}

// A saucer of rainwater with pebbles to stand on.
function saucer() {
  const r = variation(4810);
  group(SAUCER.x, 0, SAUCER.z, 0, () => {
    add("cap", 0, 0.014, 0, 0.24, 0.028, 0.24, 0xb2623f, "stone", pi);
    pole(0, 0.022, 0, 0.105, 0.002, 0x56646b, "white", "glaze");
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        d = 0.03 + 0.065 * r();
      add(
        "pebble",
        d * cos(a),
        0.024,
        d * sin(a),
        r(0.022, 0.034),
        r(0.012, 0.02),
        r(0.02, 0.03),
        [0x9b968d, 0x7f7a73, 0xb9b1a2][i % 3],
        "stone",
        0,
        r(0, pi),
      );
    }
  });
}

// The jar on the party wall.
function jar() {
  const { x, y, z } = JAR;
  group(x, y, z, 0, () => {
    add(
      "duetHoneyJar",
      0,
      0.039,
      0,
      0.068,
      0.078,
      0.068,
      0xcc8320,
      "white",
      0,
      0,
      0,
      "glaze",
    );
    add(
      "duetHoneyJar",
      0,
      0.084,
      0,
      0.069,
      0.012,
      0.069,
      0xe8e2d0,
      "white",
      0,
      0,
      0,
      "glass",
    );
    pole(0, 0.095, 0, 0.03, 0.012, 0xc9a24a, "white", "metal");
    add("cap", 0, 0.094, 0, 0.088, 0.032, 0.088, 0xffffff, "duetGingham");
    pole(0, 0.1105, 0, 0.028, 0.002, 0xffffff, "duetGingham");
    ring(0, 0.091, 0, 0.033, 0.0016, 0xe9e1cf, pi / 2);
    // The flat face toward the deck carries the label.
    plane(-0.0297, 0.04, 0, 0.03, 0.038, 0xffffff, "duetHoneyLabel", -pi / 2);
  });
}

// ---- A bee, built with its wing hinge at the origin, nose +z ---------------

const FEET = 0.0062; // hinge height above whatever it stands on
function beeBody() {
  ball(0, -0.0021, 0, 0.0042, 0.004, 0.0044, 0x7a5c33, "white", "fur");
  ball(0, -0.0026, 0.0036, 0.0032, 0.003, 0.0022, 0x2a2018);
  add(
    "ball",
    0,
    -0.0029,
    -0.0052,
    0.0044,
    0.0072,
    0.004,
    0xffffff,
    "duetBeeBands",
    pi / 2 - 0.15,
  );
  for (const s of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const z = 0.0014 - k * 0.0014;
      line(
        s * 0.0012,
        -0.0034,
        z,
        s * 0.0042,
        -FEET,
        z + (1 - k) * 0.0019,
        0.00026,
        0x241a12,
      );
    }
    line(
      s * 0.0006,
      -0.0017,
      0.0045,
      s * 0.0019,
      0.0001,
      0.0071,
      0.0002,
      0x1e1610,
    );
  }
}
function beeWing(s) {
  const x = s * 0.0044;
  plane(
    x,
    0.0002,
    -0.0012,
    0.0085,
    0.0042,
    0xffffff,
    "duetBeeWing",
    0,
    -pi / 2,
  );
  plane(x, 0.0001, -0.0012, 0.0085, 0.0042, 0xe6ece9, "duetBeeWing", 0, pi / 2);
}
function beePollen() {
  for (const s of [-1, 1])
    ball(
      s * 0.003,
      -0.0058,
      -0.0021,
      0.0023,
      0.0024,
      0.0026,
      0xe9a426,
      "white",
      "fur",
    );
}

// ---- Behaviour -------------------------------------------------------------

const bezier = (a, b, c, d, t, out) => {
  const u = 1 - t;
  return out
    .copy(a)
    .multiplyScalar(u * u * u)
    .addScaledVector(b, 3 * u * u * t)
    .addScaledVector(c, 3 * u * t * t)
    .addScaledVector(d, t * t * t);
};
const smooth = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

export function beehives() {
  paint();
  const r = variation(4820);
  const debug = { warm: false };
  let alert = { until: -1, hive: 0, pending: false };

  // Late October, after rain: at most two thirds of the usual coming and
  // going, and nothing once the lanterns are lit.
  const activity = () =>
    debug.warm ? 1 : max(0, min(1, 1 - lampPower.value * 1.6)) * 0.66;

  const bees = [];
  HIVES.forEach((h, hi) => {
    const slot = hivePoint(h, 0, SLOT.y, SLOT.z),
      edge = hivePoint(h, 0, BOARD.y, BOARD.z);
    const add1 = (role, extra = {}) =>
      bees.push({
        hive: h,
        hi,
        slot,
        edge,
        role,
        i: bees.length,
        k: r(),
        phase: r() * pi * 2,
        pos: slot.clone(),
        vel: new T.Vector3(),
        heading: h.yaw,
        pitch: 0,
        roll: 0,
        fold: 1.2,
        flap: 0,
        hidden: true,
        pollen: false,
        state: "home",
        t0: 0,
        next: r(0, 12),
        last: -1,
        B: new T.Matrix4(),
        ...extra,
      });
    for (let j = 0; j < 3; j++)
      add1("guard", { gx: r(-0.12, 0.12), gz: r(0.27, 0.3), j });
    for (let j = 0; j < 3; j++) add1("orient", { j });
    for (let j = 0; j < 10; j++) {
      const b = {
        lane: [
          r(-0.4, 0.4),
          r(-1.6, 1.6),
          r(-3.5, 3.5),
          r(-1, 1.5),
          r(-1, 1.5),
        ],
        dur: r(3.6, 5.2),
      };
      // Some start the afternoon already out.
      if (r() < 0.5) Object.assign(b, { state: "away", next: r(0, 14) });
      add1("forage", b);
    }
    add1("drink", { spot: [SAUCER.x - 0.04 + hi * 0.07, -0.02 + hi * 0.05] });
  });

  const tmpV = new T.Vector3(),
    prev = new T.Vector3(),
    E = new T.Euler(),
    Ry = new T.Matrix4(),
    Rz = new T.Matrix4();

  function lane(b) {
    const [a, l1, l2, dy, dz] = b.lane,
      e = b.edge;
    return [
      tmpV.set(e.x, e.y + 0.03, e.z + 0.02).clone(),
      new T.Vector3(e.x + a, 1.75, -5.6),
      new T.Vector3(e.x + l1, 3.0, -1.0),
      new T.Vector3(e.x + l2, -3 + dy, 7.5 + dz),
    ];
  }

  function face(b, dir, pitchK = 0.6) {
    if (dir.lengthSq() < 1e-12) return;
    b.heading = atan2(dir.x, dir.z);
    b.pitch = -atan2(dir.y, hypot(dir.x, dir.z)) * pitchK;
  }

  function walkTo(b, target, dt, speed = 0.025) {
    tmpV.subVectors(target, b.pos);
    const d = tmpV.length();
    if (d > 1e-4) {
      const step = min(d, speed * dt);
      b.heading = atan2(tmpV.x, tmpV.z);
      b.pos.addScaledVector(tmpV, step / d);
    }
    b.pitch = 0;
    b.roll = 0;
    b.fold = 1.2;
    b.flap = 0;
    return d < 0.002;
  }

  function hoverTo(b, target, dt, rate = 5, look) {
    prev.copy(b.pos);
    b.pos.lerp(target, 1 - exp(-dt * rate));
    tmpV.subVectors(b.pos, prev);
    if (look) face(b, look, 0.4);
    else if (dt > 0) face(b, tmpV);
    b.roll = 0;
    b.fold = 0.25;
  }

  // Where a guard comes out to: between the hive and your face, no more
  // than half a metre out, each guard a little to one side.
  const eyeLocal = () => toLocal(eye.position);

  function think(b, time) {
    if (time === b.last) return;
    const dt = b.last < 0 ? 0 : min(0.1, max(0, time - b.last));
    b.last = time;
    // A touch has no clock of its own, so the first bee to move after it
    // opens the six seconds the guards stay out.
    if (alert.pending) {
      alert.until = time + 6;
      alert.pending = false;
    }
    const act = activity();
    const h = b.hive;
    const fwdYaw = h.yaw;
    b.flap = 0;

    if (b.role === "guard") {
      const alerted = time < alert.until && alert.hive === b.hi;
      if (alerted) {
        const me = eyeLocal();
        tmpV.subVectors(me, b.slot);
        const d = tmpV.length();
        const out = min(0.5, d * 0.5);
        const target = b.slot
          .clone()
          .addScaledVector(tmpV.normalize(), out)
          .add(
            new T.Vector3(
              (b.j - 1) * 0.07 + 0.012 * sin(time * 5 + b.phase),
              0.05 + 0.02 * sin(time * 3.3 + b.phase) + b.j * 0.02,
              0.01 * cos(time * 4.1 + b.phase),
            ),
          );
        b.hidden = false;
        b.state = "up";
        hoverTo(b, target, dt, 4, me.clone().sub(b.pos));
        b.flap = 0.8 * sin(time * 97 + b.phase);
        return;
      }
      const onDuty = act > 0.02 && b.j < 2;
      if (b.state === "up") {
        // Back down to the board before walking in or resuming the watch.
        const home = hivePoint(h, b.gx, BOARD.y + FEET, b.gz);
        hoverTo(b, home, dt, 4);
        b.flap = 0.8 * sin(time * 97 + b.phase);
        if (b.pos.distanceTo(home) < 0.01) b.state = onDuty ? "watch" : "in";
        return;
      }
      if (onDuty) {
        if (b.hidden) {
          b.hidden = false;
          b.pos.set(b.slot.x, BOARD.y + FEET, b.slot.z);
          b.state = "watch";
        }
        // Pace the board; the second guard stands facing the slot and fans.
        if (b.j === 1 && sin(time * 0.21 + b.phase) > 0.2) {
          const spot = hivePoint(h, b.gx * 0.5, BOARD.y + FEET, 0.285);
          walkTo(b, spot, dt, 0.02);
          b.heading = fwdYaw + pi;
          b.pitch = 0.15;
          b.fold = 0.45;
          b.flap = 0.55 * sin(time * 71 + b.phase);
        } else {
          const gx = 0.12 * sin(time * 0.37 + b.phase),
            gz = 0.284 + 0.018 * sin(time * 0.53 + b.phase * 2);
          walkTo(b, hivePoint(h, gx, BOARD.y + FEET, gz), dt, 0.018);
        }
      } else if (!b.hidden) {
        if (
          walkTo(
            b,
            tmpV.set(b.slot.x, BOARD.y + FEET, b.slot.z).clone(),
            dt,
            0.03,
          )
        )
          b.hidden = true;
      }
      return;
    }

    if (b.role === "orient") {
      // Young bees learning the front of the box: loops in the air facing it.
      const on = act > 0.3 && sin(time * 0.05 + b.phase) > -0.4;
      const w = 1.1 + 0.25 * b.j;
      const t = time * w + b.phase;
      const target = on
        ? hivePoint(
            h,
            0.32 * sin(t),
            0.42 + 0.14 * sin(2 * t + b.j) + 0.06 * b.j,
            0.45 + 0.18 * sin(2 * t) + 0.12 * b.j,
          )
        : b.slot;
      if (on && b.hidden) {
        b.hidden = false;
        b.pos.copy(b.slot);
      }
      if (b.hidden) return;
      prev.copy(b.pos);
      b.pos.lerp(target, 1 - exp(-dt * 2.4));
      tmpV.subVectors(b.slot, b.pos);
      face(b, on ? tmpV : prev.sub(b.pos).negate(), 0.3);
      b.roll = 0.3 * cos(t);
      b.fold = 0.25;
      b.flap = 0.8 * sin(time * 97 + b.phase);
      if (!on && b.pos.distanceTo(b.slot) < 0.02) b.hidden = true;
      return;
    }

    if (b.role === "forage") {
      const L = () => lane(b);
      if (b.state === "home") {
        b.hidden = true;
        b.pos.copy(b.slot);
        if (time > b.next && b.k < act * 1.3) {
          b.state = "walkOut";
          b.hidden = false;
          b.pos.set(b.slot.x, BOARD.y + FEET, b.slot.z);
          b.t0 = time;
        }
      } else if (b.state === "walkOut") {
        const e = tmpV
          .set(b.edge.x + 0.03 * (b.k - 0.5), BOARD.y + FEET, b.edge.z)
          .clone();
        if (walkTo(b, e, dt, 0.035)) {
          b.state = "out";
          b.t0 = time;
        }
      } else if (b.state === "out" || b.state === "in") {
        const u = (time - b.t0) / b.dur;
        const [p0, p1, p2, p3] = L();
        const s = b.state === "out" ? smooth(u) : 1 - smooth(u);
        prev.copy(b.pos);
        bezier(p0, p1, p2, p3, s, b.pos);
        b.pos.x += 0.03 * sin(time * 6 + b.phase);
        b.pos.y += 0.02 * sin(time * 9 + b.phase);
        if (dt > 0) face(b, tmpV.subVectors(b.pos, prev));
        b.roll = 0.25 * sin(time * 2 + b.phase);
        b.fold = 0.2;
        b.flap = 0.8 * sin(time * 97 + b.phase);
        // Too far to see by the time it is over the street.
        b.hidden = s > 0.88;
        if (u >= 1) {
          if (b.state === "out") {
            b.state = "away";
            b.next = time + r(8, 26);
            b.hidden = true;
          } else {
            b.state = "land";
            b.t0 = time;
          }
        }
      } else if (b.state === "away") {
        b.hidden = true;
        if (time > b.next) {
          b.state = "in";
          b.t0 = time;
          b.pollen = r() < 0.6;
        }
      } else if (b.state === "land") {
        const spot = tmpV
          .set(b.edge.x + 0.03 * (b.k - 0.5), BOARD.y + FEET, b.edge.z)
          .clone();
        hoverTo(b, spot, dt, 6);
        b.flap = 0.8 * sin(time * 97 + b.phase);
        if (b.pos.distanceTo(spot) < 0.004) b.state = "walkIn";
      } else if (b.state === "walkIn") {
        if (
          walkTo(
            b,
            tmpV.set(b.slot.x, BOARD.y + FEET, b.slot.z).clone(),
            dt,
            0.03,
          )
        ) {
          b.state = "home";
          b.hidden = true;
          b.pollen = false;
          b.next = time + r(5, 18) / max(0.2, act);
        }
      }
      return;
    }

    if (b.role === "drink") {
      const spot = new T.Vector3(
        b.spot[0],
        0.024 + 0.008 + FEET,
        SAUCER.z + b.spot[1],
      );
      const on = act > 0.2;
      if (b.state === "home") {
        b.hidden = true;
        b.pos.copy(b.slot);
        if (on && time > b.next) {
          b.state = "go";
          b.t0 = time;
          b.from = b.edge.clone().setY(BOARD.y + FEET);
        }
      } else if (b.state === "go" || b.state === "back") {
        const u = smooth((time - b.t0) / 1.8);
        const a = b.state === "go" ? b.from : spot,
          c = b.state === "go" ? spot : b.from;
        prev.copy(b.pos);
        b.pos.lerpVectors(a, c, u);
        b.pos.y += 0.35 * sin(pi * u);
        b.hidden = false;
        if (dt > 0) face(b, tmpV.subVectors(b.pos, prev));
        b.fold = 0.2;
        b.flap = 0.8 * sin(time * 97 + b.phase);
        if (u >= 1) {
          if (b.state === "go") {
            b.state = "drink";
            b.until = time + r(12, 30);
          } else {
            b.state = "home";
            b.hidden = true;
            b.next = time + r(6, 20);
          }
          b.t0 = time;
        }
      } else if (b.state === "drink") {
        // Head down to the water's edge, the abdomen pumping.
        b.pos.copy(spot);
        b.pos.y += 0.0004 * sin(time * 7 + b.phase);
        b.heading = b.phase;
        b.pitch = 0.25;
        b.fold = 1.2;
        if (time > b.until || !on) {
          b.state = "back";
          b.t0 = time;
        }
      }
    }
  }

  const pose = (b, part, pivot) => (mat, time) => {
    think(b, time);
    if (b.hidden || (part === "pollen" && !b.pollen)) {
      mat
        .makeScale(1e-4, 1e-4, 1e-4)
        .setPosition(b.slot.x - pivot.x, b.slot.y, b.slot.z - pivot.z);
      return false;
    }
    mat
      .makeRotationFromEuler(E.set(b.pitch, b.heading, b.roll, "YXZ"))
      .setPosition(b.pos.x - pivot.x, b.pos.y, b.pos.z - pivot.z);
    if (part === 1 || part === -1)
      mat
        .multiply(Ry.makeRotationY(part * b.fold))
        .multiply(Rz.makeRotationZ(part * b.flap));
    return false;
  };

  const R = 30;
  group(ROOF.x, ROOF.y, ROOF.z, ROOF.yaw, () => {
    HIVES.forEach(hive);
    kit();
    saucer();
    jar();
    for (const b of bees) {
      const pivot = b.hive;
      group(pivot.x, 0, pivot.z, 0, () => {
        animateParts(0, 0, 0, pose(b, 0, pivot), beeBody, R);
        animateParts(0, 0, 0, pose(b, 1, pivot), () => beeWing(-1), R);
        animateParts(0, 0, 0, pose(b, -1, pivot), () => beeWing(1), R);
        animateParts(0, 0, 0, pose(b, "pollen", pivot), beePollen, R);
      });
    }

    HIVES.forEach((h, hi) => {
      const p = hivePoint(h, 0, 0.36, 0.27);
      let heard = false;
      touch(p.x, p.y, p.z, 0.2, 0.9, "Listen at the hive", (audio) => {
        alert = { until: -1, hive: hi, pending: true };
        audio?.toy?.("whirr");
        if (!heard) {
          heard = true;
          worked.listen?.("egg", {
            id: "beehives",
            name: "Dot and Madame",
            line: "Listened at Celeste’s hives on the roof of 48. Two jars went to Imani for the cake; the third is on the wall, under gingham.",
          });
        }
      });
    });
  });

  if (typeof window !== "undefined")
    window.__duetBees = {
      warm: (on = true) => (debug.warm = on),
      listen: (hi = 0) => (alert = { until: -1, hive: hi, pending: true }),
    };
}
