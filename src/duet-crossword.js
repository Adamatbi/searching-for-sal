// Mel's crossword, left on the payphone shelf. Thursday is puzzle night at
// 49 Hudson: the Ledger's Thursday Square, done in ink, with her mother on
// the line from Sunnyside. This evening she tried the film people's phone on
// the east sidewalk, got a recording instead of Queens, and went upstairs to
// ring from the kitchen, leaving the paper folded small on the shelf with
// her pen across it. About two thirds is filled in, with a few letters
// struck out and rewritten, TOKEN tried in the margin with a question mark,
// GREEN left empty, and the starred riddle at 11 Down not yet answered.
// One corner of the fold lifts whenever the wind comes along the block.
import * as T from "three";
import {
  add,
  plane,
  line,
  box,
  group,
  canvas,
  shapes,
  animateParts,
  pi,
} from "./render.js";
import { hand } from "./handwriting.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

const { sin, max, sqrt } = Math;

// The call box (payphone.js callBox) stands at (10.514, -9.091) turned a
// quarter turn, its shelf top at 0.972 m. The housing and dial unit take the
// back of the shelf, the coin return its right side, so the paper lies in
// the free strip along the front lip, left of the coin return.
const box0 = { x: 10.514, z: -9.091, yaw: pi / 2, top: 0.972 };
const spot = { x: -0.07, z: 0.167, yaw: -0.05 };
// An eighth of a Ledger page, folded to the puzzle.
const W = 0.21,
  H = 0.145,
  L = 0.052; // the lifting corner, bottom left
const lift = 0.0013;
const CW = 1024,
  CH = 708;

// Grid rows, # for black squares. Original to this street.
const grid = [
  "##MIAMI####",
  "N###T######",
  "I###R###G#S",
  "G#I#ASTORIA",
  "H#N#I#H#E#L",
  "TOKEN#U#E##",
  "O#####R#N##",
  "W#####S####",
  "L###HUDSON#",
  "######A####",
  "##SUNNYSIDE",
];
const N = grid.length;
const clues = {
  across: {
    MIAMI: "Little ___, it joins the Ohio east of Cincinnati (5)",
    ASTORIA: "Queens neighborhood at the end of the N (7)",
    TOKEN: "Brass coin the turnstiles stopped taking (5)",
    HUDSON: "Street, river or explorer (6)",
    SUNNYSIDE: "Queens neighborhood, or how to fry an egg (9)",
  },
  down: {
    NIGHTOWL: "Late worker, or the bar at 49 Hudson (5,3)",
    ATRAIN: "Take the ___, Strayhorn’s way uptown (1,5)",
    INK: "How the brave do this puzzle (3)",
    GREEN: "Like envy, or a rookie (5)",
    SAL: "All of Hudson Street is looking for me. I hide in every saltcellar and every basil pot. (3)",
    THURSDAY: "When this square is hardest (8)",
  },
};
// Squares Mel has not filled: GREEN, the O and E of TOKEN, and the riddle.
const blank = new Set([
  "2,8",
  "4,8",
  "5,8",
  "6,8",
  "5,1",
  "5,3",
  "2,10",
  "4,10",
]);
const riddle = ["2,10", "4,10"];
// Letters struck out and written again: [row, col, first try].
const struck = [
  [10, 8, "T"],
  [7, 0, "V"],
  [3, 7, "I"],
];

function numbering() {
  const at = {},
    words = [];
  let n = 1;
  const open = (r, c) =>
    r >= 0 && c >= 0 && r < N && c < N && grid[r][c] !== "#";
  for (let r = 0; r < N; r++)
    for (let c = 0; c < N; c++) {
      if (!open(r, c)) continue;
      const a = !open(r, c - 1) && open(r, c + 1),
        d = !open(r - 1, c) && open(r + 1, c);
      if (!a && !d) continue;
      at[r + "," + c] = n;
      for (const [go, dr, dc, list] of [
        [a, 0, 1, "across"],
        [d, 1, 0, "down"],
      ]) {
        if (!go) continue;
        let w = "";
        for (let k = 0; open(r + dr * k, c + dc * k); k++)
          w += grid[r + dr * k][c + dc * k];
        words.push([list, n, w]);
      }
      n++;
    }
  return { at, words };
}

const cell = 51,
  gx = 26,
  gy = 104;
const inkBlue = "#1d2a5c";

function letter(c, r, col, ch, seed, size = 40) {
  const v = variation(seed);
  c.save();
  c.translate(
    gx + (col + 0.5) * cell + v(-3, 3),
    gy + (r + 0.62) * cell + v(-2, 3),
  );
  c.rotate(v(-0.12, 0.1));
  c.font = hand("mel", size);
  c.fillStyle = inkBlue;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(ch, 0, 0);
  c.restore();
}

function paint(c, solved) {
  const { at, words } = numbering();
  const ink = "#25221f";
  c.fillStyle = "#ece4d0";
  c.fillRect(0, 0, CW, CH);
  // Newsprint tone and the soft crease of the last fold.
  const v = variation(4429);
  for (let k = 0; k < 900; k++) {
    c.fillStyle = `rgba(110,92,64,${v(0.02, 0.06)})`;
    c.fillRect(v(0, CW), v(0, CH), v(1, 3), v(1, 3));
  }
  c.fillStyle = "rgba(120,96,62,.12)";
  c.fillRect(0, CH - 6, CW, 6);
  c.fillStyle = "rgba(120,96,62,.1)";
  c.fillRect(CW - 7, 0, 7, CH);

  // Folio and title.
  c.fillStyle = ink;
  c.font = "bold 15px Arial, sans-serif";
  c.fillText("C8   THE NEW YORK LEDGER   THURSDAY, OCTOBER 29, 2026", 26, 28);
  c.fillRect(26, 38, CW - 52, 2);
  c.font = 'bold 34px Georgia, "Times New Roman", serif';
  c.fillText("The Thursday Square", 26, 82);
  c.font = 'italic 17px Georgia, "Times New Roman", serif';
  c.fillText("Edited by R. Okafor. Answers next Thursday.", 384, 82);

  // The grid.
  for (let r = 0; r < N; r++)
    for (let col = 0; col < N; col++) {
      const x = gx + col * cell,
        y = gy + r * cell;
      c.fillStyle = ink;
      c.fillRect(x, y, cell + 1, cell + 1);
      if (grid[r][col] === "#") continue;
      c.fillStyle = "#f1eadb";
      c.fillRect(x + 1.5, y + 1.5, cell - 2, cell - 2);
      const n = at[r + "," + col];
      if (n) {
        c.fillStyle = ink;
        c.font = "13px Arial, sans-serif";
        c.fillText(String(n), x + 4, y + 14);
      }
    }
  // Mel's letters.
  const struckAt = Object.fromEntries(
    struck.map(([r, col, ch]) => [r + "," + col, ch]),
  );
  for (let r = 0; r < N; r++)
    for (let col = 0; col < N; col++) {
      const key = r + "," + col;
      if (grid[r][col] === "#") continue;
      if (blank.has(key) && !(solved && riddle.includes(key))) continue;
      const seed = 9100 + r * 31 + col;
      if (struckAt[key]) {
        // The first try, crossed through, the answer squeezed in beside it.
        c.save();
        c.globalAlpha = 0.85;
        letter(c, r, col, struckAt[key], seed + 7, 34);
        c.restore();
        const x = gx + col * cell,
          y = gy + r * cell;
        c.strokeStyle = inkBlue;
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(x + 9, y + cell - 12);
        c.lineTo(x + cell - 9, y + 16);
        c.moveTo(x + 11, y + cell - 18);
        c.lineTo(x + cell - 12, y + 22);
        c.stroke();
        c.save();
        c.translate(cell * 0.24, -cell * 0.26);
        letter(c, r, col, grid[r][col], seed, 26);
        c.restore();
      } else letter(c, r, col, grid[r][col], seed);
    }

  // Clues.
  let y = 120;
  const x0 = 612,
    width = CW - x0 - 118;
  const wrap = (text, font, lead, indent = 0) => {
    c.font = font;
    const parts = text.split(" ");
    let row = "";
    let first = true;
    for (const p of parts) {
      const next = row ? row + " " + p : p;
      if (c.measureText(next).width > width - (first ? 0 : indent) && row) {
        c.fillText(row, x0 + (first ? 0 : indent), y);
        y += lead;
        row = p;
        first = false;
      } else row = next;
    }
    c.fillText(row, x0 + (first ? 0 : indent), y);
    y += lead;
  };
  const marks = {};
  for (const list of ["across", "down"]) {
    c.fillStyle = ink;
    c.font = "bold 16px Arial, sans-serif";
    c.fillText(list.toUpperCase(), x0, y);
    y += 21;
    for (const [l, n, w] of words) {
      if (l !== list) continue;
      marks[w] = y;
      c.fillStyle = ink;
      wrap(
        n + "  " + clues[list][w],
        '16px Georgia, "Times New Roman", serif',
        19,
        20,
      );
    }
    y += 10;
  }

  // In the margins, in ink: a star by the riddle, TOKEN tried and doubted.
  c.save();
  c.fillStyle = inkBlue;
  c.strokeStyle = inkBlue;
  c.lineWidth = 2.5;
  const star = (x, y0, r) => {
    c.beginPath();
    for (let k = 0; k < 5; k++) {
      const a = -pi / 2 + (k * 4 * pi) / 5;
      c[k ? "lineTo" : "moveTo"](x + r * Math.cos(a), y0 + r * sin(a));
    }
    c.closePath();
    c.stroke();
  };
  star(x0 - 14, marks.SAL - 6, 9);
  c.font = hand("mel", 34);
  c.save();
  c.translate(CW - 104, marks.TOKEN + 4);
  c.rotate(-0.09);
  c.fillText("TOKEN?", 0, 0);
  c.restore();
  c.beginPath();
  c.moveTo(CW - 108, marks.TOKEN - 5);
  c.quadraticCurveTo(CW - 116, marks.TOKEN - 12, CW - 124, marks.TOKEN - 7);
  c.stroke();
  c.font = hand("mel", 28);
  c.save();
  c.translate(gx + 4, CH - 13);
  c.rotate(-0.04);
  c.fillText(solved ? "Ma — got it. S A L." : "Ma — 11 Down??", 0, 0);
  c.restore();
  c.restore();
}

// The underside of the page and the page beneath: columns of small type
// too far gone to read.
function paintBack(c) {
  c.fillStyle = "#e6decb";
  c.fillRect(0, 0, CW, CH);
  const v = variation(818);
  for (let col = 0; col < 4; col++)
    for (let y = 40; y < CH - 20; y += 15) {
      if (v() < 0.06) {
        y += 30;
        continue;
      }
      c.fillStyle = `rgba(48,42,36,${v(0.32, 0.5)})`;
      c.fillRect(24 + col * 250, y, v(150, 228), 6);
    }
}

function flapGeometry(back) {
  // In the sheet's frame, with the top of the page towards -z. The canvas
  // maps u from -W/2 to W/2 and v from the bottom edge (z = H/2) up.
  const C = [-W / 2, 0, H / 2],
    A = [-W / 2 + L, 0, H / 2],
    B = [-W / 2, 0, H / 2 - L];
  const tri = back ? [C, B, A] : [C, A, B];
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(tri.flat(), 3));
  g.setAttribute(
    "uv",
    new T.Float32BufferAttribute(
      tri.flatMap(([x, , z]) => [0.5 + x / W, 0.5 - z / H]),
      2,
    ),
  );
  g.computeVertexNormals();
  return g;
}

export function crossword() {
  let solved = false;
  const sheet = canvas(
    "duetXword",
    CW,
    CH,
    (c) => paint(c, false),
    false,
    520000,
    true,
  );
  canvas("duetXwordBack", CW, CH, paintBack, false, 90000);
  shapes.duetXwordFlap ??= flapGeometry(false);
  shapes.duetXwordFlapUnder ??= flapGeometry(true);

  const M = new T.Vector3(-W / 2 + L / 2, 0, H / 2 - L / 2),
    axis = new T.Vector3(-1, 0, -1).normalize(),
    to = new T.Matrix4(),
    from = new T.Matrix4().makeTranslation(-M.x, -M.y, -M.z);
  to.makeTranslation(M.x, M.y, M.z);
  // Gusts come along the block every few seconds; the corner stands up,
  // trembles while the gust lasts, and settles back on the fold.
  const gust = (t) => {
    const g = Math.min(
      1,
      max(0, sin(0.43 * t) * sin(0.97 * t + 1.3) + 0.25 * sin(0.21 * t + 2)),
    );
    return g * g;
  };

  group(box0.x, box0.top, box0.z, box0.yaw, () =>
    group(spot.x, 0, spot.z, spot.yaw, () => {
      // The folded layers, then the printed face.
      box(0, lift / 2, 0, W, lift, H, 0xd8cfba, "white");
      box(
        0.0012,
        lift * 0.3,
        0.0014,
        W,
        lift * 0.6,
        H,
        0xcfc5ae,
        "white",
        0.008,
      );
      plane(
        0,
        lift + 0.0001,
        0,
        W,
        H,
        0xffffff,
        "duetXword",
        0,
        -pi / 2,
        0,
        "label",
      );
      // Under the lifting corner, the page below.
      add(
        "duetXwordFlap",
        0,
        lift + 0.0005,
        0,
        1,
        1,
        1,
        0xffffff,
        "duetXwordBack",
        0,
        0,
        0,
        "label",
      );
      group(0, lift + 0.0009, 0, 0, () =>
        animateParts(
          0,
          0,
          0,
          (m, time) => {
            const g = gust(time);
            const a =
              0.62 * g +
              0.05 * g * sin(17 * time) +
              0.03 * g * sin(29 * time + 1);
            m.makeRotationAxis(axis, a).premultiply(to).multiply(from);
            return false;
          },
          () => {
            add(
              "duetXwordFlap",
              0,
              0,
              0,
              1,
              1,
              1,
              0xffffff,
              "duetXword",
              0,
              0,
              0,
              "label",
            );
            add(
              "duetXwordFlapUnder",
              0,
              -0.0002,
              0,
              1,
              1,
              1,
              0xd9d0bb,
              "duetXwordBack",
              0,
              0,
              0,
              "label",
            );
          },
          8,
        ),
      );
      // Mel's pen across the top of the page: black barrel, gold band and
      // clip, the cap posted on the end.
      const y = lift + 0.0058;
      const p0 = [0.074, y, -0.046],
        p1 = [-0.052, y, 0.006];
      line(...p0, ...p1, 0.0056, 0x16161a, "pole", "white", "metal");
      const d = [p1[0] - p0[0], 0, p1[2] - p0[2]],
        n = sqrt(d[0] * d[0] + d[2] * d[2]);
      const at = (k) => [p0[0] + (d[0] * k) / n, y, p0[2] + (d[2] * k) / n];
      line(
        ...at(0.052),
        ...at(0.056),
        0.0059,
        0xc49a45,
        "pole",
        "white",
        "alloy",
      );
      line(
        ...at(n),
        ...at(n + 0.012),
        0.0036,
        0x16161a,
        "pole",
        "white",
        "metal",
      );
      line(
        ...at(n + 0.012),
        ...at(n + 0.021),
        0.0018,
        0xd2ab55,
        "pole",
        "white",
        "alloy",
      );
      const c0 = at(0.006),
        c1 = at(0.046);
      line(
        c0[0],
        y + 0.0058,
        c0[2],
        c1[0],
        y + 0.006,
        c1[2],
        0.0011,
        0xd2ab55,
        "pole",
        "white",
        "alloy",
      );
    }),
  );

  // The middle of the paper in world terms.
  const cx = box0.x + spot.z,
    cz = box0.z - spot.x;
  let egg = false;
  touch(
    cx,
    box0.top + 0.01,
    cz,
    0.1,
    0.9,
    () => (solved ? "Read Mel’s crossword" : "Fill in the last answer"),
    (audio, tell) => {
      if (!solved) {
        solved = true;
        // The nib scratching two letters into the squares.
        audio?.toy?.("wind");
        const img = sheet.image,
          c = img.getContext("2d");
        c.setTransform(img.width / CW, 0, 0, img.height / CH, 0, 0);
        paint(c, true);
        sheet.needsUpdate = true;
        tell?.("11 Down: S, A, L. In ink.", 3600);
      } else
        tell?.(
          "The Thursday Square, folded small. GREEN is still empty.",
          3600,
        );
      if (!egg) {
        egg = true;
        worked.listen?.("egg", {
          id: "crossword",
          name: "In ink",
          line: "Filled in the riddle on Mel’s Thursday crossword, left folded on the payphone shelf with her pen across it. All of Hudson Street is looking for Sal.",
        });
      }
    },
  );
}
