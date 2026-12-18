// The Hudson Street seed library, on the roof of 47 (The Ferrara).
//
// Where. 47 is building 3, the second on the east side: group(15.35, 0, 2,
// -pi/2) (block.js), and its roof works are built in group(0, roof, 0)
// (facades.js), so in the roof frame world x = 15.35 - z, world z = 2 + x,
// world y = 13.55 + y. The stair house (headhouse.js exteriorDoor(3)) runs
// from x -3.657 to 2.288; its front face, the brick skin toward the street,
// stands at z -7.8745 (skin at d + 0.0328, 0.0655 thick, d = -7.94). The
// roof door is at x 1.381 with its leaf hooked open at x 0.218, and the lamp
// beside it at x 2.352. Left of the door the face is plain brick from the
// corner to x 0.783 above a steel kick strip (to y 0.27). The laundry line
// (high-life.js roofLife(3)) runs at x -1.927 from z -1.0 to -5.53, the old
// chair is at (-3.188, -3.897), the chimney at (-3.917, -3.842) and the
// water tank stands right of centre; nothing stands against this stretch.
// The cabinet is screwed to the brick at x -2.75, from y 1.0 to 1.5, and
// stands 0.11 proud of it: world x 23.11-23.22, y 14.54-15.06, z -0.95 to
// -0.55, its door facing the street (world -x).
//
// What. A small steel cabinet that once held the fuses for the lamp by the
// roof door. When the super rewired the lamp in conduit, the old feed was cut
// off and capped (the stub still sticks up out of its top), and the box was
// left on the wall with nothing in it. Fern Dalton, fourth floor of 46, who
// raised every plant in her children's field guide from seed on two long
// shelves by her windows (docs/people/fern.md), asked for it. She could not
// keep seed on her own roof with the tumblers out on 46 (duet-pigeon-coop.js),
// and 47's is where the Sunday roof meet happens, so the whole block passes
// it. She painted the door cream over the old green, with SEED LIBRARY in
// stencil and a sprout by hand, and the inside robin's-egg blue. The ghost of
// the old DANGER still shows through the cream if you know to look.
//
// Inside, three tin card-index slots she got from a branch library when
// it changed its catalogue, labelled FLOWERS, EATING and WEEDS
// (on purpose), each with four slots of seed envelopes, written up by whoever
// brought the seed: Lou Byrne's marigolds of 2019; Ed Vega's tomato, the one
// that made it (duet-fire-escape-garden.js, from his father's window box);
// Mrs Park's perilla and her cherry tomatoes; basil Jules let go to seed
// while she was on nights; the plantain, in Anthony's printing, STEP OVER
// IT; the purslane with the tire tread from the corner by the market
// (duet-purslane.js); a dandelion Lou Park blew straight into the envelope
// (duet-mailbox-garden.js); and Sol Bell's Mystery (found in a pocket), to
// which Bea has added in felt pen: IT'S A BEAN. On the floor of the box, a
// jar of returned seed and a stack of blank envelopes for returns. On the
// inside of the door, Fern's rules, and a library card pocket with the
// borrower's card in it, signed out all summer in nine hands. The pencil for
// signing hangs outside on a string from a screw eye, swinging a little in
// the wind: the one clue that the box is not just a box.
//
// Press F to open the door, F again to close it. With it open the
// borrower's card can be read.
import * as T from "three";
import {
  add,
  line,
  plane,
  ring,
  group,
  canvas,
  animateParts,
  pi,
} from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { write } from "./handwriting.js";

const { sin, cos, min, max, PI } = Math;
const tau = 2 * PI;

// The roof frame of 47 and the cabinet's place on the stair house face.
const ROOF = { x: 15.35, y: 13.55, z: 2, yaw: -pi / 2 };
const CX = -2.75,
  FACE = -7.8745;
// The cabinet, in a frame on the brick: x along the wall, y up from the
// roof, z out from the face.
const W = 0.34,
  Y0 = 1.0,
  Y1 = 1.5,
  H = Y1 - Y0,
  YM = (Y0 + Y1) / 2,
  D = 0.1,
  T8 = 0.008;
const DOOR = { t: 0.007, z: D + 0.0045, open: 2.45 };
const HINGE = -W / 2;
const WIN = W - 2 * T8;
const SLOT = WIN / 4;
const ROWS = [1.14, 1.255, 1.37]; // shelf tops: WEEDS, EATING, FLOWERS
const ENV = { w: 0.064, h: 0.09, lean: -0.12, z: 0.084 };
const EYE = {
  x: W / 2 + 0.01,
  y: Y1 - 0.05,
  z: 0.06,
  string: 0.2,
  pencil: 0.13,
};

const body = 0x55695a,
  bodyDark = 0x3c4a3f,
  inside = 0x9fc6c2,
  tin = 0x9a9a92,
  brass = 0xb58d45,
  rust = 0x7a4a2c;

const state = { open: false, start: null, from: 0, angle: 0, seen: false };
let doorRig = null;

// ---- Envelopes -------------------------------------------------------------
// [drawing, words, who, paper, extra words, extra who]
const PACKETS = [
  // WEEDS (on purpose), the bottom row
  ["plantain", "Plantain. STEP OVER IT", "anthony aged 8", "white"],
  [
    "purslane",
    "Purslane, the corner by the market (tire tread)",
    "fern",
    "kraft",
  ],
  ["dandelion", "Dandelion. I blew it in", "lou park", "white"],
  [
    "mystery",
    "Mystery (found in a pocket)",
    "sol",
    "kraft",
    "IT'S A BEAN",
    "bea",
  ],
  // EATING
  ["cherry", "Cherry tomato, Mrs Park's window box", "fern", "white"],
  ["tomato", "Tomato, Ed's. The one that made it", "ed", "kraft"],
  ["perilla", "Perilla (kkaennip)", "park", "white"],
  ["basil", "Basil. Went to seed while I was on nights", "jules", "kraft"],
  // FLOWERS, the top row
  ["marigold", "Marigold, Lou's 2019", "lou", "kraft"],
  ["sunflower", "Sunflower, the tall one", "alma", "white"],
  ["zinnia", "Zinnia (ask Bea which colour)", "bea", "white"],
  ["glory", "Morning glory, blue. Perry St fence", "fern", "kraft"],
];
const ROW_NAMES = ["WEEDS (on purpose)", "EATING", "FLOWERS"];
const BORROWERS = [
  ["4/9", "Miss Alma", "sunflower", "10/3 ✓", "alma"],
  ["4/9", "Anthony", "plantain", "LOTS", "anthony aged 8"],
  ["3/30", "E. VEGA", "tomato", "10/14 ✓", "ed"],
  ["4/22", "Park", "perilla", "10/5 ✓+", "park"],
  ["5/1", "Bea", "mystery", "a BEAN!", "bea"],
  ["5/6", "L. Byrne", "marigold", "9/30 ✓", "lou"],
  ["6/2", "Jules", "basil", "", "jules"],
  ["10/11", "Lou P.", "dandelion", "✓ blew", "lou park"],
  ["10/20", "Sol B.", "m. glory", "", "sol"],
];

function brush(c, w, h, col, alpha, n, seed) {
  // Brush streaks, top to bottom.
  c.save();
  c.globalAlpha = alpha;
  c.strokeStyle = col;
  for (let i = 0; i < n; i++) {
    const x = ((i * 97 + seed * 31) % 1000) / 1000;
    c.lineWidth = 1 + ((i * 13) % 3);
    c.beginPath();
    c.moveTo(x * w, 0);
    for (let y = 0; y <= h; y += 20)
      c.lineTo(x * w + 1.5 * sin(y * 0.05 + i), y);
    c.stroke();
  }
  c.restore();
}

// Little drawings, in about a 44 px box round (x, y).
function sketch(c, kind, x, y) {
  c.save();
  c.translate(x, y);
  c.lineCap = "round";
  c.lineJoin = "round";
  const dot = (px, py, r, col) => {
    c.fillStyle = col;
    c.beginPath();
    c.arc(px, py, r, 0, tau);
    c.fill();
  };
  const leaf = (len, wid, col, rot, veins = 0) => {
    c.save();
    c.rotate(rot);
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(wid, -len / 2, 0, -len);
    c.quadraticCurveTo(-wid, -len / 2, 0, 0);
    c.fill();
    c.strokeStyle = "rgba(20,40,10,0.6)";
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(0, -len);
    c.stroke();
    for (let i = 1; i <= veins; i++) {
      const s = (i / (veins + 1)) * 0.9;
      c.beginPath();
      c.moveTo(0, -len * 0.05);
      c.quadraticCurveTo(wid * s, -len / 2, 0, -len * 0.95);
      c.moveTo(0, -len * 0.05);
      c.quadraticCurveTo(-wid * s, -len / 2, 0, -len * 0.95);
      c.stroke();
    }
    c.restore();
  };
  switch (kind) {
    case "marigold":
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * tau;
        dot(12 * cos(a), 12 * sin(a), 7, i % 2 ? "#e07a12" : "#f2a21c");
      }
      dot(0, 0, 9, "#c85a10");
      dot(0, 0, 4, "#8a3a08");
      break;
    case "sunflower":
      c.strokeStyle = "#4f7a2a";
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(0, 22);
      c.lineTo(0, 6);
      c.stroke();
      for (let i = 0; i < 12; i++) {
        c.save();
        c.rotate((i / 12) * tau);
        c.fillStyle = "#f5c518";
        c.beginPath();
        c.ellipse(0, -13, 4, 8, 0, 0, tau);
        c.fill();
        c.restore();
      }
      dot(0, 0, 8, "#5a3416");
      break;
    case "zinnia":
      for (const [r, col] of [
        [15, "#c2185b"],
        [10, "#e0407a"],
        [5, "#f2c14e"],
      ])
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * tau + r;
          dot((r - 3) * cos(a), (r - 3) * sin(a), 5, col);
        }
      break;
    case "glory":
      c.strokeStyle = "#4f7a2a";
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(-20, 18);
      c.bezierCurveTo(-8, 4, 6, 26, 18, 12);
      c.stroke();
      dot(0, -2, 15, "#3d6fd6");
      dot(0, -2, 9, "#7fa6ee");
      dot(0, -2, 4, "#fff6c8");
      c.strokeStyle = "rgba(255,255,255,0.7)";
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * tau;
        c.beginPath();
        c.moveTo(0, -2);
        c.lineTo(14 * cos(a), -2 + 14 * sin(a));
        c.stroke();
      }
      break;
    case "cherry":
      for (const [px, py] of [
        [-9, 6],
        [6, 9],
        [0, -6],
      ]) {
        dot(px, py, 7, "#d6301f");
        dot(px - 2, py - 2, 2, "rgba(255,255,255,0.6)");
      }
      c.strokeStyle = "#3f7a22";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(0, -13);
      c.lineTo(0, -20);
      c.lineTo(-9, -2);
      c.moveTo(0, -20);
      c.lineTo(6, 2);
      c.stroke();
      break;
    case "tomato":
      dot(0, 4, 15, "#c8261a");
      dot(-5, -1, 4, "rgba(255,255,255,0.45)");
      c.fillStyle = "#3f7a22";
      for (let i = 0; i < 5; i++) {
        c.save();
        c.translate(0, -10);
        c.rotate((i / 5) * tau);
        c.beginPath();
        c.ellipse(0, -4, 2, 5, 0, 0, tau);
        c.fill();
        c.restore();
      }
      break;
    case "perilla":
      leaf(34, 14, "#4f7f3a", -0.35, 3);
      c.save();
      c.translate(10, 0);
      leaf(28, 12, "#6a3a6a", 0.4, 2);
      c.restore();
      break;
    case "basil":
      c.translate(0, 18);
      leaf(26, 11, "#3f8f2e", -0.6, 2);
      leaf(28, 12, "#4a9a34", 0.5, 2);
      leaf(20, 8, "#56a83c", 0, 1);
      break;
    case "plantain":
      c.translate(0, 20);
      leaf(40, 15, "#4b7a2e", 0, 2);
      leaf(30, 11, "#5b8a38", -0.9, 1);
      leaf(30, 11, "#5b8a38", 0.9, 1);
      break;
    case "purslane":
      c.strokeStyle = "#b0466a";
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(-18, 14);
      c.quadraticCurveTo(0, 2, 18, 10);
      c.moveTo(0, 7);
      c.quadraticCurveTo(-2, -8, 6, -16);
      c.stroke();
      for (const [px, py] of [
        [-12, 8],
        [-4, 4],
        [10, 6],
        [16, 4],
        [2, -6],
        [6, -14],
      ]) {
        c.fillStyle = "#5f8f3a";
        c.beginPath();
        c.ellipse(px, py - 3, 3, 5, 0.3, 0, tau);
        c.fill();
      }
      // The tire, across it.
      c.fillStyle = "rgba(60,55,50,0.25)";
      for (let i = -3; i <= 3; i++) c.fillRect(-22, i * 6 - 1, 44, 3);
      break;
    case "dandelion":
      c.strokeStyle = "#5a8a2a";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(0, 22);
      c.lineTo(1, 2);
      c.stroke();
      c.strokeStyle = "#8a8a8a";
      c.lineWidth = 1;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * tau;
        c.beginPath();
        c.moveTo(1, -4);
        c.lineTo(1 + 13 * cos(a), -4 + 13 * sin(a));
        c.stroke();
      }
      // Three that got away.
      for (const [px, py] of [
        [20, -16],
        [16, -24],
        [24, -6],
      ]) {
        c.beginPath();
        c.moveTo(px, py);
        c.lineTo(px - 3, py + 5);
        c.stroke();
      }
      break;
    case "mystery":
      c.fillStyle = "#6a5a8a";
      c.font = "bold 40px Georgia";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("?", 0, 2);
      break;
  }
  c.restore();
}

function stamp(c, x, y) {
  // The library's rubber stamp, a sprout in a ring, in violet ink.
  c.save();
  c.globalAlpha = 0.55;
  c.strokeStyle = "#6a3f8f";
  c.fillStyle = "#6a3f8f";
  c.lineWidth = 2;
  c.beginPath();
  c.arc(x, y, 13, 0, tau);
  c.stroke();
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(x, y + 8);
  c.lineTo(x, y - 2);
  c.stroke();
  for (const s of [-1, 1]) {
    c.beginPath();
    c.ellipse(x + s * 4, y - 3, 4, 2, s * 0.6, 0, tau);
    c.fill();
  }
  c.font = "bold 6px Arial";
  c.textAlign = "center";
  c.fillText("H.S.S.L.", x, y + 11);
  c.restore();
}

function envelopes() {
  PACKETS.forEach(([kind, words, who, paper, more, moreWho], i) => {
    canvas(`duetSeedEnv${i}`, 132, 184, (c, w, h) => {
      const kraft = paper === "kraft";
      c.fillStyle = kraft ? "#c9a46a" : "#ece5d3";
      c.fillRect(0, 0, w, h);
      // Fibres, and the doubled paper where the flap folds over behind.
      c.fillStyle = kraft ? "rgba(90,60,20,0.08)" : "rgba(120,110,90,0.06)";
      for (let k = 0; k < 40; k++)
        c.fillRect((k * 53) % w, (k * 37) % h, 6 + (k % 9), 1);
      c.fillStyle = "rgba(0,0,0,0.07)";
      c.fillRect(0, 0, w, 14);
      c.fillStyle = "rgba(0,0,0,0.12)";
      c.fillRect(0, 13, w, 1.5);
      stamp(c, w - 20, 32);
      const ink =
        who === "lou park" || who.includes("aged")
          ? "#3a3a3a"
          : who === "fern"
            ? "#1d3a5a"
            : "#1c1c22";
      const out = write(c, words, 8, 40, {
        who,
        px: words.length > 26 ? 15 : 18,
        width: w - 34,
        color: ink,
      });
      let y = out.bottom + 6;
      if (more) {
        const extra = write(c, more, 10, y + 18, {
          who: moreWho,
          px: 20,
          width: w - 16,
          color: "#c0262a",
          tool: "felt",
        });
        y = extra.bottom + 4;
      }
      sketch(c, kind, w / 2, min(150, max(y + 26, 108)));
      // The slot number, down where the tin lip hides it.
      c.fillStyle = "#6a3f8f";
      c.globalAlpha = 0.6;
      c.font = "bold 11px Arial";
      c.textAlign = "left";
      c.fillText("No. " + (i + 1), 8, h - 8);
      c.globalAlpha = 1;
    });
  });
}

// ---- The other paper and paint -------------------------------------------
function stencil(c, text, cx, y, px, ink, ground) {
  // Stencil letters: the counters and bowls are held on by little bridges.
  c.save();
  c.font = `bold ${px}px Arial`;
  c.textBaseline = "alphabetic";
  const space = px * 0.08;
  let total = 0;
  for (const ch of text) total += c.measureText(ch).width + space;
  let x = cx - (total - space) / 2;
  const cut = {
    S: 0.5,
    E: 0.34,
    D: 0.34,
    B: 0.34,
    R: 0.34,
    O: 0.5,
    G: 0.5,
    A: 0.5,
    P: 0.34,
  };
  for (const ch of text) {
    const wch = c.measureText(ch).width;
    // Overspray, then the letter.
    c.fillStyle = ink;
    c.globalAlpha = 0.18;
    for (const [dx, dy] of [
      [-1.5, 0],
      [1.5, 0.5],
      [0, -1.5],
      [0.5, 1.5],
    ])
      c.fillText(ch, x + dx, y + dy);
    c.globalAlpha = 0.92;
    c.fillText(ch, x, y);
    c.globalAlpha = 1;
    if (cut[ch] !== undefined) {
      c.fillStyle = ground;
      const bx = x + wch * cut[ch] - px * 0.03;
      if (ch === "A") c.fillRect(bx, y - px * 0.78, px * 0.06, px * 0.22);
      else {
        c.fillRect(bx, y - px * 0.76, px * 0.06, px * 0.2);
        c.fillRect(bx, y - px * 0.16, px * 0.06, px * 0.2);
        if (ch === "E" || ch === "B" || ch === "R" || ch === "P")
          c.fillRect(bx, y - px * 0.46, px * 0.06, px * 0.14);
      }
    }
    x += wch + space;
  }
  c.restore();
}

function paints() {
  envelopes();
  // The door, painted cream over the old municipal green.
  canvas(
    "duetSeedDoor",
    340,
    500,
    (c, w, h) => {
      const cream = "#dcd2b2";
      c.fillStyle = "#56705a";
      c.fillRect(0, 0, w, h);
      c.fillStyle = cream;
      c.beginPath();
      c.moveTo(6, 8);
      for (let x = 6; x <= w - 6; x += 14) c.lineTo(x, 6 + 3 * sin(x * 0.7));
      for (let y = 8; y <= h - 8; y += 14) c.lineTo(w - 6 + 2 * sin(y), y);
      for (let x = w - 6; x >= 6; x -= 14)
        c.lineTo(x, h - 6 - 3 * cos(x * 0.5));
      for (let y = h - 8; y >= 8; y -= 14) c.lineTo(6 + 2 * cos(y), y);
      c.closePath();
      c.fill();
      brush(c, w, h, "#ffffff", 0.08, 60, 3);
      brush(c, w, h, "#7a6a4a", 0.05, 40, 7);
      // The old DANGER, still there under one coat.
      c.save();
      c.globalAlpha = 0.07;
      c.fillStyle = "#8a2a1a";
      c.font = "bold 58px Arial";
      c.textAlign = "center";
      c.fillText("DANGER", w / 2, 78);
      c.font = "bold 26px Arial";
      c.fillText("220 VOLTS", w / 2, 108);
      c.restore();
      // Chips, showing green and rust.
      for (const [x, y, r] of [
        [22, 30, 7],
        [318, 474, 9],
        [300, 40, 5],
        [40, 460, 6],
        [180, 488, 4],
      ]) {
        c.fillStyle = "#56705a";
        c.beginPath();
        c.ellipse(x, y, r * 1.3, r, 0.4, 0, tau);
        c.fill();
        c.fillStyle = "rgba(122,74,44,0.8)";
        c.beginPath();
        c.ellipse(x + 1, y, r * 0.6, r * 0.45, 0.4, 0, tau);
        c.fill();
      }
      // A painted rule round the field.
      c.strokeStyle = "rgba(46,74,48,0.85)";
      c.lineWidth = 3;
      c.strokeRect(22, 22, w - 44, h - 44);
      stencil(c, "SEED", w / 2, 170, 78, "#2e4a30", cream);
      stencil(c, "LIBRARY", w / 2, 238, 54, "#2e4a30", cream);
      // A sprout, by hand.
      c.save();
      c.translate(w / 2, 372);
      c.fillStyle = "#6b4a2e";
      c.beginPath();
      c.ellipse(0, 18, 40, 9, 0, 0, tau);
      c.fill();
      c.strokeStyle = "#3f7a2e";
      c.lineWidth = 5;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(0, 14);
      c.quadraticCurveTo(-4, -10, 2, -34);
      c.stroke();
      c.fillStyle = "#4f8f36";
      for (const s of [-1, 1]) {
        c.save();
        c.translate(2, -30);
        c.rotate(s * 0.9);
        c.beginPath();
        c.ellipse(0, -14, 9, 16, 0, 0, tau);
        c.fill();
        c.strokeStyle = "rgba(30,60,20,0.6)";
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(0, -26);
        c.stroke();
        c.restore();
      }
      c.restore();
      stencil(c, "BORROW  GROW  RETURN", w / 2, 440, 19, "#2e4a30", cream);
      // Rust run down from the top screws.
      c.fillStyle = "rgba(122,74,44,0.35)";
      for (const x of [w - 30]) {
        c.fillRect(x - 2, 30, 4, 40);
        c.fillRect(x - 1, 70, 2, 26);
      }
    },
    false,
    90000,
  );

  // Fern's rules, on the inside of the door.
  canvas("duetSeedRules", 220, 170, (c, w, h) => {
    c.fillStyle = "#f1ebd9";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(60,100,160,0.25)";
    for (let y = 34; y < h; y += 20) c.fillRect(0, y, w, 1);
    c.fillStyle = "rgba(230,220,180,0.9)";
    c.fillRect(w / 2 - 26, 0, 52, 10);
    const ink = { who: "fern", color: "#1d3a5a" };
    write(c, "HUDSON ST. SEED LIBRARY", 10, 26, { ...ink, px: 17 });
    write(
      c,
      "Take a packet. Grow it.|In the fall bring back a few|seeds of what came up.|Sign the card. (Pencil's outside.)|— Fern, 4th fl., no. 46",
      12,
      50,
      { ...ink, px: 14, leading: 20 },
    );
  });

  // The library card pocket and the borrower's card in it.
  canvas("duetSeedPocket", 140, 90, (c, w, h) => {
    c.fillStyle = "#d9c08a";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(0,0,0,0.12)";
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(w / 2, 14);
    c.lineTo(w, 0);
    c.fill();
    c.fillStyle = "#5a3a1a";
    c.font = "bold 13px Georgia";
    c.textAlign = "center";
    c.fillText("PLEASE SIGN", w / 2, 42);
    c.font = "11px Georgia";
    c.fillText("for what you take", w / 2, 60);
    c.fillText("and what you bring", w / 2, 76);
  });
  canvas(
    "duetSeedCard",
    160,
    260,
    (c, w, h) => {
      c.fillStyle = "#efe4c4";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#b8322a";
      c.fillRect(0, 30, w, 1.5);
      c.fillStyle = "rgba(60,90,160,0.35)";
      for (let y = 54; y < h; y += 23) c.fillRect(0, y, w, 1);
      c.fillStyle = "rgba(184,50,42,0.5)";
      for (const x of [30, 78, 122]) c.fillRect(x, 31, 1, h);
      write(c, "BORROWER'S CARD", 6, 14, {
        typed: true,
        px: 11,
        color: "#2a2a2a",
      });
      write(c, "seed library, 47 roof", 6, 26, {
        typed: true,
        px: 8,
        color: "#555",
      });
      [
        ["OUT", 3],
        ["NAME", 33],
        ["SEED", 81],
        ["BACK", 125],
      ].forEach(([t, x]) =>
        write(c, t, x, 44, { typed: true, px: 8, color: "#b8322a" }),
      );
      BORROWERS.forEach(([out, name, seed, back, who], i) => {
        const y = 51 + 23 * (i + 1) - 6;
        const o = { who, px: 11, color: who === "bea" ? "#1d4fa0" : "#26262c" };
        write(c, out, 3, y, o);
        write(c, name, 33, y, o);
        write(c, seed, 81, y, o);
        if (back)
          write(c, back, 124, y, {
            ...o,
            color: back.includes("BEAN") ? "#c0262a" : o.color,
          });
      });
    },
    false,
    60000,
  );

  // Typed labels for the slot fronts.
  ROW_NAMES.forEach((name, i) =>
    canvas(`duetSeedRow${i}`, 124, 28, (c, w, h) => {
      c.fillStyle = "#f3eedf";
      c.fillRect(0, 0, w, h);
      write(c, name, 0, 19, {
        typed: true,
        px: name.length > 10 ? 11 : 15,
        width: w,
        align: "center",
        color: "#222",
      });
    }),
  );

  // Masking tape on the jar of returns.
  canvas("duetSeedTape", 120, 36, (c, w, h) => {
    c.fillStyle = "#e8dbb2";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(150,120,60,0.18)";
    c.fillRect(0, 0, 4, h);
    c.fillRect(w - 4, 0, 4, h);
    write(c, "RETURNS - thank you!", 4, 24, {
      who: "fern",
      px: 15,
      width: w - 8,
      align: "center",
      color: "#1d3a5a",
    });
  });

  // The mixed seed in the jar: stripes, beans, little black ones.
  canvas("duetSeedMix", 128, 64, (c, w, h) => {
    c.fillStyle = "#6a5236";
    c.fillRect(0, 0, w, h);
    for (let k = 0; k < 220; k++) {
      const x = (k * 73) % w,
        y = (k * 41 + (k >> 3) * 7) % h,
        a = k * 1.3,
        t = k % 6;
      c.save();
      c.translate(x, y);
      c.rotate(a);
      if (t === 0) {
        c.fillStyle = "#2a2622";
        c.beginPath();
        c.ellipse(0, 0, 4, 2, 0, 0, tau);
        c.fill();
        c.fillStyle = "#d8d2c4";
        c.fillRect(-3.5, -0.4, 7, 0.8);
      } else if (t === 1) {
        c.fillStyle = "#e9e0c8";
        c.beginPath();
        c.ellipse(0, 0, 3.5, 2.2, 0, 0, tau);
        c.fill();
      } else if (t === 2) {
        c.fillStyle = "#8a2e24";
        c.beginPath();
        c.ellipse(0, 0, 3.2, 2, 0, 0, tau);
        c.fill();
      } else if (t === 3) {
        c.fillStyle = "#111";
        c.fillRect(-1, -1, 2, 2);
      } else if (t === 4) {
        c.fillStyle = "#c4a060";
        c.fillRect(-2.5, -1, 5, 2);
      } else {
        c.fillStyle = "#e0c070";
        c.beginPath();
        c.arc(0, 0, 1.4, 0, tau);
        c.fill();
      }
      c.restore();
    }
  });

  // A note on the back wall of the floor of the box.
  canvas("duetSeedSow", 180, 64, (c, w, h) => {
    c.fillStyle = "#f1ebd9";
    c.fillRect(0, 0, w, h);
    write(
      c,
      "Sow after the last frost (Apr 15).|Save seed when the heads go brown.",
      8,
      24,
      {
        who: "fern",
        px: 13,
        leading: 20,
        color: "#1d3a5a",
      },
    );
  });

  // The top of the stack of blanks.
  canvas("duetSeedBlank", 100, 70, (c, w, h) => {
    c.fillStyle = "#ece5d3";
    c.fillRect(0, 0, w, h);
    stamp(c, w - 18, 20);
    write(c, "blanks,|for returns", 8, 32, {
      who: "fern",
      px: 14,
      leading: 18,
      color: "#1d3a5a",
    });
  });
}

// ---- Building -------------------------------------------------------------
function cabinet() {
  const zm = D / 2;
  // The back, sides, top and floor, in the old green, and the blue inside.
  add(
    "box",
    0,
    YM,
    0.0035,
    W - 0.002,
    H - 0.002,
    0.005,
    bodyDark,
    "white",
    0,
    0,
    0,
    "metal",
  );
  add("box", 0, YM, 0.0065, WIN - 0.002, H - 2 * T8 - 0.002, 0.001, inside);
  for (const s of [-1, 1]) {
    add(
      "box",
      s * (W / 2 - T8 / 2),
      YM,
      zm,
      T8,
      H,
      D,
      body,
      "white",
      0,
      0,
      0,
      "metal",
    );
    add(
      "box",
      s * (WIN / 2 - 0.0005),
      YM,
      zm,
      0.001,
      H - 2 * T8,
      D - 0.008,
      inside,
    );
  }
  for (const [y, s] of [
    [Y1 - T8 / 2, -1],
    [Y0 + T8 / 2, 1],
  ]) {
    add("box", 0, y, zm, W, T8, D, body, "white", 0, 0, 0, "metal");
    add("box", 0, y + s * (T8 / 2 + 0.0005), zm, WIN, 0.001, D - 0.008, inside);
  }
  // Drip hood over the top and a sill under the floor.
  add(
    "box",
    0,
    Y1 + 0.005,
    0.057,
    W + 0.02,
    0.01,
    0.114,
    body,
    "white",
    0,
    0,
    0,
    "metal",
  );
  add(
    "box",
    0,
    Y0 - 0.004,
    zm + 0.004,
    W + 0.01,
    0.008,
    D + 0.008,
    body,
    "white",
    0,
    0,
    0,
    "metal",
  );
  // Mounting ears at the corners, each with a bolt into the brick.
  for (const sx of [-1, 1])
    for (const y of [Y1 - 0.03, Y0 + 0.03]) {
      add(
        "box",
        sx * (W / 2 + 0.014),
        y,
        0.003,
        0.028,
        0.026,
        0.004,
        body,
        "white",
        0,
        0,
        0,
        "metal",
      );
      add(
        "pole",
        sx * (W / 2 + 0.016),
        y,
        0.007,
        0.01,
        0.006,
        0.01,
        rust,
        "white",
        pi / 2,
        0,
        0,
        "metal",
      );
    }
  // The old feed, cut and capped: a stub of conduit up into an elbow.
  add(
    "pole",
    0.1,
    Y1 + 0.05,
    0.05,
    0.022,
    0.09,
    0.022,
    body,
    "white",
    0,
    0,
    0,
    "metal",
  );
  add(
    "pole",
    0.1,
    Y1 + 0.009,
    0.05,
    0.032,
    0.012,
    0.032,
    bodyDark,
    "white",
    0,
    0,
    0,
    "metal",
  );
  add(
    "ball",
    0.1,
    Y1 + 0.095,
    0.05,
    0.024,
    0.024,
    0.024,
    body,
    "white",
    0,
    0,
    0,
    "metal",
  );
  line(0.1, Y1 + 0.095, 0.05, 0.1, Y1 + 0.095, 0.0, 0.011, body);
  add(
    "pole",
    0.1,
    Y1 + 0.095,
    0.004,
    0.03,
    0.008,
    0.03,
    bodyDark,
    "white",
    pi / 2,
    0,
    0,
    "metal",
  );

  // The three tin slots, with a typed label in a brass frame on each lip.
  ROWS.forEach((ys, r) => {
    add(
      "box",
      0,
      ys - 0.002,
      0.048,
      WIN,
      0.004,
      0.084,
      tin,
      "white",
      0,
      0,
      0,
      "metal",
    );
    add(
      "box",
      0,
      ys + 0.012,
      0.088,
      WIN,
      0.028,
      0.003,
      tin,
      "white",
      0,
      0,
      0,
      "metal",
    );
    add(
      "box",
      0,
      ys + 0.013,
      0.0902,
      0.07,
      0.019,
      0.0012,
      brass,
      "white",
      0,
      0,
      0,
      "metal",
    );
    plane(
      0,
      ys + 0.013,
      0.091,
      0.062,
      0.014,
      0xffffff,
      `duetSeedRow${r}`,
      0,
      0,
      0,
      "label",
    );
    for (let k = 1; k < 4; k++)
      add(
        "box",
        -WIN / 2 + k * SLOT,
        ys + 0.03,
        0.048,
        0.0015,
        0.06,
        0.08,
        tin,
        "white",
        0,
        0,
        0,
        "metal",
      );
    for (let k = 0; k < 4; k++)
      packet(r * 4 + k, -WIN / 2 + (k + 0.5) * SLOT, ys, r * 4 + k);
  });

  // The floor of the box: the jar of returns, the stack of blanks, a few
  // seeds that got away, and the note on the back wall.
  const fy = Y0 + T8;
  jar(0.075, fy, 0.05);
  for (let k = 0; k < 4; k++)
    add(
      "box",
      -0.075 + 0.002 * k,
      fy + 0.001 + 0.0012 * k,
      0.05 + 0.001 * k,
      0.09,
      0.0011,
      0.064,
      0xebe4d2,
      "white",
      0,
      0.04 * k - 0.05,
      0,
    );
  plane(
    -0.069,
    fy + 0.0062,
    0.053,
    0.06,
    0.042,
    0xffffff,
    "duetSeedBlank",
    0.0,
    -pi / 2,
    0,
    "label",
  );
  plane(
    -0.01,
    fy + 0.07,
    0.0078,
    0.108,
    0.038,
    0xffffff,
    "duetSeedSow",
    0,
    0,
    0.02,
    "label",
  );
  for (const [x, z, col, w, d] of [
    [0.012, 0.074, 0x2a2622, 0.009, 0.004],
    [0.022, 0.082, 0xe9e0c8, 0.008, 0.005],
    [-0.012, 0.086, 0x8a2e24, 0.008, 0.005],
    [0.03, 0.07, 0x111111, 0.002, 0.002],
  ])
    add("ball", x, fy + 0.0015, z, w, 0.003, d, col, "white", 0, x * 40, 0);
}

function packet(i, x, ys, n) {
  // Each slot holds the written packet in front and two more behind it.
  group(
    x,
    ys + 0.002,
    ENV.z,
    0,
    () => {
      const behind = [0xc29a62, 0xebe4d2, 0xd8dccf];
      for (const [k, dz, dy] of [
        [0, -0.014, 0.008],
        [1, -0.007, 0.004],
      ])
        add(
          "box",
          0.002 * (k ? -1 : 1),
          ENV.h / 2 + dy,
          dz - 0.001,
          ENV.w - 0.002,
          ENV.h,
          0.0018,
          behind[(n + k) % 3],
        );
      add(
        "box",
        0,
        ENV.h / 2,
        -0.001,
        ENV.w,
        ENV.h,
        0.0018,
        PACKETS[i][3] === "kraft" ? 0xc9a46a : 0xece5d3,
      );
      plane(
        0,
        ENV.h / 2,
        0.0005,
        ENV.w,
        ENV.h,
        0xffffff,
        `duetSeedEnv${i}`,
        0,
        0,
        0,
        "label",
      );
    },
    1,
    ENV.lean + ((n * 37) % 5) * 0.012,
  );
}

function jar(x, y, z) {
  const r = 0.028,
    h = 0.072;
  add(
    "pole",
    x,
    y + h / 2,
    z,
    2 * r,
    h,
    2 * r,
    0xdfeee6,
    "white",
    0,
    0,
    0,
    "glass",
  );
  add(
    "pole",
    x,
    y + 0.023,
    z,
    2 * r - 0.004,
    0.044,
    2 * r - 0.004,
    0xffffff,
    "duetSeedMix",
    0,
    1.1,
    0,
  );
  // A heap on top of the seed.
  for (let k = 0; k < 6; k++) {
    const a = k * 2.3;
    add(
      "ball",
      x + 0.012 * cos(a),
      y + 0.046,
      z + 0.012 * sin(a),
      0.008,
      0.004,
      0.005,
      [0x2a2622, 0xe9e0c8, 0x8a2e24][k % 3],
      "white",
      0,
      a,
      0,
    );
  }
  add(
    "pole",
    x,
    y + h + 0.005,
    z,
    2 * r + 0.003,
    0.01,
    2 * r + 0.003,
    0xb8a050,
    "white",
    0,
    0,
    0,
    "metal",
  );
  add(
    "pole",
    x,
    y + h - 0.002,
    z,
    2 * r + 0.001,
    0.006,
    2 * r + 0.001,
    0xd3d6cc,
    "white",
    0,
    0,
    0,
    "glass",
  );
  plane(
    x,
    y + 0.04,
    z + r + 0.0008,
    0.042,
    0.0126,
    0xffffff,
    "duetSeedTape",
    0,
    0,
    0,
    "label",
  );
}

function door() {
  // Built where it stands shut; the rig turns it about the hinge.
  const { t, z } = DOOR;
  const cx = HINGE + W / 2;
  add("box", cx, YM, z, W, H, t, body, "white", 0, 0, 0, "metal");
  plane(
    cx,
    YM,
    z + t / 2 + 0.0006,
    W - 0.004,
    H - 0.004,
    0xffffff,
    "duetSeedDoor",
    0,
    0,
    0,
    "metal",
  );
  // The turn latch on the free edge, and two screws.
  add(
    "pole",
    HINGE + W - 0.026,
    YM,
    z + t / 2 + 0.004,
    0.016,
    0.008,
    0.016,
    0x2e3a30,
    "white",
    pi / 2,
    0,
    0,
    "metal",
  );
  add(
    "box",
    HINGE + W - 0.026,
    YM,
    z + t / 2 + 0.009,
    0.006,
    0.026,
    0.006,
    0x2e3a30,
    "white",
    0,
    0,
    0.2,
    "metal",
  );
  for (const y of [H / 2 - 0.03, -H / 2 + 0.03])
    add(
      "pole",
      HINGE + W - 0.03,
      YM + y,
      z + t / 2 + 0.0015,
      0.008,
      0.003,
      0.008,
      rust,
      "white",
      pi / 2,
      0,
      0,
      "metal",
    );
  // Knuckles of the hinge.
  for (const y of [H / 2 - 0.05, -H / 2 + 0.05])
    add(
      "pole",
      HINGE - 0.001,
      YM + y,
      z,
      0.008,
      0.045,
      0.008,
      bodyDark,
      "white",
      0,
      0,
      0,
      "metal",
    );
  // Inside: the blue, Fern's rules, the card pocket and the card in it.
  const zi = z - t / 2;
  plane(cx, YM, zi - 0.0005, W - 0.01, H - 0.01, inside, "white", pi);
  plane(
    cx + 0.02,
    YM + 0.15,
    zi - 0.0012,
    0.15,
    0.116,
    0xffffff,
    "duetSeedRules",
    pi,
    0,
    -0.03,
    "label",
  );
  // Seen from inside, the hinge is on the right, so the card goes to the
  // left of centre to be read with the door open.
  const px = cx + 0.06,
    py = YM - 0.1;
  plane(
    px,
    py + 0.04,
    zi - 0.0014,
    0.08,
    0.13,
    0xffffff,
    "duetSeedCard",
    pi,
    0,
    0,
    "label",
  );
  plane(
    px,
    py - 0.004,
    zi - 0.0024,
    0.094,
    0.06,
    0xffffff,
    "duetSeedPocket",
    pi,
    0,
    0,
    "label",
  );
}

// The pencil on its string, outside the right-hand side.
function pencil() {
  const { x, y, z, string, pencil: len } = EYE;
  const top = y - string;
  line(x, y - 0.004, z, x + 0.0042, top - 0.012, z, 0.0008, 0xe6dcc0);
  add("pole", x, top - len / 2, z, 0.0075, len - 0.016, 0.0075, 0xe8b820);
  add(
    "pole",
    x,
    top - 0.004,
    z,
    0.0077,
    0.008,
    0.0077,
    0xb0a080,
    "white",
    0,
    0,
    0,
    "metal",
  );
  add("pole", x, top + 0.003, z, 0.0072, 0.007, 0.0072, 0xe39a9a);
  add(
    "cap",
    x,
    top - len + 0.004,
    z,
    0.0075,
    0.012,
    0.0075,
    0xe8cc9a,
    "white",
    pi,
    0,
    0,
  );
  add("pole", x, top - len - 0.002, z, 0.0022, 0.003, 0.0022, 0x333333);
  // The knot round it.
  add("ball", x, top - 0.012, z, 0.009, 0.003, 0.009, 0xe6dcc0);
}

const ease = (u) => {
  u = min(1, max(0, u));
  return u * u * (3 - 2 * u);
};

function swing(open) {
  if (state.open === open) return;
  state.open = open;
  state.start = null;
  if (doorRig) doorRig.asleep = false;
}

const NOTE =
  "SEED LIBRARY. Tin slots of seed envelopes from all over the block: Lou's marigolds, Ed's tomato (the one that made it), Mrs Park's perilla, Anthony's plantain (STEP OVER IT), and a mystery from Sol's pocket that Bea says is a bean. Take a packet, grow it, bring back seed in the fall.";
const CARD =
  "BORROWER'S CARD. 4/9 Miss Alma, sunflower, back 10/3. 4/9 Anthony, plantain: LOTS. 3/30 E. Vega, tomato, back 10/14. 4/22 Park, perilla, back 10/5 with extra. 5/1 Bea, mystery: a BEAN! 5/6 L. Byrne, marigold, back 9/30. 6/2 Jules, basil. 10/11 Lou P., dandelion: blew it. 10/20 Sol B., morning glory.";

export function seedLibrary() {
  paints();
  const tilt = new T.Matrix4();
  group(ROOF.x, ROOF.y, ROOF.z, ROOF.yaw, () =>
    group(CX, 0, FACE, 0, () => {
      cabinet();
      // Screw eye for the pencil string.
      line(
        W / 2,
        EYE.y + 0.004,
        EYE.z,
        EYE.x - 0.004,
        EYE.y + 0.004,
        EYE.z,
        0.0012,
        0x8a8a80,
      );
      ring(EYE.x, EYE.y, EYE.z, 0.004, 0.0012, 0x8a8a80);
      animateParts(
        EYE.x,
        EYE.y,
        EYE.z,
        (m, time) => {
          const ax = 0.05 * sin(0.9 * time) + 0.02 * sin(2.3 * time + 1),
            az = 0.015 + 0.015 * sin(0.7 * time + 2);
          m.makeRotationX(ax).multiply(tilt.makeRotationZ(az));
          return false;
        },
        pencil,
        7,
      );
      doorRig = animateParts(
        HINGE,
        YM,
        DOOR.z,
        (m, time) => {
          if (state.start === null) {
            state.start = time;
            state.from = state.angle;
          }
          const target = state.open ? DOOR.open : 0;
          const u = ease((time - state.start) / 0.5);
          state.angle = state.from + (target - state.from) * u;
          m.makeRotationY(-state.angle);
          return u >= 1;
        },
        door,
        8,
      );
      touch(
        0,
        YM,
        DOOR.z + 0.01,
        0.12,
        1.0,
        () =>
          state.open ? "Close the seed library" : "Open the painted cabinet",
        (audio, notify) => {
          audio?.toy?.(
            "crank",
            [
              [40, 0.3],
              [43, 0.5],
            ],
            0.12,
          );
          swing(!state.open);
          if (state.open && !state.seen) {
            state.seen = true;
            notify?.(NOTE, 9000);
            worked.listen?.("egg", {
              id: "seed-library",
              name: "Seed Library",
              line: "Opened the little painted cabinet on the stair house on 47's roof: Fern's seed library, envelopes from all over the block in tin slots, a borrower's card and a jar of returns.",
            });
          }
        },
      );
      // The card, where it stands with the door open.
      const a = -DOOR.open,
        lx = W / 2 + 0.06,
        lz = -DOOR.t / 2 - 0.003;
      touch(
        HINGE + lx * cos(a) + lz * sin(a),
        YM - 0.06,
        DOOR.z - lx * sin(a) + lz * cos(a),
        0.05,
        1.0,
        () => "Read the borrower's card",
        (audio, notify) => notify?.(CARD, 10000),
        () => state.open && state.angle > DOOR.open - 0.2,
      );
    }),
  );
  if (typeof window !== "undefined")
    window.__duetSeedLibrary = {
      open: () => swing(true),
      close: () => swing(false),
      state: () => ({ ...state }),
    };
}
