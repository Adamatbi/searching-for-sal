// Trees of Hudson St. Noor Haddad, who is eight and lives on the third floor
// of 45, did her autumn project for Ms. Okafor's second grade at P.S. 3 on
// the block's own trees: four crayon rubbings on thin paper, each labelled
// in big letters with the tree it came from. The school corridor was full,
// so Tiny Town taped the lot up inside the left window, by the door, at
// about the height Noor could reach from the step stool. One real leaf
// went up too, pressed for a week under the phone book and taped by one
// corner; it has dried and curled away from the glass at the other.
// In the afternoon the sun comes round the end of the street and through
// the paper, and the veins show darker than the rest.
//
// Look at them and the pressed leaf lifts off the glass at its loose
// corner, flutters, and settles back. Somebody from the shop keeps a sheet
// of gold stars by the register: the first look earns the maple one.
//
// 45's frame (block.js): group(15.35, 0, 12, -pi / 2). Local x runs along
// the street (world z = 12 + x), local +z faces out over the sidewalk
// (world -x), so a plane with no turn reads the right way round from the
// street. The left bay's glass (shopfronts.js bay) is local x -4.5..-1.175
// with the mullion at about -2.84; this sits on the pane nearer the door,
// 6 mm inside the glass, above the toy board (windowBoard, y 0.12).
import { plane, group, canvas, animateParts, pi } from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { hand } from "./handwriting.js";
import { variation } from "./street-trees.js";

const { sin, cos, exp, max, min, abs } = Math;
const frame = { x: 15.35, z: 12, yaw: -pi / 2 };
const glass = -0.006,
  backing = -0.0075;
const who = "noor haddad";

// The rubbings, with the tree each came from. Sizes are the paper.
const sheets = [
  {
    key: "Ginkgo",
    leaf: "ginkgo",
    crayon: "#d9a21b",
    vein: "#9a6a08",
    label: "by the hydrant",
    x: -2.36,
    y: 1.33,
    tilt: 0.04,
  },
  {
    key: "Oak",
    leaf: "oak",
    crayon: "#8a5a2b",
    vein: "#4f2f12",
    label: "at the corner",
    x: -2.07,
    y: 1.35,
    tilt: -0.03,
  },
  {
    key: "Plane",
    leaf: "plane",
    crayon: "#6f8f2e",
    vein: "#3c5414",
    label: "outside my house",
    x: -2.35,
    y: 1.02,
    tilt: -0.05,
  },
  {
    key: "Maple",
    leaf: "maple",
    crayon: "#c4402a",
    vein: "#7a1d10",
    label: "by the bus stop",
    x: -2.06,
    y: 1.03,
    tilt: 0.06,
  },
];
const W = 0.2,
  H = 0.265;

// Outlines in a 200-unit square centred on the blade, stem down.
function outline(kind, rand) {
  const p = new Path2D();
  if (kind === "ginkgo") {
    p.moveTo(0, 46);
    p.quadraticCurveTo(-40, 20, -88, -30);
    p.quadraticCurveTo(-58, -86, -9, -78);
    p.lineTo(0, -50);
    p.lineTo(9, -78);
    p.quadraticCurveTo(58, -86, 88, -30);
    p.quadraticCurveTo(40, 20, 0, 46);
    p.moveTo(-3, 46);
    p.lineTo(-4, 96);
    p.lineTo(4, 96);
    p.lineTo(3, 46);
    return p;
  }
  if (kind === "oak") {
    const n = 40,
      side = (s) => {
        for (let i = 0; i <= n; i++) {
          const t = s > 0 ? i / n : 1 - i / n;
          const w =
            62 *
            sin(pi * t) ** 0.7 *
            (0.56 + 0.44 * abs(sin(4.5 * pi * t + 0.3)));
          const y = 80 - 172 * t;
          if (s > 0 && i === 0) p.moveTo(s * w, y);
          else p.lineTo(s * (w + rand(-1.5, 1.5)), y);
        }
      };
    side(1);
    side(-1);
    p.closePath();
    p.moveTo(-3, 78);
    p.lineTo(-3, 98);
    p.lineTo(3, 98);
    p.lineTo(3, 78);
    return p;
  }
  // Palmate leaves: a lobe in each direction, sharp for the maple, broad
  // and shallow for the London plane.
  const maple = kind === "maple";
  const lobes = maple
    ? [
        [0, 92],
        [0.95, 82],
        [-0.95, 82],
        [1.9, 46],
        [-1.9, 46],
      ]
    : [
        [0, 84],
        [0.9, 80],
        [-0.9, 80],
        [1.85, 52],
        [-1.85, 52],
      ];
  const width = maple ? 0.42 : 0.62,
    floor = maple ? 22 : 36,
    sharp = maple ? 2.6 : 1.4;
  const cy = 18;
  for (let i = 0; i <= 180; i++) {
    const a = -pi + (2 * pi * i) / 180;
    let r = floor;
    for (const [d, l] of lobes) {
      const u = (a - d) / width;
      if (abs(u) < 1) r = max(r, l * cos((u * pi) / 2) ** sharp);
    }
    if (maple) r *= 1 + 0.05 * sin(a * 37);
    else r *= 1 + 0.025 * sin(a * 23);
    const x = r * sin(a),
      y = cy - r * cos(a);
    if (i === 0) p.moveTo(x, y);
    else p.lineTo(x, y);
  }
  p.closePath();
  p.moveTo(-3, cy + 10);
  p.lineTo(-3, cy + 72);
  p.lineTo(3, cy + 72);
  p.lineTo(3, cy + 10);
  return p;
}
function veins(kind) {
  const v = new Path2D();
  if (kind === "ginkgo") {
    for (let i = 0; i <= 14; i++) {
      const a = -1.15 + (2.3 * i) / 14;
      v.moveTo(0, 44);
      v.quadraticCurveTo(
        46 * sin(a),
        44 - 40 * cos(a) * 0.6,
        92 * sin(a) * 0.95,
        44 - 112 * cos(a) * 0.9,
      );
    }
  } else if (kind === "oak") {
    v.moveTo(0, 96);
    v.lineTo(0, -92);
    for (let k = 0; k < 5; k++) {
      const y = 50 - k * 34;
      v.moveTo(0, y + 8);
      v.lineTo(46, y - 10);
      v.moveTo(0, y + 8);
      v.lineTo(-46, y - 10);
    }
  } else {
    const maple = kind === "maple";
    const cy = 18,
      tips = [0, 0.95, -0.95, 1.9, -1.9];
    v.moveTo(0, cy + 70);
    v.lineTo(0, cy);
    tips.forEach((a, i) => {
      const l = (i < 3 ? 80 : 44) * (maple ? 1 : 0.95);
      v.moveTo(0, cy);
      v.lineTo(l * sin(a), cy - l * cos(a));
      // Side veins off each main one.
      for (const f of [0.4, 0.65]) {
        const bx = l * f * sin(a),
          by = cy - l * f * cos(a);
        for (const s of [-0.55, 0.55]) {
          v.moveTo(bx, by);
          v.lineTo(bx + 18 * sin(a + s), by - 18 * cos(a + s));
        }
      }
    });
  }
  return v;
}

// Kid scribble: short slanted strokes, back and forth, in one direction.
function scribble(c, rand, x0, y0, x1, y1, n, colour, alpha, width) {
  c.strokeStyle = colour;
  c.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const x = rand(x0, x1),
      y = rand(y0, y1),
      l = rand(10, 26);
    c.globalAlpha = alpha * rand(0.5, 1);
    c.lineWidth = width * rand(0.6, 1.2);
    c.beginPath();
    c.moveTo(x - l * 0.6, y + l * 0.35);
    c.lineTo(x + l * 0.6, y - l * 0.35);
    c.stroke();
  }
  c.globalAlpha = 1;
}
function paper(c, w, h, rand) {
  // Thin newsprint-weight paper, warmed by the sun behind it.
  const g = c.createRadialGradient(
    w * 0.55,
    h * 0.35,
    10,
    w * 0.5,
    h * 0.5,
    w * 0.9,
  );
  g.addColorStop(0, "#fff6dc");
  g.addColorStop(1, "#f1e2bf");
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) {
    c.fillStyle = `rgba(150,120,80,${rand(0.02, 0.06)})`;
    c.fillRect(rand(0, w), rand(0, h), rand(1, 3), rand(1, 3));
  }
}
function tape(c, x, y, a, w = 46, h = 16) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.fillStyle = "rgba(250,244,214,0.72)";
  c.fillRect(-w / 2, -h / 2, w, h);
  c.strokeStyle = "rgba(190,175,130,0.5)";
  c.lineWidth = 1;
  c.strokeRect(-w / 2, -h / 2, w, h);
  c.restore();
}

function textures() {
  sheets.forEach((s, k) => {
    canvas("duetRubbing" + s.key, 256, 340, (c, w, h) => {
      const rand = variation(5113 + k * 977);
      paper(c, w, h, rand);
      c.save();
      c.translate(w / 2, 128);
      c.scale(1.05, 1.05);
      // The scribble runs over the edge of the leaf, as it does.
      c.save();
      c.beginPath();
      c.ellipse(0, 0, 112, 112, 0, 0, 2 * pi);
      c.clip();
      scribble(c, rand, -110, -110, 110, 110, 220, s.crayon, 0.22, 4);
      c.restore();
      const leaf = outline(s.leaf, rand);
      c.save();
      c.clip(leaf);
      scribble(c, rand, -105, -100, 105, 105, 620, s.crayon, 0.55, 4.5);
      c.restore();
      // Raised veins and the edge take the crayon hardest.
      c.globalAlpha = 0.85;
      c.strokeStyle = s.vein;
      c.lineCap = "round";
      c.lineWidth = 3.2;
      c.save();
      c.clip(leaf);
      c.stroke(veins(s.leaf));
      c.restore();
      c.lineWidth = 2.6;
      c.globalAlpha = 0.7;
      c.stroke(leaf);
      c.globalAlpha = 1;
      c.restore();
      // Big kid letters, the tree's name on top and where it grows under.
      c.fillStyle = s.vein;
      c.textAlign = "center";
      c.textBaseline = "alphabetic";
      c.font = hand(who, 38, "crayon");
      c.fillText(s.key.toUpperCase(), w / 2, 278);
      c.font = hand(who, 22, "crayon");
      c.fillStyle = "#3a3a5a";
      c.fillText("from the tree", w / 2, 304);
      c.fillText(s.label, w / 2, 328);
      tape(c, 22, 14, -0.5);
      tape(c, w - 22, 14, 0.45);
    });
  });
  canvas("duetRubbingTitle", 512, 150, (c, w, h) => {
    const rand = variation(2209);
    c.fillStyle = "#f8d86a";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) {
      c.fillStyle = `rgba(160,110,20,${rand(0.03, 0.08)})`;
      c.fillRect(rand(0, w), rand(0, h), rand(1, 4), rand(1, 3));
    }
    // Every letter a different crayon.
    const colours = ["#c4402a", "#2f6fb0", "#3c8a3a", "#7a3d9a", "#d06a12"];
    const title = "TREES OF HUDSON ST";
    c.font = hand(who, 52, "crayon");
    c.textBaseline = "alphabetic";
    c.textAlign = "left";
    let x = (w - c.measureText(title).width) / 2;
    [...title].forEach((ch, i) => {
      c.fillStyle = colours[i % colours.length];
      c.fillText(ch, x, 70 + 4 * sin(i * 1.3));
      x += c.measureText(ch).width;
    });
    c.fillStyle = "#3a3a5a";
    c.textAlign = "center";
    c.font = hand(who, 30, "crayon");
    c.fillText("by Noor H.  age 8   Room 2-04", w / 2, 120);
    tape(c, 26, 16, -0.4);
    tape(c, w - 26, 16, 0.4);
  });
  // The back of thin paper, seen from inside the shop: blank, with the
  // crayon showing faintly through.
  canvas("duetRubbingBack", 128, 160, (c, w, h) => {
    const rand = variation(881);
    c.fillStyle = "#efe2c4";
    c.fillRect(0, 0, w, h);
    c.globalAlpha = 0.12;
    c.fillStyle = "#8a6a3a";
    c.beginPath();
    c.ellipse(w / 2, 60, 44, 44, 0, 0, 2 * pi);
    c.fill();
    c.globalAlpha = 1;
    for (let i = 0; i < 60; i++) {
      c.fillStyle = `rgba(150,120,80,${rand(0.02, 0.05)})`;
      c.fillRect(rand(0, w), rand(0, h), 2, 2);
    }
  });
  // The real leaf: a red maple from the tree outside, pressed flat and gone
  // a little brown at the tips. Clear around it.
  canvas("duetPressedLeaf", 256, 256, (c, w, h) => {
    const rand = variation(4419);
    c.clearRect(0, 0, w, h);
    c.translate(w / 2, h / 2 - 8);
    c.scale(1.12, 1.12);
    const leaf = outline("maple", rand);
    const g = c.createRadialGradient(0, 10, 4, 0, 0, 100);
    g.addColorStop(0, "#e0782a");
    g.addColorStop(0.6, "#c63d1e");
    g.addColorStop(1, "#7c3a1c");
    c.fillStyle = g;
    c.fill(leaf);
    c.save();
    c.clip(leaf);
    for (let i = 0; i < 90; i++) {
      c.fillStyle = `rgba(90,30,10,${rand(0.05, 0.14)})`;
      c.beginPath();
      c.arc(rand(-90, 90), rand(-90, 90), rand(1, 4), 0, 2 * pi);
      c.fill();
    }
    // Lit from behind, the veins stand out lighter than the blade.
    c.strokeStyle = "rgba(255,214,150,0.75)";
    c.lineWidth = 2.2;
    c.stroke(veins("maple"));
    c.restore();
  });
  canvas("duetPressedLeafBack", 256, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.translate(w / 2, h / 2 - 8);
    c.scale(1.12, 1.12);
    c.fillStyle = "#a55a34";
    c.fill(outline("maple", variation(4419)));
  });
  canvas("duetGoldStar", 128, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.translate(w / 2, h / 2);
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -pi / 2 + (i * pi) / 5,
        r = i % 2 ? 24 : 58;
      c.lineTo(r * cos(a), r * sin(a));
    }
    c.closePath();
    const g = c.createLinearGradient(-50, -50, 50, 50);
    g.addColorStop(0, "#fff1a0");
    g.addColorStop(0.45, "#e9b520");
    g.addColorStop(1, "#a8740a");
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = "#9a6a08";
    c.lineWidth = 2;
    c.stroke();
  });
  canvas("duetLeafTape", 64, 32, (c, w, h) => {
    c.fillStyle = "rgba(250,246,220,0.86)";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(180,165,120,0.6)";
    c.strokeRect(1, 1, w - 2, h - 2);
  });
}

export function leafRubbings() {
  textures();
  const state = {
    kick: false,
    start: -1,
    starred: false,
    starAt: -1,
    seen: false,
    flutter: 0,
  };
  // The pressed leaf, taped by its top left corner.
  const corner = { x: -1.74, y: 1.36 },
    size = 0.13;
  let leafParts, starParts;
  group(frame.x, 0, frame.z, frame.yaw, () => {
    for (const s of sheets) {
      plane(
        s.x,
        s.y,
        glass,
        W,
        H,
        0xffffff,
        "duetRubbing" + s.key,
        0,
        0,
        s.tilt,
      );
      plane(
        s.x,
        s.y,
        backing,
        W,
        H,
        0xffffff,
        "duetRubbingBack",
        pi,
        0,
        -s.tilt,
      );
    }
    plane(
      -2.2,
      1.6,
      glass,
      0.4,
      0.117,
      0xffffff,
      "duetRubbingTitle",
      0,
      0,
      0.015,
    );
    plane(
      -2.2,
      1.6,
      backing,
      0.4,
      0.117,
      0xffffff,
      "duetRubbingBack",
      pi,
      0,
      -0.015,
    );

    // Rest: the free corner curled 10 or so degrees off the glass, into the
    // shop (positive turns about x and y both carry it inward).
    leafParts = animateParts(
      corner.x,
      corner.y,
      glass - 0.001,
      (m, time) => {
        if (state.kick) {
          state.kick = false;
          state.start = time;
        }
        const t = state.start < 0 ? 99 : time - state.start;
        const k = exp(-t / 1.1) * (t < 4 ? 1 : 0);
        const lift = 0.5 * k * (0.55 + 0.45 * sin(t * 11.5));
        const sway = 0.18 * k * sin(t * 7.3 + 0.6);
        m.makeRotationX(0.13 + max(0, lift));
        const y = m.clone().makeRotationY(0.11 + max(0, lift * 0.7 + sway));
        const z = m.clone().makeRotationZ(-0.05 + 0.08 * k * sin(t * 5.1));
        m.multiply(y).multiply(z);
        state.flutter = k;
        return t > 4;
      },
      () => {
        const cx = corner.x + size / 2,
          cy = corner.y - size / 2;
        plane(
          cx,
          cy,
          glass - 0.001,
          size,
          size,
          0xffffff,
          "duetPressedLeaf",
          0,
          0,
          -0.2,
        );
        plane(
          cx,
          cy,
          glass - 0.0016,
          size,
          size,
          0xffffff,
          "duetPressedLeafBack",
          pi,
          0,
          0.2,
        );
      },
      14,
    );
    // Its tape stays put on the glass.
    plane(
      corner.x + 0.012,
      corner.y - 0.01,
      glass + 0.0005,
      0.045,
      0.018,
      0xffffff,
      "duetLeafTape",
      0,
      0,
      -0.75,
    );

    // The gold star, top right of the maple rubbing, invisible until earned.
    const maple = sheets[3],
      sx = maple.x + 0.068,
      sy = maple.y + 0.098;
    starParts = animateParts(
      sx,
      sy,
      glass + 0.0004,
      (m, time) => {
        if (!state.starred) {
          m.makeScale(1e-4, 1e-4, 1e-4);
          return true;
        }
        if (state.starAt < 0) state.starAt = time;
        const t = time - state.starAt;
        // Pressed on with a thumb: a little too big, then flat.
        const s =
          t >= 0.5
            ? 1
            : min(1, t / 0.25) * (1 + 0.25 * sin(min(1, t / 0.5) * pi));
        m.makeScale(max(1e-4, s), max(1e-4, s), 1);
        return t >= 0.5;
      },
      () =>
        plane(
          sx,
          sy,
          glass + 0.0004,
          0.042,
          0.042,
          0xffffff,
          "duetGoldStar",
          0,
          0,
          0.2,
        ),
      14,
    );
  });

  // World position of the middle of the display: local (-2.05, 1.2) in 45's
  // frame is world x 15.35 - 0.01 (the street face), z 12 - 2.05.
  touch(
    frame.x - 0.01,
    1.2,
    frame.z - 2.05,
    0.4,
    1.6,
    () => "Look at the leaf rubbings",
    (audio) => {
      state.kick = true;
      leafParts.asleep = false;
      audio?.toy?.("wind");
      if (!state.starred) {
        state.starred = true;
        starParts.asleep = false;
      }
      if (!state.seen) {
        state.seen = true;
        worked.listen?.("egg", {
          id: "leaf-rubbings",
          name: "Trees of Hudson St",
          line: "Read Noor’s leaf rubbings in the Tiny Town window: ginkgo, oak, plane and maple, all from the block. The maple got a gold star.",
        });
      }
    },
  );
}
