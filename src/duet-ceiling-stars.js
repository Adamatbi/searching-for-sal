// Ellie's sky. Hal's studio is the left half of the top floor of 49 Hudson
// (THE NIGHT OWL), behind the mansard, and his bed stands crossways right
// behind the left-hand dormer, its head against the party wall
// (suites.js studio(): bed(s * 3.633, -1.632, ...), s = -1). See
// docs/people/hal.md: the winter he took the place, Ellie was seven and
// came on Fridays to a studio with a mattress, two stools and a table, and
// a pencil that rolled the length of the floor. A new room with the street
// lamp in it is hard to fall asleep in at seven. So Hal brought home a card
// of glow-in-the-dark stars and a moon from the five-and-dime, and the two
// of them stood on the bed with the weather page's star chart and put up
// the Big Dipper over her pillow, properly, the way it is in the sky, so
// it would be the same Dipper she could find from the window. The moon
// went on the low ceiling of the dormer, where it would be by the window.
//
// Then Ellie asked which star the Dipper points to, and Hal showed her:
// follow the two stars at the end of the cup and you come to the North
// Star, the one that stays put. She wanted it. It went up at the end of
// the pointers, a little off to the side, and she borrowed his ballpoint
// to make it a flag, a slip of paper folded over and taped beside it:
// MOMS STAR, and underneath, smaller, "she can see it to". She went home
// to her mother's on Sunday nights, and from her mother's window, when it
// was clear, she could find the same star. Hal never took any of it down.
// Thirty-odd years on, the stars have gone pale and greenish and are hard
// to see on the cream ceiling by day; the flag has curled. This week, with
// Ellie's son coming on the Sunday train to sleep in that bed (see
// duet-fairy-door.js), Hal got up on a chair and pressed the last star of
// the handle back up with a fresh square of tape.
//
// At dusk, when the photocells bring the lamps on (moment.js lampPower),
// the stars glow soft green. You can only see them from outside: from the
// far (west) side of Hudson Street looking up through the dormer, or from
// the top-floor windows across the street, the Dipper shows on the flat
// ceiling beyond the dormer; from nearer, steeper places only the moon on
// the dormer's own ceiling shows.
//
// Hal and Ellie are already in duet-fairy-door.js; Hal is the right owner
// here because the bed by the window, Ellie's weekends at seven, and the
// grandson arriving this Sunday are all his story. Ellie wrote the flag
// (handwriting.js: a key with "aged 7" is a child's hand; tool: pen).
import * as T from "three";
import {
  add,
  plane,
  group,
  canvas,
  shapes,
  animateParts,
  pi,
} from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { write } from "./handwriting.js";
import { lampPower } from "./moment.js";

const { sin, cos, sqrt } = Math;
const deg = pi / 180;

// ---- Where ----------------------------------------------------------------
// 49 Hudson's frame (block.js: group(15.35, 0, 2 - 1 * 10, -pi / 2)): world
// x = 15.35 - z, world z = -8 + x, +z toward the street. The top floor is
// at floors[3] = 10.4. Its front is a mansard (addresses.js roofRun(5) =
// 1.61, rake height 0.49, run 1.505, peak 3.362) with dormers at local x
// -3.691, -1.237, 1.237, 3.691; Hal's half is x < 0. We work in the frame of
// the dormer at x = -3.691, on the floor line at the glass:
//   world = (15.35 - z, 10.4 + y, -11.691 + x).
// In that frame:
//   - the glass is at z = 0, from y 0.882 (top of the air conditioner,
//     sashes.js units[5] bit 0 on level 3) to 2.52; the head casing comes
//     down to 2.509 and back to z -0.223;
//   - the dormer's flat roof slab (facades.js pitched(): box(x, 2.942,
//     -d / 2, 1.736, 0.129, d + 0.233), d = 1.294) has its underside at
//     y 2.8775, from z 0.116 back to z -1.411, x within +-0.868;
//   - the room's flat ceiling (upstairs.js shell(): box(0, 3.006, ...,
//     0.046, ...) starting at ceilingStart 1.35) has its underside at
//     y 2.983 from z -1.35 back;
//   - the bed (suites.js) runs along x from -1.01 to 1.12 in this frame,
//     between z -0.99 and -2.27, head at the party wall (x -1.01); the
//     studio's pendant hangs at x 1.23, z -3.29, well clear.
const FRAME = { x: 15.35, y: 10.4, z: -8, yaw: -pi / 2, bay: -3.691 };
const CEIL = 2.983,
  SLAB = 2.8775;
const STUCK = 0.003, // the stars' faces, off the plaster: they are 3 mm thick
  GLOWS = 0.0036;

// ---- The sky --------------------------------------------------------------
// The seven stars of the Dipper, Alcor (Ellie insisted on the little one
// riding on Mizar) and Polaris, J2000 right ascension and declination in
// degrees, with visual magnitudes, which set the size of each sticker.
const SKY = [
  ["Dubhe", 165.932, 61.751, 1.8],
  ["Merak", 165.46, 56.382, 2.4],
  ["Phecda", 178.458, 53.695, 2.4],
  ["Megrez", 183.857, 57.033, 3.3],
  ["Alioth", 193.507, 55.96, 1.8],
  ["Mizar", 200.981, 54.925, 2.2],
  ["Alkaid", 206.885, 49.313, 1.9],
  ["Alcor", 201.306, 54.988, 4.0],
  ["Polaris", 37.955, 89.264, 2.0],
];
// A stereographic projection about RA 175, Dec 70 gives xi (east) and eta
// (north) on the tangent plane. Seen from below, as the sky is, east lies
// to the left of north. North on the ceiling is -z (into the room, from
// the bed toward the far wall), so east is +x: for a viewer looking up
// with -z at the top of the view, screen right is up x north =
// (0,1,0) x (0,0,-1) = (-1,0,0), and east is on the left, at +x. So
// x = X0 + K xi and z = Z0 - K eta, a rotation with no mirror in it.
// K = 1.9 m per unit puts the Dipper 0.86 m long, nearest edge (Phecda)
// at z -1.6, just beyond the dormer slab, over the bed; the pointers run
// back into the room to Polaris at z -2.83.
const K = 1.9,
  X0 = -0.255,
  Z0 = -2.143,
  RA0 = 175 * deg,
  DEC0 = 70 * deg;
function project(ra, dec) {
  ra *= deg;
  dec *= deg;
  const c = sin(DEC0) * sin(dec) + cos(DEC0) * cos(dec) * cos(ra - RA0);
  const k = 2 / (1 + c);
  const xi = k * cos(dec) * sin(ra - RA0),
    eta = k * (cos(DEC0) * sin(dec) - sin(DEC0) * cos(dec) * cos(ra - RA0));
  return [X0 + K * xi, Z0 - K * eta];
}
// Each sticker as stuck: position, diameter, and the twist a child gives
// it with a thumb. Alcor is only a fifth of a degree from Mizar, 7 mm at
// this scale; it is set 5 cm out along the true direction so a sticker
// can sit there at all.
const stars = SKY.map(([name, ra, dec, mag], i) => {
  const [x, z] = project(ra, dec);
  return {
    name,
    x,
    z,
    size: name === "Alcor" ? 0.026 : 0.075 - 0.013 * (mag - 1.8),
    twist: (i * 1.37 + 0.4) % ((2 * pi) / 5),
  };
});
{
  const mizar = stars.find((s) => s.name === "Mizar"),
    alcor = stars.find((s) => s.name === "Alcor");
  const dx = alcor.x - mizar.x,
    dz = alcor.z - mizar.z,
    l = sqrt(dx * dx + dz * dz) || 1;
  alcor.x = mizar.x + (0.052 * dx) / l;
  alcor.z = mizar.z + (0.052 * dz) / l;
}
const polaris = stars.find((s) => s.name === "Polaris");
const alkaid = stars.find((s) => s.name === "Alkaid");
// The moon, on the dormer's low ceiling over the front of the bed.
const MOON = { x: -0.36, z: -0.92, size: 0.13, twist: 0.5 };
// The flag hangs beside Polaris, on the side away from the Dipper.
const FLAG = { dx: -0.085, w: 0.068, h: 0.042, tilt: 0.38 };

const pale = 0xe1eabb, // by day: pale yellow-green on the cream plaster
  phosphor = 0x93e6aa, // at night
  tape = 0xeee5c4,
  paper = 0xf3ecd6;

const state = { force: null, lit: false, seen: false };
const night = () => state.force ?? lampPower.value > 0.5;
let rig = null;

// ---- Shapes and paper --------------------------------------------------
function shapesAndPaper() {
  if (!shapes.duetCeilStar) {
    // A five-pointed sticker star with fat points, 1 across, in XY.
    const s = new T.Shape();
    for (let k = 0; k < 10; k++) {
      const a = pi / 2 + (k * pi) / 5,
        r = k % 2 ? 0.235 : 0.5;
      const x = r * cos(a),
        y = r * sin(a);
      k ? s.lineTo(x, y) : s.moveTo(x, y);
    }
    s.closePath();
    shapes.duetCeilStar = new T.ShapeGeometry(s);
    // A crescent: the disc of radius 0.5 less one of 0.45 set 0.2 right.
    const R = 0.5,
      r = 0.45,
      c = 0.2,
      ix = (R * R - r * r + c * c) / (2 * c),
      iy = sqrt(R * R - ix * ix);
    const a1 = Math.atan2(iy, ix),
      a2 = Math.atan2(iy, ix - c);
    const m = new T.Shape();
    m.moveTo(ix, iy);
    m.absarc(0, 0, R, a1, 2 * pi - a1, false);
    m.absarc(c, 0, r, 2 * pi - a2, a2, true);
    m.closePath();
    shapes.duetCeilMoon = new T.ShapeGeometry(m, 24);
  }
  canvas("duetCeilFlag", 272, 168, (g, w, h) => {
    g.fillStyle = "#f3ecd6";
    g.fillRect(0, 0, w, h);
    // Thirty years of light from the window: yellowed at the edges.
    const v = g.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w * 0.62);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(1, "rgba(150,120,60,0.32)");
    g.fillStyle = v;
    g.fillRect(0, 0, w, h);
    // The fold along the top, over the tape.
    g.fillStyle = "rgba(120,100,60,0.18)";
    g.fillRect(0, 0, w, 7);
    write(g, "MOMS STAR", 22, 78, {
      who: "ellie aged 7",
      tool: "pen",
      px: 50,
      color: "#22327a",
    });
    write(g, "she can see it to", 30, 132, {
      who: "ellie aged 7",
      tool: "pen",
      px: 27,
      color: "#22327a",
    });
  });
}

// A sticker lying flat under the ceiling at height y, facing down. The
// shape is twisted in its own plane first (rz), then tipped face-down by
// rx = pi / 2 (Euler YXZ: Rz, then Rx), which turns +z to -y.
function sticker(kind, x, y, z, size, twist, col, mode = "lit") {
  add(kind, x, y, z, size, size, 1, col, "white", pi / 2, 0, twist, mode);
}

// ---- Building ----------------------------------------------------------
function daylight() {
  for (const s of stars)
    sticker("duetCeilStar", s.x, CEIL - STUCK, s.z, s.size, s.twist, pale);
  sticker(
    "duetCeilMoon",
    MOON.x,
    SLAB - STUCK,
    MOON.z,
    MOON.size,
    MOON.twist,
    pale,
  );
  // Hal's fresh square of tape across one point of Alkaid.
  add(
    "plane",
    alkaid.x + 0.018,
    CEIL - 0.0042,
    alkaid.z - 0.012,
    0.03,
    0.018,
    1,
    tape,
    "white",
    pi / 2,
    0.6,
    0,
  );
  // The flag: taped flat along its fold, hanging down beside Polaris and
  // curled back a little at the bottom, so its face looks out and down to
  // the street. Two leaves, the same words on each.
  const fx = polaris.x + FLAG.dx,
    fz = polaris.z;
  add(
    "plane",
    fx,
    CEIL - 0.0012,
    fz,
    FLAG.w + 0.008,
    0.016,
    1,
    tape,
    "white",
    pi / 2,
  );
  const { w, h, tilt } = FLAG;
  const cy = CEIL - 0.002 - (h / 2) * cos(tilt),
    cz = fz - (h / 2) * sin(tilt);
  plane(
    fx,
    cy,
    cz + 0.0004,
    w,
    h,
    0xffffff,
    "duetCeilFlag",
    0,
    tilt,
    0,
    "label",
  );
  plane(
    fx,
    cy,
    cz - 0.0004,
    w,
    h,
    0xffffff,
    "duetCeilFlag",
    pi,
    -tilt,
    0,
    "label",
  );
}

// The glowing layer is built shrunk to a millimetre about one pivot under
// the ceiling, so by day (and for anyone too far off for the mechanism to
// be wound) it is nowhere; at night the pose scales it up about the pivot,
// which puts every star exactly back on its sticker.
const PIVOT = { x: 0, y: CEIL - 0.05, z: -1.9 };
const SHRINK = 1e-3;
function glowing() {
  group(
    PIVOT.x,
    PIVOT.y,
    PIVOT.z,
    0,
    () => {
      for (const s of stars)
        sticker(
          "duetCeilStar",
          s.x - PIVOT.x,
          CEIL - GLOWS - PIVOT.y,
          s.z - PIVOT.z,
          s.size * 0.97,
          s.twist,
          phosphor,
          "glow",
        );
      sticker(
        "duetCeilMoon",
        MOON.x - PIVOT.x,
        SLAB - GLOWS - PIVOT.y,
        MOON.z - PIVOT.z,
        MOON.size * 0.97,
        MOON.twist,
        phosphor,
        "glow",
      );
    },
    SHRINK,
  );
}

export function ceilingStars() {
  shapesAndPaper();
  group(FRAME.x, FRAME.y, FRAME.z, FRAME.yaw, () =>
    group(FRAME.bay, 0, 0, 0, () => {
      daylight();

      const grow = new T.Matrix4().makeScale(
        1 / SHRINK,
        1 / SHRINK,
        1 / SHRINK,
      );
      rig = animateParts(
        PIVOT.x,
        PIVOT.y,
        PIVOT.z,
        (m) => {
          if (state.lit) m.copy(grow);
          return true;
        },
        glowing,
        45,
      );
      // A watcher with no parts: wakes the glow when night comes or goes.
      animateParts(
        PIVOT.x,
        PIVOT.y,
        PIVOT.z,
        () => {
          const want = night();
          if (want !== state.lit) {
            state.lit = want;
            rig.asleep = false;
          }
          return false;
        },
        () => {},
        45,
      );

      // Looking in, from wherever the ceiling can be seen. The hand point
      // sits just outside the glass, in front of the upper sash, because
      // the dormer opening is a solid (upstairs.js shell()) and would hide
      // anything behind it from the hand.
      touch(
        0,
        2.05,
        0.06,
        0.62,
        24,
        () => (night() ? "Look at the ceiling" : "Look in the window"),
        () => {
          if (state.seen) return;
          state.seen = true;
          worked.listen?.("egg", {
            id: "ceiling-stars",
            name: "Ellie's sky",
            line: "Looked up into Hal's top-floor dormer at 49 and found the Big Dipper in glow-in-the-dark stars on the ceiling over the bed, stuck up the winter Ellie was seven, the pointers aimed at one more star with a paper flag in her ballpoint: MOMS STAR, she can see it to.",
          });
        },
      );
    }),
  );
  if (typeof window !== "undefined")
    window.__duetCeilingStars = {
      night: (on = true) => {
        state.force = on === null ? null : !!on;
      },
      state: () => ({ ...state, night: night() }),
    };
}
