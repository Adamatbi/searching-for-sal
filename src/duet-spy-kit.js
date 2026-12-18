// Agent B's dead drop. On the third-floor landing of the fire escape at 47
// (The Ferrara), outside Bea's window, stands a herb box: rosemary that has
// gone woody, a mound of thyme and a sage gone silver, with popsicle-stick
// labels in Bea's felt-tip ("THYME" has a little clock drawn on it; she
// tells jokes, docs/people/bea.md). Uncle Otis knocked it together in
// February out of boatyard offcuts from Red Hook (docs/people/otis.md: the
// bench at the window, a niece who "has an interest in the correspondence"),
// and Bea drew up the specification. It looks like three boards high. It is
// two boards and a drawer: the soil sits in a tray on a false floor, and
// the bottom board is a drawer front on little runners, the way a chart
// drawer is fitted in a wheelhouse. The pull is the knot hole.
//
// Hook a finger in the knot (F) and the drawer slides out. In it is a cigar
// box with the lid gone, lined with a scrap of red felt, and laid out in it
// like a jeweller's tray: a magnifying glass, a moustache cut from brown felt
// and glued to an index card (DISGUISE, for emergencies), a notebook with
// TOP SECRET on the cover and a code wheel cut from a cereal box, a plastic
// decoder ring with its dial set to B, a pencil stub with the end chewed,
// and a folded sheet of ruled paper that is blank on both sides.
//
// It is not blank. Bea writes her messages in lemon juice with a matchstick
// (Vera told her about it, from the harbour in the war), and lemon juice
// comes up brown when it is warmed. Press the note flat to the upper pane of
// Bea's window (F again): the pane faces west across Hudson Street and has
// had the afternoon sun on it all day, and after dark the steam riser under
// the sill keeps it warm. The writing comes up over a couple of seconds,
// pale straw first and then brown, and stays: a report on the racer that
// comes home over the avenue to the loft on 46 (duet-pigeon-coop.js), and a
// tip about the foot of the lamp outside 50 (duet-firefly-spare.js). F once
// more and the note folds up, goes back in the tray and the drawer shuts.
//
// Where. 47 Hudson is facade id 3, built by block.js under
// group(15.35, 0, 2, -pi / 2): local x along the front, +z out towards the
// street, so local (x, z) is world (15.35 - z, 2 + x). facades.js platform()
// gives its third-floor landing (j 2) at y = floors[2] + 0.24 = 7.49, with
// the bar grating's top at 7.544, bars every 0.096 running along z, an edge
// beam whose top flange stands to 7.564 out to z 0.368, and end rails at
// x +-2.678. On this floor the stair up leaves from the -x end and the one
// from below arrives there too, so the +x end is open overhead. Bea's window
// is the bay at x 1.282 (addresses.js, half-width 0.635; its stone sill with
// the drip lip runs out to x 2.14 and z 0.373, top 7.683). The box stands
// on the pier between that window and the end rail, x 2.17 to 2.61 and
// z 0.38 to 0.60, on two cleats laid across the bars: world x 14.75 to
// 14.97, z 4.17 to 4.61, centre (14.86, 7.544, 4.39). The window glass is
// the plane z 0 (sashes.js apartmentWindows), its upper pane y 8.76 to 9.74;
// the note is pressed on it at local (1.50, 8.95), world (15.346, 8.95, 3.50).
import * as T from "three";
import {
  add,
  line,
  plane,
  group,
  ring,
  canvas,
  shapes,
  animateParts,
  pi,
} from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { write } from "./handwriting.js";

const { sin, cos, min, max, PI } = Math;
const tau = 2 * PI;

// The box's own frame, in 47's facade frame: origin on the grating under
// the middle of the box, axes as the facade's.
const BOX = { x: 2.39, y: 7.544, z: 0.49 };
const L = 0.44, // along the front
  D = 0.22, // front to back
  T_ = 0.018, // board
  FOOT = 0.025, // cleats
  TOP = 0.265, // top of the walls
  SLOT = { y0: 0.037, y1: 0.107 }, // the drawer opening
  SOIL = 0.224;
const SLIDE = 0.185;
// The tray (a cigar box without its lid), in the drawer.
const FLOOR = 0.0475;
// The folded note's place in the tray, and where it goes on the glass:
// facade (1.50, 8.95, 0.004), in the box's frame.
const NOTE = { x: 0.087, y: FLOOR + 0.0016, z: 0.041 };
const PANE = { x: 1.5 - BOX.x, y: 8.95 - BOX.y, z: 0.004 - BOX.z };
const SHEET = { w: 0.14, h: 0.11 };

const cedar = 0x8c7a64,
  cedarDark = 0x6e5f4d,
  soil = 0x2f241b,
  paper = 0xf1e9d3,
  cigar = 0x9a5a34,
  felt = 0x8e2420,
  brown = 0x5b3a22;

const ease = (u) => {
  const k = min(1, max(0, u));
  return k * k * (3 - 2 * k);
};

// ---------------------------------------------------------------- drawings

function grain(c, x, y, w, h, seed, tone) {
  let s = seed;
  const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  c.fillStyle = tone;
  c.fillRect(x, y, w, h);
  // Weathered to silver at the top edge, where the rain sits.
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, "rgba(205,200,188,0.28)");
  g.addColorStop(0.5, "rgba(205,200,188,0.05)");
  g.addColorStop(1, "rgba(40,30,20,0.12)");
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
  for (let i = 0; i < 22; i++) {
    const yy = y + r() * h,
      a = 0.12 + 0.22 * r();
    c.strokeStyle = `rgba(${r() < 0.5 ? "60,44,30" : "190,170,140"},${a})`;
    c.lineWidth = 0.6 + r() * 1.4;
    c.beginPath();
    c.moveTo(x, yy);
    for (let k = 1; k <= 8; k++)
      c.lineTo(x + (w * k) / 8, yy + (r() - 0.5) * h * 0.08);
    c.stroke();
  }
}
// Boards one above another, with dark joints and a galvanized nail at each
// end of each board.
function boards(c, w, h, n, seed, tones) {
  for (let i = 0; i < n; i++) {
    const y = (i * h) / n;
    grain(c, 0, y, w, h / n, seed + i * 31, tones[i % tones.length]);
    c.fillStyle = "rgba(25,18,12,0.75)";
    c.fillRect(0, y, w, 2);
    for (const x of [10, w - 10]) {
      c.fillStyle = "#8d8a84";
      c.beginPath();
      c.arc(x, y + h / n / 2, 2.6, 0, tau);
      c.fill();
      c.fillStyle = "rgba(110,60,30,0.35)";
      c.fillRect(x - 1, y + h / n / 2 + 2, 2, 7);
    }
  }
}

function paints() {
  canvas("duetSpyBoards3", 256, 140, (c, w, h) =>
    boards(c, w, h, 3, 11, ["#8f7c66", "#86735d", "#937f68"]),
  );
  canvas("duetSpyBoards2", 256, 92, (c, w, h) =>
    boards(c, w, h, 2, 47, ["#8f7c66", "#86735d"]),
  );
  // The bottom board, which is the drawer. Its knot has fallen out and left
  // a hole, rubbed pale round the rim by a small finger.
  canvas("duetSpyDrawer", 256, 44, (c, w, h) => {
    boards(c, w, h, 1, 93, ["#937f68"]);
    const kx = w * 0.8,
      ky = h * 0.5;
    c.strokeStyle = "rgba(70,48,30,0.55)";
    for (let i = 1; i < 6; i++) {
      c.lineWidth = 1;
      c.beginPath();
      c.ellipse(kx, ky, 6 + i * 5, 4 + i * 2.6, 0, 0, tau);
      c.stroke();
    }
    const g = c.createRadialGradient(kx, ky, 4, kx, ky, 16);
    g.addColorStop(0, "rgba(214,196,168,0.7)");
    g.addColorStop(1, "rgba(214,196,168,0)");
    c.fillStyle = g;
    c.fillRect(kx - 20, ky - 20, 40, 40);
  });

  // The notebook cover, in Bea's felt-tip.
  canvas("duetSpyCover", 140, 200, (c, w, h) => {
    c.fillStyle = "#3d5a7a";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#e9e2cf";
    c.fillRect(14, 28, w - 28, 92);
    c.strokeStyle = "rgba(20,20,30,0.5)";
    c.lineWidth = 1.5;
    c.strokeRect(14, 28, w - 28, 92);
    write(c, "TOP", 32, 62, { who: "bea", px: 26, color: "#b3211b" });
    write(c, "SECRET", 22, 96, { who: "bea", px: 26, color: "#b3211b" });
    write(c, "Agent B", 30, 150, { who: "bea", px: 18, color: "#f1ead8" });
    write(c, "KEEP OUT", 26, 180, { who: "bea", px: 15, color: "#f1ead8" });
  });
  // The code wheel: two cardboard discs, the alphabet round each.
  const wheel = (name, letters, r, ground, ink, shift) =>
    canvas(name, 160, 160, (c, w, h) => {
      c.clearRect(0, 0, w, h);
      c.fillStyle = ground;
      c.beginPath();
      c.arc(w / 2, h / 2, w / 2 - 1, 0, tau);
      c.fill();
      c.strokeStyle = "rgba(40,30,20,0.6)";
      c.lineWidth = 1.2;
      c.beginPath();
      c.arc(w / 2, h / 2, r - 13, 0, tau);
      c.stroke();
      c.fillStyle = ink;
      c.font = "bold 11px Arial, sans-serif";
      c.textAlign = "center";
      c.textBaseline = "middle";
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * tau + shift;
        c.save();
        c.translate(w / 2 + sin(a) * (r - 6), h / 2 - cos(a) * (r - 6));
        c.rotate(a);
        c.fillText(letters[i], 0, 0);
        c.restore();
      }
    });
  const abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  wheel("duetSpyWheelOut", abc, 79, "#d8c19a", "#2b3d63", 0);
  wheel("duetSpyWheelIn", abc, 55, "#f0e7d2", "#a3241d", (3 / 26) * tau);

  // The disguise.
  canvas("duetSpyCard", 200, 130, (c, w, h) => {
    c.fillStyle = "#f6f1e2";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(200,80,80,0.6)";
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(0, 26);
    c.lineTo(w, 26);
    c.stroke();
    c.strokeStyle = "rgba(90,130,190,0.35)";
    for (let y = 44; y < h; y += 17) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
    }
    write(c, "DISGUISE", 44, 20, { who: "bea", px: 20, color: "#2b2b2b" });
    // The moustache itself, cut from brown felt: two curled lobes.
    c.fillStyle = "#4a2e1c";
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(w / 2, 70);
      c.bezierCurveTo(
        w / 2 + s * 20,
        52,
        w / 2 + s * 52,
        58,
        w / 2 + s * 66,
        72,
      );
      c.bezierCurveTo(
        w / 2 + s * 72,
        78,
        w / 2 + s * 70,
        64,
        w / 2 + s * 62,
        66,
      );
      c.bezierCurveTo(w / 2 + s * 46, 80, w / 2 + s * 20, 84, w / 2, 76);
      c.fill();
    }
    write(c, "for emergencies", 52, 116, {
      who: "bea",
      px: 14,
      color: "#2b2b2b",
    });
  });
  // The cigar box's end label: a gull over a wave, no maker's name left on
  // it, only the count.
  canvas("duetSpyLabel", 220, 40, (c, w, h) => {
    c.fillStyle = "#e9d9a8";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#a07a2a";
    c.lineWidth = 2;
    c.strokeRect(3, 3, w - 6, h - 6);
    c.strokeStyle = "#2c4a6b";
    c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(28, 22);
    c.quadraticCurveTo(36, 12, 44, 20);
    c.quadraticCurveTo(52, 12, 60, 22);
    c.stroke();
    c.beginPath();
    c.moveTo(14, 32);
    for (let x = 14; x < 74; x += 10) c.quadraticCurveTo(x + 5, 26, x + 10, 32);
    c.stroke();
    c.fillStyle = "#7a2a1c";
    c.font = "bold 15px Georgia, serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("No. 25 · HAND MADE", 146, 21);
  });
  // Popsicle-stick plant labels.
  const stick = (name, text, extra) =>
    canvas(name, 40, 200, (c, w, h) => {
      c.fillStyle = "#e2cfa4";
      c.fillRect(0, 0, w, h);
      c.save();
      c.translate(w / 2 + 6, h - 14);
      c.rotate(-pi / 2);
      write(c, text, 0, 0, { who: "bea", px: 19, color: "#1f5a2c" });
      c.restore();
      extra?.(c, w, h);
    });
  stick("duetSpyStick1", "ROSEMARY");
  stick("duetSpyStick2", "THYME", (c, w) => {
    // A clock, because she thinks it's funny.
    c.strokeStyle = "#1f5a2c";
    c.lineWidth = 1.6;
    c.beginPath();
    c.arc(w / 2, 34, 10, 0, tau);
    c.stroke();
    c.beginPath();
    c.moveTo(w / 2, 34);
    c.lineTo(w / 2, 27);
    c.moveTo(w / 2, 34);
    c.lineTo(w / 2 + 5, 36);
    c.stroke();
  });
  stick("duetSpyStick3", "SAGE");
}

// The note. Drawn live: the lemon-juice writing comes up as it warms.
const NW = 600,
  NH = 470;
const MESSAGE =
  "TOP SECRET|To the agent who finds this:|The racer at the loft on 46|is a DOUBLE AGENT. He goes|over the avenue every day. WHERE???|Lamp post outside 50:|look at its feet.|Eat this note.   — B.";
let inkLayer = null,
  tintLayer = null;
function notePaper(c) {
  c.fillStyle = "#f2ead4";
  c.fillRect(0, 0, NW, NH);
  // Torn out of a ruled pad: blue rules, a red margin, a ragged top.
  c.strokeStyle = "rgba(90,130,190,0.32)";
  c.lineWidth = 2;
  for (let y = 78; y < NH; y += 48) {
    c.beginPath();
    c.moveTo(0, y + 8);
    c.lineTo(NW, y + 8);
    c.stroke();
  }
  c.strokeStyle = "rgba(205,80,80,0.4)";
  c.beginPath();
  c.moveTo(46, 0);
  c.lineTo(46, NH);
  c.stroke();
  c.fillStyle = "rgba(70,60,40,0.22)";
  for (let x = 0; x < NW; x += 9) c.fillRect(x, 0, 9, 3 + ((x * 7) % 5));
  // Where it was folded in four.
  c.fillStyle = "rgba(120,105,80,0.16)";
  c.fillRect(NW / 2 - 2, 0, 4, NH);
  c.fillRect(0, NH / 2 - 2, NW, 4);
  c.fillStyle = "rgba(255,255,255,0.35)";
  c.fillRect(NW / 2 + 2, 0, 2, NH);
  c.fillRect(0, NH / 2 + 2, NW, 2);
}
function noteInk(c, k) {
  if (k <= 0) return;
  const cw = c.canvas.width,
    ch = c.canvas.height;
  if (!inkLayer || inkLayer.width !== cw) {
    inkLayer = document.createElement("canvas");
    inkLayer.width = cw;
    inkLayer.height = ch;
    const x = inkLayer.getContext("2d");
    x.setTransform(cw / NW, 0, 0, ch / NH, 0, 0);
    write(x, MESSAGE, 62, 62, {
      who: "bea",
      px: 36,
      leading: 49,
      color: "#6e3d16",
    });
    tintLayer = document.createElement("canvas");
    tintLayer.width = cw;
    tintLayer.height = ch;
  }
  // Straw first, then brown: the ink layer, washed pale while it is young.
  const t = tintLayer.getContext("2d");
  t.setTransform(1, 0, 0, 1, 0, 0);
  t.globalCompositeOperation = "copy";
  t.drawImage(inkLayer, 0, 0);
  t.globalCompositeOperation = "source-atop";
  t.fillStyle = `rgba(214,182,112,${0.85 * (1 - k)})`;
  t.fillRect(0, 0, cw, ch);
  t.globalCompositeOperation = "source-over";
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  // The paper toasts a little where it was warmest.
  const g = c.createRadialGradient(
    cw * 0.5,
    ch * 0.5,
    10,
    cw * 0.5,
    ch * 0.5,
    cw * 0.6,
  );
  g.addColorStop(0, `rgba(205,150,80,${0.16 * k})`);
  g.addColorStop(1, "rgba(205,150,80,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, cw, ch);
  c.globalAlpha = ease(k * 1.25);
  c.drawImage(tintLayer, 0, 0);
  c.restore();
}

// ---------------------------------------------------------------- the box

function herbs() {
  // Rosemary: woody stems with sprays of dark needles.
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * tau + 0.4,
      bx = -0.135 + 0.025 * cos(a),
      bz = -0.01 + 0.03 * sin(a),
      lean = 0.18 + 0.1 * ((i * 7) % 3),
      hgt = 0.12 + 0.012 * ((i * 5) % 4);
    const tx = bx + sin(a) * lean * hgt,
      tz = bz + cos(a) * lean * hgt * 0.6;
    line(bx, SOIL, bz, tx, SOIL + hgt, tz, 0.0028, 0x6a5a44);
    for (let k = 1; k <= 5; k++) {
      const u = 0.2 + k * 0.16;
      add(
        "ball",
        bx + (tx - bx) * u,
        SOIL + hgt * u,
        bz + (tz - bz) * u,
        0.016,
        0.034,
        0.016,
        k % 2 ? 0x3f5a45 : 0x4b6650,
        "white",
        0.3 * sin(i + k),
        a + k,
        0.25 * cos(i * 3 + k),
      );
    }
  }
  // Thyme: a low grey-green mound, a few stalks gone to seed.
  for (let i = 0; i < 18; i++) {
    const a = i * 2.4,
      r = 0.045 * Math.sqrt((i + 0.5) / 18);
    add(
      "ball",
      0.0 + r * cos(a),
      SOIL + 0.012 + 0.012 * (1 - r / 0.045),
      -0.005 + r * sin(a) * 0.9,
      0.032,
      0.024,
      0.032,
      i % 3 ? 0x6a7b5a : 0x7d8a68,
    );
  }
  // Sage: soft silver leaves on short stems.
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * tau,
      x = 0.13 + 0.028 * cos(a),
      z = -0.01 + 0.03 * sin(a),
      h = 0.035 + 0.012 * (i % 3);
    line(0.13, SOIL, -0.01, x, SOIL + h, z, 0.002, 0x7d8670);
    add(
      "ball",
      x + 0.012 * cos(a),
      SOIL + h + 0.006,
      z + 0.012 * sin(a),
      0.026,
      0.007,
      0.05,
      i % 2 ? 0x95a089 : 0x8a9680,
      "white",
      -0.35,
      -a + pi / 2,
      0,
    );
  }
  // The labels, stuck in at the front, leaning a little.
  [-0.135, 0.0, 0.13].forEach((x, i) =>
    plane(
      x + 0.035,
      SOIL + 0.028,
      0.07,
      0.014,
      0.07,
      0xffffff,
      "duetSpyStick" + (i + 1),
      0.05 * (i - 1),
      -0.4,
      0.06 * (1 - i),
      "label",
    ),
  );
}

function planter() {
  // Cleats across the bars.
  for (const s of [-1, 1])
    add(
      "box",
      0,
      FOOT / 2,
      s * 0.085,
      L + 0.02,
      FOOT,
      0.04,
      cedarDark,
      "duetSpyBoards2",
    );
  const mid = (FOOT + TOP) / 2,
    tall = TOP - FOOT;
  // Bottom board, under the drawer.
  add("box", 0, SLOT.y0 - 0.006, 0, L, 0.012, D, cedarDark, "duetSpyBoards2");
  // Ends and back, three boards high.
  for (const s of [-1, 1])
    add(
      "box",
      s * (L / 2 - T_ / 2),
      mid,
      0,
      D,
      tall,
      T_,
      cedar,
      "duetSpyBoards3",
      0,
      pi / 2,
    );
  add(
    "box",
    0,
    mid,
    -(D / 2 - T_ / 2),
    L - 2 * T_,
    tall,
    T_,
    cedar,
    "duetSpyBoards3",
  );
  // The front above the drawer: two boards.
  const upper = TOP - SLOT.y1;
  add(
    "box",
    0,
    SLOT.y1 + upper / 2,
    D / 2 - T_ / 2,
    L - 2 * T_,
    upper,
    T_,
    cedar,
    "duetSpyBoards2",
  );
  // Caps on the long sides.
  for (const s of [-1, 1])
    add(
      "box",
      0,
      TOP + 0.005,
      s * (D / 2 - 0.012),
      L + 0.02,
      0.01,
      0.034,
      cedarDark,
      "duetSpyBoards2",
    );
  // The false floor, and the soil on it.
  add("box", 0, SLOT.y1 + 0.006, 0, L - 2 * T_, 0.012, D - 2 * T_, cedarDark);
  add(
    "box",
    0,
    (SLOT.y1 + 0.012 + SOIL) / 2,
    0,
    L - 2 * T_,
    SOIL - SLOT.y1 - 0.012,
    D - 2 * T_,
    soil,
    "white",
    0,
    0,
    0,
    "lit",
  );
  // A few fallen rosemary needles and a yellow leaf on the soil.
  add(
    "ball",
    0.06,
    SOIL + 0.002,
    0.05,
    0.03,
    0.003,
    0.018,
    0xb7a14a,
    "white",
    0,
    0.6,
  );
  herbs();
}

function drawer() {
  const w = L - 2 * T_ - 0.004,
    h = SLOT.y1 - SLOT.y0 - 0.002,
    fy = (SLOT.y0 + SLOT.y1) / 2;
  // Front, flush with the box, and the knot hole for a pull.
  add("box", 0, fy, D / 2 - T_ / 2, w, h, T_, cedar, "duetSpyDrawer");
  add(
    "pole",
    w * 0.3,
    fy,
    D / 2 - 0.0008,
    0.021,
    0.002,
    0.015,
    0x1c140d,
    "white",
    pi / 2,
  );
  // Bottom, sides and back, on the runners.
  const inner = D - T_ - 0.022;
  const cz = D / 2 - T_ - inner / 2;
  add("box", 0, SLOT.y0 + 0.003, cz, w - 0.004, 0.006, inner, cedarDark);
  for (const s of [-1, 1])
    add(
      "box",
      s * (w / 2 - 0.006),
      fy - 0.004,
      cz,
      0.008,
      h - 0.012,
      inner,
      cedarDark,
    );
  add(
    "box",
    0,
    fy - 0.004,
    cz - inner / 2 + 0.004,
    w - 0.02,
    h - 0.012,
    0.008,
    cedarDark,
  );
  tray();
}

function tray() {
  const tw = 0.3,
    td = 0.16,
    th = 0.03,
    base = FLOOR - 0.0025;
  add("box", 0, base, 0, tw, 0.004, td, cigar, "white");
  for (const s of [-1, 1]) {
    add("box", s * (tw / 2 - 0.002), base + th / 2, 0, 0.004, th, td, cigar);
    add(
      "box",
      0,
      base + th / 2,
      s * (td / 2 - 0.002),
      tw - 0.008,
      th,
      0.004,
      cigar,
    );
  }
  plane(
    0,
    base + th / 2,
    td / 2 + 0.0006,
    0.12,
    0.022,
    0xffffff,
    "duetSpyLabel",
    0,
    0,
    0,
    "label",
  );
  // The red felt lining.
  plane(
    0,
    FLOOR + 0.0002,
    0,
    tw - 0.01,
    td - 0.01,
    felt,
    "velvet",
    0,
    -pi / 2,
    0,
  );

  // The notebook, and its cover.
  add("box", -0.09, FLOOR + 0.0045, -0.012, 0.07, 0.009, 0.1, 0xefe8d6);
  plane(
    -0.09,
    FLOOR + 0.0092,
    -0.012,
    0.072,
    0.102,
    0xffffff,
    "duetSpyCover",
    0,
    -pi / 2,
    0,
    "label",
  );
  // Spiral along its top edge.
  for (let k = 0; k < 8; k++)
    ring(
      -0.121 + k * 0.009,
      FLOOR + 0.0055,
      -0.062,
      0.0045,
      0.0007,
      0x9a9da0,
      0,
      pi / 2,
      "metal",
    );

  // The code wheel: two cardboard discs on a brass paper fastener.
  shapes.duetSpyDisc ??= new T.CircleGeometry(0.5, 28);
  add("pole", -0.012, FLOOR + 0.0008, -0.03, 0.068, 0.0012, 0.068, 0xc7ad85);
  add(
    "duetSpyDisc",
    -0.012,
    FLOOR + 0.0015,
    -0.03,
    0.068,
    0.068,
    1,
    0xffffff,
    "duetSpyWheelOut",
    -pi / 2,
    0.3,
  );
  add("pole", -0.012, FLOOR + 0.0022, -0.03, 0.047, 0.0012, 0.047, 0xe0d4ba);
  add(
    "duetSpyDisc",
    -0.012,
    FLOOR + 0.0029,
    -0.03,
    0.047,
    0.047,
    1,
    0xffffff,
    "duetSpyWheelIn",
    -pi / 2,
    0.3,
  );
  add(
    "ball",
    -0.012,
    FLOOR + 0.0032,
    -0.03,
    0.006,
    0.002,
    0.006,
    0xb58d45,
    "white",
    0,
    0,
    0,
    "metal",
  );

  // The magnifying glass.
  const gx = 0.06,
    gz = -0.038,
    gr = 0.025;
  ring(gx, FLOOR + 0.003, gz, gr, 0.0025, 0x2b2b2b, pi / 2, 0, "metal");
  add(
    "duetSpyDisc",
    gx,
    FLOOR + 0.003,
    gz,
    gr * 2,
    gr * 2,
    1,
    0xdfeef0,
    "white",
    -pi / 2,
    0,
    0,
    "glass",
  );
  const hx = gx + gr * cos(0.55),
    hz = gz + gr * sin(0.55);
  line(
    hx,
    FLOOR + 0.003,
    hz,
    hx + 0.012 * cos(0.55),
    FLOOR + 0.003,
    hz + 0.012 * sin(0.55),
    0.0022,
    0x8d8a84,
    "pole",
    "white",
    "metal",
  );
  line(
    hx + 0.012 * cos(0.55),
    FLOOR + 0.0045,
    hz + 0.012 * sin(0.55),
    hx + 0.058 * cos(0.55),
    FLOOR + 0.0045,
    hz + 0.058 * sin(0.55),
    0.0045,
    0x1d1b19,
  );

  // The disguise, on its card.
  plane(
    0.0,
    FLOOR + 0.0006,
    0.035,
    0.065,
    0.042,
    0xffffff,
    "duetSpyCard",
    0,
    -pi / 2,
    0.08,
    "label",
  );
  for (const s of [-1, 1])
    add(
      "ball",
      s * 0.0095,
      FLOOR + 0.0016,
      0.037,
      0.02,
      0.002,
      0.008,
      0x4a2e1c,
      "velvet",
      0,
      -s * 0.25,
      0,
    );

  // The decoder ring: a gold band lying down, its red dial standing up.
  ring(
    -0.09,
    FLOOR + 0.0017,
    0.056,
    0.0095,
    0.0017,
    0xc9a43e,
    pi / 2,
    0,
    "metal",
  );
  add(
    "pole",
    -0.1005,
    FLOOR + 0.0072,
    0.056,
    0.014,
    0.0035,
    0.014,
    0xb3211b,
    "white",
    0,
    0,
    pi / 2,
  );
  add("box", -0.1026, FLOOR + 0.0097, 0.056, 0.0006, 0.004, 0.0012, 0xf4ecd2);

  // A pencil stub, the end chewed.
  shapes.duetSpyHex ??= new T.CylinderGeometry(0.5, 0.5, 1, 6);
  line(
    -0.06,
    FLOOR + 0.0035,
    0.066,
    -0.02,
    FLOOR + 0.0035,
    0.066,
    0.0035,
    0xe0b52a,
    "duetSpyHex",
  );
  line(
    -0.02,
    FLOOR + 0.0035,
    0.066,
    -0.008,
    FLOOR + 0.0035,
    0.066,
    0.0035,
    0xd8b98c,
    "cap",
  );
  line(
    -0.0095,
    FLOOR + 0.0035,
    0.066,
    -0.0055,
    FLOOR + 0.0035,
    0.066,
    0.0011,
    0x2a2a2a,
    "cap",
  );
  add(
    "pole",
    -0.0625,
    FLOOR + 0.0035,
    0.066,
    0.0072,
    0.005,
    0.0072,
    0x9aa0a0,
    "white",
    0,
    0,
    pi / 2,
    "metal",
  );
  add("ball", -0.067, FLOOR + 0.0035, 0.066, 0.006, 0.0068, 0.0072, 0xd98a8a);
}

// The folded note, in its own frame: centred, lying flat.
function foldedNote() {
  add("box", 0, 0, 0, 0.07, 0.003, 0.055, paper);
  // The folded edges, a shade darker.
  add("box", -0.0348, 0, 0, 0.0008, 0.0032, 0.055, 0xd9cfb5);
  add("box", 0, 0, -0.0272, 0.07, 0.0032, 0.0008, 0xd9cfb5);
}

// ---------------------------------------------------------------- working it

export function spyKit() {
  paints();
  const st = {
    mode: "shut", // shut, open, reveal
    d: 0, // drawer
    f: 0, // the note's flight to the glass
    u: 0, // unfolded
    ink: 0, // how far the writing has come up
    last: null,
    settled: true,
    found: false,
    opened: false,
  };
  const rigs = [];
  let sheetTex = null;
  const repaint = () => {
    if (!sheetTex) return;
    const c = sheetTex.image,
      ctx = c.getContext("2d");
    ctx.setTransform(c.width / NW, 0, 0, c.height / NH, 0, 0);
    notePaper(ctx);
    noteInk(ctx, st.ink);
    sheetTex.needsUpdate = true;
  };
  const step = (v, goal, rate, dt) =>
    goal > v ? min(goal, v + rate * dt) : max(goal, v - rate * dt);
  // One clock for all three rigs; whichever runs first in a frame does it.
  const tick = (time) => {
    if (st.last === time) return;
    const dt = st.last === null ? 0 : min(0.1, max(0, time - st.last));
    st.last = time;
    const was = st.ink;
    if (st.mode === "reveal") {
      if (st.d < 1) st.d = step(st.d, 1, 1 / 0.6, dt);
      else if (st.f < 1) st.f = step(st.f, 1, 1 / 1.1, dt);
      else if (st.u < 1) st.u = step(st.u, 1, 1 / 0.45, dt);
      else if (st.ink < 1) st.ink = step(st.ink, 1, 1 / 2.0, dt);
    } else {
      const dGoal = st.mode === "open" ? 1 : 0;
      if (st.u > 0) st.u = step(st.u, 0, 1 / 0.35, dt);
      else if (st.f > 0) st.f = step(st.f, 0, 1 / 0.9, dt);
      else if (st.d !== dGoal) st.d = step(st.d, dGoal, 1 / 0.6, dt);
    }
    if (st.ink !== was) repaint();
    const done =
      st.mode === "reveal"
        ? st.d === 1 && st.f === 1 && st.u === 1 && st.ink === 1
        : st.u === 0 && st.f === 0 && st.d === (st.mode === "open" ? 1 : 0);
    st.settled = done;
  };
  const wake = () => {
    st.settled = false;
    st.last = null;
    for (const r of rigs) r.asleep = false;
  };
  const go = (mode) => {
    if (st.mode === mode) return;
    st.mode = mode;
    wake();
    if (mode !== "shut") st.opened = true;
    if (mode === "reveal" && !st.found) {
      st.found = true;
      worked.listen?.("egg", {
        id: "spy-kit",
        name: "Agent B",
        line: "Found the false bottom in the herb box on Bea's fire escape at 47: a spy kit in a cigar box. Pressed the blank note to her sunny window and the lemon juice came up brown. The racer at the loft on 46 is a double agent.",
      });
    }
  };

  const pos = new T.Vector3(),
    q = new T.Quaternion(),
    e = new T.Euler(),
    sc = new T.Vector3(1, 1, 1);
  // The folded note's path, as an offset from its rest in the tray: up out
  // of the drawer, across and in through the window bay, flat to the glass.
  const R = new T.Vector3(NOTE.x, NOTE.y, NOTE.z);
  const P3 = new T.Vector3(PANE.x, PANE.y, PANE.z + 0.003).sub(R);
  const bez = (a, b, c, d, t) => {
    const s = 1 - t;
    return (
      s * s * s * a + 3 * s * s * t * b + 3 * s * t * t * c + t * t * t * d
    );
  };

  group(15.35, 0, 2, -pi / 2, () =>
    group(BOX.x, BOX.y, BOX.z, 0, () => {
      planter();
      rigs.push(
        animateParts(
          0,
          0,
          0,
          (m, time) => {
            tick(time);
            m.makeTranslation(0, 0, SLIDE * ease(st.d));
            return st.settled;
          },
          drawer,
          16,
        ),
      );
      rigs.push(
        animateParts(
          NOTE.x,
          NOTE.y,
          NOTE.z,
          (m, time) => {
            tick(time);
            const z0 = SLIDE * ease(st.d),
              t = ease(st.f);
            const P1 = { x: 0, y: 0.55, z: z0 + 0.12 },
              P2 = { x: P3.x + 0.12, y: P3.y - 0.05, z: P3.z + 0.32 };
            pos.set(
              bez(0, P1.x, P2.x, P3.x, t),
              bez(0, P1.y, P2.y, P3.y, t),
              bez(z0, P1.z, P2.z, P3.z, t),
            );
            e.set((pi / 2) * t, 0.25 * sin(pi * t), 0.3 * sin(pi * t), "YXZ");
            q.setFromEuler(e);
            const gone = st.u > 0.02 ? 1e-4 : 1;
            sc.set(gone, gone, gone);
            m.compose(pos, q, sc);
            return st.settled;
          },
          () => group(NOTE.x, NOTE.y, NOTE.z, 0, foldedNote),
          16,
        ),
      );
      // The open sheet on the glass, writing to the street.
      sheetTex = canvas(
        "duetSpyNote",
        NW,
        NH,
        (c) => notePaper(c),
        false,
        NW * NH,
        true,
      );
      rigs.push(
        animateParts(
          PANE.x,
          PANE.y,
          PANE.z,
          (m, time) => {
            tick(time);
            const k = ease(st.u);
            const s = st.u < 0.02 ? 1e-4 : 0.5 + 0.5 * k;
            pos.set(0, 0, 0);
            q.identity();
            sc.set(s, s, 1);
            m.compose(pos, q, sc);
            return st.settled;
          },
          () => {
            plane(
              PANE.x,
              PANE.y,
              PANE.z + 0.0012,
              SHEET.w,
              SHEET.h,
              0xffffff,
              "duetSpyNote",
              0,
              0,
              0,
              "label",
            );
            plane(
              PANE.x,
              PANE.y,
              PANE.z + 0.0004,
              SHEET.w,
              SHEET.h,
              paper,
              "white",
              pi,
              0,
              0,
              "label",
            );
          },
          16,
        ),
      );

      const title = () =>
        st.mode === "shut"
          ? st.opened
            ? "Open the drawer in the herb box"
            : "Hook a finger in the knot hole"
          : st.mode === "open"
            ? "Hold the blank note to the window"
            : "Put the spy kit back";
      const use = (audio) => {
        audio?.toy?.(
          "marble",
          [
            [76, 0.12],
            [79, 0],
          ],
          0.12,
        );
        go(
          st.mode === "shut" ? "open" : st.mode === "open" ? "reveal" : "shut",
        );
      };
      touch(0, 0.12, D / 2 + 0.03, 0.17, 1.5, title, use, () => st.settled);
      touch(
        PANE.x,
        PANE.y,
        PANE.z + 0.01,
        0.09,
        1.5,
        () => "Fold the note and put the kit back",
        use,
        () => st.settled && st.mode === "reveal",
      );
    }),
  );

  if (typeof window !== "undefined")
    window.__duetSpyKit = {
      open: () => go("open"),
      reveal: () => go("reveal"),
      close: () => go("shut"),
      state: () => ({
        mode: st.mode,
        drawer: +st.d.toFixed(2),
        flight: +st.f.toFixed(2),
        unfolded: +st.u.toFixed(2),
        ink: +st.ink.toFixed(2),
      }),
    };
}
