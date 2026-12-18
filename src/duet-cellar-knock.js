// The cellar doors outside Luca's. In front of the left-hand window of
// Luca's Pizza at 47 Hudson, a pair of steel sidewalk doors is set in the
// flag against the bulkhead: diamond plate gone dull green-grey, a faded
// yellow border, two lift rings, and a path worn bright down the middle
// where the whole block walks over them. Flour goes down here on Tuesdays
// in fifty-pound sacks, and the dough comes up the inside stair in tubs,
// because Luca has made his dough in the cellar since 1967: it keeps
// sixty-four degrees all year and he says the yeast likes the dark.
//
// Knock (F) and the leaf jumps under your knuckles. Nothing for a beat.
// Then somebody knocks back from underneath: the leaf jumps twice from
// below and a little puff of flour comes up out of the seam. The far leaf
// lifts a couple of centimetres, warm light shows in the crack, and two
// eyes look out at you from under it, a smudge of flour on the brow. They
// blink. They go. A paper bag of garlic knots, still steaming, slides out
// onto the steel with a note tucked under the fold in Luca's pencil, and
// the leaf drops shut. The bag stays where it landed. Knock again and you
// get one knock back, and a puff, and nothing more: one bag a visit.
//
// Luca and Mara opened on 3/9/67 (luca.js, duet-kiddie-ride.js). The
// children of the block found out a long time ago that if you knock twice
// at about five, when the knots come out, Luca knocks back; Mara counts
// the knots upstairs, which is why the note asks you not to tell her. The
// note is a knock-knock joke with your half left out ("Knots who?").
// Nothing here makes a sound: every knock is seen, not heard.
//
// Where. Luca's is 47 Hudson, block.js group(15.35, 0, 2, -pi / 2) (world
// x = 15.35 - local z, world z = 2 + local x). Its shop door is at local
// x 0.3, so the left bay runs from x -4.5 to -0.575, with its bulkhead's
// street face at local z 0.1125 (shopfronts.js: bay(), wall depth 0.225),
// i.e. world x 15.2375. The doors take local x -2.24 to -0.96 and local z
// 0.14 to 1.32: world x 14.03 to 15.21, z -0.40 to 0.88, all on the east
// flag j = 2, k = 0 (block.js paving: centre x 14.42, z 0, 1.9 square),
// short of its joints, so the pavement ants (ants.js) keep their trails.
// The newsstand (kiosk.js, group(13.25, 0, -1)) stands clear to the
// south-west, the kiddie ride (local x 3.0) and the cufflink in Luca's
// doorway (local x 1.0) clear to the north, and the shopper who rests by
// the newsstand (errands.js, 13.61, 0.62) stands clear on the street side.
//
// How it is drawn. The doors are built in a frame turned with the world
// (yaw 0) at (14.62, 0, 0.24): local x runs towards the building, local z
// along the street, the seam runs across the doors at z = 0, leaf A is on
// the -z (Perry St) side with its hinge at z -0.6, leaf B on the +z side
// with its hinge at +0.6. The flag is solid stone and cannot be cut, so
// the "stairwell" under a lifted leaf is a warm painted plane laid just on
// the flag inside the frame; anything that is not yet in the world (the
// bag, the eyes, the flour, the steam) is built inside the flag at y
// -0.055, where it cannot be seen, and its pose brings it out. Every rig
// sleeps until the doors are knocked on.
import * as T from "three";
import {
  add,
  box,
  line,
  plane,
  ring,
  group,
  canvas,
  animateParts,
  point,
  eye,
  pi,
} from "./render.js";
import { touchBox } from "./touch.js";
import { worked } from "./works.js";
import { write } from "./handwriting.js";
import { variation } from "./street-trees.js";

const { sin, cos, min, max, abs, exp, asin, atan2, PI } = Math;
const tau = 2 * PI;

// ---- The doors -------------------------------------------------------------
const C = { x: 14.62, z: 0.24 }; // the middle of the seam, on the flag
const D = 1.1, // each leaf, across the sidewalk (local x)
  HZ = 0.6, // hinge to seam (local z)
  TOP = 0.008, // top of the steel, a hair proud of the flag
  PLATE = 0.005,
  HY = 0.006, // the hinge pins
  RIM = 0.04, // the frame's angle flange
  H0 = -0.055; // where things wait, inside the stone

const paint = 0x404a44,
  steel = 0x2f3632,
  rib = 0x262a27,
  pin = 0x5a5f58;

// Where the eyes and the bag come up: a little to the street side of the
// middle of the seam, which is where you would be looking from.
const EX = -0.16;
const LIFT = 0.045; // the far leaf's edge, at its highest

// ---- The timeline (seconds after the knock) ---------------------------------
const YOU = [0, 0.24]; // your two knocks
const BACK = [1.9, 2.17]; // and the two back, from below
const OPEN = 3.3,
  SHUT = 9.3,
  CLANG = 9.55,
  FIRST_END = 10.6;
const AGAIN = [1.9],
  AGAIN_END = 4.2;
const EYES = { up: 4.35, out: 6.7, blinks: [5.35, 6.15] };
const BAG = { up: 7.1, out: 7.7, rest: 8.8 };
const WARM = 300; // how long the bag steams

const state = {
  pending: false,
  t0: null,
  run: null, // "first" | "again"
  sK: 1, // the leaf you knock on (+1 is leaf B), the near one
  delivered: false,
  steamFrom: null,
  found: false,
};
const rigs = [];

const ease = (u) => {
  u = min(1, max(0, u));
  return u * u * (3 - 2 * u);
};
const easeIn = (u) => {
  u = min(1, max(0, u));
  return u * u;
};
// A steel leaf struck once: it jumps off its seat and rattles back.
function knocks(u, times, amp) {
  let h = 0;
  for (const t of times) {
    const s = u - t;
    if (s > 0 && s < 0.7) h += amp * exp(-12 * s) * abs(sin(28 * s));
  }
  return h;
}
function clock(time) {
  if (state.pending) {
    state.pending = false;
    state.t0 = time;
  }
  if (state.t0 === null || time < state.t0) return null;
  const u = time - state.t0;
  if (u > (state.run === "first" ? FIRST_END : AGAIN_END)) {
    state.t0 = null;
    state.run = null;
    return null;
  }
  return u;
}
const busy = () => state.pending || state.t0 !== null;

// How high the free edge of each leaf stands, metres, at u.
function edgeK(u) {
  if (u === null) return 0;
  if (state.run === "again")
    return knocks(u, YOU, 0.006) + knocks(u, AGAIN, 0.018);
  return (
    knocks(u, YOU, 0.006) + knocks(u, BACK, 0.022) + knocks(u, [CLANG], 0.003)
  );
}
function liftL(u) {
  if (u < OPEN || u > CLANG) return 0;
  const up = 0.25 * ease((u - OPEN) / 0.35) + 0.75 * ease((u - 4.0) / 0.5);
  return LIFT * up * (1 - easeIn((u - SHUT) / (CLANG - SHUT)));
}
function edgeL(u) {
  if (u === null) return 0;
  if (state.run === "again")
    return knocks(u, YOU, 0.0015) + 0.25 * knocks(u, AGAIN, 0.018);
  return (
    knocks(u, YOU, 0.0015) +
    0.25 * knocks(u, BACK, 0.022) +
    liftL(u) +
    knocks(u, [CLANG], 0.008)
  );
}

// ---- Matrices -----------------------------------------------------------------
const mC = new T.Matrix4(),
  v1 = new T.Vector3(),
  v2 = new T.Vector3(),
  upY = new T.Vector3(0, 1, 0);
const fromHiding = new T.Matrix4().makeTranslation(0, -H0, 0);
// Turn about a leaf's hinge pin so that its free edge stands h high.
function hinge(side, h, out) {
  const a = asin(min(0.2, h) / HZ);
  out.makeTranslation(0, HY, side * HZ);
  out.multiply(mC.makeRotationX(side * a));
  return out.multiply(mC.makeTranslation(0, -HY, -side * HZ));
}
// The visitor's eye in the doors' frame.
const viewer = (out) =>
  out.set(eye.position.x - C.x, eye.position.y, eye.position.z - C.z);

// ---- Pictures -------------------------------------------------------------------
function pictures() {
  // Diamond plate, painted, the paint walked off the lugs down the middle.
  // Drawn in millimetres: width along the leaf (local x), height across it
  // with the seam at the bottom edge.
  canvas(
    "duetCellarPlate",
    1100,
    598,
    (c, w, h) => {
      const r = variation(6701);
      c.fillStyle = "#3e4842";
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) {
        c.fillStyle = `rgba(${r() < 0.5 ? "20,24,22" : "88,96,88"},${r(0.04, 0.12)})`;
        c.beginPath();
        c.arc(r(0, w), r(0, h), r(4, 26), 0, tau);
        c.fill();
      }
      // The faded yellow border on the three sides away from the seam.
      c.fillStyle = "rgba(196,164,58,0.55)";
      c.fillRect(0, 0, w, 22);
      c.fillRect(0, 0, 22, h);
      c.fillRect(w - 22, 0, 22, h);
      for (let i = 0; i < 260; i++) {
        c.fillStyle = "rgba(52,60,55,0.8)";
        const e =
          r() < 0.4
            ? [r(0, w), r(0, 22)]
            : [r() < 0.5 ? r(0, 22) : w - r(0, 22), r(0, h)];
        c.fillRect(e[0], e[1], r(3, 14), r(2, 7));
      }
      // The lugs: short lenses on a 30 mm grid, turned alternately.
      for (let y = 15, j = 0; y < h; y += 30, j++)
        for (let x = 15 + (j % 2) * 15, i = 0; x < w; x += 30, i++) {
          const worn =
            exp(-(((y - h * 0.55) / (h * 0.32)) ** 2)) *
            exp(-(((x - w * 0.45) / (w * 0.5)) ** 4));
          const bright = min(1, worn * 1.4 + r(0, 0.2));
          c.save();
          c.translate(x, y);
          c.rotate((i + j) % 2 ? pi / 4 : -pi / 4);
          c.fillStyle = "rgba(10,12,11,0.55)";
          c.beginPath();
          c.ellipse(1.5, 1.5, 11, 3.2, 0, 0, tau);
          c.fill();
          const g = 70 + bright * 95;
          c.fillStyle = `rgb(${g * 0.93},${g},${g * 0.95})`;
          c.beginPath();
          c.ellipse(0, 0, 11, 3.2, 0, 0, tau);
          c.fill();
          c.fillStyle = `rgba(230,232,222,${0.15 + bright * 0.4})`;
          c.beginPath();
          c.ellipse(-1, -1, 8, 1.2, 0, 0, tau);
          c.fill();
          c.restore();
        }
      // Rust where the water stands, along the border.
      for (let i = 0; i < 70; i++) {
        c.fillStyle = `rgba(${r(110, 150)},${r(55, 75)},${r(30, 40)},${r(0.25, 0.55)})`;
        c.beginPath();
        c.arc(r() < 0.5 ? r(0, 40) : w - r(0, 40), r(0, h), r(2, 9), 0, tau);
        c.fill();
      }
      // One spot by the seam rubbed brighter than the rest: knuckles.
      const k = c.createRadialGradient(470, h - 70, 4, 470, h - 70, 70);
      k.addColorStop(0, "rgba(190,194,182,0.5)");
      k.addColorStop(1, "rgba(190,194,182,0)");
      c.fillStyle = k;
      c.fillRect(380, h - 160, 180, 160);
      // The seam edge, darker.
      c.fillStyle = "rgba(15,17,16,0.6)";
      c.fillRect(0, h - 6, w, 6);
    },
    false,
    300000,
  );
  // What the crack shows: the top of the stair, lit from the bakeroom.
  // Width along local x, the seam at the bottom edge.
  canvas(
    "duetCellarGlow",
    1100,
    600,
    (c, w, h) => {
      const r = variation(6702);
      c.fillStyle = "#140c07";
      c.fillRect(0, 0, w, h);
      const g = c.createRadialGradient(
        w * 0.42,
        h * 1.05,
        20,
        w * 0.42,
        h * 0.9,
        w * 0.62,
      );
      g.addColorStop(0, "rgba(255,196,112,1)");
      g.addColorStop(0.25, "rgba(222,140,62,0.92)");
      g.addColorStop(0.6, "rgba(120,62,24,0.6)");
      g.addColorStop(1, "rgba(30,16,8,0)");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      // Stair nosings going down away from the seam, each catching light.
      for (let k = 1; k < 6; k++) {
        const y = h - k * 92;
        c.fillStyle = `rgba(255,214,150,${0.32 / k})`;
        c.fillRect(60, y, w - 120, 7);
        c.fillStyle = `rgba(0,0,0,${0.35})`;
        c.fillRect(60, y + 7, w - 120, 12);
      }
      // Flour in the air and on the treads.
      for (let i = 0; i < 260; i++) {
        c.fillStyle = `rgba(255,240,215,${r(0.05, 0.3)})`;
        c.fillRect(r(40, w - 40), r(h * 0.3, h), r(1, 4), r(1, 3));
      }
    },
    false,
    120000,
  );
  canvas("duetKraft", 64, 64, (c, w, h) => {
    const r = variation(6703);
    c.fillStyle = "#b68a5a";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 140; i++) {
      c.fillStyle = `rgba(${r() < 0.5 ? "90,60,30" : "220,190,150"},${r(0.08, 0.25)})`;
      c.fillRect(r(0, w), r(0, h), r(2, 9), 1);
    }
  });
  // The bag's top face, in millimetres: across, then along it with the
  // folded end at the top. Butter has come through at the bottom.
  canvas("duetKnotBag", 140, 190, (c, w, h) => {
    const r = variation(6704);
    c.fillStyle = "#b8895a";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 220; i++) {
      c.fillStyle = `rgba(${r() < 0.5 ? "95,62,30" : "225,196,152"},${r(0.08, 0.22)})`;
      c.fillRect(r(0, w), r(0, h), r(3, 14), r(0.6, 1.4));
    }
    // Creases.
    c.strokeStyle = "rgba(80,52,26,0.35)";
    c.lineWidth = 1.2;
    for (let i = 0; i < 6; i++) {
      c.beginPath();
      c.moveTo(r(0, w), r(0, h));
      c.lineTo(r(0, w), r(0, h));
      c.stroke();
    }
    // Garlic butter soaking through, darker and glossy at the edge.
    for (let i = 0; i < 7; i++) {
      const x = r(20, w - 20),
        y = r(h * 0.5, h - 18),
        R = r(8, 20);
      const g = c.createRadialGradient(x, y, 1, x, y, R);
      g.addColorStop(0, "rgba(120,78,34,0.55)");
      g.addColorStop(0.8, "rgba(120,78,34,0.4)");
      g.addColorStop(1, "rgba(90,56,22,0)");
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(x, y, R, R * r(0.6, 1), r(0, pi), 0, tau);
      c.fill();
    }
    // The rubber stamp, a little faint on one side.
    c.save();
    c.translate(w * 0.5, h * 0.42);
    c.rotate(-0.12);
    c.strokeStyle = "rgba(150,38,30,0.75)";
    c.lineWidth = 2.4;
    c.beginPath();
    c.arc(0, 0, 32, 0, tau);
    c.stroke();
    c.lineWidth = 1;
    c.beginPath();
    c.arc(0, 0, 27, 0, tau);
    c.stroke();
    c.fillStyle = "rgba(150,38,30,0.78)";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "bold 15px Georgia";
    c.fillText("LUCA’S", 0, -3);
    c.font = "bold 7px Georgia";
    c.fillText("47 HUDSON", 0, 11);
    c.fillText("★ 1967 ★", 0, -17);
    c.restore();
  });
  // A guest check off the pad by the oven, in Luca's pencil.
  canvas("duetKnotNote", 340, 250, (c, w, h) => {
    c.fillStyle = "#e9efd8";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(70,120,90,0.45)";
    c.lineWidth = 1.5;
    for (let y = 58; y < h; y += 38) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
    }
    c.strokeStyle = "rgba(170,60,50,0.5)";
    c.beginPath();
    c.moveTo(48, 0);
    c.lineTo(48, h);
    c.stroke();
    c.fillStyle = "rgba(60,110,80,0.8)";
    c.font = "bold 16px Arial";
    c.fillText("No. 0147", 230, 30);
    // A floury thumb in the corner.
    const g = c.createRadialGradient(300, 215, 2, 300, 215, 34);
    g.addColorStop(0, "rgba(255,255,250,0.9)");
    g.addColorStop(1, "rgba(255,255,250,0)");
    c.fillStyle = g;
    c.fillRect(250, 170, 90, 80);
    write(
      c,
      "Knots who?|Knots for you!|still warm. don’t tell Mara.|— L.",
      58,
      52,
      {
        who: "luca",
        px: 30,
        leading: 38,
        tool: "pencil",
        color: "#2b2a30",
      },
    );
  });
  // Flour in the air: a soft lumpy cloud.
  canvas("duetFlourPuff", 128, 128, (c, w, h) => {
    const r = variation(6705);
    for (let i = 0; i < 7; i++) {
      const x = w / 2 + r(-22, 22),
        y = h / 2 + r(-18, 18),
        R = r(26, 44);
      const g = c.createRadialGradient(x, y, 0, x, y, R);
      g.addColorStop(0, "rgba(250,246,236,0.32)");
      g.addColorStop(1, "rgba(250,246,236,0)");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    }
  });
  // A wisp of steam, upright.
  canvas("duetKnotSteam", 64, 160, (c, w, h) => {
    for (let k = 0; k < 3; k++) {
      c.beginPath();
      for (let y = h - 8; y > 8; y -= 4) {
        const x = w / 2 + 12 * sin(y * 0.06 + k * 1.3) * (1 - y / h);
        y === h - 8 ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      c.strokeStyle = `rgba(255,255,255,${0.1 + 0.05 * k})`;
      c.lineWidth = 16 - 4 * k;
      c.lineCap = "round";
      c.stroke();
    }
    // Fade the two ends.
    c.globalCompositeOperation = "destination-in";
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(0.35, "rgba(0,0,0,1)");
    g.addColorStop(0.85, "rgba(0,0,0,1)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
  // The flour that settles along the seam and stays.
  canvas("duetFlourDust", 900, 60, (c, w, h) => {
    const r = variation(6706);
    for (let i = 0; i < 1400; i++) {
      const y = h * (0.15 + 0.85 * r() ** 2.2);
      c.fillStyle = `rgba(246,242,232,${r(0.2, 0.75) * (1 - y / h)})`;
      c.fillRect(r(0, w), y, r(1, 5), r(1, 3));
    }
  });
}

// ---- The leaves -----------------------------------------------------------------
// One leaf in the doors' frame, closed. side -1 is leaf A, +1 leaf B.
function leaf(side) {
  const zc = side * (HZ / 2 + 0.001),
    w = HZ - 0.002;
  // The plate, its seam edge drawn to the seam (leaf B turned round).
  add(
    "box",
    0,
    TOP - PLATE / 2,
    zc,
    D,
    PLATE,
    w,
    0xffffff,
    "duetCellarPlate",
    0,
    side > 0 ? pi : 0,
    0,
    "metal",
  );
  // Angle ribs under it, seen only when it lifts.
  for (const x of [-0.32, 0.32])
    box(
      x,
      TOP - PLATE - 0.008,
      zc,
      0.03,
      0.016,
      w - 0.06,
      rib,
      "white",
      0,
      0,
      0,
      "metal",
    );
  box(
    0,
    TOP - PLATE - 0.008,
    side * 0.03,
    D - 0.06,
    0.016,
    0.025,
    rib,
    "white",
    0,
    0,
    0,
    "metal",
  );
  // Strap hinges from the pins.
  for (const x of [-0.36, 0.36]) {
    box(
      x,
      TOP + 0.0012,
      side * (HZ - 0.07),
      0.045,
      0.0024,
      0.14,
      steel,
      "white",
      0,
      0,
      0,
      "metal",
    );
    for (const dz of [0.04, 0.1])
      add(
        "ball",
        x,
        TOP + 0.0025,
        side * (HZ - dz),
        0.009,
        0.004,
        0.009,
        pin,
        "white",
        0,
        0,
        0,
        "metal",
      );
  }
  // A drop ring lying flat in its recess, near the seam.
  const rz = side * 0.09;
  plane(0.18, TOP + 0.0008, rz, 0.05, 0.044, 0x151715, "white", 0, -pi / 2);
  ring(0.18, TOP + 0.002, rz, 0.018, 0.003, steel, pi / 2, 0, "metal");
  box(
    0.18,
    TOP + 0.0015,
    rz - side * 0.01,
    0.012,
    0.003,
    0.012,
    steel,
    "white",
    0,
    0,
    0,
    "metal",
  );
}
function frame() {
  const w = 2 * HZ + 2 * RIM,
    d = D + 2 * RIM;
  for (const s of [-1, 1]) {
    box(
      0,
      TOP / 2,
      s * (HZ + RIM / 2 + 0.002),
      d,
      TOP,
      RIM,
      steel,
      "white",
      0,
      0,
      0,
      "metal",
    );
    box(
      s * (D / 2 + RIM / 2),
      TOP / 2,
      0,
      RIM,
      TOP,
      w + 0.004,
      steel,
      "white",
      0,
      0,
      0,
      "metal",
    );
    // The hinge knuckles on the frame, either side of each strap.
    for (const x of [-0.36, 0.36])
      for (const dx of [-0.035, 0.035])
        line(
          x + dx - 0.012,
          HY,
          s * HZ,
          x + dx + 0.012,
          HY,
          s * HZ,
          0.0055,
          pin,
          "pole",
          "white",
          "metal",
        );
  }
  // A lip under the seam the leaves close onto, seen through the gap.
  box(0, 0.0015, 0, D, 0.003, 0.03, 0x111312, "white", 0, 0, 0, "metal");
}

// ---- What comes out ---------------------------------------------------------------
function glowPlane() {
  plane(0, H0, 0, D, HZ, 0xffffff, "duetCellarGlow", 0, -pi / 2, 0, "glow");
}
// A face under the leaf: the brow, the top of the cheeks, and the eyes.
// Built facing +z, centred on the eyes.
function face() {
  add(
    "ball",
    0,
    H0 - 0.004,
    -0.05,
    0.15,
    0.048,
    0.085,
    0x6e4631,
    "white",
    0,
    0,
    0,
    "glow",
  );
  add(
    "ball",
    0.026,
    H0 + 0.014,
    -0.022,
    0.034,
    0.008,
    0.02,
    0xe9e2d2,
    "white",
    0,
    0,
    0.2,
    "glow",
  );
  add(
    "ball",
    -0.03,
    H0 + 0.017,
    -0.018,
    0.026,
    0.004,
    0.012,
    0x3b2418,
    "white",
    0,
    0,
    -0.1,
    "glow",
  );
  add(
    "ball",
    0.03,
    H0 + 0.017,
    -0.018,
    0.026,
    0.004,
    0.012,
    0x3b2418,
    "white",
    0,
    0,
    0.15,
    "glow",
  );
}
function eyes() {
  for (const s of [-1, 1]) {
    const x = s * 0.031;
    add(
      "ball",
      x,
      H0,
      0,
      0.026,
      0.015,
      0.012,
      0xc9bca4,
      "white",
      0,
      0,
      0,
      "glow",
    );
    add(
      "ball",
      x,
      H0,
      0.0052,
      0.012,
      0.012,
      0.004,
      0x40271a,
      "white",
      0,
      0,
      0,
      "glow",
    );
    add(
      "ball",
      x,
      H0,
      0.0066,
      0.0055,
      0.0055,
      0.002,
      0x0b0705,
      "white",
      0,
      0,
      0,
      "glow",
    );
    add(
      "ball",
      x + 0.002,
      H0 + 0.0022,
      0.0074,
      0.002,
      0.002,
      0.001,
      0xffffff,
      "white",
      0,
      0,
      0,
      "glow",
    );
  }
}
// The bag lies on its side, its bottom leading (+z), its top rolled down
// twice onto itself with the note under the roll.
function bag() {
  const r = variation(6707);
  const y = H0,
    bh = 0.034;
  add(
    "box",
    0,
    y + bh / 2,
    0.015,
    0.14,
    bh,
    0.19,
    0xffffff,
    "duetKraft",
    0,
    0,
    0,
    "lit",
  );
  plane(
    0,
    y + bh + 0.0005,
    0.015,
    0.138,
    0.188,
    0xffffff,
    "duetKnotBag",
    0,
    -pi / 2,
    0,
    "lit",
  );
  // The gussets, pressed in along the sides.
  for (const s of [-1, 1])
    line(
      s * 0.0705,
      y + bh / 2,
      -0.075,
      s * 0.0705,
      y + bh / 2,
      0.105,
      0.0012,
      0x7e5b38,
    );
  // The roll at the top end.
  add(
    "box",
    0,
    y + bh + 0.004,
    -0.058,
    0.142,
    0.008,
    0.048,
    0xb58757,
    "duetKraft",
    0,
    0,
    0,
    "lit",
  );
  line(
    -0.071,
    y + bh + 0.008,
    -0.035,
    0.071,
    y + bh + 0.008,
    -0.035,
    0.0035,
    0xa77a4b,
  );
  // The note, tucked under the roll and sticking out, a little askew.
  plane(
    0.006,
    y + bh + 0.0018,
    -0.008,
    0.085,
    0.0625,
    0xffffff,
    "duetKnotNote",
    0.2 + r(-0.05, 0.05),
    -pi / 2,
    0,
    "label",
  );
}

// ---- Rigs -------------------------------------------------------------------------
function rig(build, pose) {
  const made = animateParts(0, 0, 0, pose, build, 20);
  rigs.push(made);
  return made;
}
const sideOf = (isK) => (isK ? state.sK : -state.sK);

function leafPose(side) {
  return (m, time) => {
    const u = clock(time);
    const h = side === state.sK ? edgeK(u) : edgeL(u);
    hinge(side, h, m);
    return u === null;
  };
}

// The visitor's side of the doors decides which leaf you knock on (the near
// one) and which lifts (the far one), so the crack opens towards you.
function knock() {
  if (busy()) return false;
  if (!state.delivered) {
    const z = eye.position.z - C.z;
    state.sK = z >= 0 ? 1 : -1;
  }
  state.run = state.delivered ? "again" : "first";
  state.pending = true;
  for (const r of rigs) r.asleep = false;
  if (!state.found) {
    state.found = true;
    worked.listen?.("egg", {
      id: "cellar-knock",
      name: "Knots who?",
      line: "Knocked on the steel cellar doors outside Luca’s. Somebody knocked back from below in a puff of flour, a pair of eyes looked out of the crack, and a warm bag of garlic knots slid out with a note.",
    });
  }
  return true;
}

export function cellarKnock() {
  pictures();
  const r = variation(6708);
  group(C.x, 0, C.z, 0, () => {
    frame();
    for (const side of [-1, 1]) rig(() => leaf(side), leafPose(side));

    // The light in the crack, under whichever leaf lifts.
    rig(glowPlane, (m, time) => {
      const u = clock(time);
      const open = u !== null && state.run === "first" && liftL(u) > 0.0015;
      const sL = sideOf(false);
      m.makeTranslation(0, 0.0012, sL * (HZ / 2));
      if (sL > 0) m.multiply(mC.makeRotationY(pi));
      m.scale(v1.set(open ? 1 : 0, 1, open ? 1 : 0));
      m.multiply(fromHiding);
      return u === null;
    });

    // The face and the eyes come up under the far leaf, look, blink, go.
    const facePose = (blinking) => (m, time) => {
      const u = clock(time);
      if (
        u === null ||
        state.run !== "first" ||
        u < EYES.up ||
        u > EYES.out + 0.35
      ) {
        m.identity();
        return u === null;
      }
      const sK = state.sK,
        z = -sK * 0.034;
      const rise = ease((u - EYES.up) / 0.4) * (1 - ease((u - EYES.out) / 0.3));
      const y = -0.04 + 0.061 * rise;
      // Look at the visitor, within what a neck under a door allows.
      viewer(v2);
      const base = sK > 0 ? 0 : pi;
      let turn = atan2(v2.x - EX, v2.z - z) - base;
      turn = atan2(sin(turn), cos(turn));
      // A glance along the street first, then at you.
      const glance = u < EYES.up + 0.9 ? 0.45 * sin((u - EYES.up) * 5) : 0;
      const yaw =
        base +
        max(-0.6, min(0.6, turn)) * ease((u - EYES.up - 0.5) / 0.4) +
        glance;
      let lid = 1;
      if (blinking)
        for (const b of EYES.blinks) {
          const s = (u - b) / 0.14;
          if (s > 0 && s < 1) lid = min(lid, 0.12 + 0.88 * abs(2 * s - 1));
        }
      m.makeTranslation(EX, y, z);
      m.multiply(mC.makeRotationY(yaw));
      m.multiply(mC.makeRotationX(-0.28));
      m.scale(v1.set(1, lid, 1));
      m.multiply(fromHiding);
      return false;
    };
    rig(face, facePose(false));
    rig(eyes, facePose(true));

    // The bag: up the stair, out under the edge, across the seam, onto the
    // near leaf, where it stays and rides that leaf when it is knocked.
    rig(bag, (m, time) => {
      const u = clock(time);
      const sK = state.sK,
        yawK = sK > 0 ? 0 : pi;
      if (state.delivered) {
        hinge(sK, edgeK(u), m);
        m.multiply(mC.makeTranslation(EX, TOP, sK * 0.135));
        m.multiply(mC.makeRotationY(yawK + 0.1));
        m.multiply(fromHiding);
        return u === null;
      }
      if (u === null || state.run !== "first" || u < BAG.up) {
        m.identity();
        return u === null;
      }
      let along, y, pitch;
      if (u < BAG.out) {
        const s = ease((u - BAG.up) / (BAG.out - BAG.up));
        along = -0.15 + 0.04 * s;
        y = -0.045 + 0.048 * s;
        pitch = 0.35 * (1 - s);
      } else {
        const s = ease((u - BAG.out) / (BAG.rest - BAG.out));
        along = -0.11 + 0.245 * s;
        const step = ease((along + 0.11) / 0.11);
        y = 0.003 + (TOP - 0.003) * step;
        pitch = 0.04 * sin(pi * step);
      }
      const yaw = yawK + 0.1 * ease((u - BAG.out) / (BAG.rest - BAG.out));
      m.makeTranslation(EX, y, sK * along);
      m.multiply(mC.makeRotationY(yaw));
      m.multiply(mC.makeRotationX(-pitch));
      m.multiply(fromHiding);
      if (u >= BAG.rest) {
        state.delivered = true;
        state.steamFrom = time - 0.6;
      }
      return false;
    });

    // Flour settled along the seam on the near leaf, from the first knock
    // back on.
    let dusted = false;
    rig(
      () =>
        plane(
          0,
          H0,
          0,
          0.95,
          0.05,
          0xffffff,
          "duetFlourDust",
          0,
          -pi / 2,
          0,
          "powder",
        ),
      (m, time) => {
        const u = clock(time);
        let grow = dusted ? 1 : 0;
        if (!dusted && u !== null && state.run === "first" && u > BACK[0]) {
          grow = ease((u - BACK[0]) / 0.8);
          if (grow >= 1) dusted = true;
        }
        if (grow <= 0) {
          m.identity();
          return u === null;
        }
        const sK = state.sK;
        hinge(sK, edgeK(u), m);
        m.multiply(mC.makeTranslation(0, TOP + 0.0006, sK * 0.032));
        if (sK > 0) m.multiply(mC.makeRotationY(pi));
        m.scale(v1.set(1, 1, grow));
        m.multiply(fromHiding);
        return u === null && dusted;
      },
    );

    // Puffs of flour out of the seam, one burst for each knock from below.
    const PUFFS = 10;
    const puffs = Array.from({ length: PUFFS }, (_, i) => ({
      x: r(-0.42, 0.42),
      z: r(-0.012, 0.012),
      rise: r(0.08, 0.16),
      drift: r(-0.05, 0.02),
      size: r(0.9, 1.7),
      life: r(1.5, 2.3),
      spin: r(0, tau),
    }));
    puffs.forEach((p, i) =>
      rig(
        () =>
          plane(
            0,
            H0,
            0,
            0.08,
            0.08,
            0xffffff,
            "duetFlourPuff",
            0,
            0,
            0,
            "powder",
          ),
        (m, time) => {
          const u = clock(time);
          let at = null;
          if (u !== null) {
            if (state.run === "first")
              at = i < 4 ? BACK[0] : i < 8 ? BACK[1] : CLANG;
            else if (i < 4) at = AGAIN[0];
          }
          const s = at === null ? -1 : (u - at - i * 0.012) / p.life;
          if (s < 0 || s > 1) {
            m.identity();
            return u === null;
          }
          const out = 1 - exp(-6 * s);
          v2.set(
            p.x + p.drift * s - 0.03 * out,
            0.012 + p.rise * out,
            p.z + p.z * 6 * out,
          );
          const grow = p.size * (0.3 + 0.9 * out) * (1 - s ** 3);
          viewer(v1);
          m.lookAt(v1, v2, upY);
          m.multiply(mC.makeRotationZ(p.spin + s));
          m.scale(v1.set(grow, grow, grow));
          m.setPosition(v2);
          m.multiply(fromHiding);
          return false;
        },
      ),
    );

    // Steam off the bag while it is warm.
    const WISPS = 4;
    for (let i = 0; i < WISPS; i++) {
      const dx = r(-0.04, 0.04),
        dz = r(-0.05, 0.06),
        period = r(2.4, 3.2),
        lean = r(-0.02, 0.02);
      rig(
        () =>
          plane(
            0,
            H0,
            0,
            0.035,
            0.09,
            0xffffff,
            "duetKnotSteam",
            0,
            0,
            0,
            "powder",
          ),
        (m, time) => {
          const from = state.steamFrom;
          if (from === null || time < from || time > from + WARM) {
            m.identity();
            // Asleep until there is a bag, and once it has gone cold.
            return from === null ? !busy() : time > from + WARM;
          }
          const sK = state.sK;
          const age = ((time - from) / period + i / WISPS) % 1;
          const fade =
            min(1, (from + WARM - time) / 60) * min(1, (time - from) / 1.5);
          const s = sin(pi * age) * (0.7 + 0.8 * age) * fade;
          v2.set(
            EX + sK * dx + 0.012 * sin(age * 5 + i) + lean * age,
            TOP + 0.045 + 0.13 * age,
            sK * (0.135 + dz),
          );
          viewer(v1);
          v1.y = v2.y + (v1.y - v2.y) * 0.35; // keep the wisp nearly upright
          m.lookAt(v1, v2, upY);
          m.scale(v1.set(s, s, s));
          m.setPosition(v2);
          m.multiply(fromHiding);
          return false;
        },
      );
    }

    // Knock anywhere on the doors.
    const bounds = new T.Box3().setFromPoints([
      point(-D / 2 - RIM, 0, -HZ - RIM),
      point(D / 2 + RIM, 0.03, HZ + RIM),
    ]);
    const target = touchBox(
      bounds,
      2.1,
      () => (state.delivered ? "Knock again" : "Knock on the cellar doors"),
      () => knock(),
    );
    target.available = () => !busy();
  });

  if (typeof window !== "undefined")
    window.__duetCellarKnock = {
      knock,
      state: () => ({ ...state }),
    };
}
