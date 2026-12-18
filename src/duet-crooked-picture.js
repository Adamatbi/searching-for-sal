// The crooked picture in the lobby of 45 Hudson. Halfway down the long
// plaster wall of the lobby, across from the mailboxes and right under the
// first hanging lamp, hangs a small watercolour of the block in a gilt
// frame: Hudson Street on a Monday, the wash out on the lines, a cab, the
// tree outside the market, painted by Frances Byrne on one of her Mondays
// downtown (Lou Byrne's mother, docs/people/lou.md) and signed in pencil
// on the mat. It hangs crooked, right side low. It always has. Straighten
// it on the way out to work and it is crooked again by the time you come
// home. The paint behind it is a shade paler where it once hung level, and
// a sharp eye can see the pale corner showing below the frame.
//
// Straighten it (F) and it swings level, and then the bottom of the frame
// keeps going a little, something clicks, and the whole picture swings
// out from the wall on a hinge at its left edge like a cupboard door.
// Behind it is a little grey wall safe, the size of a cigar box, set into
// the plaster: 45 kept a rent office off this lobby until the sixties and
// the safe was the collector's. A yellow sticky note on its door, in
// Lou's square rigger's capitals: L 12 - R 7 - L 33, it's the super's
// birthday. (Which super, and whose birthday, nobody in the house will
// say.) Press F again and the dial spins left, right, left, the handle
// turns, and the door swings open. Inside, on a doily, is a saucer with a
// single chocolate chip cookie on it, and a folded card: for whoever
// straightens pictures. F again shuts the safe, the picture swings home
// and slips back off true on its pin, crooked, ready for the next one.
//
// The lore. Lou Byrne rigs at Pier 46 and cannot walk past a thing that is
// out of true (Lou Park, upstairs, says his parting is so straight you
// could run a little train along it). He found the safe the week he moved
// in, the first morning he straightened the picture. On Mondays Frances
// brings a pound of loose cookies down from uptown and they eat them in
// order of structural soundness, the broken ones first. The soundest one
// of the week goes in the safe. Lou hangs the picture crooked again on
// purpose: somebody else on the block must have the same trouble.
//
// Where. 45 Hudson stands in group(15.35, 0, 12, -pi / 2) (block.js):
// world x = 15.35 - local z, world z = 12 + local x. The lobby
// (landings.js lobby(1), street +1) has its plaster wall at local x 3.48,
// 0.128 thick, so its face is at world z 15.544 and its back at 15.416; the
// chair rail stands proud to 15.599 at y 1.13 and the picture rail is at
// 2.847. The first lamp hangs at local (4.03, -2.19), world (17.54, 16.03);
// the mailboxes are across the lobby at world (17.27, 16.73); the first
// pilaster starts at world x 18.33. The picture is centred at world x 17.55,
// y 1.57, on that face. Everything here is built in a frame at
// (17.55, 0, 15.544) with no turn: local +z comes out of the wall into the
// lobby, local +x runs along the wall away from the street.
//
// How the safe is drawn. The wall is solid, so the safe's inside is a peep
// show, as the time capsule's hole is: while the safe door is open, a mask
// the size of the opening writes the far depth there (no colour), and the
// inside is drawn after it, so it shows only through the opening. The mask
// runs only in the camera's own picture, only from the lobby side of the
// wall and within a few metres. The picture and the door are drawn after
// the mask so they stay in front. The safe is 0.115 deep, inside the
// wall's 0.128.
import * as T from "three";
import {
  add,
  plane,
  group,
  canvas,
  shapes,
  animateParts,
  scene,
  eye,
  material,
  pi,
} from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { write } from "./handwriting.js";
import { farZ } from "./photography.js";

const { sin, cos, min, max, PI } = Math;
const tau = 2 * PI;

// The frame on the wall face.
const X0 = 17.55,
  Z0 = 15.544;
// The picture: outside of the frame, moulding, depth, centre, and how far
// its back stands off the wall.
const PW = 0.4,
  PH = 0.33,
  MW = 0.03,
  PD = 0.024,
  PY = 1.57,
  PZ = 0.006 + PD / 2;
// It hangs on a pin near the middle of its top edge, crooked by this much
// (right side low), and swings aside about a hinge at its left edge.
const NAIL = { x: 0, y: PY + PH / 2 - 0.03 };
const CROOKED = -0.12;
const OVER = 0.032;
const HINGE = { x: -PW / 2 - 0.002, z: 0.006 };
const SWUNG = -1.78;
// The safe: opening, depth, bezel, door.
const SY = 1.555,
  OW = 0.2,
  OH = 0.16,
  SD = 0.115,
  BEZ = 0.025,
  FRONT = 0.004;
const DW = 0.194,
  DH = 0.154,
  DT = 0.024;
const DOOR_HINGE = { x: OW / 2 - 0.002, z: FRONT };
const DOOR_OPEN = 1.72;
const DIAL = { x: -0.032, y: -0.008, r: 0.028 };
const HANDLE = { x: 0.062, y: -0.046 };
// The combination: number n stands under the index after the dial has
// turned left (anticlockwise, as you face it) by n hundredths of a turn.
const at = (n) => (n / 100) * tau;
const wrap = (a) => ((a % tau) + tau) % tau;

const GILT = 0xa98546,
  GILT_HI = 0xd7b874,
  STEEL = 0x50555a,
  BEZEL = 0x5d6265,
  CHROME = 0xa4a9ad,
  DIALBODY = 0x2a2c2e,
  BACKSIDE = 0x34373a,
  SIDES = 0x45484b,
  FLOOR = 0x585b5e,
  ROOF = 0x303335;

const state = {
  phase: "crooked", // crooked, straightening, shown, opening, open, closing
  t0: null,
  roll: CROOKED,
  swing: 0,
  dial: 0.37,
  handle: 0,
  door: 0,
  seen: false,
  plan: null,
};
let clock = 0;
let rig = null;
let redraw = null;

const smooth = (k) => {
  k = min(1, max(0, k));
  return k * k * (3 - 2 * k);
};
const easeOut = (k) => {
  k = min(1, max(0, k));
  return 1 - (1 - k) ** 3;
};
const span = (s, a, b) => (s - a) / (b - a);

// ---- Pictures ----------------------------------------------------------------
function paints() {
  // Frances's watercolour, in its cream mat. 1 px to the millimetre.
  canvas("duetCrookedWater", 340, 270, (c, w, h) => {
    c.fillStyle = "#efe6d2";
    c.fillRect(0, 0, w, h);
    const m = 26,
      x0 = m,
      y0 = m,
      iw = w - 2 * m,
      ih = h - 2 * m - 8;
    // The bevel of the mat.
    c.fillStyle = "#f8f3e6";
    c.fillRect(x0 - 4, y0 - 4, iw + 8, ih + 8);
    c.save();
    c.beginPath();
    c.rect(x0, y0, iw, ih);
    c.clip();
    // Paper.
    c.fillStyle = "#f4efe2";
    c.fillRect(x0, y0, iw, ih);
    const wash = (col, a, fn) => {
      c.globalAlpha = a;
      c.fillStyle = col;
      c.beginPath();
      fn();
      c.fill();
      c.globalAlpha = 1;
    };
    // Sky, laid wet: a few blooms of blue and a warm one low down.
    for (let i = 0; i < 9; i++)
      wash(i % 3 ? "#8fb2cf" : "#a9c3d8", 0.22, () =>
        c.ellipse(
          x0 + ((i * 47) % iw),
          y0 + 10 + ((i * 13) % 34),
          46 + (i % 4) * 9,
          20 + (i % 3) * 6,
          0.1 * i,
          0,
          tau,
        ),
      );
    wash("#e8c59a", 0.25, () =>
      c.ellipse(x0 + iw * 0.7, y0 + 62, 90, 18, 0, 0, tau),
    );
    // The row of houses, each a loose block of colour.
    const houses = [
      [0, 44, 78, "#b5654a"],
      [44, 40, 92, "#8c5a46"],
      [84, 46, 70, "#c98a5e"],
      [130, 38, 96, "#9b6a55"],
      [168, 44, 82, "#b9a48a"],
      [212, 40, 88, "#a5523f"],
      [252, 48, 74, "#c3794f"],
    ];
    const ground = y0 + ih - 46;
    for (const [hx, hw, hh, col] of houses) {
      wash(col, 0.72, () => c.rect(x0 + hx + 1, ground - hh, hw - 2, hh));
      wash(col, 0.3, () =>
        c.rect(x0 + hx - 1, ground - hh - 2, hw + 2, hh + 3),
      );
      // Cornice, a darker stroke.
      wash("#4a3a33", 0.45, () => c.rect(x0 + hx, ground - hh - 3, hw, 4));
      // Windows: dabs of blue-grey, a few lit.
      for (let r = 0; r < 3; r++)
        for (let k = 0; k < 3; k++) {
          const wx = x0 + hx + 6 + k * ((hw - 12) / 3),
            wy = ground - hh + 10 + r * 20;
          if (wy > ground - 26) continue;
          wash((r + k + hx) % 5 === 0 ? "#f1d27a" : "#4d5a6a", 0.75, () =>
            c.rect(wx, wy, 7, 11),
          );
        }
      // A shop front at street level.
      wash("#2f4a44", 0.55, () => c.rect(x0 + hx + 3, ground - 20, hw - 6, 18));
    }
    // Fire escapes, drawn with the brush handle.
    c.strokeStyle = "rgba(30,26,24,0.6)";
    c.lineWidth = 1.2;
    for (const fx of [52, 176, 262]) {
      for (let k = 0; k < 3; k++) {
        const fy = ground - 30 - k * 20;
        c.beginPath();
        c.moveTo(x0 + fx, fy);
        c.lineTo(x0 + fx + 26, fy);
        c.moveTo(x0 + fx + 3, fy);
        c.lineTo(x0 + fx + 22, fy - 19);
        c.stroke();
      }
    }
    // Washing on a line between two windows: Monday.
    c.strokeStyle = "rgba(40,40,40,0.55)";
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(x0 + 92, ground - 58);
    c.quadraticCurveTo(x0 + 122, ground - 48, x0 + 152, ground - 60);
    c.stroke();
    const shirts = ["#f2f2ee", "#e86f6a", "#7fa6d6", "#f2f2ee", "#f0d36c"];
    shirts.forEach((col, i) =>
      wash(col, 0.85, () =>
        c.rect(x0 + 98 + i * 10, ground - 55 + (i % 2), 7, 9),
      ),
    );
    // The sidewalk and the street.
    wash("#a7a39b", 0.55, () => c.rect(x0, ground, iw, 12));
    wash("#5d5b5a", 0.5, () => c.rect(x0, ground + 12, iw, ih));
    wash("#3d3c3c", 0.3, () => c.rect(x0, ground + 24, iw, ih));
    // The tree, two greens and some October yellow.
    c.strokeStyle = "rgba(70,50,35,0.8)";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(x0 + 200, ground + 8);
    c.lineTo(x0 + 202, ground - 30);
    c.stroke();
    for (const [dx, dy, r, col] of [
      [200, -46, 24, "#6c8a45"],
      [214, -40, 18, "#8ca04c"],
      [190, -36, 16, "#5f7a3d"],
      [206, -58, 14, "#d1a743"],
    ])
      wash(col, 0.6, () => c.arc(x0 + dx, ground + dy, r, 0, tau));
    // A cab, a yellow dab with two dots of wheel.
    wash("#e9b83a", 0.9, () => c.rect(x0 + 60, ground + 15, 30, 10));
    wash("#e9b83a", 0.9, () => c.rect(x0 + 67, ground + 10, 15, 6));
    wash("#1d1d1d", 0.9, () => c.arc(x0 + 67, ground + 26, 3, 0, tau));
    wash("#1d1d1d", 0.9, () => c.arc(x0 + 84, ground + 26, 3, 0, tau));
    // Two people, a stroke each.
    wash("#2c3e6a", 0.8, () => c.rect(x0 + 150, ground - 2, 3, 12));
    wash("#7a2b2b", 0.8, () => c.rect(x0 + 160, ground - 1, 3, 11));
    c.restore();
    // Pencil on the mat.
    write(c, "Hudson St., a Monday", x0 + 2, h - 14, {
      who: "frances byrne",
      px: 13,
      color: "rgba(70,70,70,0.75)",
      tool: "pencil",
    });
    write(c, "F. Byrne", w - m - 58, h - 14, {
      who: "frances byrne",
      px: 13,
      color: "rgba(70,70,70,0.75)",
      tool: "pencil",
    });
  });

  // The back of the frame: brown paper, tape, the wire, and two hands.
  canvas("duetCrookedBack", 396, 326, (c, w, h) => {
    c.fillStyle = "#9c7a52";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(255,255,255,0.06)";
    for (let i = 0; i < 40; i++) c.fillRect((i * 37) % w, 0, 2, h);
    // The gilt moulding seen from behind is bare wood.
    c.strokeStyle = "#6b5236";
    c.lineWidth = 26;
    c.strokeRect(13, 13, w - 26, h - 26);
    // Tape round the edge of the paper.
    c.fillStyle = "rgba(214,196,150,0.85)";
    c.fillRect(26, 26, w - 52, 12);
    c.fillRect(26, h - 38, w - 52, 12);
    // The hanging wire between two screw eyes (seen from behind, the
    // hinge edge is on the right).
    c.strokeStyle = "#8d8d88";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(60, 70);
    c.quadraticCurveTo(w / 2, 36, w - 60, 70);
    c.stroke();
    for (const x of [60, w - 60]) {
      c.beginPath();
      c.arc(x, 70, 5, 0, tau);
      c.stroke();
    }
    write(c, "for the hall at 45, with love, F.", 60, 150, {
      who: "frances byrne",
      px: 22,
      color: "#2b2a40",
    });
    write(c, "office safe behind. picture swings LEFT.", 60, 214, {
      who: "rent office clerk 1961",
      px: 17,
      color: "rgba(40,40,40,0.55)",
      tool: "pencil",
    });
    write(c, "rehang crooked please. L.", 60, 262, {
      who: "lou",
      px: 19,
      color: "#1d2a50",
    });
  });

  // The safe door's face: stove-grey hammered paint, an inset line, the
  // index mark over the dial and a little maker's plate.
  canvas("duetCrookedDoor", 194, 154, (c, w, h) => {
    c.fillStyle = "#565b60";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      const x = (i * 71.3) % w,
        y = (i * 37.7) % h;
      c.fillStyle = i % 2 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.07)";
      c.beginPath();
      c.arc(x, y, 2 + (i % 3), 0, tau);
      c.fill();
    }
    c.strokeStyle = "rgba(0,0,0,0.35)";
    c.lineWidth = 2;
    c.strokeRect(8, 8, w - 16, h - 16);
    c.strokeStyle = "rgba(255,255,255,0.12)";
    c.strokeRect(10, 10, w - 16, h - 16);
    // The index, a little white wedge over the dial.
    const dx = (DIAL.x + DW / 2) * 1000,
      dy = (DH / 2 - DIAL.y) * 1000;
    c.fillStyle = "#e8e4da";
    c.beginPath();
    c.moveTo(dx - 4, dy - 36);
    c.lineTo(dx + 4, dy - 36);
    c.lineTo(dx, dy - 30);
    c.fill();
    // Maker's plate.
    c.fillStyle = "#a88a4c";
    c.fillRect(22, h - 30, 78, 15);
    c.fillStyle = "#3b2f1a";
    c.font = "bold 8px Georgia";
    c.textAlign = "center";
    c.fillText("HALLORAN SAFE CO.", 61, h - 20);
  });

  // The dial: a black face with ticks and numbers every ten, running
  // clockwise from the top.
  canvas("duetCrookedDial", 128, 128, (c, w, h) => {
    c.fillStyle = "#1d1e20";
    c.fillRect(0, 0, w, h);
    c.translate(w / 2, h / 2);
    c.strokeStyle = "#d9d6cf";
    c.fillStyle = "#d9d6cf";
    for (let n = 0; n < 100; n++) {
      const a = (n / 100) * tau;
      const long = n % 10 === 0,
        mid = n % 5 === 0;
      const r1 = 60,
        r0 = long ? 50 : mid ? 53 : 56;
      c.lineWidth = long ? 2 : 1;
      c.beginPath();
      c.moveTo(r0 * sin(a), -r0 * cos(a));
      c.lineTo(r1 * sin(a), -r1 * cos(a));
      c.stroke();
      if (long) {
        c.save();
        c.rotate(a);
        c.font = "bold 11px Georgia";
        c.textAlign = "center";
        c.fillText(String(n), 0, -38);
        c.restore();
      }
    }
    c.fillStyle = "#111";
    c.beginPath();
    c.arc(0, 0, 22, 0, tau);
    c.fill();
  });

  // Lou's sticky note.
  canvas("duetCrookedSticky", 128, 128, (c, w, h) => {
    c.fillStyle = "#f4e05a";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(160,130,20,0.18)";
    c.fillRect(0, 0, w, 14);
    write(c, "L 12 - R 7 - L 33", 8, 50, {
      who: "lou",
      px: 21,
      color: "#1b2248",
    });
    write(c, "it's the super's birthday", 8, 84, {
      who: "lou",
      px: 15,
      color: "#1b2248",
      width: w - 14,
    });
  });

  // The card in the safe.
  canvas("duetCrookedCard", 100, 64, (c, w, h) => {
    c.fillStyle = "#f6f1e4";
    c.fillRect(0, 0, w, h);
    write(c, "for whoever|straightens pictures", 7, 25, {
      who: "lou",
      px: 14,
      color: "#1d2a50",
    });
  });

  // A crocheted doily: rings of holes and a scalloped edge, white thread
  // over the grey steel.
  canvas("duetCrookedDoily", 256, 256, (c, w, h) => {
    c.fillStyle = "#f3f0e8";
    c.fillRect(0, 0, w, h);
    c.translate(w / 2, h / 2);
    c.fillStyle = "#8d8f90";
    for (const [r, n, s] of [
      [24, 8, 5],
      [46, 14, 6],
      [70, 20, 7],
      [94, 26, 7],
      [114, 32, 5],
    ])
      for (let i = 0; i < n; i++) {
        const a = (i / n) * tau + r;
        c.beginPath();
        c.arc(r * cos(a), r * sin(a), s, 0, tau);
        c.fill();
      }
    c.beginPath();
    c.arc(0, 0, 7, 0, tau);
    c.fill();
  });

  // The saucer: white with a blue double line round the rim.
  canvas("duetCrookedSaucer", 128, 128, (c, w, h) => {
    c.fillStyle = "#f3f1ea";
    c.fillRect(0, 0, w, h);
    c.translate(w / 2, h / 2);
    c.strokeStyle = "#3d5ea8";
    c.lineWidth = 2.5;
    for (const r of [58, 52]) {
      c.beginPath();
      c.arc(0, 0, r, 0, tau);
      c.stroke();
    }
    c.strokeStyle = "rgba(0,0,0,0.08)";
    c.lineWidth = 3;
    c.beginPath();
    c.arc(0, 0, 32, 0, tau);
    c.stroke();
  });

  // The cookie, from above: golden, browner at the edge, cracked, chips.
  canvas("duetCrookedCookie", 128, 128, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, 64);
    g.addColorStop(0, "#d7a464");
    g.addColorStop(0.75, "#c48a4b");
    g.addColorStop(1, "#97602d");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(110,66,30,0.55)";
    c.lineWidth = 1.5;
    for (const [a, b, d, e] of [
      [40, 50, 62, 58],
      [70, 40, 84, 66],
      [52, 80, 74, 88],
    ]) {
      c.beginPath();
      c.moveTo(a, b);
      c.lineTo((a + d) / 2 + 3, (b + e) / 2 - 2);
      c.lineTo(d, e);
      c.stroke();
    }
    c.fillStyle = "#3a2114";
    for (const [x, y, r] of [
      [44, 40, 7],
      [82, 52, 8],
      [58, 72, 6],
      [90, 86, 7],
      [36, 82, 5],
      [70, 28, 5],
      [64, 98, 6],
    ]) {
      c.beginPath();
      c.ellipse(x, y, r, r * 0.8, x * 0.1, 0, tau);
      c.fill();
    }
  });
}

// ---- Pools of instances ----------------------------------------------------
const pools = [];
function pool(geometry, map, mode, n, order, gated) {
  const mesh = new T.InstancedMesh(geometry, material(map, mode), n);
  mesh.count = 0;
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  mesh.visible = !gated;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.setColorAt(0, new T.Color());
  mesh.instanceColor.setUsage(T.DynamicDrawUsage);
  mesh.name = "duet / crooked picture";
  scene.add(mesh);
  const C = mesh.instanceColor.array;
  const p = {
    mesh,
    gated,
    put(m, col) {
      const i = mesh.count;
      if (i >= n) return;
      mesh.count++;
      mesh.setMatrixAt(i, m);
      C[i * 3] = ((col >> 16) & 255) / 255;
      C[i * 3 + 1] = ((col >> 8) & 255) / 255;
      C[i * 3 + 2] = (col & 255) / 255;
    },
  };
  pools.push(p);
  return p;
}
// M() scales a unit shape, turns it about x, then y, then z, and sets it
// at (x, y, z) in 'parent'.
const out = new T.Matrix4(),
  turn = new T.Matrix4(),
  shift = new T.Matrix4();
const WALL = new T.Matrix4().makeTranslation(X0, 0, Z0);
function M(x, y, z, sx, sy, sz, ax = 0, ay = 0, az = 0, parent = WALL) {
  out.makeScale(sx, sy, sz);
  if (ax) out.premultiply(turn.makeRotationX(ax));
  if (ay) out.premultiply(turn.makeRotationY(ay));
  if (az) out.premultiply(turn.makeRotationZ(az));
  return out.premultiply(shift.makeTranslation(x, y, z)).premultiply(parent);
}

// A doily's outline: a circle with sixteen scallops.
function doilyGeometry() {
  const n = 96,
    pos = [0, 0, 0],
    uv = [0.5, 0.5],
    nor = [0, 0, 1],
    idx = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * tau,
      r = 0.5 * (0.9 + 0.1 * Math.abs(sin(8 * a)));
    pos.push(r * cos(a), r * sin(a), 0);
    uv.push(0.5 + r * cos(a), 0.5 + r * sin(a));
    nor.push(0, 0, 1);
    if (i) idx.push(0, i, i + 1);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

// ---- The plan of each use, as a function of seconds since it began ----------
function straightening(s) {
  state.roll =
    s < 0.65
      ? CROOKED + (OVER - CROOKED) * smooth(s / 0.65)
      : OVER * (1 - smooth(span(s, 0.65, 0.85)));
  state.swing = SWUNG * easeOut(span(s, 0.95, 2.0));
  return s >= 2.05;
}
function opening(s, p) {
  // Left to 12 (twice past), right to 7 (once past), left to 33.
  if (s < 1.25) state.dial = p.r0 + (p.r1 - p.r0) * smooth(s / 1.25);
  else if (s < 2.2)
    state.dial = p.r1 + (p.r2 - p.r1) * smooth(span(s, 1.35, 2.15));
  else state.dial = p.r2 + (p.r3 - p.r2) * smooth(span(s, 2.25, 2.75));
  state.handle = (-pi / 2) * smooth(span(s, 2.85, 3.15));
  state.door = DOOR_OPEN * easeOut(span(s, 3.2, 4.1));
  return s >= 4.15;
}
function closing(s, p) {
  state.door = DOOR_OPEN * (1 - smooth(s / 0.8));
  state.handle = (-pi / 2) * (1 - smooth(span(s, 0.85, 1.05)));
  state.dial = p.r3 - 1.4 * smooth(span(s, 1.05, 1.6));
  state.swing = SWUNG * (1 - smooth(span(s, 1.6, 2.5)));
  // Back on its pin, it slips off true and settles with a little rock.
  const k = span(s, 2.6, 3.4);
  state.roll =
    k <= 0
      ? 0
      : k >= 1
        ? CROOKED
        : CROOKED * smooth(k) + 0.022 * sin(k * 3 * PI) * (1 - k);
  return s >= 3.45;
}
function dialPlan() {
  const r0 = state.dial;
  const r1 = r0 + 2 * tau + wrap(at(12) - r0);
  const r2 = r1 - tau - wrap(r1 - at(7));
  const r3 = r2 + wrap(at(33) - r2);
  return { r0, r1, r2, r3 };
}

// ---- Building -------------------------------------------------------------------
export function crookedPicture() {
  paints();
  const box = shapes.box,
    pole = shapes.pole,
    ball = shapes.ball,
    sheet = shapes.plane,
    cap = shapes.cap;
  const disc = new T.CircleGeometry(0.5, 40);
  const lace = doilyGeometry();

  // ---- Fixed to the wall: the pale ghost of the frame, the safe's bezel,
  // the pin and the two hinge knuckles.
  group(X0, 0, Z0, 0, () => {
    plane(0, PY, 0.0015, PW, PH, 0xa5b3aa, "limewash");
    const by = SY;
    for (const s of [-1, 1]) {
      add(
        "box",
        0,
        by + s * (OH / 2 + BEZ / 2),
        FRONT / 2,
        OW + 2 * BEZ,
        BEZ,
        FRONT,
        BEZEL,
        "white",
        0,
        0,
        0,
        "metal",
      );
      add(
        "box",
        s * (OW / 2 + BEZ / 2),
        by,
        FRONT / 2,
        BEZ,
        OH,
        FRONT,
        BEZEL,
        "white",
        0,
        0,
        0,
        "metal",
      );
    }
    // Four flat screw heads in the bezel.
    for (const sx of [-1, 1])
      for (const sy of [-1, 1])
        add(
          "pole",
          sx * (OW / 2 + BEZ / 2),
          by + sy * (OH / 2 + BEZ / 2),
          FRONT + 0.0008,
          0.007,
          0.0016,
          0.007,
          0x8a8e90,
          "white",
          pi / 2,
          0,
          0,
          "metal",
        );
    // The pin the picture turns on.
    add(
      "ball",
      NAIL.x,
      NAIL.y,
      0.004,
      0.008,
      0.008,
      0.008,
      0xb48a45,
      "white",
      0,
      0,
      0,
      "metal",
    );
    // The hinge: two brass knuckles on the wall at the frame's left edge.
    for (const y of [PY - 0.1, PY + 0.1])
      add(
        "pole",
        HINGE.x,
        y,
        0.005,
        0.008,
        0.03,
        0.008,
        0xb48a45,
        "white",
        0,
        0,
        0,
        "metal",
      );
  });

  // ---- The mask over the opening.
  const live = { value: 0 };
  const near = new T.Vector3(X0, SY, Z0);
  const mask = new T.Mesh(
    new T.PlaneGeometry(OW, OH),
    new T.ShaderMaterial({
      uniforms: { farZ, live },
      vertexShader:
        "uniform float farZ,live;void main(){vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=live>.5?vec4(p.xy,p.w*farZ,p.w):vec4(2.,2.,2.,1.);}",
      fragmentShader: "void main(){gl_FragColor=vec4(0.);}",
      colorWrite: false,
      depthWrite: true,
      depthFunc: T.AlwaysDepth,
      side: T.FrontSide,
    }),
  );
  mask.matrixAutoUpdate = false;
  mask.matrix.copy(M(0, SY, FRONT + 0.0004, 1, 1, 1));
  mask.frustumCulled = false;
  mask.renderOrder = 5;
  mask.visible = false;
  mask.name = "duet / crooked picture mask";
  mask.onBeforeRender = (renderer, s, camera) => {
    const p = camera.position;
    live.value =
      camera === eye && p.z > Z0 + 0.01 && p.distanceTo(near) < 12 ? 1 : 0;
    mask.material.uniformsNeedUpdate = true;
  };
  scene.add(mask);

  // ---- Drawn after the mask: the picture and the safe door.
  const gilt = pool(box, "white", "lit", 8, 7, false);
  const water = pool(sheet, "duetCrookedWater", "label", 1, 7, false);
  const back = pool(sheet, "duetCrookedBack", "label", 1, 7, false);
  const steel = pool(box, "white", "metal", 6, 7, false);
  const doorFace = pool(sheet, "duetCrookedDoor", "label", 1, 7, false);
  const knobs = pool(pole, "white", "metal", 4, 7, false);
  const dialFace = pool(disc, "duetCrookedDial", "label", 1, 7, false);
  const sticky = pool(sheet, "duetCrookedSticky", "label", 1, 7, false);
  // ---- Inside the safe, shown only while its door is open.
  const walls = pool(sheet, "white", "lit", 5, 6, true);
  const doily = pool(lace, "duetCrookedDoily", "label", 1, 6, true);
  const saucer = pool(cap, "white", "porcelain", 1, 6, true);
  const saucerTop = pool(disc, "duetCrookedSaucer", "porcelain", 1, 6, true);
  const cookie = pool(pole, "white", "lit", 1, 6, true);
  const cookieTop = pool(disc, "duetCrookedCookie", "label", 1, 6, true);
  const chips = pool(ball, "white", "lit", 6, 6, true);
  const card = pool(sheet, "duetCrookedCard", "label", 1, 6, true);
  const cardBack = pool(sheet, "white", "label", 1, 6, true);

  const picM = new T.Matrix4(),
    doorM = new T.Matrix4(),
    safeM = new T.Matrix4(),
    partM = new T.Matrix4(),
    tentM = new T.Matrix4(),
    tmp = new T.Matrix4();
  safeM.makeTranslation(0, SY, 0).premultiply(WALL);

  function draw(t) {
    clock = t;
    let idle = true;
    const plan = state.plan;
    if (plan) {
      if (state.t0 === null) state.t0 = t;
      const s = t - state.t0;
      const done = plan.run(s, plan);
      idle = false;
      if (done) {
        state.phase = plan.rest;
        state.plan = null;
        state.t0 = null;
      }
    }

    for (const q of pools) q.mesh.count = 0;
    const inside = state.door > 0.002;
    for (const q of pools) if (q.gated) q.mesh.visible = inside;
    mask.visible = inside;

    // ---- The picture: turned on its pin, then about its hinge.
    picM
      .makeTranslation(HINGE.x, 0, HINGE.z)
      .multiply(tmp.makeRotationY(state.swing))
      .multiply(shift.makeTranslation(-HINGE.x, 0, -HINGE.z))
      .multiply(tmp.makeTranslation(NAIL.x, NAIL.y, 0))
      .multiply(turn.makeRotationZ(state.roll))
      .multiply(shift.makeTranslation(-NAIL.x, -NAIL.y, 0))
      .premultiply(WALL);
    const P = (x, y, z, sx, sy, sz, ax, ay, az) =>
      M(x, PY + y, PZ + z, sx, sy, sz, ax, ay, az, picM);
    for (const s of [-1, 1]) {
      gilt.put(P(0, s * (PH / 2 - MW / 2), 0, PW, MW, PD), GILT);
      gilt.put(P(s * (PW / 2 - MW / 2), 0, 0, MW, PH - 2 * MW, PD), GILT);
      // A brighter bead along the inner edge.
      gilt.put(
        P(
          0,
          s * (PH / 2 - MW + 0.003),
          PD / 2 + 0.0015,
          PW - 2 * MW + 0.006,
          0.006,
          0.003,
        ),
        GILT_HI,
      );
      gilt.put(
        P(
          s * (PW / 2 - MW + 0.003),
          0,
          PD / 2 + 0.0015,
          0.006,
          PH - 2 * MW,
          0.003,
        ),
        GILT_HI,
      );
    }
    water.put(
      P(0, 0, PD / 2 - 0.006, PW - 2 * MW + 0.002, PH - 2 * MW + 0.002, 1),
      0xffffff,
    );
    back.put(
      P(0, 0, -PD / 2 - 0.0006, PW - 0.004, PH - 0.004, 1, 0, pi),
      0xffffff,
    );

    // ---- The safe door, about its hinge on the right.
    doorM
      .makeTranslation(DOOR_HINGE.x, 0, DOOR_HINGE.z)
      .multiply(tmp.makeRotationY(state.door))
      .multiply(shift.makeTranslation(-DOOR_HINGE.x, 0, -DOOR_HINGE.z))
      .premultiply(safeM);
    const D = (x, y, z, sx, sy, sz, ax, ay, az) =>
      M(x, y, z, sx, sy, sz, ax, ay, az, doorM);
    steel.put(D(0, 0, FRONT - DT / 2, DW, DH, DT), STEEL);
    // The hinge barrel down the right edge.
    knobs.put(
      D(DW / 2 + 0.002, 0, FRONT - 0.002, 0.008, DH * 0.8, 0.008),
      BEZEL,
    );
    doorFace.put(D(0, 0, FRONT + 0.0005, DW, DH, 1), 0xffffff);
    // The dial: a short drum, its face, and the knob.
    knobs.put(
      D(DIAL.x, DIAL.y, FRONT + 0.005, 2 * DIAL.r, 0.01, 2 * DIAL.r, pi / 2),
      DIALBODY,
    );
    dialFace.put(
      D(
        DIAL.x,
        DIAL.y,
        FRONT + 0.0102,
        2 * DIAL.r - 0.002,
        2 * DIAL.r - 0.002,
        1,
        0,
        0,
        state.dial,
      ),
      0xffffff,
    );
    knobs.put(
      D(DIAL.x, DIAL.y, FRONT + 0.016, 0.022, 0.012, 0.022, pi / 2),
      0x18191a,
    );
    // The handle: a hub and a lever that turns a quarter.
    knobs.put(
      D(HANDLE.x, HANDLE.y, FRONT + 0.006, 0.014, 0.012, 0.014, pi / 2),
      CHROME,
    );
    partM
      .makeTranslation(HANDLE.x, HANDLE.y, FRONT + 0.009)
      .multiply(tmp.makeRotationZ(state.handle))
      .premultiply(doorM);
    steel.put(M(-0.019, 0, 0, 0.038, 0.008, 0.006, 0, 0, 0, partM), CHROME);
    // Lou's note, stuck on slightly askew.
    sticky.put(
      D(0.048, 0.036, FRONT + 0.0011, 0.062, 0.062, 1, 0, 0, 0.07),
      0xffffff,
    );

    if (inside) {
      const S = (x, y, z, sx, sy, sz, ax, ay, az) =>
        M(x, y, z, sx, sy, sz, ax, ay, az, safeM);
      // The steel box in the wall.
      walls.put(S(0, 0, -SD, OW, OH, 1), BACKSIDE);
      walls.put(S(-OW / 2, 0, -SD / 2, SD, OH, 1, 0, pi / 2), SIDES);
      walls.put(S(OW / 2, 0, -SD / 2, SD, OH, 1, 0, -pi / 2), SIDES);
      walls.put(S(0, -OH / 2, -SD / 2, OW, SD, 1, -pi / 2), FLOOR);
      walls.put(S(0, OH / 2, -SD / 2, OW, SD, 1, pi / 2), ROOF);
      const fl = -OH / 2;
      // The doily, the saucer, the cookie.
      const cx = -0.022,
        cz = -0.058;
      doily.put(
        S(cx, fl + 0.0007, cz, 0.104, 0.104, 1, -pi / 2, 0.3),
        0xffffff,
      );
      saucer.put(S(cx, fl + 0.0062, cz, 0.088, 0.009, 0.088, pi), 0xf1eee6);
      saucerTop.put(S(cx, fl + 0.0108, cz, 0.087, 0.087, 1, -pi / 2), 0xffffff);
      const ky = fl + 0.0112;
      cookie.put(
        S(cx + 0.002, ky + 0.0045, cz + 0.001, 0.064, 0.009, 0.062),
        0xbf8748,
      );
      cookieTop.put(
        S(cx + 0.002, ky + 0.0092, cz + 0.001, 0.063, 0.061, 1, -pi / 2, 0.8),
        0xffffff,
      );
      for (let i = 0; i < 6; i++) {
        const a = i * 1.9 + 0.4,
          r = 0.007 + (i % 3) * 0.007;
        chips.put(
          S(
            cx + 0.002 + r * cos(a),
            ky + 0.0094,
            cz + 0.001 + r * sin(a),
            0.0055,
            0.003,
            0.0048,
          ),
          0x3a2114,
        );
      }
      // The card, folded into a tent and set beside the saucer, angled to
      // whoever opens the door.
      tentM
        .makeTranslation(0.064, fl + 0.0007, -0.05)
        .multiply(tmp.makeRotationY(-0.35))
        .premultiply(safeM);
      const ch = 0.032,
        lean = 0.32;
      card.put(
        M(
          0,
          (ch / 2) * cos(lean),
          (ch / 2) * sin(lean),
          0.05,
          ch,
          1,
          -lean,
          0,
          0,
          tentM,
        ),
        0xffffff,
      );
      cardBack.put(
        M(
          0,
          (ch / 2) * cos(lean),
          -(ch / 2) * sin(lean),
          0.05,
          ch,
          1,
          lean,
          pi,
          0,
          tentM,
        ),
        0xf6f1e4,
      );
    }

    for (const q of pools) {
      q.mesh.instanceMatrix.needsUpdate = true;
      q.mesh.instanceColor.needsUpdate = true;
    }
    return idle;
  }
  redraw = () => {
    if (rig) rig.asleep = false;
    draw(clock);
  };
  draw(0);

  // ---- The clock and the hand.
  group(X0, 0, Z0, 0, () => {
    rig = animateParts(
      0,
      PY,
      0,
      (m, t) => draw(t),
      () => {},
      14,
    );
    touch(
      0,
      PY,
      0.03,
      0.2,
      1.9,
      () =>
        state.phase === "crooked"
          ? "Straighten the picture"
          : state.phase === "shown"
            ? "Open the safe"
            : "Close the safe",
      (audio, notify) => use(audio, notify),
      () => !state.plan,
    );
  });

  function begin(run, rest, extra = {}) {
    state.plan = { run, rest, ...extra };
    state.t0 = null;
    if (rig) rig.asleep = false;
  }
  function use(audio, notify) {
    if (state.plan) return;
    if (state.phase === "crooked") {
      state.phase = "straightening";
      begin(straightening, "shown");
      audio?.toy?.("pop", [[84, 0.2]], 0.16);
      notify?.(
        "It swings level, and keeps going. Behind it, in the wall: a little grey safe with a sticky note on the door. “L 12 - R 7 - L 33, it's the super's birthday.”",
        7000,
      );
    } else if (state.phase === "shown") {
      state.phase = "opening";
      begin(opening, "open", dialPlan());
      audio?.toy?.("pop", [[88, 0.2]], 0.16);
      notify?.(
        "Left to 12, right to 7, left to 33. Inside, on a doily: a chocolate chip cookie on a saucer, and a little folded card. “for whoever straightens pictures”",
        8000,
      );
      found();
    } else if (state.phase === "open") {
      state.phase = "closing";
      begin(closing, "crooked", { r3: state.dial });
      audio?.toy?.("pop", [[81, 0.2]], 0.16);
    }
  }
  function found() {
    if (state.seen) return;
    state.seen = true;
    worked.listen?.("egg", {
      id: "crooked-picture",
      name: "For whoever straightens pictures",
      line: "Straightened the crooked watercolour in the lobby of 45 Hudson. It swung aside onto an old wall safe, the combination was the super's birthday, and inside was a chocolate chip cookie on a doily, for whoever straightens pictures.",
    });
  }

  // For scripts: each jumps straight to where the use would end.
  function snap(phase) {
    state.plan = null;
    state.t0 = null;
    state.phase = phase;
    state.roll = phase === "crooked" ? CROOKED : 0;
    state.swing = phase === "crooked" ? 0 : SWUNG;
    state.handle = phase === "open" ? -pi / 2 : 0;
    state.door = phase === "open" ? DOOR_OPEN : 0;
    state.dial = phase === "open" ? at(33) : 0.37;
    redraw();
  }
  window.__duetCrookedPicture = {
    straighten: () => snap("shown"),
    open: () => {
      snap("open");
      found();
    },
    reset: () => snap("crooked"),
    get state() {
      const { plan, ...rest } = state;
      return { ...rest, busy: !!plan };
    },
  };
}
