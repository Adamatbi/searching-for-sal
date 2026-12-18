// A transistor radio on Artie North's window sill at 50 Hudson, second floor.
// It is the World Series, and at five o'clock on a Thursday the pregame is on:
// batting practice, the crowd filling in, a man reading the lineups. Artie
// sets the radio out on the stone sill, because the brick eats AM and out
// there it comes in, aerial up and turned so the stoop can hear it too.
// Taped inside the lower pane, facing the street, is his card from last
// night: nine innings of tally marks and a tenth squeezed in at the edge,
// because it went to extra innings. Above it, in the upper pane, a felt
// pennant for the Comets, an old city team of his own invention as far as
// anyone on the block can tell. Turn it up from the street and you get the
// crack of the bat and the crowd, and behind the glass a fist goes up in a
// cardigan sleeve and pumps twice.
import * as T from "three";
import {
  add,
  plane,
  line,
  ring,
  group,
  animateParts,
  shapes,
  canvas,
  pi,
} from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";
import { hand } from "./handwriting.js";

const { sin, cos, exp, min, max } = Math;

// 50 Hudson (THE PERRY) is the west building centred on z = -18 (block.js:
// group(-4, 0, 2 - 10 i, pi / 2) with i = 2). In that frame world x =
// -4 + local z and world z = -18 - local x; +z is the street. Artie's floor
// is the second, at 4.1, and this is the bay at local x = -1.82 (no air
// conditioner there; 50's is in the bay at +1.82). The stone sill outside
// (facades.js lintel) tops out at 0.435 and runs from z 0.045 to 0.328; the
// glass is at z 0 and its muntins come back to z -0.019 (sashes.js).
const bay = -1.82,
  floor = 4.1,
  sill = 0.435;

// The radio: a leatherette case, chrome grille and dial, out near the lip.
const radio = { x: -0.2, z: 0.255, w: 0.17, h: 0.105, d: 0.045 },
  base = { x: radio.x + 0.066, y: sill + radio.h, z: radio.z - 0.012 };
// Last night's card and the pennant, taped inside the glass.
const card = { x: 0.31, y: 0.74, z: -0.026, w: 0.152, h: 0.102 },
  pennant = { x: -0.585, y: 1.76, z: -0.028, length: 0.31, hoist: 0.112 };
// Artie's fist, behind the glass at the right of the lower pane. It rests
// out of sight below the sill and comes up 0.4.
const fist = { x: 0.43, y: 0.42, z: -0.21, rise: 0.4 };

const oxblood = 0x7b2620,
  chrome = 0xc9ccd0,
  strap = 0x3a2418,
  cardigan = 0x6d6350,
  skin = 0xe0b59a,
  tape = 0xe7d6a3;

function canvases() {
  // The front: a perforated grille on the left, the dial scale on the right
  // above the lit window.
  canvas("duetRadioFace", 320, 192, (c, w, h) => {
    c.fillStyle = "#d9d4c8";
    c.fillRect(0, 0, w, h);
    // Chrome bezel.
    c.strokeStyle = "#8d9096";
    c.lineWidth = 6;
    c.strokeRect(3, 3, w - 6, h - 6);
    // Grille: rows of holes on a chrome plate.
    c.fillStyle = "#b9bcc1";
    c.fillRect(14, 14, 176, h - 28);
    c.fillStyle = "#3b3a3a";
    for (let y = 24; y < h - 20; y += 11)
      for (let x = 24 + ((y / 11) % 2) * 5; x < 184; x += 11) {
        c.beginPath();
        c.arc(x, y, 3, 0, 2 * pi);
        c.fill();
      }
    // Maker's script across the grille.
    c.fillStyle = "#e8e2d2";
    c.fillRect(52, h / 2 - 15, 100, 30);
    c.fillStyle = "#7b2620";
    c.font = "italic bold 24px Georgia, serif";
    c.textAlign = "center";
    c.fillText("Starliner", 102, h / 2 + 8);
    // Dial scale, kilocycles.
    c.fillStyle = "#2b2a28";
    c.font = "bold 15px Helvetica, Arial, sans-serif";
    const marks = ["55", "7", "10", "14", "16"];
    marks.forEach((m, j) => c.fillText(m, 210 + j * 23, 52));
    c.font = "bold 13px Helvetica, Arial, sans-serif";
    c.fillText("AM", 256, 30);
    c.fillRect(204, 60, 104, 2);
    for (let j = 0; j <= 20; j++) c.fillRect(205 + j * 5, 62, 1, j % 5 ? 4 : 8);
    // The two thumbwheel legends.
    c.font = "bold 12px Helvetica, Arial, sans-serif";
    c.fillText("VOLUME", 256, h - 44);
    c.fillText("TUNING", 256, h - 24);
  });

  // The pennant's felt. u runs from the hoist to the tip; the triangle cuts
  // the corners, so the lettering keeps to the middle and shrinks.
  canvas("duetPennantFelt", 512, 192, (c, w, h) => {
    c.fillStyle = "#1d2b58";
    c.fillRect(0, 0, w, h);
    const r = variation(5150);
    for (let j = 0; j < 900; j++) {
      c.fillStyle = `rgba(255,255,255,${0.02 + 0.03 * r()})`;
      c.fillRect(r() * w, r() * h, 2, 1);
    }
    // A comet with a tail of three orange streaks, then the name.
    c.fillStyle = "#f08a24";
    for (let j = 0; j < 3; j++) c.fillRect(30, 74 + j * 16, 50 - j * 8, 8);
    star(c, 96, h / 2, 22, 10);
    c.fillStyle = "#f6f1e4";
    c.font = "bold 64px 'Arial Black', Impact, sans-serif";
    c.textBaseline = "middle";
    c.fillText("COMETS", 128, h / 2 + 3);
  });

  // Last night's card in Artie's hand. Runs go in as tally marks, and the
  // tenth inning is crammed in past the box he ruled.
  canvas("duetRadioScore", 456, 306, (c, w, h) => {
    c.fillStyle = "#f7f3e6";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(170,120,120,0.55)";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, 62);
    c.lineTo(w, 62);
    c.stroke();
    c.strokeStyle = "rgba(120,150,190,0.4)";
    c.lineWidth = 1.5;
    for (let y = 100; y < h; y += 38) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
    }
    const ink = "#1f2a4a";
    c.fillStyle = ink;
    c.strokeStyle = ink;
    c.font = hand("artie", 30, "pen");
    c.fillText("Wed. Game 5", 18, 46);
    c.font = hand("artie", 22, "pen");
    // Columns for innings 1 to 9 in a ruled box, and a 10th outside it.
    const x0 = 112,
      col = 32;
    for (let j = 0; j < 9; j++) c.fillText(String(j + 1), x0 + j * col + 9, 92);
    c.fillText("10", x0 + 9 * col + 14, 92);
    c.lineWidth = 2;
    c.strokeRect(x0 - 2, 70, 9 * col + 2, 120);
    for (let j = 1; j < 9; j++) {
      c.beginPath();
      c.moveTo(x0 - 2 + j * col, 70);
      c.lineTo(x0 - 2 + j * col, 190);
      c.stroke();
    }
    c.fillText("Road", 16, 136);
    c.fillText("Comets", 12, 176);
    const r = variation(10290);
    const tally = (n, x, y) => {
      if (!n) {
        c.beginPath();
        c.moveTo(x + 6, y - 10);
        c.lineTo(x + 18, y - 10 + 2 * r());
        c.stroke();
        return;
      }
      for (let k = 0; k < n; k++) {
        c.beginPath();
        c.moveTo(x + 5 + 6 * k, y - 22 + 3 * r());
        c.lineTo(x + 3 + 6 * k + 2 * r(), y - 2);
        c.stroke();
      }
    };
    const road = [0, 2, 0, 0, 0, 1, 0, 0, 0, 0],
      home = [0, 0, 1, 0, 0, 0, 2, 0, 0, 1];
    road.forEach((n, j) => tally(n, x0 + j * col + (j === 9 ? 10 : 0), 142));
    home.forEach((n, j) => tally(n, x0 + j * col + (j === 9 ? 10 : 0), 182));
    // The winning run circled twice.
    c.lineWidth = 2;
    for (let k = 0; k < 2; k++) {
      c.beginPath();
      c.ellipse(x0 + 9 * col + 21, 171, 17 + 2 * k, 15 - k, 0.2 * k, 0, 2 * pi);
      c.stroke();
    }
    c.font = hand("artie", 26, "pen");
    c.fillText("3 - 4  in ten!", 112, 232);
    c.font = hand("artie", 22, "pen");
    c.fillText("Game 6 tonight 8:07", 112, 280);
  });
}

function star(c, x, y, R, r) {
  c.beginPath();
  for (let j = 0; j < 10; j++) {
    const a = -pi / 2 + (j * pi) / 5,
      s = j % 2 ? r : R;
    c.lineTo(x + s * cos(a), y + s * sin(a));
  }
  c.closePath();
  c.fill();
}

// A single-sided felt triangle, hoist at x = 0 and tip at x = 1, facing +z.
function geometry() {
  if (shapes.duetPennant) return;
  const g = new T.BufferGeometry();
  g.setAttribute(
    "position",
    new T.Float32BufferAttribute([0, 0.5, 0, 0, -0.5, 0, 1, 0, 0], 3),
  );
  g.setAttribute("uv", new T.Float32BufferAttribute([0, 1, 0, 0, 1, 0.5], 2));
  g.computeVertexNormals();
  shapes.duetPennant = g;
}

function body() {
  const { x, z, w, h, d } = radio,
    y = sill + h / 2,
    front = z + d / 2;
  // Case, with rounded ends from two half-poles.
  add("box", x, y, z, w - 0.02, h, d, oxblood, "white");
  for (const s of [-1, 1])
    add("pole", x + s * (w / 2 - 0.01), y, z, 0.02, h, d, oxblood, "white");
  // Faceplate and its chrome trim.
  plane(x, y, front + 0.0006, w - 0.012, h - 0.01, 0xffffff, "duetRadioFace");
  for (const s of [-1, 1])
    add(
      "box",
      x,
      y + s * (h / 2 - 0.004),
      front - 0.002,
      w - 0.012,
      0.004,
      0.006,
      chrome,
    );
  // The lit dial window and its red needle, set into the face.
  const dx = x + w / 2 - 0.045;
  add(
    "box",
    dx,
    y + 0.005,
    front + 0.0012,
    0.052,
    0.01,
    0.001,
    0xffbf5a,
    "white",
    0,
    0,
    0,
    "glow",
  );
  add(
    "box",
    dx + 0.007,
    y + 0.006,
    front + 0.002,
    0.0012,
    0.015,
    0.0008,
    0xc0261c,
  );
  // Tuning and volume thumbwheels standing proud of the right end.
  for (const [dy, r] of [
    [0.022, 0.017],
    [-0.024, 0.015],
  ])
    add(
      "pole",
      x + w / 2 + 0.002,
      y + dy,
      z + 0.008,
      r * 2,
      0.009,
      r * 2,
      0xd8d2c2,
      "white",
      0,
      0,
      pi / 2,
    );
  // A carrying strap, arched over the top.
  const top = sill + h;
  let px = x - w / 2 + 0.018,
    py = top;
  for (let j = 1; j <= 6; j++) {
    const t = j / 6,
      nx = x - w / 2 + 0.018 + t * (w - 0.036 - 0.02),
      ny = top + 0.05 * sin(pi * t) + 0.002;
    line(px, py, z - 0.004, nx, ny, z - 0.004, 0.0045, strap, "pole", "white");
    px = nx;
    py = ny;
  }
  // The aerial's swivel.
  add(
    "ball",
    base.x,
    base.y + 0.004,
    base.z,
    0.014,
    0.012,
    0.014,
    chrome,
    "white",
    0,
    0,
    0,
    "metal",
  );
  // Feet on the stone.
  for (const s of [-1, 1])
    add(
      "box",
      x + s * 0.06,
      sill + 0.002,
      z,
      0.014,
      0.004,
      d - 0.006,
      0x222222,
    );
}

// Three chrome sections up from the swivel, leaning out to the right and a
// little back, with a ball on the tip.
const lean = { x: -0.24, z: -0.14 },
  sections = [
    [0.165, 0.0032],
    [0.155, 0.0025],
    [0.145, 0.0019],
  ];
function aerial() {
  const ux = -sin(lean.x),
    uy = cos(lean.x) * cos(lean.z),
    uz = sin(lean.z);
  let s = 0.006;
  for (const [l, r] of sections) {
    const a = [base.x + ux * s, base.y + uy * s, base.z + uz * s];
    s += l;
    const b = [base.x + ux * s, base.y + uy * s, base.z + uz * s];
    line(...a, ...b, r, chrome, "pole", "white", "metal");
    add(
      "pole",
      b[0],
      b[1] - 0.003,
      b[2],
      r * 2.6,
      0.006,
      r * 2.6,
      chrome,
      "white",
      lean.z,
      0,
      lean.x,
      "metal",
    );
  }
  add(
    "ball",
    base.x + ux * s,
    base.y + uy * s,
    base.z + uz * s,
    0.008,
    0.008,
    0.008,
    chrome,
    "white",
    0,
    0,
    0,
    "metal",
  );
}

function taped() {
  // Last night's card, a strip of masking tape across each top corner.
  plane(
    card.x,
    card.y,
    card.z,
    card.w,
    card.h,
    0xffffff,
    "duetRadioScore",
    0,
    0,
    0.035,
  );
  for (const s of [-1, 1])
    plane(
      card.x + s * (card.w / 2 - 0.006),
      card.y + card.h / 2 - 0.004 + s * 0.002,
      card.z + 0.0006,
      0.038,
      0.014,
      tape,
      "white",
      0,
      0,
      -s * 0.7,
    );
  // The pennant, taped at the hoist, the tip dropping a little.
  const { x, y, z, length, hoist } = pennant;
  add(
    "duetPennant",
    x,
    y,
    z,
    length,
    hoist,
    1,
    0xffffff,
    "duetPennantFelt",
    0,
    0,
    -0.1,
  );
  add("box", x - 0.008, y, z - 0.001, 0.018, hoist + 0.006, 0.003, 0xf6f1e4);
  for (const s of [-1, 1])
    plane(
      x - 0.004,
      y + s * 0.042,
      z + 0.0006,
      0.034,
      0.013,
      tape,
      "white",
      0,
      0,
      0.3 * s,
    );
}

export function ballgameRadio() {
  canvases();
  geometry();
  const state = { last: 0, cheered: -99, seen: false };

  group(-4, 0, -18, pi / 2, () =>
    group(bay, floor, 0, 0, () => {
      body();
      taped();

      // The aerial sways in the street's draught from its swivel, and shivers
      // when the crowd comes up.
      const E = new T.Euler();
      animateParts(
        base.x,
        base.y + 0.004,
        base.z,
        (m, time) => {
          state.last = time;
          const u = time - state.cheered,
            shake = u >= 0 && u < 3 ? 0.03 * exp(-1.4 * u) * sin(31 * u) : 0;
          E.set(
            0.02 * sin(0.61 * time + 0.4) + 0.008 * sin(1.7 * time),
            0,
            0.035 * sin(0.43 * time) + 0.012 * sin(1.31 * time + 1) + shake,
          );
          m.makeRotationFromEuler(E);
          return false;
        },
        aerial,
        24,
      );

      // Artie, behind the glass: up comes a fist, two pumps, and down.
      animateParts(
        fist.x,
        fist.y,
        fist.z,
        (m, time) => {
          const u = time - state.cheered;
          if (!(u >= 0 && u < 3.4))
            return (m.makeScale(1e-4, 1e-4, 1e-4), false);
          const up = min(1, u / 0.35) * min(1, max(0, (3.4 - u) / 0.5)),
            pump =
              u > 0.35 && u < 2.6
                ? 0.065 * max(0, sin(2 * pi * 1.25 * (u - 0.35)))
                : 0;
          m.makeTranslation(0, fist.rise * up + pump, 0).multiply(
            new T.Matrix4().makeRotationZ(
              -0.15 + 0.12 * sin(2 * pi * 1.25 * u),
            ),
          );
          return false;
        },
        () => {
          const { x, y, z } = fist;
          // Knuckles, the curled fingers and a thumb across them.
          add("ball", x, y + 0.035, z, 0.075, 0.07, 0.065, skin);
          for (let k = 0; k < 4; k++)
            add(
              "ball",
              x - 0.024 + 0.016 * k,
              y + 0.056,
              z + 0.022,
              0.02,
              0.02,
              0.022,
              skin,
            );
          add(
            "ball",
            x + 0.006,
            y + 0.03,
            z + 0.03,
            0.05,
            0.017,
            0.018,
            skin,
            "white",
            0,
            0,
            -0.2,
          );
          // Cardigan sleeve with a turned-back cuff.
          line(
            x,
            y,
            z - 0.004,
            x - 0.02,
            y - 0.3,
            z - 0.02,
            0.036,
            cardigan,
            "pole",
            "white",
          );
          ring(x - 0.002, y - 0.025, z - 0.006, 0.039, 0.01, 0x5d5444, 0, 0);
        },
        24,
      );
    }),
  );

  // Turned up from the street. The touch point is the top of the radio, in
  // world coordinates (see above).
  const at = {
    x: -4 + radio.z,
    y: floor + sill + radio.h * 0.7,
    z: -18 - (bay + radio.x),
  };
  touch(
    at.x,
    at.y,
    at.z,
    0.22,
    5.4,
    () => "Listen to the game",
    (audio) => {
      const u = state.last - state.cheered;
      if (u >= 0 && u < 2) return;
      state.cheered = state.last;
      // Crack of the bat, the stands coming up, and the organ's charge.
      audio?.toy?.("pop");
      setTimeout(() => audio?.toy?.("wind"), 180);
      setTimeout(
        () =>
          audio?.toy?.(
            "comb",
            [
              [67, 1],
              [72, 1],
              [76, 1],
              [79, 2],
              [76, 1],
              [79, 4],
            ],
            0.15,
          ),
        900,
      );
      if (!state.seen) {
        state.seen = true;
        worked.listen?.("egg", {
          id: "ballgame-radio",
          name: "Extra innings",
          line: "Turned up the World Series pregame on Artie North’s transistor, set out on the sill at 50 because the brick eats AM. Last night’s card is taped in the window for the stoop, ten innings of tally marks, and a fist went up behind the glass.",
        });
      }
    },
  );
}
