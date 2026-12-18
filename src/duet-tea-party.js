// Bea's tea party. Bea, from the third floor of 47, spends her afternoons
// in Uncle Otis's room taking the long curly shavings off his bench. One
// of them became the yellow hair on Dolly, a baked potato in a pink paper
// cupcake case, named after the lady on Staten Island who mails Otis the
// boat. The Captain is her bear, in a hat folded from the newspaper. The
// third place is kept for Vera from upstairs, who comes down for a cup of
// tea on the end of Otis's bed; Bea has put out a hanky for her to sit on
// and given her the biggest acorn cap.
//
// It is laid on the chrome sill of Luca's left-hand window, the only ledge
// on the block at the height of a small girl's chin. Acorn caps are the
// cups, oak leaves the plates, a thimble with a button lid and a macaroni
// spout the teapot, on a bottle cap for a tray. Pour the tea and the
// thimble goes round the cups in turn.
import * as T from "three";
import {
  add,
  ball,
  box,
  plane,
  pole,
  line,
  ring,
  group,
  canvas,
  shapes,
  animateParts,
  pi,
} from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

const { sin, cos, hypot, atan2, min, max, abs } = Math;

// The sill: Luca's is shopfront 3. Its left bay sill tops out at 0.777 m,
// glass at z 0, front edge at z 0.197 in the shop frame (east side, the
// street towards +z). The party sits 2.2 m left of the shop's centre line.
const SILL = 0.777,
  LEFT = -2.2;

const honey = 0xb4874f,
  muzzle = 0xdcc196,
  pad = 0xd8bf94,
  jet = 0x161111,
  shaving = [0xecd291, 0xe3c47c, 0xf2dca4],
  tea = 0x7c4e25,
  silver = 0xd2d4d2,
  capRed = 0xb3261c;

// Unit shapes, built once.
function lathe(points, n) {
  return new T.LatheGeometry(
    points.map(([r, y]) => new T.Vector2(r, y)),
    n,
  );
}
function flute(g, n, depth) {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i);
    if (hypot(x, z) < 1e-7) continue;
    const k = 1 + depth * cos(n * atan2(z, x));
    p.setX(i, x * k);
    p.setZ(i, z * k);
  }
  g.computeVertexNormals();
  return g;
}
// An acorn cap stood on its stalk: diameter 1, scales outside, a smooth
// bowl inside. Inner bottom at 0.13, rim at 0.45.
shapes.duetAcornCup ??= lathe(
  [
    [0, 0],
    [0.06, 0],
    [0.075, 0.05],
    [0.2, 0.075],
    [0.33, 0.12],
    [0.43, 0.22],
    [0.49, 0.34],
    [0.5, 0.42],
    [0.47, 0.45],
    [0.44, 0.4],
    [0.4, 0.3],
    [0.3, 0.2],
    [0.15, 0.14],
    [0, 0.13],
  ],
  20,
);
// A brass thimble, open end up, in metres.
shapes.duetThimble ??= lathe(
  [
    [0, 0],
    [0.0045, 0.0006],
    [0.0068, 0.0023],
    [0.0078, 0.0048],
    [0.0082, 0.0078],
    [0.0083, 0.0108],
    [0.00835, 0.0138],
    [0.0084, 0.0168],
    [0.0087, 0.0184],
    [0.0086, 0.0203],
    [0.0078, 0.0205],
    [0.0076, 0.007],
    [0, 0.0052],
  ],
  24,
);
// The crimped skirt of a bottle cap, upside down, in metres.
shapes.duetCapSkirt ??= flute(
  lathe(
    [
      [0.0128, 0],
      [0.0145, 0.0055],
      [0.0141, 0.0058],
      [0.0124, 0.0006],
    ],
    63,
  ),
  21,
  0.05,
);
// A pleated paper cupcake case, in metres.
shapes.duetCupcakeCase ??= flute(
  lathe(
    [
      [0, 0],
      [0.019, 0],
      [0.0205, 0.002],
      [0.029, 0.021],
      [0.0285, 0.0215],
      [0.0185, 0.0015],
      [0, 0.0012],
    ],
    56,
  ),
  28,
  0.07,
);
// A pine shaving sprung into a ringlet: diameter 1, hanging 1 down.
shapes.duetCurl ??= (() => {
  const pts = [];
  for (let i = 0; i <= 48; i++) {
    const t = i / 48,
      a = t * 2.5 * 2 * pi;
    pts.push(new T.Vector3(0.5 * cos(a), -t, 0.5 * sin(a)));
  }
  return new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, 0.09, 5, false);
})();
// A paper hat: a triangle seen from the front, thinning to a ridge.
shapes.duetPaperHat ??= (() => {
  const s = new T.Shape();
  s.moveTo(0, 0);
  s.lineTo(1, 0);
  s.lineTo(0.5, 1);
  s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false });
  g.translate(-0.5, 0, -0.5);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++)
    p.setZ(i, p.getZ(i) * (1 - 0.85 * p.getY(i)));
  g.computeVertexNormals();
  return g;
})();

function paint() {
  canvas("duetOakLeaf", 128, 192, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const top = 10,
      bottom = 168,
      side = (t, s) => {
        const env = 50 * sin(pi * (0.12 + 0.82 * t)) ** 0.8;
        const lobe = 0.5 + 0.5 * abs(cos(t * pi * 4.5)) ** 0.6;
        return 64 + s * env * lobe;
      };
    c.beginPath();
    c.moveTo(64, bottom);
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      c.lineTo(side(t, -1), bottom - t * (bottom - top));
    }
    for (let i = 60; i >= 0; i--) {
      const t = i / 60;
      c.lineTo(side(t, 1), bottom - t * (bottom - top));
    }
    c.closePath();
    const g = c.createLinearGradient(0, top, 0, bottom);
    g.addColorStop(0, "#a5682f");
    g.addColorStop(0.55, "#8c5a2a");
    g.addColorStop(1, "#a37b3a");
    c.fillStyle = g;
    c.fill();
    // Freckles of a leaf that has been on the pavement a day.
    const rand = variation(4412);
    for (let k = 0; k < 40; k++) {
      c.fillStyle = `rgba(70,40,18,${rand(0.15, 0.35)})`;
      c.beginPath();
      c.arc(rand(30, 98), rand(20, 160), rand(1, 3.5), 0, 2 * pi);
      c.fill();
    }
    c.strokeStyle = "#5e3a1a";
    c.lineCap = "round";
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(64, 190);
    c.lineTo(64, top + 6);
    c.stroke();
    c.lineWidth = 1.2;
    for (let k = 0; k < 5; k++) {
      const t = (k + 0.15) / 4.5,
        y = bottom - t * (bottom - top);
      for (const s of [-1, 1]) {
        c.beginPath();
        c.moveTo(64, y + 10);
        c.lineTo(64 + s * 0.8 * (side(t, 1) - 64), y);
        c.stroke();
      }
    }
  });
  canvas("duetAcornCap", 128, 104, (c, w, h) => {
    // Rows follow the profile: the bowl at the top, the scales below.
    const g = c.createLinearGradient(0, 0, 0, h * 0.4);
    g.addColorStop(0, "#d2ad74");
    g.addColorStop(1, "#a98153");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h * 0.42);
    c.fillStyle = "#7d5c35";
    c.fillRect(0, h * 0.38, w, h);
    const rand = variation(2209);
    for (let y = h * 0.4; y < h + 6; y += 6)
      for (let x = (y / 6) % 2 ? 0 : 4; x < w + 8; x += 8) {
        c.fillStyle = ["#9a7646", "#b18a55", "#8a683e"][Math.floor(rand(0, 3))];
        c.beginPath();
        c.ellipse(x, y, 4.2, 3.4, 0, 0, 2 * pi);
        c.fill();
        c.fillStyle = "rgba(52,36,20,0.55)";
        c.fillRect(x - 3, y + 2, 6, 1.4);
      }
  });
  canvas("duetThimble", 96, 100, (c, w, h) => {
    // v runs from the dome (bottom of the canvas) to the inside (top).
    const g = c.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, "#b8a170");
    g.addColorStop(0.45, "#f4e6b8");
    g.addColorStop(1, "#a58d5c");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(60,44,20,0.55)";
    for (let y = 42; y < h; y += 4)
      for (let x = (y / 4) % 2 ? 0 : 2, k = 0; x < w; x += 4, k++) {
        c.beginPath();
        c.arc(x, y, 1.1, 0, 2 * pi);
        c.fill();
      }
    c.fillStyle = "#5c4a2c";
    c.fillRect(0, 0, w, 25);
    c.fillStyle = "rgba(70,52,24,0.8)";
    c.fillRect(0, 33, w, 2);
  });
  canvas("duetButtonLid", 48, 48, (c, w, h) => {
    const g = c.createRadialGradient(18, 16, 2, 24, 24, 24);
    g.addColorStop(0, "#fbf8f1");
    g.addColorStop(0.6, "#e4e1ea");
    g.addColorStop(1, "#cfcac0");
    c.fillStyle = g;
    c.beginPath();
    c.arc(24, 24, 23, 0, 2 * pi);
    c.fill();
    c.strokeStyle = "rgba(150,140,130,0.6)";
    c.lineWidth = 1.5;
    c.beginPath();
    c.arc(24, 24, 15, 0, 2 * pi);
    c.stroke();
    c.fillStyle = "#4b4540";
    for (const [x, y] of [
      [20, 20],
      [28, 20],
      [20, 28],
      [28, 28],
    ]) {
      c.beginPath();
      c.arc(x, y, 2.2, 0, 2 * pi);
      c.fill();
    }
  });
  canvas("duetPotato", 128, 64, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#b78c5c");
    g.addColorStop(1, "#9a7148");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    const rand = variation(7730);
    for (let k = 0; k < 160; k++) {
      c.fillStyle = `rgba(92,62,36,${rand(0.2, 0.5)})`;
      c.fillRect(rand(0, w), rand(0, h), rand(0.8, 2), rand(0.8, 2));
    }
    // Baked skin: a few darker eyes and a split where the oven caught it.
    c.strokeStyle = "rgba(70,44,24,0.8)";
    c.lineWidth = 1.4;
    for (let k = 0; k < 5; k++) {
      const x = rand(0, w),
        y = rand(12, 52);
      c.beginPath();
      c.arc(x, y, 2.5, 0.2, 2.6);
      c.stroke();
    }
    c.fillStyle = "rgba(232,212,170,0.5)";
    c.fillRect(70, 44, 18, 2);
  });
  canvas("duetNewsprint", 128, 128, (c, w, h) => {
    c.fillStyle = "#e6dfcc";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#5a5650";
    c.font = "bold 15px Georgia";
    c.textAlign = "center";
    c.fillText("TIDES", 64, 96);
    c.fillStyle = "rgba(80,78,72,0.55)";
    for (let col = 0; col < 3; col++)
      for (let y = 102; y < 126; y += 3.5)
        c.fillRect(18 + col * 32, y, 28 - ((y * 7) % 9), 1.4);
    for (let y = 70; y < 86; y += 3.5) c.fillRect(34, y, 60, 1.4);
  });
  canvas("duetHanky", 96, 96, (c, w, h) => {
    c.fillStyle = "#f6f3ea";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#5c7fb4";
    c.lineWidth = 2;
    c.strokeRect(6, 6, w - 12, h - 12);
    c.lineWidth = 1;
    c.strokeRect(11, 11, w - 22, h - 22);
    // A cross-stitched V in the corner.
    c.strokeStyle = "#3d5f96";
    c.lineWidth = 1.2;
    const stitch = (x, y) => {
      c.beginPath();
      c.moveTo(x - 1.6, y - 1.6);
      c.lineTo(x + 1.6, y + 1.6);
      c.moveTo(x + 1.6, y - 1.6);
      c.lineTo(x - 1.6, y + 1.6);
      c.stroke();
    };
    for (let k = 0; k < 5; k++) {
      stitch(66 + k * 2.4, 62 + k * 4);
      stitch(86 - k * 2.4, 62 + k * 4);
    }
  });
  // Name cards torn from a school notebook, in crayon.
  const paper = (c, w, h) => {
    c.fillStyle = "#fbf8ee";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(140,170,210,0.75)";
    for (let y = 14; y < h; y += 18) c.fillRect(0, y, w, 1.5);
  };
  canvas("duetTeaCardBack", 192, 80, paper);
  const card = (name, text, color, seed, backwards, doodle) =>
    canvas(name, 192, 80, (c, w, h) => {
      paper(c, w, h);
      const rand = variation(seed);
      let size = 46;
      c.font = `bold ${size}px "Comic Sans MS", "Chalkboard SE", "Marker Felt", sans-serif`;
      let width = c.measureText(text).width + 6 * text.length;
      const room = doodle ? 150 : 176;
      if (width > room) {
        size = Math.floor((size * room) / width);
        c.font = `bold ${size}px "Comic Sans MS", "Chalkboard SE", "Marker Felt", sans-serif`;
        width = c.measureText(text).width + 6 * text.length;
      }
      let x = (room - width) / 2 + 8;
      c.textBaseline = "middle";
      for (let i = 0; i < text.length; i++) {
        const ch = text[i],
          cw = c.measureText(ch).width;
        c.save();
        c.translate(x + cw / 2, 42 + rand(-4, 4));
        c.rotate(rand(-0.14, 0.14));
        if (i === backwards) c.scale(-1, 1);
        // Waxy: the same stroke laid down three times, slightly off.
        for (let k = 0; k < 3; k++) {
          c.globalAlpha = 0.55;
          c.fillStyle = color;
          c.fillText(ch, -cw / 2 + rand(-1, 1), rand(-1, 1));
        }
        c.restore();
        x += cw + 6;
      }
      c.globalAlpha = 1;
      if (doodle === "heart") {
        c.fillStyle = "#e0607e";
        c.beginPath();
        c.moveTo(172, 52);
        c.bezierCurveTo(150, 36, 160, 20, 172, 32);
        c.bezierCurveTo(184, 20, 194, 36, 172, 52);
        c.fill();
      } else if (doodle === "pennant") {
        c.strokeStyle = "#3b3b3b";
        c.lineWidth = 2.5;
        c.beginPath();
        c.moveTo(162, 64);
        c.lineTo(162, 18);
        c.stroke();
        c.fillStyle = "#d23b2a";
        c.beginPath();
        c.moveTo(163, 18);
        c.lineTo(188, 27);
        c.lineTo(163, 36);
        c.fill();
      }
    });
  card("duetTeaCardDolly", "DOLLY", "#d0457a", 301, -1, "heart");
  card("duetTeaCardCaptain", "CAPTAIN", "#2d58b8", 302, 6, null);
  card("duetTeaCardVera", "VERA", "#2f8a4c", 303, -1, "pennant");
}

// A folded card in front of a place, the fold along the top.
function nameCard(x, z, yaw, map) {
  group(x, 0.0004, z, yaw, () => {
    const lean = -0.35,
      half = 0.008,
      dy = half * cos(lean),
      dz = half * sin(-lean);
    plane(0, dy, dz, 0.038, 0.016, 0xffffff, map, 0, lean);
    plane(0, dy, -dz, 0.038, 0.016, 0xffffff, "duetTeaCardBack", pi, lean);
  });
}

function plate(x, z, yaw, tint) {
  plane(x, 0.0025, z, 0.045, 0.0675, tint, "duetOakLeaf", yaw, -pi / 2);
}

// The cup on its stalk; the tea is a separate rig.
const CUP_Y = 0.0032;
function cup(x, z, D) {
  add("duetAcornCup", x, CUP_Y, z, D, D, D, 0xffffff, "duetAcornCap");
}

function dolly(x, z) {
  add("duetCupcakeCase", x, 0, z, 1, 1, 1, 0xf2b8c4);
  // Stood on end in the case and leaning back on the glass.
  group(
    x,
    0.0455,
    z,
    0.12,
    () => {
      add("ball", 0, 0, 0, 0.055, 0.085, 0.045, 0xffffff, "duetPotato");
      // Clove eyes and a red wool smile.
      for (const s of [-1, 1]) {
        ball(s * 0.011, 0.0155, 0.0193, 0.0058, 0.0058, 0.004, 0x2c1b12);
        ball(
          s * 0.011 + 0.0012,
          0.017,
          0.0211,
          0.0016,
          0.0016,
          0.001,
          0x8a6a4d,
        );
      }
      line(-0.0072, 0.0035, 0.0221, -0.0028, 0.0007, 0.0231, 0.0008, 0xb3242a);
      line(-0.0028, 0.0007, 0.0231, 0.0028, 0.0007, 0.0231, 0.0008, 0xb3242a);
      line(0.0028, 0.0007, 0.0231, 0.0072, 0.0035, 0.0221, 0.0008, 0xb3242a);
      // Toothpick arms; the right one reaching for the cup.
      line(-0.024, -0.004, 0.004, -0.04, -0.018, 0.016, 0.0011, 0xe6cf9f);
      line(0.024, -0.004, 0.004, 0.042, -0.01, 0.026, 0.0011, 0xe6cf9f);
      // Otis's shavings for hair, pinned over the top and down the back.
      const rand = variation(9184),
        a = 0.0275,
        b = 0.0425,
        c = 0.0225;
      const out = new T.Vector3(),
        down = new T.Vector3(0, -1, 0),
        spin = new T.Quaternion(),
        tilt = new T.Euler();
      for (let k = 0; k < 26; k++) {
        const phi = rand(0, 1.35),
          theta = rand(0, 2 * pi);
        // Leave the face clear below the forehead.
        if (phi > 0.55 && sin(theta) > -0.15) continue;
        const px = a * sin(phi) * cos(theta),
          py = b * cos(phi),
          pz = c * sin(phi) * sin(theta);
        const d = rand(0.008, 0.012),
          hang = phi > 0.7,
          len = hang ? rand(0.022, 0.034) : rand(0.01, 0.016);
        // Ringlets hang from the sides; the top ones spring outwards.
        out.set(px / (a * a), py / (b * b), pz / (c * c)).normalize();
        if (hang) out.multiplyScalar(0.3).add(down).normalize();
        spin.setFromUnitVectors(down, out);
        tilt.setFromQuaternion(spin, "YXZ");
        add(
          "duetCurl",
          px * 1.04,
          py,
          pz * 1.04,
          d,
          len,
          d,
          shaving[k % 3],
          "white",
          tilt.x,
          tilt.y,
          tilt.z,
        );
      }
      // Bangs: three short curls across the forehead.
      for (let k = -1; k <= 1; k++)
        add(
          "duetCurl",
          k * 0.0095,
          0.036,
          0.0125,
          0.009,
          0.011,
          0.009,
          shaving[(k + 1) % 3],
          "white",
          -0.7,
          k,
        );
    },
    1,
    -0.1,
  );
}

function bear(x, z) {
  group(x, 0, z, -0.18, () => {
    ball(0, 0.034, 0, 0.058, 0.066, 0.048, honey, "white", "fur");
    ball(0, 0.031, 0.017, 0.034, 0.04, 0.018, muzzle, "white", "fur");
    for (const s of [-1, 1]) {
      // Legs out in front, pads to the street.
      ball(s * 0.017, 0.012, 0.024, 0.022, 0.021, 0.044, honey, "white", "fur");
      ball(s * 0.017, 0.013, 0.046, 0.016, 0.017, 0.004, pad);
      line(
        s * 0.024,
        0.052,
        0.006,
        s * 0.031,
        0.029,
        0.024,
        0.0085,
        honey,
        "pole",
        "white",
        "fur",
      );
      ball(s * 0.031, 0.028, 0.025, 0.017, 0.017, 0.017, honey, "white", "fur");
    }
    // The head, cocked towards Dolly.
    group(
      0,
      0.083,
      0.002,
      0,
      () => {
        ball(0, 0, 0, 0.05, 0.045, 0.044, honey, "white", "fur");
        ball(0, -0.007, 0.019, 0.022, 0.016, 0.016, muzzle, "white", "fur");
        ball(0, -0.003, 0.027, 0.008, 0.005, 0.005, 0x2a1c15);
        line(0, -0.006, 0.0272, 0, -0.011, 0.0262, 0.0005, 0x2a1c15);
        for (const s of [-1, 1]) {
          ball(s * 0.0105, 0.006, 0.0195, 0.0062, 0.0062, 0.004, jet);
          ball(
            s * 0.019,
            0.019,
            -0.002,
            0.016,
            0.016,
            0.008,
            honey,
            "white",
            "fur",
          );
          ball(s * 0.019, 0.0185, 0.0012, 0.01, 0.01, 0.003, muzzle);
        }
        // Folded from yesterday's paper, the tide table on the front.
        add(
          "duetPaperHat",
          0.002,
          0.0165,
          0,
          0.058,
          0.032,
          0.03,
          0xffffff,
          "duetNewsprint",
          0,
          0,
          -0.2,
        );
      },
      1,
      0,
      0.12,
    );
  });
}

function vera(x, z) {
  group(x, 0, z, 0.1, () => {
    box(0, 0.003, 0, 0.052, 0.006, 0.05, 0xf3efe5);
    plane(0, 0.0063, 0, 0.052, 0.05, 0xffffff, "duetHanky", 0, -pi / 2);
  });
}

// The thimble pot, built about its own base.
const SPOUT = new T.Vector3(0.016, 0.017, 0);
function pot() {
  add(
    "duetThimble",
    0,
    0,
    0,
    1,
    1,
    1,
    0xffffff,
    "duetThimble",
    0,
    0,
    0,
    "metal",
  );
  pole(0, 0.0211, 0, 0.0081, 0.0012, 0xeee9df);
  plane(0, 0.0218, 0, 0.0162, 0.0162, 0xffffff, "duetButtonLid", 0, -pi / 2);
  ball(0, 0.0236, 0, 0.0048, 0.0042, 0.0048, 0xc2262a);
  // An elbow of macaroni for the spout.
  line(0.006, 0.007, 0, 0.012, 0.0115, 0, 0.0018, 0xe9cf7a);
  line(0.012, 0.0115, 0, SPOUT.x, SPOUT.y, 0, 0.0016, 0xe9cf7a);
  // A bobby pin bent round for the handle.
  ring(-0.0105, 0.012, 0, 0.0045, 0.0007, 0x3a3330);
}

export function teaParty() {
  paint();
  // Home of the pot on its tray, then the three places.
  const H = new T.Vector3(-0.205, 0.0016, 0.122);
  const places = [
    { x: -0.104, z: 0.122, D: 0.018 },
    { x: 0.016, z: 0.124, D: 0.018 },
    { x: 0.128, z: 0.122, D: 0.024 },
  ];
  const tilt = -0.9;
  const tip = SPOUT.clone().applyAxisAngle(new T.Vector3(0, 0, 1), tilt);
  for (const p of places) {
    p.rim = CUP_Y + 0.45 * p.D;
    p.over = new T.Vector3(p.x - tip.x, p.rim + 0.011 - tip.y, p.z);
  }
  const TRAVEL = 0.75,
    TIP = 0.45,
    POUR = 0.85,
    BACK = 0.35,
    EACH = TRAVEL + TIP + POUR + BACK,
    HOME = 0.8,
    TOTAL = EACH * places.length + HOME;
  const state = {
    running: false,
    at: null,
    full: false,
    cue: -1,
    audio: null,
    found: false,
  };
  const smooth = (s) => s * s * (3 - 2 * s);
  function clock(time) {
    if (!state.running) return null;
    if (state.at === null) state.at = time;
    const t = time - state.at;
    return t < 0 ? TOTAL : t;
  }
  function level(i, t) {
    if (state.full) return 1;
    if (t === null) return 0;
    const u = t - i * EACH - TRAVEL - TIP;
    return min(1, max(0, u / POUR));
  }

  const q = new T.Quaternion(),
    p = new T.Vector3(),
    s = new T.Vector3(),
    Z = new T.Vector3(0, 0, 1),
    one = new T.Vector3(1, 1, 1),
    hidden = new T.Vector3(1e-4, 1e-4, 1e-4);
  // Where the pot is at t: its base and its tilt.
  function where(t, out) {
    if (t >= EACH * places.length) {
      const k = smooth(min(1, (t - EACH * places.length) / HOME));
      out.lerpVectors(places[places.length - 1].over, H, k);
      out.y += 0.03 * sin(pi * k);
      return 0;
    }
    const i = Math.floor(t / EACH),
      u = t - i * EACH;
    if (u < TRAVEL) {
      const k = smooth(u / TRAVEL);
      out.lerpVectors(i ? places[i - 1].over : H, places[i].over, k);
      out.y += (i ? 0.012 : 0.03) * sin(pi * k);
      return 0;
    }
    out.copy(places[i].over);
    if (u < TRAVEL + TIP) return tilt * smooth((u - TRAVEL) / TIP);
    if (u < TRAVEL + TIP + POUR) {
      if (state.cue < i) {
        state.cue = i;
        state.audio?.toy?.(
          "comb",
          [
            [91 - i * 2, 0.5],
            [88 - i * 2, 0.5],
            [93 - i * 2, 0.5],
            [86 - i * 2, 1],
          ],
          0.16,
        );
      }
      return tilt + 0.04 * sin((u - TRAVEL - TIP) * 11);
    }
    return tilt * (1 - smooth((u - TRAVEL - TIP - POUR) / BACK));
  }
  function finish() {
    state.running = false;
    state.at = null;
    state.full = true;
    state.cue = -1;
  }
  const rigs = [];
  group(15.35, 0, 2, -pi / 2, () =>
    group(LEFT, SILL, 0, 0, () => {
      // The tray, a bottle cap turned over, its cork liner up.
      group(H.x, 0, H.z, 0.4, () => {
        add(
          "duetCapSkirt",
          0,
          0.0003,
          0,
          1,
          1,
          1,
          capRed,
          "white",
          0,
          0,
          0,
          "metal",
        );
        pole(0, 0.0009, 0, 0.0128, 0.0012, capRed, "white", "metal");
        pole(0, 0.0016, 0, 0.0122, 0.0005, 0xc8a06a);
      });
      dolly(-0.122, 0.044);
      bear(0.012, 0.044);
      vera(0.124, 0.052);
      plate(-0.108, 0.122, 2.7, 0xffffff);
      plate(0.012, 0.126, 3.35, 0xf2dab4);
      plate(0.126, 0.122, 2.95, 0xffe6c2);
      for (const c of places) cup(c.x, c.z, c.D);
      nameCard(-0.124, 0.178, 0.06, "duetTeaCardDolly");
      nameCard(0.014, 0.18, -0.05, "duetTeaCardCaptain");
      nameCard(0.124, 0.177, 0.08, "duetTeaCardVera");

      // The pot goes round the cups.
      rigs.push(
        animateParts(
          H.x,
          H.y,
          H.z,
          (m, time) => {
            const t = clock(time);
            if (t === null) {
              m.identity();
              return true;
            }
            if (t >= TOTAL) {
              finish();
              m.identity();
              return true;
            }
            const a = where(t, p);
            m.compose(p.sub(H), q.setFromAxisAngle(Z, a), one);
            return false;
          },
          () => group(H.x, H.y, H.z, 0, pot),
          3,
        ),
      );
      // The thread of tea from the spout, only while it pours.
      const thin = 0.001;
      rigs.push(
        animateParts(
          H.x,
          H.y,
          H.z,
          (m, time) => {
            const t = clock(time);
            const i = t === null ? -1 : Math.floor(t / EACH);
            const u = t - i * EACH;
            if (
              t === null ||
              t >= TOTAL ||
              i >= places.length ||
              u < TRAVEL + TIP ||
              u > TRAVEL + TIP + POUR
            ) {
              m.compose(p.set(0, 0, 0), q.identity(), hidden);
              return t === null || t >= TOTAL;
            }
            const c = places[i],
              from = c.rim + 0.011,
              to = CUP_Y + c.D * (0.17 + 0.21 * level(i, t));
            m.compose(
              p.set(c.x - H.x, (from + to) / 2 - H.y, c.z - H.z),
              q.identity(),
              s.set(1, (from - to) / thin, 1),
            );
            return false;
          },
          () => pole(H.x, H.y, H.z, 0.0006, thin, tea),
          3,
        ),
      );
      // The tea rising in each cup.
      places.forEach((c, i) => {
        const base = CUP_Y + 0.13 * c.D,
          r0 = 0.0005;
        rigs.push(
          animateParts(
            c.x,
            base,
            c.z,
            (m, time) => {
              const t = clock(time);
              const L = level(i, t);
              if (L <= 0.001) m.compose(p.set(0, 0, 0), q.identity(), hidden);
              else {
                const r = c.D * (0.225 + 0.207 * L) * 0.93;
                m.compose(
                  p.set(0, c.D * (0.04 + 0.21 * L), 0),
                  q.identity(),
                  s.set(r / r0, 1, r / r0),
                );
              }
              return t === null || t >= TOTAL;
            },
            () => pole(c.x, base, c.z, r0, 0.0006, tea),
            3,
          ),
        );
      });

      touch(
        H.x,
        H.y + 0.014,
        H.z,
        0.022,
        0.7,
        () => (state.full ? "Pour another round" : "Pour the tea"),
        (audio) => {
          state.running = true;
          state.at = null;
          state.cue = -1;
          state.audio = audio;
          for (const r of rigs) r.asleep = false;
          audio?.toy?.(
            "marble",
            [
              [98, 0.2],
              [94, 0],
            ],
            1,
          );
          if (!state.found) {
            state.found = true;
            worked.listen?.("egg", {
              id: "tea-party",
              name: "Tea for three",
              line: "Poured for Dolly, the Captain and Vera at Bea’s tea party on the sill of Luca’s window.",
            });
          }
        },
        () => !state.running,
      );
    }),
  );
}
