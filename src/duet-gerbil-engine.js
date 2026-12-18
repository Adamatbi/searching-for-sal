// Under the silver wagon parked by the lamp (CLP 1332), well up behind the
// front crossmember, a square of sheet metal a shade lighter than the rest
// of the underbody is held on by four screws. The stencil on it reads
// REMOVE FOR ENGINE MAINTENANCE, the right way up for whoever is lying on
// the road under the car looking at it.
//
// Open it (F) and the flap swings down on its hinge until its lip rests on
// the tarmac. Up inside, under a little caged work light, a gerbil runs in a
// wire wheel. The wheel's axle turns a small brass gear, which turns a
// larger one, which turns a third, and on the third gear's shaft a pulley
// carries a rubber belt across to the car's drive shaft, which goes out
// through a boot in the bulkhead. There is a water bottle clipped to the
// wall, a dish of seeds and a shelf of wood shavings, and on the radiator
// side a card: EMPLOYEE OF THE MONTH, with a paw print. Every so often the
// gerbil stops, the wheel and the whole train coast to a halt, and it leans
// down to look at you.
//
// How it is drawn. The underbody is solid, packed instanced meshes that
// cannot be cut, so the compartment is a peep show. After the street is
// drawn, a mask the size of the opening writes the far depth over it (no
// colour), and the compartment is drawn next, depth tested as usual. It can
// only show through where the mask cleared the depth, so it is clipped
// exactly to the opening. It is drawn at all only while the flap is open and
// the eye is below the panel, under the car.
//
// Why no one can climb in. The car's body solid (street-cars.js) spans
// 0.207 to 1.097 m above the road over the whole car, and the compartment
// lies wholly inside it. The smallest visitor (7 cm) fits under the car but
// can never rise into that solid, and the larger sizes cannot get under the
// car at all. Two guard wires across the opening say the same thing.
import * as T from "three";
import {
  group,
  canvas,
  shapes,
  animateParts,
  scene,
  eye,
  material,
  pi,
} from "./render.js";
import { parking } from "./curb.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { farZ } from "./photography.js";

const { sin, cos, min, max, abs, atan2, hypot } = Math;
const tau = 2 * pi;

// The wagon's frame (street.js car(): group(x, -0.12, z, pi)). Local +z is
// the nose of the car, local y the height above the road.
const [CX, CZ] = parking.silver;
const CAR = new T.Matrix4()
  .makeTranslation(CX, -0.12, CZ)
  .multiply(new T.Matrix4().makeRotationY(pi));

// The opening, in the car's frame, under the radiator and the front of the
// engine where nothing hangs lower than 0.157.
const HOLE = { x: 0.15, z0: 1.82, z1: 2.12, y: 0.15 };
const FLAP = { w: 0.32, d: 0.32, hinge: 2.13, t: 0.004 };
// The flap stops when its lip meets the road.
const DROP = Math.asin((HOLE.y - 0.008) / FLAP.d);
// The compartment.
const BAY = { x: 0.22, z0: 1.76, z1: 2.18, y0: 0.15, y1: 0.53 };

// The wheel and the train it drives (all in the plane of their faces).
const WHEEL = { x: 0, y: 0.34, z: 2.005, r: 0.1, half: 0.03 };
const PITCH = 0.0157; // gear tooth pitch
const GEAR_Z = 1.93;
const G1 = { n: 12, x: 0, y: WHEEL.y };
const G2 = { n: 20 };
const G3 = { n: 10 };
for (const g of [G1, G2, G3]) g.r = (g.n * PITCH) / tau;
{
  const a = -pi / 4; // G1 to G2, down and to the right
  G2.x = G1.x + (G1.r + G2.r) * cos(a);
  G2.y = G1.y + (G1.r + G2.r) * sin(a);
  G2.line = a;
  const b = -pi / 2; // G2 to G3, straight down
  G3.x = G2.x + (G2.r + G3.r) * cos(b);
  G3.y = G2.y + (G2.r + G3.r) * sin(b);
  G3.line = b;
}
// Teeth meet gaps along each line of centres (see the phase in gears()).
G1.a0 = G2.line;
G2.a0 = G2.line + pi + pi / G2.n - (G1.a0 - G2.line) * (G1.n / G2.n);
G3.a0 = G3.line + pi + pi / G3.n - (G2.a0 - G3.line) * (G2.n / G3.n);
const BELT_Z = 1.885;
const P1 = { x: G3.x, y: G3.y, r: 0.022 };
const SHAFT = { x: -0.075, y: 0.2, z0: BAY.z0 - 0.01, z1: 1.975 };
const P2 = { x: SHAFT.x, y: SHAFT.y, r: 0.03 };

// ---- Pools of instances drawn after the street ---------------------------
const pools = [];
function pool(geometry, map, mode, n, order, gated, side) {
  const mat = material(map, mode);
  if (side !== undefined) mat.side = side;
  const mesh = new T.InstancedMesh(geometry, mat, n);
  mesh.count = 0;
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  mesh.visible = !gated;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.setColorAt(0, new T.Color());
  mesh.instanceColor.setUsage(T.DynamicDrawUsage);
  mesh.name = "duet / gerbil engine";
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

// Matrices. M() scales a unit shape, turns it about x, then y, then z, and
// sets it at (x, y, z) in 'parent' (the car's frame unless given).
const out = new T.Matrix4(),
  turn = new T.Matrix4(),
  shift = new T.Matrix4();
function M(x, y, z, sx, sy, sz, ax = 0, ay = 0, az = 0, parent = CAR) {
  out.makeScale(sx, sy, sz);
  if (ax) out.premultiply(turn.makeRotationX(ax));
  if (ay) out.premultiply(turn.makeRotationY(ay));
  if (az) out.premultiply(turn.makeRotationZ(az));
  return out.premultiply(shift.makeTranslation(x, y, z)).premultiply(parent);
}
const up = new T.Vector3(0, 1, 0),
  dir = new T.Vector3(),
  mid = new T.Vector3(),
  quat = new T.Quaternion(),
  ones = new T.Vector3();
// A rod from a to b ([x, y, z] in the car's frame, or in 'parent').
function rod(p, a, b, r, col, parent = CAR) {
  dir.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = dir.length();
  mid.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  quat.setFromUnitVectors(up, dir.normalize());
  out.compose(mid, quat, ones.set(2 * r, len, 2 * r)).premultiply(parent);
  p.put(out, col);
}

// ---- The belt's path: the hull of its two pulleys ------------------------
function beltPath() {
  const pts = [];
  for (const c of [P1, P2])
    for (let k = 0; k < 48; k++) {
      const a = (k / 48) * tau;
      pts.push([c.x + (c.r + 0.002) * cos(a), c.y + (c.r + 0.002) * sin(a)]);
    }
  pts.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const cross = (o, a, b) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower = [],
    upper = [];
  for (const p of pts) {
    while (lower.length > 1 && cross(lower.at(-2), lower.at(-1), p) <= 0)
      lower.pop();
    lower.push(p);
  }
  for (const p of pts.slice().reverse()) {
    while (upper.length > 1 && cross(upper.at(-2), upper.at(-1), p) <= 0)
      upper.pop();
    upper.push(p);
  }
  const hull = lower.slice(0, -1).concat(upper.slice(0, -1)); // anticlockwise
  const at = [0];
  for (let i = 0; i < hull.length; i++) {
    const [x0, y0] = hull[i],
      [x1, y1] = hull[(i + 1) % hull.length];
    at.push(at.at(-1) + hypot(x1 - x0, y1 - y0));
  }
  const length = at.at(-1);
  // Position and heading a distance s along the loop.
  function along(s) {
    s = ((s % length) + length) % length;
    let i = 0;
    while (at[i + 1] < s) i++;
    const [x0, y0] = hull[i],
      [x1, y1] = hull[(i + 1) % hull.length];
    const u = (s - at[i]) / (at[i + 1] - at[i] || 1);
    return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, atan2(y1 - y0, x1 - x0)];
  }
  return { length, along };
}

// ---- Pictures --------------------------------------------------------------
function pictures() {
  canvas("duetGerbilPanel", 520, 220, (c, w, h) => {
    c.fillStyle = "#8f8c86";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#26231f";
    c.textAlign = "center";
    c.font = "bold 50px monospace";
    c.fillText("REMOVE FOR", w / 2, 66, w - 30);
    c.fillText("ENGINE", w / 2, 124, w - 30);
    c.fillText("MAINTENANCE", w / 2, 182, w - 30);
    // Stencil bridges: the little gaps a cut stencil leaves.
    c.fillStyle = "#8f8c86";
    for (let i = 0; i < 26; i++)
      c.fillRect(30 + i * 18.5, 20 + (i % 3) * 58, 3, 46);
    c.strokeStyle = "#2a2722";
    c.lineWidth = 4;
    c.strokeRect(10, 8, w - 20, h - 16);
  });
  canvas("duetGerbilEmployee", 240, 300, (c, w, h) => {
    c.fillStyle = "#f3ead2";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#b08a2e";
    c.lineWidth = 10;
    c.strokeRect(8, 8, w - 16, h - 16);
    c.fillStyle = "#6b2f1e";
    c.textAlign = "center";
    c.font = "bold 30px serif";
    c.fillText("EMPLOYEE", w / 2, 56);
    c.font = "bold 21px serif";
    c.fillText("OF THE MONTH", w / 2, 86);
    // A paw print.
    c.fillStyle = "#3a2a1c";
    c.beginPath();
    c.ellipse(w / 2, 190, 34, 28, 0, 0, tau);
    c.fill();
    for (const [dx, dy] of [
      [-42, -40],
      [-15, -62],
      [15, -62],
      [42, -40],
    ]) {
      c.beginPath();
      c.ellipse(w / 2 + dx, 190 + dy, 12, 15, dx / 120, 0, tau);
      c.fill();
    }
    c.font = "italic 19px serif";
    c.fillStyle = "#6b2f1e";
    c.fillText("Never late. Never stops.", w / 2, 262);
  });
}

// ---- The state of things ---------------------------------------------------
const state = {
  open: false,
  u: 0, // 0 shut, 1 open
  from: 0,
  start: -1,
  seen: false,
  wheel: 0, // the wheel's angle (G1 turns with it)
  belt: 0, // how far the belt has moved
  last: -1,
};
function smooth(u) {
  u = min(1, max(0, u));
  return u * u * (3 - 2 * u);
}
// The gerbil's shift: 8 s running, slowing, a look down, and off again.
const SHIFT = 11;
function effort(t) {
  const s = t % SHIFT;
  if (s < 8) return 1;
  if (s < 8.6) return 1 - smooth((s - 8) / 0.6);
  if (s < 10.4) return 0;
  return smooth((s - 10.4) / 0.6);
}
function looking(t) {
  const s = t % SHIFT;
  if (s < 8.7 || s > 10.4) return 0;
  return smooth((s - 8.7) / 0.4) * (1 - smooth((s - 10.0) / 0.4));
}

function eyeUnderCar() {
  // The eye in the car's frame (the pi turn mirrors x and z).
  const p = eye.position,
    lx = CX - p.x,
    lz = CZ - p.z,
    ly = p.y + 0.12;
  return ly < HOLE.y - 0.005 && abs(lx) < 0.98 && lz > -2.55 && lz < 2.6;
}

export function gerbilEngine() {
  pictures();
  const box = shapes.box,
    pole = shapes.pole,
    ball = shapes.ball,
    plane = shapes.plane;
  const rim = new T.TorusGeometry(1, 0.025, 5, 48);
  // Shown always: the flap, its rim, its screws and its stencil.
  const lid = pool(box, "white", "lit", 16, 7, false);
  const pins = pool(pole, "white", "lit", 8, 7, false);
  const stencil = pool(plane, "duetGerbilPanel", "label", 1, 7, false);
  // The mask that clears the depth inside the opening.
  const mask = new T.Mesh(
    new T.PlaneGeometry(2 * HOLE.x, HOLE.z1 - HOLE.z0),
    new T.ShaderMaterial({
      uniforms: { farZ },
      vertexShader:
        "uniform float farZ;void main(){vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=vec4(p.xy,p.w*farZ,p.w);}",
      fragmentShader: "void main(){gl_FragColor=vec4(0.);}",
      colorWrite: false,
      depthWrite: true,
      depthFunc: T.AlwaysDepth,
      side: T.DoubleSide,
    }),
  );
  mask.matrixAutoUpdate = false;
  mask.matrix.copy(M(0, HOLE.y, (HOLE.z0 + HOLE.z1) / 2, 1, 1, 1, -pi / 2));
  mask.frustumCulled = false;
  mask.renderOrder = 5;
  mask.visible = false;
  mask.name = "duet / gerbil engine mask";
  scene.add(mask);
  // Shown with the flap open, from under the car.
  const walls = pool(plane, "white", "label", 6, 6, true);
  const parts = pool(box, "white", "label", 220, 6, true);
  const rods = pool(pole, "white", "label", 90, 6, true);
  const balls = pool(ball, "white", "label", 60, 6, true);
  const rims = pool(rim, "white", "label", 4, 6, true);
  const bulb = pool(ball, "white", "glow", 1, 6, true);
  const card = pool(plane, "duetGerbilEmployee", "label", 1, 6, true);
  const guard = pool(pole, "white", "lit", 2, 7, true);
  const belt = beltPath();

  const BRASS = 0xc9a24a,
    BRASS_DARK = 0x9c7a32,
    STEEL = 0xa7a9ab,
    WIRE = 0xc4c6c8,
    RUBBER = 0x242220,
    FUR = 0xd2a868,
    FUR_BACK = 0xb68a4e,
    BELLY = 0xf0e2c2,
    PINK = 0xe8a2a0,
    WOOD = 0xdcc08c,
    PANEL = 0x8f8c86,
    UNDER = 0x5d5a55;

  // ---- Every frame ----------------------------------------------------
  function draw(time) {
    const dt = state.last < 0 ? 0 : min(0.1, max(0, time - state.last));
    state.last = time;
    // The flap.
    if (state.start >= 0) {
      const k = smooth((time - state.start) / 0.4);
      state.u = state.from + ((state.open ? 1 : 0) - state.from) * k;
      if (k >= 1) state.start = -1;
    }
    const gate = state.u > 0.01 && eyeUnderCar();
    for (const p of pools) {
      p.mesh.count = 0;
      if (p.gated) p.mesh.visible = gate;
    }
    mask.visible = gate;

    // Rim: a pressed lip round the opening, always there.
    const lip = 0.012;
    lid.put(
      M(0, HOLE.y + 0.004, HOLE.z0 - lip / 2, 2 * HOLE.x + 2 * lip, 0.006, lip),
      UNDER,
    );
    lid.put(
      M(0, HOLE.y + 0.004, HOLE.z1 + lip / 2, 2 * HOLE.x + 2 * lip, 0.006, lip),
      UNDER,
    );
    for (const s of [-1, 1])
      lid.put(
        M(
          s * (HOLE.x + lip / 2),
          HOLE.y + 0.004,
          (HOLE.z0 + HOLE.z1) / 2,
          lip,
          0.006,
          HOLE.z1 - HOLE.z0,
        ),
        UNDER,
      );
    // The hinge barrel.
    rod(
      pins,
      [-0.12, HOLE.y - 0.002, FLAP.hinge],
      [0.12, HOLE.y - 0.002, FLAP.hinge],
      0.004,
      UNDER,
    );
    // The flap, turned down about its hinge.
    const hinge = new T.Matrix4()
      .makeTranslation(0, HOLE.y - 0.002, FLAP.hinge)
      .multiply(turn.makeRotationX(-DROP * state.u))
      .multiply(shift.makeTranslation(0, 0, -FLAP.d / 2))
      .premultiply(CAR);
    lid.put(M(0, 0, 0, FLAP.w, FLAP.t, FLAP.d, 0, 0, 0, hinge), PANEL);
    // A pressed rib round the edge.
    for (const s of [-1, 1]) {
      lid.put(
        M(0, -0.003, s * 0.145, 0.27, 0.003, 0.006, 0, 0, 0, hinge),
        0x7a7771,
      );
      lid.put(
        M(s * 0.145, -0.003, 0, 0.006, 0.003, 0.27, 0, 0, 0, hinge),
        0x7a7771,
      );
    }
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        pins.put(
          M(sx * 0.14, -0.0035, sz * 0.14, 0.014, 0.003, 0.014, 0, 0, 0, hinge),
          0x4c4a46,
        );
    // The stencil faces down, reading the right way for someone under
    // the car facing its nose and looking up.
    stencil.put(
      M(0, -FLAP.t / 2 - 0.0007, 0.01, 0.25, 0.106, 1, pi / 2, pi, 0, hinge),
      0xffffff,
    );

    if (!gate) {
      finish(false);
      return;
    }

    // ---- The compartment ----------------------------------------------
    const W = BAY.x,
      midZ = (BAY.z0 + BAY.z1) / 2,
      midY = (BAY.y0 + BAY.y1) / 2,
      deep = BAY.z1 - BAY.z0,
      tall = BAY.y1 - BAY.y0;
    walls.put(M(0, BAY.y1, midZ, 2 * W, deep, 1, pi / 2), 0x4f4740); // ceiling
    walls.put(M(0, midY, BAY.z1, 2 * W, tall, 1, 0, pi), 0x6e6255); // radiator side
    walls.put(M(0, midY, BAY.z0, 2 * W, tall, 1), 0x5e554b); // bulkhead
    walls.put(M(-W, midY, midZ, deep, tall, 1, 0, pi / 2), 0x665b50);
    walls.put(M(W, midY, midZ, deep, tall, 1, 0, -pi / 2), 0x665b50);

    // How hard the gerbil is running now.
    const go = effort(time),
      w1 = 5.2 * go; // the wheel, rad/s
    state.wheel += w1 * dt;
    const th1 = state.wheel,
      th2 = -th1 * (G1.n / G2.n),
      th3 = th1 * (G1.n / G3.n);
    state.belt += w1 * (G1.n / G3.n) * P1.r * dt;
    const thP2 = state.belt / P2.r;

    // The wire wheel: two rims, rungs, spokes on the far side, a hub.
    const zf = WHEEL.z - WHEEL.half,
      zb = WHEEL.z + WHEEL.half;
    for (const z of [zf, zb])
      rims.put(M(WHEEL.x, WHEEL.y, z, WHEEL.r, WHEEL.r, WHEEL.r), WIRE);
    for (let k = 0; k < 28; k++) {
      const a = th1 + (k / 28) * tau,
        x = WHEEL.x + WHEEL.r * cos(a),
        y = WHEEL.y + WHEEL.r * sin(a);
      rod(rods, [x, y, zf], [x, y, zb], 0.0014, WIRE);
    }
    for (let k = 0; k < 6; k++) {
      const a = th1 + (k / 6) * tau;
      parts.put(
        M(
          WHEEL.x + (WHEEL.r / 2) * cos(a),
          WHEEL.y + (WHEEL.r / 2) * sin(a),
          zb,
          WHEEL.r,
          0.003,
          0.003,
          0,
          0,
          a,
        ),
        WIRE,
      );
    }
    rod(rods, [0, WHEEL.y, zb - 0.006], [0, WHEEL.y, zb + 0.006], 0.008, STEEL);
    // The axle runs from a bracket on the radiator side through the wheel
    // to the first gear.
    rod(rods, [0, WHEEL.y, GEAR_Z - 0.008], [0, WHEEL.y, BAY.z1], 0.003, STEEL);
    parts.put(M(0, WHEEL.y, BAY.z1 - 0.004, 0.04, 0.04, 0.008), 0x3e3a35);

    // The gears.
    function gear(g, th, z) {
      rod(
        rods,
        [g.x, g.y, z - 0.004],
        [g.x, g.y, z + 0.004],
        g.r - 0.002,
        BRASS,
      );
      rod(
        rods,
        [g.x, g.y, z - 0.008],
        [g.x, g.y, z + 0.006],
        0.005,
        BRASS_DARK,
      );
      for (let k = 0; k < g.n; k++) {
        const a = g.a0 + th + (k / g.n) * tau;
        parts.put(
          M(
            g.x + (g.r + 0.002) * cos(a),
            g.y + (g.r + 0.002) * sin(a),
            z,
            0.008,
            PITCH * 0.48,
            0.008,
            0,
            0,
            a,
          ),
          BRASS,
        );
      }
      // Two holes painted on the face, so the turning shows.
      for (const s of [0, pi]) {
        const a = th + s + 0.4;
        parts.put(
          M(
            g.x + g.r * 0.55 * cos(a),
            g.y + g.r * 0.55 * sin(a),
            z - 0.0045,
            0.006,
            0.006,
            0.001,
            0,
            0,
            a,
          ),
          BRASS_DARK,
        );
      }
    }
    gear(G1, th1, GEAR_Z);
    gear(G2, th2, GEAR_Z);
    gear(G3, th3, GEAR_Z);
    // G2 and G3 ride on studs from a strap off the right-hand wall.
    for (const g of [G2, G3]) {
      rod(rods, [g.x, g.y, GEAR_Z], [g.x, g.y, GEAR_Z + 0.03], 0.0025, STEEL);
      rod(
        rods,
        [g.x, g.y, GEAR_Z + 0.03],
        [W, g.y, GEAR_Z + 0.03],
        0.003,
        0x77726a,
      );
    }
    // G3's shaft carries the small pulley.
    rod(
      rods,
      [P1.x, P1.y, BELT_Z - 0.006],
      [P1.x, P1.y, GEAR_Z],
      0.0025,
      STEEL,
    );
    rod(
      rods,
      [P1.x, P1.y, BELT_Z - 0.005],
      [P1.x, P1.y, BELT_Z + 0.005],
      P1.r,
      0x8c8f92,
    );
    // The drive shaft, out through a boot in the bulkhead.
    rod(
      rods,
      [SHAFT.x, SHAFT.y, SHAFT.z0],
      [SHAFT.x, SHAFT.y, SHAFT.z1],
      0.008,
      0x55585b,
    );
    rod(
      rods,
      [SHAFT.x, SHAFT.y, BAY.z0 - 0.005],
      [SHAFT.x, SHAFT.y, BAY.z0 + 0.02],
      0.016,
      RUBBER,
    );
    rod(
      rods,
      [P2.x, P2.y, BELT_Z - 0.005],
      [P2.x, P2.y, BELT_Z + 0.005],
      P2.r,
      0x8c8f92,
    );
    // A bearing block at the shaft's end, strapped to the left wall.
    parts.put(M(SHAFT.x, SHAFT.y, SHAFT.z1, 0.03, 0.03, 0.016), 0x3e3a35);
    parts.put(
      M((SHAFT.x - W) / 2, SHAFT.y, SHAFT.z1, W + SHAFT.x, 0.008, 0.01),
      0x6d6860,
    );
    // Marks that show the shaft and pulleys turning: a yoke and a dab of paint.
    for (const s of [0, pi]) {
      const a = thP2 + s;
      parts.put(
        M(
          SHAFT.x + 0.011 * cos(a),
          SHAFT.y + 0.011 * sin(a),
          BAY.z0 + 0.04,
          0.006,
          0.006,
          0.022,
          0,
          0,
          a,
        ),
        0x7c7f82,
      );
    }
    parts.put(
      M(
        P2.x + 0.02 * cos(thP2),
        P2.y + 0.02 * sin(thP2),
        BELT_Z - 0.0056,
        0.008,
        0.008,
        0.001,
        0,
        0,
        thP2,
      ),
      0xd8c03a,
    );
    parts.put(
      M(
        P1.x + 0.013 * cos(th3),
        P1.y + 0.013 * sin(th3),
        BELT_Z - 0.0056,
        0.007,
        0.007,
        0.001,
        0,
        0,
        th3,
      ),
      0xd8c03a,
    );
    // The belt.
    const N = 30,
      piece = belt.length / N;
    for (let k = 0; k < N; k++) {
      const [x, y, a] = belt.along(state.belt + k * piece);
      parts.put(
        M(x, y, BELT_Z, piece * 1.08, 0.004, 0.009, 0, 0, a),
        k % 10 ? RUBBER : 0x77695a,
      );
    }

    // The gerbil, a little way up the front of the wheel.
    const lean = -0.22 + 0.05 * go,
      psi = -pi / 2 + lean,
      rin = WHEEL.r - 0.003,
      stride = time * 15,
      bob = 0.004 * abs(sin(stride)) * go,
      look = looking(time);
    const G = new T.Matrix4()
      .makeTranslation(
        WHEEL.x + rin * cos(psi),
        WHEEL.y + rin * sin(psi),
        WHEEL.z,
      )
      .multiply(turn.makeRotationZ(psi + pi / 2))
      .multiply(shift.makeTranslation(0, bob, 0))
      .premultiply(CAR);
    // Facing -x in its own frame, y up from the rungs.
    balls.put(
      M(0.004, 0.026, 0, 0.078, 0.046, 0.046, 0, 0, 0.04 * go * sin(stride), G),
      FUR,
    );
    balls.put(M(0.006, 0.036, 0, 0.066, 0.028, 0.04, 0, 0, 0, G), FUR_BACK);
    balls.put(M(0.002, 0.016, 0, 0.06, 0.024, 0.036, 0, 0, 0, G), BELLY);
    balls.put(M(0.028, 0.02, 0, 0.04, 0.036, 0.05, 0, 0, 0, G), FUR); // haunches
    // The head turns and tips down to look at whoever opened the flap.
    const H = new T.Matrix4()
      .makeTranslation(-0.036, 0.036, 0)
      .multiply(turn.makeRotationY(-0.7 * look))
      .multiply(shift.makeRotationZ(0.55 * look + 0.03 * go * sin(stride * 2)))
      .premultiply(G);
    balls.put(M(-0.012, 0.002, 0, 0.042, 0.034, 0.034, 0, 0, 0, H), FUR);
    balls.put(M(-0.031, -0.003, 0, 0.018, 0.016, 0.018, 0, 0, 0, H), BELLY);
    balls.put(M(-0.04, -0.003, 0, 0.006, 0.005, 0.006, 0, 0, 0, H), PINK); // nose
    for (const s of [-1, 1]) {
      balls.put(
        M(-0.024, 0.007, s * 0.013, 0.007, 0.007, 0.006, 0, 0, 0, H),
        0x161210,
      ); // eye
      balls.put(
        M(-0.026, 0.009, s * 0.0155, 0.002, 0.002, 0.002, 0, 0, 0, H),
        0xffffff,
      ); // glint
      balls.put(
        M(-0.002, 0.019, s * 0.012, 0.012, 0.016, 0.004, 0, 0, s * 0.2, H),
        FUR_BACK,
      ); // ear
      balls.put(
        M(-0.0025, 0.019, s * 0.0135, 0.008, 0.011, 0.002, 0, 0, s * 0.2, H),
        PINK,
      );
      rod(
        rods,
        [-0.036, -0.004, s * 0.006],
        [-0.03, -0.006, s * 0.026],
        0.0004,
        0xf4efe6,
        H,
      ); // whiskers
    }
    // Feet: front and back pairs out of step.
    for (const [x, s, ph] of [
      [-0.026, -1, 0],
      [-0.026, 1, pi],
      [0.026, -1, pi],
      [0.026, 1, 0],
    ]) {
      const swing = go * sin(stride + ph),
        lift = max(0, swing) * 0.006;
      balls.put(
        M(
          x + 0.009 * swing,
          0.003 + lift,
          s * 0.014,
          0.014,
          0.006,
          0.008,
          0,
          0,
          0,
          G,
        ),
        PINK,
      );
    }
    // The tail trails along the rungs behind, with a dark tuft.
    let prev = null;
    for (let k = 0; k < 6; k++) {
      const a = psi + 0.42 + k * 0.13,
        r = rin - 0.012 - 0.002 * k + 0.003 * sin(time * 6 + k),
        p = [
          WHEEL.x + r * cos(a),
          WHEEL.y + r * sin(a),
          WHEEL.z + 0.004 * sin(time * 4 + k * 0.8),
        ];
      if (prev)
        rod(rods, prev, p, 0.0028 - 0.0002 * k, k > 3 ? 0x6e5232 : FUR_BACK);
      prev = p;
    }
    balls.put(M(prev[0], prev[1], prev[2], 0.012, 0.009, 0.009), 0x4a3522);

    // The water bottle, clipped to the left wall, spout to the wheel.
    const bx = -W + 0.022,
      bz = 1.975;
    rod(rods, [bx, 0.36, bz], [bx, 0.46, bz], 0.016, 0x9cc8d8);
    rod(rods, [bx, 0.36, bz], [bx, 0.42, bz], 0.0165, 0x6fa7c4); // the water
    rod(rods, [bx, 0.347, bz], [bx, 0.36, bz], 0.012, 0xb2392a); // cap
    rod(rods, [bx, 0.347, bz], [bx + 0.05, 0.31, bz], 0.0022, STEEL); // spout
    balls.put(M(bx + 0.05, 0.31, bz, 0.006, 0.006, 0.006), STEEL);
    for (const y of [0.38, 0.44])
      parts.put(M(-W + 0.004, y, bz, 0.008, 0.004, 0.04), WIRE);

    // A shelf on the radiator side: shavings and the dish of seeds.
    parts.put(M(-0.13, 0.205, 2.14, 0.17, 0.008, 0.08), 0xa88456);
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 22; k++)
      parts.put(
        M(
          -0.205 + 0.15 * rnd(),
          0.211 + 0.004 * rnd(),
          2.105 + 0.07 * rnd(),
          0.012 + 0.01 * rnd(),
          0.002,
          0.005 + 0.004 * rnd(),
          0.4 * rnd(),
          tau * rnd(),
          0.5 * rnd(),
        ),
        k % 3 ? WOOD : 0xc9a874,
      );
    rod(rods, [-0.095, 0.209, 2.13], [-0.095, 0.218, 2.13], 0.02, 0xd04f3a); // dish
    for (let k = 0; k < 12; k++) {
      const a = rnd() * tau,
        d = 0.014 * Math.sqrt(rnd());
      balls.put(
        M(
          -0.095 + d * cos(a),
          0.2195,
          2.13 + d * sin(a),
          0.005,
          0.0025,
          0.003,
          0,
          a,
        ),
        k % 2 ? 0x5b5048 : 0xe6dcc4,
      );
    }

    // The work light: a caged bulb on its cord, swaying with the engine.
    const sway = 0.04 * go * sin(time * 3.1),
      lx = 0.13 + 0.05 * sin(sway),
      ly = BAY.y1 - 0.05 * cos(sway),
      lz = 1.86;
    rod(rods, [0.13, BAY.y1, lz], [lx, ly, lz], 0.0015, 0x1c1a18);
    rod(rods, [lx, ly, lz], [lx, ly - 0.014, lz], 0.007, 0x2a2826);
    bulb.put(M(lx, ly - 0.03, lz, 0.026, 0.032, 0.026), 0xfff0c8);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * tau + 0.3;
      rod(
        rods,
        [lx, ly - 0.012, lz],
        [lx + 0.02 * cos(a), ly - 0.03, lz + 0.02 * sin(a)],
        0.0009,
        0x3a3734,
      );
      rod(
        rods,
        [lx + 0.02 * cos(a), ly - 0.03, lz + 0.02 * sin(a)],
        [lx, ly - 0.05, lz],
        0.0009,
        0x3a3734,
      );
    }

    // The employee of the month, pinned up on the radiator side.
    card.put(M(0.15, 0.39, BAY.z1 - 0.003, 0.06, 0.075, 1, 0, pi), 0xffffff);
    balls.put(M(0.15, 0.423, BAY.z1 - 0.006, 0.006, 0.006, 0.006), 0xc8322a);

    // Guard wires across the opening.
    for (const s of [-1, 1])
      rod(
        guard,
        [s * 0.05, HOLE.y + 0.006, HOLE.z0],
        [s * 0.05, HOLE.y + 0.006, HOLE.z1],
        0.0016,
        0x8a8c8e,
      );

    finish(true);
  }
  function finish(open) {
    for (const p of pools) {
      if (p.gated && !open) continue;
      p.mesh.instanceMatrix.needsUpdate = true;
      p.mesh.instanceColor.needsUpdate = true;
    }
  }

  // The clock: a mechanism with no parts of its own, worked every frame
  // while the visitor is within 22 m.
  let clock = 0;
  group(CX, -0.12, CZ, pi, () => {
    animateParts(
      0,
      HOLE.y,
      (HOLE.z0 + HOLE.z1) / 2,
      (m, t) => {
        clock = t;
        draw(t);
        return false;
      },
      () => {},
    );
    touch(
      0,
      HOLE.y,
      (HOLE.z0 + HOLE.z1) / 2,
      0.18,
      0.6,
      () => (state.open ? "Close the panel" : "Open the maintenance panel"),
      (audio) => (state.open ? close(audio) : open(audio)),
    );
  });

  function open(audio) {
    if (state.open) return;
    state.from = state.u;
    state.open = true;
    state.start = clock;
    audio?.toy?.("pop");
    audio?.toy?.("whirr");
    if (!state.seen) {
      state.seen = true;
      worked.listen?.("egg", {
        id: "gerbil-engine",
        name: "Under the hood",
        line: "Took the maintenance panel off the silver wagon and found the engine: one gerbil on a wheel, geared down to the drive shaft, and the employee of the month.",
      });
    }
  }
  function close(audio) {
    if (!state.open) return;
    state.from = state.u;
    state.open = false;
    state.start = clock;
    audio?.toy?.("pop");
  }
  window.__duetGerbil = {
    open: () => open(null),
    close: () => close(null),
    get state() {
      return { ...state };
    },
  };
}
