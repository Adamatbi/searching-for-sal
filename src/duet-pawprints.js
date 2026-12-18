// A cat crossed this slab while the concrete was still wet. It came in over
// the north joint, walked on a slant, sat down in the middle of the slab for
// a while (the tail left a curved groove beside it) and then went off over
// the south joint. The mason smoothed the first two prints with the float,
// then evidently gave up, and scratched a small portrait of the visitor in
// the corner of the slab with a nail, with the year under it. The prints
// have held a little dust ever since. On the flags in front of the café
// tables, between the tree pit and the lamp post on the west side.
import * as T from "three";
import { add, plane, canvas, shapes, pi } from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

const { sin, cos, atan2, hypot } = Math;
const lift = 0.0025; // how far the decals sit above the flag (less fights the depth buffer)

// Scratches in the sketch: a pale lip where the nail threw up the cement,
// and a grey groove that holds dust.
const floor = "#55524c",
  wall = "#7d796f";
// The dents are drawn in the flags' own stone texture, so the grain carries on
// through them: a lip a shade lighter than the flag, a floor in shade with
// sixty-odd years of dust in it. The flags are tinted about 0xd9d6d1.
const lip = 0xdedad3,
  shade = 0x6a645b,
  dust = 0x7b7468;

function canvases() {
  // The two prints under the float: only the rims of the deepest pads are
  // left, filled up with fine grey cream.
  canvas("duetPawSmoothed", 256, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const s = w * 0.4,
      r = variation(1958);
    c.fillStyle = wall;
    for (const [u, v] of [
      [-0.2, -0.72],
      [0.2, -0.72],
      [0.58, -0.36],
    ]) {
      c.beginPath();
      c.ellipse(
        w / 2 + u * s,
        h * 0.62 + v * s,
        s * 0.15,
        s * 0.05,
        0.3 * (r() - 0.5),
        0,
        pi,
      );
      c.fill();
    }
    c.beginPath();
    c.ellipse(w / 2, h * 0.66, s * 0.42, s * 0.07, 0, 0, pi);
    c.fill();
  });
  // Scratched with a nail: a cat sitting, seen from behind, its tail round
  // its feet, and the year.
  canvas("duetPawSketch", 512, 512, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const scratch = (width, draw) => {
      c.lineCap = "round";
      c.lineJoin = "round";
      c.strokeStyle = wall;
      c.lineWidth = width + 5;
      c.beginPath();
      draw();
      c.stroke();
      c.strokeStyle = floor;
      c.lineWidth = width;
      c.beginPath();
      draw();
      c.stroke();
    };
    // Body, ears and head in one line, the way a quick drawing goes.
    scratch(7, () => {
      c.moveTo(178, 370);
      c.bezierCurveTo(150, 300, 168, 220, 214, 190);
      c.bezierCurveTo(196, 170, 194, 140, 204, 118);
      c.lineTo(214, 82);
      c.lineTo(238, 108);
      c.quadraticCurveTo(256, 102, 274, 108);
      c.lineTo(298, 82);
      c.lineTo(308, 118);
      c.bezierCurveTo(318, 140, 316, 170, 298, 190);
      c.bezierCurveTo(344, 220, 362, 300, 334, 370);
      c.closePath();
    });
    // The tail, round the front of the feet and up.
    scratch(7, () => {
      c.moveTo(330, 368);
      c.bezierCurveTo(380, 380, 400, 340, 388, 300);
      c.quadraticCurveTo(382, 280, 396, 268);
    });
    // Whiskers out past the cheeks.
    for (const s of [-1, 1])
      for (const k of [-1, 0, 1])
        scratch(4, () => {
          c.moveTo(256 + s * 46, 158 + k * 6);
          c.lineTo(256 + s * 92, 150 + k * 14);
        });
    // The year, scratched in capitals under it.
    c.save();
    c.translate(256, 452);
    c.font = "bold 74px Georgia";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.lineJoin = "round";
    c.strokeStyle = wall;
    c.lineWidth = 8;
    c.strokeText("1958", 0, 0);
    c.fillStyle = floor;
    c.fillText("1958", 0, 0);
    c.restore();
  });
}

// Prints far off are only a few pixels, and a cut-out texture loses them to
// mipmapping, so each pad is a little flat disc: a lit lip, and the shaded
// floor of the dent set a touch towards the toes.
function dent(x, z, yaw, rx, ry, a = 0, fill = shade) {
  const c = cos(yaw),
    s = sin(yaw);
  add(
    "duetPawPad",
    x,
    lift,
    z,
    rx * 2.24,
    ry * 2.24,
    1,
    lip,
    "stone",
    -pi / 2,
    yaw + a,
    0,
  );
  const f = ry * 0.1;
  add(
    "duetPawPad",
    x - s * f,
    lift + 0.0002,
    z - c * f,
    rx * 1.84,
    ry * 1.84,
    1,
    fill,
    "stone",
    -pi / 2,
    yaw + a,
    0,
  );
}
// One foot: three-lobed heel pad behind, four toes in an arc ahead. 'size'
// is the width of the heel in metres; the toes point along the yaw.
function foot(x, z, yaw, size, fill) {
  const c = cos(yaw),
    s = sin(yaw);
  // Local u across, v forward, to world.
  const at = (u, v) => [x + u * c - v * s, z - u * s - v * c];
  const [hx, hz] = at(0, 0);
  dent(hx, hz, yaw, size * 0.5, size * 0.34, 0, fill);
  for (const [u, v, a] of [
    [-0.58, 0.62, 0.35],
    [-0.2, 0.92, 0.1],
    [0.2, 0.92, -0.1],
    [0.58, 0.62, -0.35],
  ]) {
    const [tx, tz] = at(u * size, v * size);
    dent(tx, tz, yaw, size * 0.17, size * 0.23, a, fill);
  }
}

// The slab runs from x -2.08 to -0.25 and z -14.325 to -12.415.
const sat = { x: -1.19, z: -13.33 };
const sketch = { x: -0.47, z: -14.13, size: 0.15 };

export function pawprints() {
  canvases();
  shapes.duetPawPad ??= new T.CircleGeometry(0.5, 14);
  // A print with its toes pointing along `a`, measured from -z towards -x
  // (the same sense as a yaw). Planes face up with rx -π/2; with ry = a
  // the canvas top points along (-sin a, -cos a).
  const print = (x, z, a, map, size) =>
    plane(x, lift, z, size, size, 0xffffff, map, a, -pi / 2);
  // Walking in from the north joint towards the seat, then out over the
  // south joint. A cat walks almost in a line, feet just either side.
  const legs = [
    [
      { x: -0.47, z: -12.43 },
      { x: -1.12, z: -13.13 },
    ],
    [
      { x: -1.28, z: -13.6 },
      { x: -1.8, z: -14.31 },
    ],
  ];
  let n = 0;
  for (const [a, b] of legs) {
    const dx = b.x - a.x,
      dz = b.z - a.z,
      len = hypot(dx, dz),
      yaw = atan2(-dx, -dz),
      steps = Math.round(len / 0.12);
    for (let i = 0; i <= steps; i++, n++) {
      const t = i / steps,
        side = n % 2 ? 1 : -1,
        wob = 0.005 * sin(n * 2.7);
      // Sideways is (cos yaw, -sin yaw) for a heading of (-sin yaw, -cos yaw).
      const x = a.x + dx * t + side * 0.028 * cos(yaw) + wob,
        z = a.z + dz * t - side * 0.028 * sin(yaw);
      const turn = yaw + side * 0.08 + wob * 6;
      if (n < 2) print(x, z, turn, "duetPawSmoothed", 0.047);
      else foot(x, z, turn, n % 4 < 2 ? 0.019 : 0.017, n % 3 ? shade : dust);
    }
  }
  // Seated, facing the street with its back to the café tables.
  // Facing +x is a yaw of -π/2; its own left is -z.
  const face = -pi / 2;
  for (const k of [-1, 1]) {
    foot(sat.x - 0.035, sat.z + k * 0.054, face + k * 0.12, 0.018);
    foot(sat.x + 0.06, sat.z + k * 0.02, face + k * 0.03, 0.018);
  }
  // The tail swept round the haunches on the street side: a fine groove
  // with no lip, just dust along it.
  for (let i = 0; i <= 18; i++) {
    const t = i / 18,
      a = -0.5 + 2.3 * t,
      r = 0.075 - 0.012 * t;
    add(
      "duetPawPad",
      sat.x - 0.035 + r * sin(a),
      lift,
      sat.z - 0.05 + r * cos(a),
      0.007 - 0.003 * t,
      0.016,
      1,
      i % 5 ? shade : dust,
      "stone",
      -pi / 2,
      a + pi / 2,
      0,
    );
  }
  // Read from the curb side: the picture's top points at the buildings.
  plane(
    sketch.x,
    lift,
    sketch.z,
    sketch.size,
    sketch.size,
    0xffffff,
    "duetPawSketch",
    pi / 2,
    -pi / 2,
  );

  let seen = false;
  touch(
    sketch.x,
    0,
    sketch.z,
    0.07,
    0.45,
    () => "Look at the cat scratched in the corner",
    (audio) => {
      audio?.toy?.(
        "comb",
        [
          [76, 0.35],
          [71, 0.6],
        ],
        0.3,
      );
      if (!seen) {
        seen = true;
        worked.listen?.("egg", {
          id: "pawprints",
          name: "Wet cement",
          line: "Found where a cat crossed a wet slab in 1958 and sat down halfway. The mason gave up smoothing it and drew the cat instead.",
        });
      }
    },
  );
}
