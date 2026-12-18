// Miss Alma's corner, between shifts. Miss Alma has crossed the children of
// P.S. 3 at Hudson and Grove for longer than Fern Dalton can remember, but
// Grove is dug up for the water main this week, so she is working Perry,
// and between the morning and afternoon crossings she leaves her things
// against the stone pier at the south end of 51 Hudson, the last pier
// before the corner:
//
//   - her STOP paddle, leaning on its edge against the side of the pier,
//     the grip wound in black electrical tape. The face she shows the
//     traffic is long past being a plain STOP sign: twenty-odd years of
//     children have stuck their stickers round the word, gold stars and
//     dinosaurs and rainbows, a P.S. 3 heart, a faded CLASS OF '98.
//   - her fluorescent vest, hung on the paddle handle by one strap, with
//     the little round mirror she has always worn pinned on the front (in
//     grade school Fern checked her loose tooth in it on the way home).
//     It lifts and settles in the gusts off the river.
//   - her folding stool, set up, with a paper bag on the seat (dog
//     biscuits), a sheet of gold star stickers, and a card propped against
//     the bag: "Back at 2:45! Dog biscuits for good dogs, stickers for good
//     kids (and vice versa)."
//   - her thermos on the sidewalk beside it.
//
// Take a sticker from the sheet. When the stars run out, she has put out a
// fresh sheet by the time you come past again.
import * as T from "three";
import {
  add,
  ball,
  line,
  plane,
  ring,
  pole,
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

const { sin, cos, max, min, abs } = Math;

// 51 Hudson stands in group(15.35, 0, -18, -pi/2) (block.js), local +x north
// along the front, +z out to the street. Its rusticated ground-floor piers
// are at local x +-4.543, 0.45 wide, their faces 0.25 out (facades.js); the
// bay north of the south pier has a bulkhead 0.669 high whose sill strips
// stand 0.164 out (shopfronts.js). Our origin is 0.943 north of the pier's
// centre, so the pier's north face is at x -0.718 and everything here stays
// north of it and at least 0.18 out from the bulkhead.
const ORIGIN = { x: 15.35, z: -18 - 3.6, yaw: -pi / 2 };
const PIER_FACE = -0.718;

// The paddle: an octagon 0.44 across the flats on a 1.22 m handle to its
// centre, leaning sideways so its upper left corner rests on the pier.
const R = 0.238,
  CENTRE = 1.22,
  LEAN = 0.12,
  PLANE_Z = 0.2,
  // The handle runs just behind the octagon's back face.
  HZ = -0.015;
// The corner at 7pi/8 is the one that touches the pier after the lean.
const corner = (() => {
  const a = (7 * pi) / 8,
    px = R * cos(a),
    py = CENTRE + R * sin(a);
  return px * cos(LEAN) - py * sin(LEAN);
})();
const FOOT_X = PIER_FACE - corner + 0.002;

const red = 0xb5221d,
  tape = 0x18181a,
  alu = 0xa7adb1,
  vestYellow = 0xd4f23c,
  silver = 0xd8dcdc,
  canvasBlue = 0x2c3e66,
  kraft = 0xb38c5c,
  biscuit = 0xc99a5d,
  gold = 0xf1c232;

function octagonShapes() {
  if (shapes.duetGuardOct) return;
  // Corners at pi/8 + k pi/4, so a flat runs along the top like a stop sign.
  const s = new T.Shape();
  for (let k = 0; k < 8; k++) {
    const a = pi / 8 + (k * pi) / 4;
    if (k === 0) s.moveTo(cos(a), sin(a));
    else s.lineTo(cos(a), sin(a));
  }
  s.closePath();
  const g = new T.ShapeGeometry(s);
  const p = g.attributes.position,
    uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++)
    uv.setXY(i, p.getX(i) / 2 + 0.5, p.getY(i) / 2 + 0.5);
  shapes.duetGuardOct = g;
  // The rim: an eight-sided prism, axis along z, with the same corners.
  const rim = new T.CylinderGeometry(1, 1, 1, 8, 1, false, pi / 8);
  rim.rotateX(pi / 2);
  shapes.duetGuardRim = rim;
}

// The vest seen from the front, about 0.5 wide and 0.55 tall, its left
// shoulder strap top at (-0.085, 0.55).
function vestShape() {
  if (shapes.duetGuardVest) return;
  const s = new T.Shape();
  s.moveTo(-0.25, 0);
  s.lineTo(0.25, 0);
  s.lineTo(0.25, 0.35);
  s.quadraticCurveTo(0.16, 0.37, 0.14, 0.44);
  s.lineTo(0.12, 0.55);
  s.lineTo(0.05, 0.55);
  s.quadraticCurveTo(0.03, 0.42, 0, 0.33);
  s.quadraticCurveTo(-0.03, 0.42, -0.05, 0.55);
  s.lineTo(-0.12, 0.55);
  s.lineTo(-0.14, 0.44);
  s.quadraticCurveTo(-0.16, 0.37, -0.25, 0.35);
  s.closePath();
  const g = new T.ExtrudeGeometry(s, {
    depth: 0.006,
    bevelEnabled: false,
    curveSegments: 6,
  });
  g.computeVertexNormals();
  shapes.duetGuardVest = g;
  // A five-pointed star sticker, 1 across.
  const st = new T.Shape();
  for (let k = 0; k < 10; k++) {
    const a = pi / 2 + (k * pi) / 5,
      r = k % 2 ? 0.2 : 0.5;
    if (k === 0) st.moveTo(r * cos(a), r * sin(a));
    else st.lineTo(r * cos(a), r * sin(a));
  }
  st.closePath();
  shapes.duetGuardStar = new T.ShapeGeometry(st);
}

// Stickers, each with a white die-cut border.
function sticker(c, kind, x, y, s, rot, fade, r) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.globalAlpha = fade;
  const outline = (draw) => {
    c.lineJoin = "round";
    c.strokeStyle = fade < 0.8 ? "#f1ece0" : "#ffffff";
    c.lineWidth = s * 0.22;
    draw();
    c.stroke();
  };
  const star = (rad, inner) => {
    c.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -pi / 2 + (k * pi) / 5,
        q = k % 2 ? rad * inner : rad;
      c.lineTo(q * cos(a), q * sin(a));
    }
    c.closePath();
  };
  if (kind === "star") {
    outline(() => star(s * 0.55, 0.42));
    c.fillStyle = r() < 0.6 ? "#f3c21a" : r() < 0.5 ? "#c0c4cc" : "#e0457b";
    star(s * 0.55, 0.42);
    c.fill();
  } else if (kind === "heart") {
    const h = () => {
      c.beginPath();
      c.moveTo(0, s * 0.45);
      c.bezierCurveTo(-s * 0.7, 0, -s * 0.45, -s * 0.5, 0, -s * 0.18);
      c.bezierCurveTo(s * 0.45, -s * 0.5, s * 0.7, 0, 0, s * 0.45);
    };
    outline(h);
    c.fillStyle = "#e23a5b";
    h();
    c.fill();
  } else if (kind === "smile") {
    outline(() => {
      c.beginPath();
      c.arc(0, 0, s * 0.45, 0, 2 * pi);
    });
    c.fillStyle = "#ffd726";
    c.beginPath();
    c.arc(0, 0, s * 0.45, 0, 2 * pi);
    c.fill();
    c.fillStyle = "#222";
    for (const e of [-1, 1]) {
      c.beginPath();
      c.ellipse(e * s * 0.15, -s * 0.1, s * 0.04, s * 0.08, 0, 0, 2 * pi);
      c.fill();
    }
    c.strokeStyle = "#222";
    c.lineWidth = s * 0.05;
    c.beginPath();
    c.arc(0, s * 0.02, s * 0.25, 0.2 * pi, 0.8 * pi);
    c.stroke();
  } else if (kind === "rainbow") {
    const cols = ["#e8403a", "#f39a26", "#f6d83b", "#4fb14c", "#3a7bd5"];
    outline(() => {
      c.beginPath();
      c.arc(0, s * 0.2, s * 0.6, pi, 2 * pi);
      c.closePath();
    });
    for (let k = 0; k < cols.length; k++) {
      c.strokeStyle = cols[k];
      c.lineWidth = s * 0.09;
      c.beginPath();
      c.arc(0, s * 0.2, s * (0.55 - k * 0.09), pi, 2 * pi);
      c.stroke();
    }
    c.fillStyle = "#fff";
    for (const e of [-1, 1]) {
      c.beginPath();
      c.arc(e * s * 0.38, s * 0.2, s * 0.15, 0, 2 * pi);
      c.fill();
    }
  } else if (kind === "dino") {
    const body = () => {
      c.beginPath();
      c.ellipse(0, s * 0.05, s * 0.36, s * 0.2, 0, 0, 2 * pi);
      c.moveTo(s * 0.25, -s * 0.02);
      c.lineTo(s * 0.45, -s * 0.38);
      c.lineTo(s * 0.6, -s * 0.38);
      c.lineTo(s * 0.4, s * 0.05);
      c.moveTo(-s * 0.3, 0);
      c.lineTo(-s * 0.72, s * 0.18);
      c.lineTo(-s * 0.3, s * 0.18);
      c.rect(-s * 0.22, s * 0.15, s * 0.1, s * 0.25);
      c.rect(s * 0.1, s * 0.15, s * 0.1, s * 0.25);
    };
    outline(body);
    c.fillStyle = r() < 0.5 ? "#4caf50" : "#8e5cc8";
    body();
    c.fill();
    c.fillStyle = "#f6a623";
    for (let k = 0; k < 4; k++) {
      const u = -s * 0.25 + k * s * 0.15;
      c.beginPath();
      c.moveTo(u - s * 0.06, -s * 0.12);
      c.lineTo(u, -s * 0.27);
      c.lineTo(u + s * 0.06, -s * 0.12);
      c.fill();
    }
    c.fillStyle = "#111";
    c.beginPath();
    c.arc(s * 0.52, -s * 0.33, s * 0.025, 0, 2 * pi);
    c.fill();
  } else if (kind === "rocket") {
    const body = () => {
      c.beginPath();
      c.moveTo(0, -s * 0.6);
      c.quadraticCurveTo(s * 0.22, -s * 0.3, s * 0.18, s * 0.3);
      c.lineTo(s * 0.32, s * 0.5);
      c.lineTo(-s * 0.32, s * 0.5);
      c.lineTo(-s * 0.18, s * 0.3);
      c.quadraticCurveTo(-s * 0.22, -s * 0.3, 0, -s * 0.6);
    };
    outline(body);
    c.fillStyle = "#e9eef2";
    body();
    c.fill();
    c.fillStyle = "#d33";
    c.beginPath();
    c.moveTo(0, -s * 0.6);
    c.quadraticCurveTo(s * 0.12, -s * 0.45, s * 0.16, -s * 0.3);
    c.lineTo(-s * 0.16, -s * 0.3);
    c.quadraticCurveTo(-s * 0.12, -s * 0.45, 0, -s * 0.6);
    c.fill();
    c.fillStyle = "#2f7fd8";
    c.beginPath();
    c.arc(0, -s * 0.08, s * 0.08, 0, 2 * pi);
    c.fill();
    c.fillStyle = "#f79a1d";
    c.beginPath();
    c.moveTo(-s * 0.12, s * 0.5);
    c.lineTo(0, s * 0.75);
    c.lineTo(s * 0.12, s * 0.5);
    c.fill();
  } else if (kind === "cat") {
    const head = () => {
      c.beginPath();
      c.moveTo(-s * 0.4, -s * 0.05);
      c.lineTo(-s * 0.38, -s * 0.48);
      c.lineTo(-s * 0.15, -s * 0.28);
      c.lineTo(s * 0.15, -s * 0.28);
      c.lineTo(s * 0.38, -s * 0.48);
      c.lineTo(s * 0.4, -s * 0.05);
      c.quadraticCurveTo(s * 0.4, s * 0.38, 0, s * 0.38);
      c.quadraticCurveTo(-s * 0.4, s * 0.38, -s * 0.4, -s * 0.05);
    };
    outline(head);
    c.fillStyle = "#f08c3a";
    head();
    c.fill();
    c.fillStyle = "#1c1c1c";
    for (const e of [-1, 1]) {
      c.beginPath();
      c.arc(e * s * 0.15, 0, s * 0.05, 0, 2 * pi);
      c.fill();
    }
    c.fillStyle = "#e7778d";
    c.beginPath();
    c.arc(0, s * 0.1, s * 0.04, 0, 2 * pi);
    c.fill();
  } else {
    // A round or oblong word sticker.
    const [text, bg, ink, wide] = kind;
    const w = s * (wide ? 1.1 : 0.5),
      h = s * (wide ? 0.42 : 0.5);
    const shape = () => {
      c.beginPath();
      if (wide) c.roundRect(-w, -h, 2 * w, 2 * h, h * 0.5);
      else c.arc(0, 0, w, 0, 2 * pi);
    };
    outline(shape);
    c.fillStyle = bg;
    shape();
    c.fill();
    c.fillStyle = ink;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `bold ${Math.round(s * (wide ? 0.34 : 0.32))}px Arial`;
    const lines = text.split("|");
    lines.forEach((t, i) =>
      c.fillText(t, 0, (i - (lines.length - 1) / 2) * s * 0.34),
    );
  }
  c.restore();
}

function paint() {
  // The face toward the street: the stop sign under its stickers.
  canvas(
    "duetGuardFace",
    512,
    512,
    (c, w, h) => {
      const oct = (rad) => {
        c.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = pi / 8 + (k * pi) / 4;
          c.lineTo(w / 2 + rad * cos(a), h / 2 - rad * sin(a));
        }
        c.closePath();
      };
      c.fillStyle = "#f2efe8";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#b5221d";
      oct(w / 2);
      c.fill();
      c.strokeStyle = "#f3efe6";
      c.lineWidth = 12;
      oct(w / 2 - 20);
      c.stroke();
      // Scuffs from years of being carried under an arm.
      const r = variation(2245);
      for (let k = 0; k < 40; k++) {
        c.fillStyle = `rgba(255,235,225,${0.05 + 0.08 * r()})`;
        c.fillRect(r() * w, r() * h, 2 + r() * 14, 1 + r() * 3);
      }
      c.fillStyle = "#f6f2ea";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = "bold 150px Arial";
      c.fillText("STOP", w / 2, h / 2 + 6, w * 0.72);
      // Stickers, crowded round the word, the oldest paled by the sun.
      const kinds = [
        "star",
        "star",
        "star",
        "heart",
        "smile",
        "rainbow",
        "dino",
        "dino",
        "rocket",
        "cat",
        "star",
        "heart",
        ["A+", "#2b8fd6", "#fff"],
        ["I ♥|P.S. 3", "#ffffff", "#c8202f", true],
        ["CLASS OF|'98", "#3a5fa8", "#f1d36a"],
        ["GOOD|JOB!", "#5bbf5a", "#fff"],
        ["WOW", "#f39a26", "#fff"],
        ["READ!", "#9a59c9", "#fff"],
        "star",
        "smile",
        "dino",
        "rainbow",
        "star",
        "heart",
        "star",
        "cat",
        "rocket",
        "star",
      ];
      const spots = [];
      for (let k = 0; k < 140 && spots.length < kinds.length; k++) {
        const a = r() * 2 * pi,
          d = (0.18 + 0.27 * r()) * w,
          x = w / 2 + d * cos(a),
          y = h / 2 + d * sin(a) * 1.05;
        // Keep the middle of the word mostly clear.
        if (abs(y - h / 2) < 62 && abs(x - w / 2) < 150 && r() < 0.85) continue;
        if (spots.some(([X, Y]) => (X - x) ** 2 + (Y - y) ** 2 < 46 ** 2))
          continue;
        spots.push([x, y]);
      }
      spots.forEach(([x, y], i) => {
        const kind = kinds[i];
        const old = Array.isArray(kind) && kind[0].includes("98");
        sticker(
          c,
          kind,
          x,
          y,
          (Array.isArray(kind) ? 64 : 50) + r() * 16,
          (r() - 0.5) * 0.9,
          old ? 0.55 : r() < 0.25 ? 0.72 : 1,
          r,
        );
      });
      // Two stickers peeled half off, curling white backs showing.
      for (const [x, y] of [
        [w * 0.22, h * 0.25],
        [w * 0.78, h * 0.76],
      ]) {
        c.fillStyle = "#efe9db";
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + 26, y + 4);
        c.lineTo(x + 8, y + 24);
        c.closePath();
        c.fill();
      }
    },
    false,
    512 * 512,
  );
  // The face toward the shop window: a plain old stop sign.
  canvas(
    "duetGuardBack",
    256,
    256,
    (c, w, h) => {
      c.fillStyle = "#b5221d";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#f3efe6";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = "bold 76px Arial";
      c.fillText("STOP", w / 2, h / 2 + 4, w * 0.74);
    },
    false,
    256 * 256,
  );
  // The card propped against the bag.
  canvas(
    "duetGuardCard",
    480,
    352,
    (c, w, h) => {
      c.fillStyle = "#efe3c6";
      c.fillRect(0, 0, w, h);
      c.strokeStyle = "rgba(120,90,50,0.35)";
      c.lineWidth = 6;
      c.strokeRect(3, 3, w - 6, h - 6);
      // A strip of tape across the top.
      c.fillStyle = "rgba(240,236,214,0.85)";
      c.fillRect(w * 0.38, 0, w * 0.24, 26);
      const ink = "#1d2b52";
      write(c, "Back at 2:45!", w / 2, 78, {
        who: "miss alma",
        px: 60,
        tool: "felt",
        color: "#b5221d",
        align: "center",
      });
      write(c, "Dog biscuits for good dogs,", w / 2, 148, {
        who: "miss alma",
        px: 34,
        tool: "felt",
        color: ink,
        align: "center",
      });
      write(c, "stickers for good kids", w / 2, 196, {
        who: "miss alma",
        px: 34,
        tool: "felt",
        color: ink,
        align: "center",
      });
      write(c, "(and vice versa)", w / 2, 244, {
        who: "miss alma",
        px: 32,
        tool: "felt",
        color: ink,
        align: "center",
      });
      write(c, "Perry this week. Grove's dug up. — Miss A.", w / 2, 312, {
        who: "miss alma",
        px: 22,
        tool: "felt",
        color: ink,
        align: "center",
      });
    },
    false,
    480 * 352,
  );
  // The sticker sheet: a glossy backing with the stars already taken.
  canvas(
    "duetGuardSheet",
    200,
    260,
    (c, w, h) => {
      c.fillStyle = "#f7f3ea";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#2b8fd6";
      c.fillRect(0, 0, w, 44);
      c.fillStyle = "#fff";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = "bold 26px Arial";
      c.fillText("GOLD STARS", w / 2, 23);
      // Empty die-cut outlines where stars have gone.
      c.strokeStyle = "rgba(150,140,120,0.6)";
      c.lineWidth = 2;
      for (let row = 0; row < 3; row++)
        for (let col = 0; col < 3; col++) {
          const x = w * (0.2 + col * 0.3),
            y = 80 + row * 64;
          c.beginPath();
          for (let k = 0; k < 10; k++) {
            const a = -pi / 2 + (k * pi) / 5,
              q = k % 2 ? 10 : 25;
            c.lineTo(x + q * cos(a), y + q * sin(a));
          }
          c.closePath();
          c.stroke();
        }
    },
    false,
    200 * 260,
  );
}

// Paddle frame: the handle up +y from its rubber foot at the origin, the
// octagon centred at CENTRE, its stickered face to +z, the handle behind it.
function paddle() {
  // Handle and grip.
  pole(0, CENTRE / 2, HZ, 0.011, CENTRE, alu, "white", "metal");
  ball(0, 0.004, HZ, 0.026, 0.016, 0.026, 0x232323);
  pole(0, 0.17, HZ, 0.0145, 0.26, tape, "white", "porcelain");
  for (const y of [0.05, 0.12, 0.2, 0.28])
    ring(0, y, HZ, 0.0148, 0.0016, 0x2a2a2c, pi / 2, 0, "porcelain");
  pole(0, 0.315, HZ, 0.015, 0.03, 0x2f6fc0, "white", "porcelain");
  // A bracket and two bolts where the octagon is fixed to the handle.
  add(
    "box",
    0,
    CENTRE - 0.05,
    -0.0055,
    0.04,
    0.22,
    0.004,
    alu,
    "white",
    0,
    0,
    0,
    "metal",
  );
  // The octagon: rim, face and back.
  add("duetGuardRim", 0, CENTRE, 0, R, R, 0.006, red, "white", 0, 0, 0, "sign");
  add(
    "duetGuardOct",
    0,
    CENTRE,
    0.0032,
    R,
    R,
    1,
    0xffffff,
    "duetGuardFace",
    0,
    0,
    0,
    "sign",
  );
  add(
    "duetGuardOct",
    0,
    CENTRE,
    -0.0032,
    R,
    R,
    1,
    0xffffff,
    "duetGuardBack",
    0,
    pi,
    0,
    "sign",
  );
  for (const y of [CENTRE - 0.12, CENTRE + 0.02])
    ball(0, y, 0.0045, 0.012, 0.012, 0.004, 0xc6c8c8, "white", "metal");
}

// Vest frame: the strap top it hangs from at the origin.
function vest() {
  group(0.085, -0.55, 0, 0, () => {
    add(
      "duetGuardVest",
      0,
      0,
      0,
      1,
      1,
      1,
      vestYellow,
      "white",
      0,
      0,
      0,
      "porcelain",
    );
    // Reflective bands round the body, and up each strap.
    for (const y of [0.09, 0.2])
      add(
        "box",
        0,
        y,
        0.0072,
        0.5,
        0.035,
        0.0018,
        silver,
        "white",
        0,
        0,
        0,
        "metal",
      );
    for (const s of [-1, 1])
      add(
        "box",
        s * 0.1,
        0.41,
        0.0072,
        0.032,
        0.27,
        0.0018,
        silver,
        "white",
        0,
        0,
        s * 0.16,
        "metal",
      );
    // A hem of orange binding along the bottom.
    add(
      "box",
      0,
      0.008,
      0.0035,
      0.5,
      0.016,
      0.0075,
      0xf07f22,
      "white",
      0,
      0,
      0,
      "porcelain",
    );
    // The little round mirror, pinned on the left breast.
    ball(-0.155, 0.3, 0.0085, 0.038, 0.038, 0.004, 0xeef2f4, "white", "metal");
    ring(-0.155, 0.3, 0.0085, 0.0195, 0.0022, 0xb89a4a, 0, 0, "metal");
    line(-0.17, 0.322, 0.0105, -0.14, 0.322, 0.0105, 0.0011, 0xc9ccce);
  });
}

function stool() {
  // Seat bars along x at z +-0.14, 0.44 up; the X legs in the planes at
  // x +-0.16, pivoting on a bolt at mid height.
  for (const z of [-0.14, 0.14])
    line(-0.18, 0.44, z, 0.18, 0.44, z, 0.0095, alu, "pole", "white", "metal");
  for (const x of [-0.16, 0.16]) {
    line(x, 0.44, -0.14, x, 0, 0.16, 0.009, alu, "pole", "white", "metal");
    line(x, 0.44, 0.14, x, 0, -0.16, 0.009, alu, "pole", "white", "metal");
    ball(x, 0.2, 0, 0.018, 0.018, 0.018, 0x6f7477, "white", "metal");
    for (const z of [-0.16, 0.16])
      ball(x, 0.006, z, 0.022, 0.012, 0.022, 0x242424);
  }
  // The canvas sling, sagging a little in the middle.
  add(
    "box",
    0,
    0.432,
    0,
    0.33,
    0.006,
    0.28,
    canvasBlue,
    "white",
    0,
    0,
    0,
    "porcelain",
  );
}

export function crossingGuard() {
  octagonShapes();
  vestShape();
  paint();
  const r = variation(6131);
  const phase = r() * 20;
  // Gusts off the river: mostly calm, now and then a lift.
  const gust = (t) => {
    const a = 0.5 + 0.5 * sin(0.37 * t + phase) * sin(0.11 * t + 2.1);
    return max(0, min(1, a * a * 1.6 + 0.08 * sin(2.3 * t)));
  };
  const state = { now: 0, taken: 0, at: 0, seen: false };
  const STARS = 6;

  group(ORIGIN.x, 0, ORIGIN.z, ORIGIN.yaw, () => {
    // The paddle, leaning on the pier's north face.
    group(FOOT_X, 0, PLANE_Z, 0, paddle, 1, 0, LEAN);

    // The vest, hung by its left strap on the handle 0.9 m up.
    const along = 0.906,
      px = FOOT_X - along * sin(LEAN),
      py = along * cos(LEAN),
      pz = PLANE_Z + 0.004;
    const e = new T.Euler(0, 0, 0, "YXZ");
    animateParts(
      px,
      py,
      pz,
      (m, time) => {
        state.now = time;
        const g = gust(time);
        // Out from the window (negative x-rotation lifts the hem toward
        // the street) and a little sideways.
        e.set(
          -0.015 - 0.06 * g + 0.01 * sin(1.7 * time),
          0,
          -0.02 * g + 0.012 * sin(1.3 * time + 1),
        );
        m.makeRotationFromEuler(e);
        return false;
      },
      () => group(px, py, pz, 0, vest),
      14,
    );

    // The stool and what is on it.
    group(0.22, 0, 0.5, 0, () => {
      stool();
      const seat = 0.436;
      // The paper bag, its top rolled down, biscuits showing.
      add(
        "box",
        0.1,
        seat + 0.07,
        -0.06,
        0.12,
        0.14,
        0.08,
        kraft,
        "white",
        0,
        0,
        0,
        "porcelain",
      );
      add(
        "box",
        0.1,
        seat + 0.145,
        -0.06,
        0.126,
        0.02,
        0.086,
        0xa57f50,
        "white",
        0,
        0,
        0,
        "porcelain",
      );
      const bone = (x, y, z, ry, rx = 0) =>
        group(
          x,
          y,
          z,
          ry,
          () => {
            pole(0, 0, 0, 0.007, 0.05, biscuit, "white", "porcelain");
            for (const a of [-1, 1])
              for (const b of [-1, 1])
                ball(
                  b * 0.006,
                  a * 0.026,
                  0,
                  0.016,
                  0.016,
                  0.012,
                  biscuit,
                  "white",
                  "porcelain",
                );
          },
          1,
          rx,
          pi / 2,
        );
      bone(0.08, seat + 0.165, -0.065, 0.4, 0.5);
      bone(0.12, seat + 0.17, -0.05, -0.7, -0.3);
      bone(-0.02, seat + 0.008, 0.11, 0.3);
      // The card, propped on the bag's front.
      plane(
        0.05,
        seat + 0.07 * cos(0.28),
        0.02 - 0.07 * sin(0.28),
        0.19,
        0.14,
        0xffffff,
        "duetGuardCard",
        0,
        -0.28,
        0,
        "label",
      );
      // The sticker sheet, flat on the seat.
      plane(
        -0.11,
        seat + 0.0012,
        0.045,
        0.1,
        0.13,
        0xffffff,
        "duetGuardSheet",
        0,
        -pi / 2,
        0,
        "label",
      );
      // The stars still on it, in the lower rows of the sheet.
      for (let k = 0; k < STARS; k++) {
        const col = k % 3,
          row = 1 + ((k / 3) | 0);
        const sx = -0.11 + (col - 1) * 0.03,
          // Canvas rows run from the wall side (z -0.02) out, 0.5 mm a px.
          sz = -0.02 + (80 + row * 64) * 0.0005,
          sy = seat + 0.0022;
        animateParts(
          sx,
          sy,
          sz,
          (m) => {
            if (k < state.taken) m.makeScale(1e-4, 1e-4, 1e-4);
            return false;
          },
          () =>
            add(
              "duetGuardStar",
              sx,
              sy,
              sz,
              0.024,
              0.024,
              1,
              gold,
              "white",
              -pi / 2,
              0,
              0,
              "metal",
            ),
          6,
        );
      }
      touch(
        -0.11,
        seat + 0.02,
        0.045,
        0.08,
        0.9,
        () =>
          state.taken < STARS
            ? "Take a sticker"
            : "Take a sticker (all gone till 2:45)",
        (audio) => {
          // A fresh sheet goes out a while after the last star is taken.
          if (state.taken >= STARS && state.now - state.at > 90)
            state.taken = 0;
          if (state.taken >= STARS) return;
          state.taken++;
          state.at = state.now;
          audio?.toy?.("pop");
          if (!state.seen) {
            state.seen = true;
            worked.listen?.("egg", {
              id: "crossing-guard",
              name: "And vice versa",
              line: "Took a gold star from Miss Alma’s stool by the corner of Perry: dog biscuits for good dogs, stickers for good kids (and vice versa).",
            });
          }
        },
        () => state.taken < STARS || state.now - state.at > 90,
      );
    });

    // The thermos on the sidewalk by the stool.
    group(0.64, 0, 0.36, 0.4, () => {
      pole(0, 0.13, 0, 0.037, 0.26, 0x2f5b3a, "white", "porcelain");
      for (const y of [0.05, 0.21])
        ring(0, y, 0, 0.0375, 0.003, 0x9b2a24, pi / 2, 0, "porcelain");
      pole(0, 0.285, 0, 0.04, 0.05, silver, "white", "metal");
      ball(0, 0.311, 0, 0.07, 0.012, 0.07, 0xb9bcbc, "white", "metal");
      line(0.037, 0.2, 0, 0.055, 0.15, 0, 0.005, 0x1e1e1e);
      line(0.055, 0.15, 0, 0.037, 0.09, 0, 0.005, 0x1e1e1e);
    });
  });
}
