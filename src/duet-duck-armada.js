// On the roof of No. 44, The Carmody, the cedar water tank has a ladder up
// its back that curls over the rim. At the top, just to the left of the
// ladder, the tank's cone roof has a little square wooden access hatch with
// a strap hinge, a hasp and an open padlock hanging on its staple. A brown
// card is wired to the hasp: INSPECTED 10/26, ALL SHIPSHAPE, W.O.
//
// Lift the hatch (F) and it creaks up and back. Under it, a little below
// the rim, is dark water, and on the water a fleet of rubber ducks drifts in
// a slow circle round a red-and-white lighthouse on a cork float. Its lamp
// blinks and sweeps a tiny beam. As the light comes in, the ducks all turn,
// slowly, to look up at you, and they keep looking as you move.
//
// The admiral is twice the size of the rest and wears a bicorne, with six
// ducklings in a line behind. There are captains in peaked caps, pirates
// with eyepatches and bandanas, two that glow, and the rest classic yellow.
// A cord runs from a hook on the hatch frame to a bell on the lighthouse
// gallery. Ring it (F) and the bell dings and the armada does one fast lap
// in step, facing the way it is going, before it drifts again.
//
// The story. Wendell Okoro, the super at the Carmody, spent twenty years on
// harbour tugs. The tank was taken off the house water when the new pumps
// went in, and he has kept it full for the fleet. Every October he does the
// inspection himself. His standing orders are painted under the lid.
//
// How it is drawn. The cap is a solid cone, so the hole is a peep show, as
// the time capsule's is: once the hatch is up, a mask the size of the
// opening writes the far depth there (no colour) and the inside is drawn
// after it, so it shows only through the opening. The mask runs only in the
// camera's own picture and writes the far plane whichever way the depth
// runs (farZ). The lid is drawn after the inside so it stays in front.
import * as T from "three";
import {
  add,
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
import { lampPower } from "./moment.js";
import { tanks } from "./eaves.js";
import { roof, world } from "./geography.js";

const { sin, cos, min, max, abs, atan, atan2, hypot, round } = Math;
const tau = 2 * pi;

// ---- Where it is --------------------------------------------------------------
// Tank 0 stands on No. 44 (west side, block -1). Its frame: the facade
// frame's local x runs to world -z and its local z to world +x, so the tank
// is built in group(TX, roof, TZ, pi / 2). The ladder is at local -z.
const ID = 0;
const [U, V, R, LEGS, HT] = tanks[ID];
const [TX, TZ] = world(-1, true, U, -V);
const TOP = LEGS + HT; // the rim, above the roof membrane
// The cone cap (towers.js): a CylinderGeometry(0.052, 0.5, 1) scaled to
// 2R + 0.263 across and 0.576 high, from TOP + 0.033 to TOP + 0.609.
const CAP_B = R + 0.1315,
  CAP_T = 0.052 * (2 * R + 0.263),
  CAP_Y0 = TOP + 0.033,
  CAP_H = 0.576,
  BETA = atan(CAP_H / (CAP_B - CAP_T)); // the slope of the cap
// The hatch: between two of the fourteen cap rods, just left of the ladder.
const PHI = pi + pi / 14,
  RHO = 1.05;
const HX = RHO * sin(PHI),
  HZ = RHO * cos(PHI),
  HY = CAP_Y0 + (CAP_H * (CAP_B - RHO)) / (CAP_B - CAP_T);
// In the hatch frame: x across the slope, y out of the roof, z down the
// slope (toward the ladder). The opening, its frame and the lid.
const OW = 0.24,
  OL = 0.3,
  RIM = 0.034,
  CY = 0.04, // the top of the coaming above the roof
  LW = OW + 2 * RIM + 0.024,
  LL = OL + 2 * RIM + 0.024,
  LT = 0.024,
  OPEN = 2.2; // the lid leans back past upright
// The water, a little below the rim, and the inside of the staves.
const WY = TOP - 0.32,
  RW = R - 0.07;
const HOOK = [0.075, CY + 0.012, OL / 2 + 0.008];

const STANDING_ORDERS = `STANDING ORDERS
1. All hands face visitors.
2. One bell, one lap.
3. No submarines.
W. Okoro, Harbour Master`;

// ---- Pools of instances ---------------------------------------------------------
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
  mesh.name = "duet / duck armada";
  scene.add(mesh);
  const C = mesh.instanceColor.array;
  const p = {
    mesh,
    gated,
    put(m, col, k = 1) {
      const i = mesh.count;
      if (i >= n) return;
      mesh.count++;
      mesh.setMatrixAt(i, m);
      C[i * 3] = (((col >> 16) & 255) / 255) * k;
      C[i * 3 + 1] = (((col >> 8) & 255) / 255) * k;
      C[i * 3 + 2] = ((col & 255) / 255) * k;
    },
  };
  pools.push(p);
  return p;
}
// M() scales a unit shape, turns it about x, then y, then z, and sets it at
// (x, y, z) in 'parent'.
const out = new T.Matrix4(),
  turn = new T.Matrix4(),
  shift = new T.Matrix4();
function M(x, y, z, sx, sy, sz, ax, ay, az, parent) {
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
  size = new T.Vector3(),
  rodM = new T.Matrix4();
// A cylinder from a to b (in 'parent'), its +y toward b.
function rod(p, a, b, r, col, parent, k = 1) {
  dir.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = dir.length();
  mid.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  quat.setFromUnitVectors(up, dir.normalize());
  rodM.compose(mid, quat, size.set(2 * r, len, 2 * r)).premultiply(parent);
  p.put(rodM, col, k);
}

// ---- Pictures ---------------------------------------------------------------
function pictures() {
  // The inspection card: buff, a punched hole with a brass eyelet, a stamp
  // and the super's hand.
  canvas("duetDucksTag", 192, 300, (c, w, h) => {
    c.fillStyle = "#d9c79c";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(120,90,50,.18)";
    for (let i = 0; i < 26; i++)
      c.fillRect((i * 67) % w, (i * 113) % h, 3 + (i % 4), 2 + (i % 3));
    c.fillStyle = "#b08a3e";
    c.beginPath();
    c.arc(w / 2, 26, 13, 0, tau);
    c.fill();
    c.fillStyle = "#2b2418";
    c.beginPath();
    c.arc(w / 2, 26, 6, 0, tau);
    c.fill();
    // The printed head.
    c.fillStyle = "#3a3324";
    c.font = "bold 22px Georgia";
    c.textAlign = "center";
    c.fillText("INSPECTED", w / 2, 78);
    c.fillRect(18, 88, w - 36, 2);
    write(c, "10/26", 16, 138, {
      who: "wendell okoro super",
      px: 42,
      width: w - 32,
      align: "center",
      tool: "pen",
      color: "#1d2a5a",
    });
    // A round rubber stamp, a little crooked.
    c.save();
    c.translate(w / 2, 200);
    c.rotate(-0.14);
    c.strokeStyle = "rgba(170,40,36,.8)";
    c.lineWidth = 4;
    c.beginPath();
    c.ellipse(0, 0, 76, 30, 0, 0, tau);
    c.stroke();
    c.fillStyle = "rgba(170,40,36,.85)";
    c.font = "bold 22px Georgia";
    c.fillText("ALL", 0, -4);
    c.font = "bold 18px Georgia";
    c.fillText("SHIPSHAPE", 0, 18);
    c.restore();
    write(c, "W.O.", 16, 276, {
      who: "wendell okoro super",
      px: 30,
      width: w - 32,
      align: "right",
      tool: "pen",
      color: "#1d2a5a",
    });
  });
  // Under the lid: grey deck paint, an anchor, the standing orders.
  canvas("duetDucksOrders", 320, 384, (c, w, h) => {
    c.fillStyle = "#7c8384";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) {
      c.fillStyle = "rgba(0,0,0,.12)";
      c.fillRect(0, (i * h) / 3 - 1, w, 2);
    }
    // The anchor, stencilled.
    c.save();
    c.translate(w / 2, 70);
    c.strokeStyle = "#f1ead6";
    c.lineWidth = 7;
    c.lineCap = "round";
    c.beginPath();
    c.arc(0, -36, 10, 0, tau);
    c.moveTo(0, -26);
    c.lineTo(0, 34);
    c.moveTo(-20, -14);
    c.lineTo(20, -14);
    c.moveTo(-30, 14);
    c.quadraticCurveTo(-24, 38, 0, 38);
    c.quadraticCurveTo(24, 38, 30, 14);
    c.stroke();
    c.restore();
    write(c, STANDING_ORDERS, 22, 150, {
      who: "wendell okoro super",
      px: 25,
      leading: 42,
      width: w - 40,
      tool: "felt",
      color: "#f6f0dc",
    });
  });
}

// ---- The fleet ----------------------------------------------------------------
// Each duck: its ring, its slot angle, its size (length in metres) and
// what it wears. The orbit runs the way of increasing angle.
const RINGS = [
  { rho: 0.5, w: 0.062 },
  { rho: 0.83, w: 0.05 },
  { rho: 1.17, w: 0.041 },
];
const YELLOW = 0xf5cf2a,
  ORANGE = 0xf08a22,
  EYE = 0x1b1712;
function fleet() {
  const ducks = [];
  const tints = [
    YELLOW,
    YELLOW,
    0xf7d84a,
    YELLOW,
    0xf2c21c,
    0xf4b5c8,
    YELLOW,
    0xf1efe6,
  ];
  const put = (ring, slot, s, kind, col = YELLOW) =>
    ducks.push({ ring, slot, s, kind, col, seed: ducks.length * 1.618 });
  // The outer ring: the admiral leads six ducklings, then the rest.
  put(2, 0, 0.19, "admiral");
  for (let k = 1; k <= 6; k++) put(2, -0.13 - 0.075 * k, 0.05, "duckling");
  const outer = [
    "captain",
    "plain",
    "pirate",
    "glow",
    "plain",
    "plain",
    "captain",
    "plain",
  ];
  outer.forEach((kind, k) =>
    put(
      2,
      -0.75 - ((tau - 1.0) * (k + 1)) / (outer.length + 1),
      0.093,
      kind,
      tints[k],
    ),
  );
  const middle = [
    "plain",
    "pirate",
    "plain",
    "plain",
    "captain",
    "plain",
    "glow",
    "plain",
    "pirate",
    "plain",
    "plain",
  ];
  middle.forEach((kind, k) =>
    put(
      1,
      0.3 + (tau * k) / middle.length,
      0.088,
      kind,
      tints[(k + 3) % tints.length],
    ),
  );
  for (let k = 0; k < 8; k++)
    put(
      0,
      0.9 + (tau * k) / 8,
      k === 3 ? 0.075 : 0.082,
      k === 5 ? "pirate" : "plain",
      tints[(k + 5) % 8],
    );
  return ducks;
}
const ducks = fleet();

// ---- The state of things -----------------------------------------------------
const state = {
  open: false,
  u: 0, // the lid: 0 shut, 1 open
  from: 0,
  start: -1,
  openedAt: -1e9,
  rungAt: -1e9,
  seen: false,
};
let clock = 0,
  sound = null;
function smooth(u) {
  u = min(1, max(0, u));
  return u * u * (3 - 2 * u);
}
function wrap(a) {
  a = (a + pi) % tau;
  return (a < 0 ? a + tau : a) - pi;
}
// Shade a colour toward black (k < 1) or mix it toward another.
function mix(a, b, k) {
  const ch = (s) =>
    round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * k);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}

export function duckArmada() {
  pictures();
  const ball = shapes.ball,
    box = shapes.box,
    pole = shapes.pole,
    sheet = shapes.plane,
    twig = shapes.twig,
    cone = shapes.cap;
  const tube = new T.CylinderGeometry(1, 1, 1, 48, 1, true);
  const hood = new T.CylinderGeometry(0.1, 1, 1, 48, 1, true);
  const disc = new T.CircleGeometry(1, 48);
  const ripple = new T.RingGeometry(0.86, 1, 32);

  // The frames: the tank, the hatch on the cap, the lid on its hinge.
  const TANK = new T.Matrix4()
    .makeTranslation(TX, roof, TZ)
    .multiply(new T.Matrix4().makeRotationY(pi / 2));
  const HATCH = TANK.clone().multiply(
    new T.Matrix4().compose(
      new T.Vector3(HX, HY, HZ),
      new T.Quaternion().setFromEuler(new T.Euler(BETA, PHI, 0, "YXZ")),
      new T.Vector3(1, 1, 1),
    ),
  );
  const toTank = TANK.clone().invert();
  const LID = new T.Matrix4(),
    DUCK = new T.Matrix4(),
    LIGHT = new T.Matrix4(),
    BELL = new T.Matrix4();
  const hatchWorld = new T.Vector3(0, CY, 0).applyMatrix4(HATCH);
  const viewer = new T.Vector3(),
    tilt = new T.Euler(0, 0, 0, "YXZ"),
    spin = new T.Matrix4(),
    cordTop = new T.Vector3(),
    cordHook = new T.Vector3(...HOOK).applyMatrix4(HATCH).applyMatrix4(toTank);

  // ---- The parts that never move: the coaming, the hinge leaves on the
  // roof, the staple and padlock, the hook for the bell cord.
  group(TX, roof, TZ, pi / 2, () =>
    group(
      HX,
      HY,
      HZ,
      PHI,
      () => {
        const wood = 0x6b4a33,
          iron = 0x2f2c29;
        const y = (CY - 0.03) / 2;
        for (const s of [-1, 1]) {
          add(
            "box",
            s * (OW / 2 + RIM / 2),
            y,
            0,
            RIM,
            CY + 0.03,
            OL + 2 * RIM,
            wood,
            "wood",
          );
          add(
            "box",
            0,
            y,
            s * (OL / 2 + RIM / 2),
            OW,
            CY + 0.03,
            RIM,
            wood,
            "wood",
          );
        }
        // The hinge leaves on the roof side of the frame (up the slope).
        for (const s of [-1, 1])
          add(
            "box",
            s * 0.075,
            CY - 0.004,
            -OL / 2 - RIM - 0.03,
            0.034,
            0.006,
            0.07,
            iron,
            "white",
            -0.2,
            0,
            0,
            "metal",
          );
        // The staple on the frame's lower edge and the padlock hanging
        // open from it.
        const sz = OL / 2 + RIM + 0.004;
        add(
          "box",
          0,
          CY - 0.012,
          sz,
          0.016,
          0.03,
          0.008,
          iron,
          "white",
          0,
          0,
          0,
          "metal",
        );
        add(
          "box",
          0,
          CY - 0.052,
          sz + 0.012,
          0.03,
          0.036,
          0.014,
          0xb38a3c,
          "white",
          0,
          0,
          0,
          "metal",
        );
        for (const s of [-1, 1])
          add(
            "pole",
            s * 0.01,
            CY - 0.024,
            sz + 0.012,
            0.004,
            0.026,
            0.004,
            0xbcbcb6,
            "white",
            0,
            0,
            0,
            "metal",
          );
        // The cord hook, a brass cup screwed into the frame.
        add(
          "pole",
          HOOK[0],
          HOOK[1],
          HOOK[2],
          0.008,
          0.018,
          0.008,
          0xb38a3c,
          "white",
          0,
          0,
          0,
          "metal",
        );
        add(
          "ball",
          HOOK[0],
          HOOK[1] + 0.01,
          HOOK[2] - 0.004,
          0.012,
          0.012,
          0.012,
          0xb38a3c,
          "white",
          0,
          0,
          0,
          "metal",
        );
      },
      1,
      BETA,
    ),
  );

  // ---- The mask over the opening.
  const live = { value: 0 };
  const mask = new T.Mesh(
    new T.PlaneGeometry(OW, OL),
    new T.ShaderMaterial({
      uniforms: { farZ, live },
      vertexShader:
        "uniform float farZ,live;void main(){vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=live>.5?vec4(p.xy,p.w*farZ,p.w):vec4(2.,2.,2.,1.);}",
      fragmentShader: "void main(){gl_FragColor=vec4(0.);}",
      colorWrite: false,
      depthWrite: true,
      depthFunc: T.AlwaysDepth,
      side: T.DoubleSide,
    }),
  );
  mask.matrixAutoUpdate = false;
  mask.matrix.copy(M(0, CY + 0.001, 0, 1, 1, 1, -pi / 2, 0, 0, HATCH));
  mask.frustumCulled = false;
  mask.renderOrder = 5;
  mask.visible = false;
  mask.name = "duet / duck armada mask";
  mask.onBeforeRender = (renderer, s, camera) => {
    live.value = camera === eye ? 1 : 0;
    mask.material.uniformsNeedUpdate = true;
  };
  scene.add(mask);

  // ---- Inside: drawn only with the lid up, from close by.
  const staves = pool(tube, "white", "label", 2, 6, true);
  const under = pool(hood, "white", "label", 1, 6, true);
  const water = pool(disc, "white", "label", 2, 6, true);
  const well = pool(box, "wood", "label", 4, 6, true);
  const rings = pool(ripple, "white", "label", 8, 6, true);
  const blobs = pool(ball, "white", "label", 300, 6, true);
  const bits = pool(box, "white", "label", 48, 6, true);
  const posts = pool(pole, "white", "label", 40, 6, true);
  const tapers = pool(cone, "white", "label", 8, 6, true);
  const glowBlobs = pool(ball, "white", "glow", 16, 6, true);
  const beam = pool(twig, "white", "glow", 1, 6, true);
  const halo = pool(ripple, "white", "glow", 1, 6, true);
  // ---- The lid: always drawn, after the inside.
  const planks = pool(box, "wood", "lit", 6, 7, false);
  const irons = pool(box, "white", "metal", 6, 7, false);
  const knuckles = pool(pole, "white", "metal", 4, 7, false);
  const tag = pool(sheet, "duetDucksTag", "label", 1, 7, false);
  const orders = pool(sheet, "duetDucksOrders", "label", 1, 7, false);

  function drawLid() {
    const a = OPEN * state.u;
    LID.copy(HATCH)
      .multiply(shift.makeTranslation(0, CY, -OL / 2 - RIM))
      .multiply(turn.makeRotationX(-a))
      .multiply(shift.makeTranslation(0, 0, OL / 2 + RIM));
    const w = 0x8a6646;
    // Three planks with cleats under them, a strap hinge, the hasp.
    for (let i = -1; i <= 1; i++)
      planks.put(
        M(i * (LW / 3), LT / 2, 0, LW / 3 - 0.003, LT, LL, 0, 0, 0, LID),
        mix(w, i ? 0x7a5a3d : 0x96714f, 0.5),
      );
    for (const s of [-1, 1])
      planks.put(
        M(0, -0.009, s * (LL / 2 - 0.06), LW - 0.06, 0.018, 0.04, 0, 0, 0, LID),
        0x6a4b33,
      );
    const iron = 0x34312d;
    for (const s of [-1, 1]) {
      irons.put(
        M(
          s * 0.075,
          LT + 0.002,
          -LL / 2 + 0.075,
          0.03,
          0.004,
          0.15,
          0,
          0,
          0,
          LID,
        ),
        iron,
      );
      knuckles.put(
        M(
          s * 0.075,
          0.006,
          -LL / 2 - 0.002,
          0.014,
          0.04,
          0.014,
          0,
          0,
          pi / 2,
          LID,
        ),
        iron,
      );
    }
    // The hasp, over the lower edge and down onto the staple.
    irons.put(
      M(0, LT + 0.002, LL / 2 - 0.03, 0.024, 0.004, 0.07, 0, 0, 0, LID),
      iron,
    );
    irons.put(
      M(0, LT / 2 - 0.012, LL / 2 + 0.003, 0.024, 0.05, 0.004, 0, 0, 0, LID),
      iron,
    );
    // The card, wired to the hasp, lying on the lid.
    tag.put(
      M(
        -0.07,
        LT + 0.0015,
        LL / 2 - 0.08,
        0.07,
        0.11,
        1,
        -pi / 2,
        0.18,
        0,
        LID,
      ),
      0xffffff,
    );
    knuckles.put(
      M(
        -0.035,
        LT + 0.002,
        LL / 2 - 0.035,
        0.0025,
        0.05,
        0.0025,
        pi / 2,
        0.9,
        0,
        LID,
      ),
      0x9a9a92,
    );
    // The orders, under the lid.
    orders.put(
      M(0, -0.0185, 0, 0.2, LL - 0.16, 1, pi / 2, 0, 0, LID),
      0xffffff,
    );
  }

  function draw(t) {
    clock = t;
    if (state.start >= 0) {
      const k = min(1, (t - state.start) / 0.55);
      // Up with a small settle against its stay; down with a thud.
      if (state.open) {
        const e =
          k < 0.8 ? smooth(k / 0.8) : 1 + 0.03 * sin(((k - 0.8) / 0.2) * pi);
        state.u = state.from + (1 - state.from) * e;
      } else state.u = state.from * (1 - smooth(k));
      if (k >= 1) {
        state.start = -1;
        state.u = state.open ? 1 : 0;
        if (!state.open) sound?.toy?.("pop");
      }
    }
    for (const q of pools) q.mesh.count = 0;
    drawLid();
    const gate = state.u > 0.01 && eye.position.distanceTo(hatchWorld) < 7;
    for (const q of pools) if (q.gated) q.mesh.visible = gate;
    mask.visible = gate;
    if (gate) inside(t);
    for (const q of pools) {
      q.mesh.instanceMatrix.needsUpdate = true;
      q.mesh.instanceColor.needsUpdate = true;
    }
  }

  function inside(t) {
    const night = lampPower.value;
    const dim = 1 - 0.45 * night;
    // The well through the cap, the staves, the cap from below, the water.
    const shaft = 0x4a3526;
    for (const s of [-1, 1]) {
      well.put(
        M(
          s * (OW / 2 + 0.004),
          CY - 0.07,
          0,
          0.008,
          0.14,
          OL + 0.016,
          0,
          0,
          0,
          HATCH,
        ),
        shaft,
        dim,
      );
      well.put(
        M(
          0,
          CY - 0.07,
          s * (OL / 2 + 0.004),
          OW + 0.016,
          0.14,
          0.008,
          0,
          0,
          0,
          HATCH,
        ),
        shaft,
        dim,
      );
    }
    const h = TOP + 0.04 - (WY - 0.06);
    staves.put(
      M(0, WY - 0.06 + h / 2, 0, RW, h, RW, 0, 0, 0, TANK),
      0x3e2d22,
      dim,
    );
    // The tide line: a green band where the water has always stood.
    staves.put(
      M(0, WY + 0.035, 0, RW - 0.002, 0.07, RW - 0.002, 0, 0, 0, TANK),
      0x34452f,
      dim,
    );
    under.put(
      M(0, TOP + 0.03 + 0.25, 0, RW, 0.5, RW, 0, 0, 0, TANK),
      0x2c211a,
      dim,
    );
    const deep = 0x16302f;
    water.put(M(0, WY, 0, RW, RW, 1, -pi / 2, 0, 0, TANK), deep, dim);
    // A patch of daylight on the water under the hatch.
    if (night < 0.9)
      water.put(
        M(
          HX * 0.8,
          WY + 0.002,
          HZ * 0.8,
          OW * 0.8,
          OL * 0.9,
          1,
          -pi / 2,
          PHI,
          0,
          TANK,
        ),
        mix(deep, 0x6f9a92, 0.8 * (1 - night)),
        dim,
      );

    // The lighthouse and its float, bobbing a little.
    const bob = 0.005 * sin(t * 1.3);
    LIGHT.copy(TANK)
      .multiply(shift.makeTranslation(0, WY + bob, 0))
      .multiply(turn.makeRotationX(0.03 * sin(t * 0.9)))
      .multiply(spin.makeRotationZ(0.025 * sin(t * 1.1 + 1)));
    const red = 0xc8312b,
      white = 0xf1ede2;
    posts.put(M(0, 0, 0, 0.27, 0.07, 0.27, 0, 0, 0, LIGHT), 0xb98a57, dim);
    posts.put(M(0, 0.036, 0, 0.2, 0.004, 0.2, 0, 0, 0, LIGHT), 0xa47748, dim);
    for (let i = 0; i < 5; i++) {
      const r = 0.058 - i * 0.0045;
      posts.put(
        M(0, 0.055 + i * 0.04, 0, 2 * r, 0.041, 2 * r, 0, 0, 0, LIGHT),
        i % 2 ? white : red,
        dim,
      );
    }
    posts.put(M(0, 0.248, 0, 0.12, 0.008, 0.12, 0, 0, 0, LIGHT), 0x26272a, dim);
    for (let k = 0; k < 4; k++) {
      const a = (k * pi) / 2 + pi / 4;
      posts.put(
        M(
          0.035 * sin(a),
          0.275,
          0.035 * cos(a),
          0.005,
          0.05,
          0.005,
          0,
          0,
          0,
          LIGHT,
        ),
        0x26272a,
        dim,
      );
    }
    tapers.put(M(0, 0.312, 0, 0.1, 0.03, 0.1, 0, 0, 0, LIGHT), red, dim);
    blobs.put(
      M(0, 0.334, 0, 0.016, 0.016, 0.016, 0, 0, 0, LIGHT),
      0x26272a,
      dim,
    );
    // A slow blink, and a quick flicker while the bell's lap runs.
    const lap = t - state.rungAt;
    let pulse = max(0, sin((tau * t) / 4.6)) ** 2;
    if (lap < 7.5) pulse = max(pulse, 0.5 + 0.5 * sin(lap * 14));
    glowBlobs.put(
      M(0, 0.275, 0, 0.044, 0.044, 0.044, 0, 0, 0, LIGHT),
      mix(0x4a3a20, 0xfff3b8, 0.25 + 0.75 * pulse),
    );
    // The beam, swept round, with its little pool of light on the water.
    if (pulse > 0.2) {
      const a = t * 0.8,
        L = 0.5;
      rod(
        beam,
        [L * sin(a), 0.262, L * cos(a)],
        [0.03 * sin(a), 0.275, 0.03 * cos(a)],
        0.03 * pulse,
        mix(0x6a5a30, 0xfff0b0, pulse),
        LIGHT,
      );
    }
    halo.put(
      M(0, 0.004 - bob, 0, 0.24, 0.24, 1, -pi / 2, 0, 0, LIGHT),
      mix(deep, 0x8a6a2a, 0.6 * pulse),
    );
    // The bell on its bracket, toward the hatch; it swings when rung.
    const toward = atan2(HX, HZ);
    const swing = lap < 3 ? 0.6 * Math.exp(-1.6 * lap) * sin(lap * 13) : 0;
    BELL.copy(LIGHT)
      .multiply(spin.makeRotationY(toward))
      .multiply(shift.makeTranslation(0, 0.24, 0.085))
      .multiply(turn.makeRotationX(swing));
    bits.put(
      M(0, 0.006, -0.03, 0.006, 0.006, 0.06, 0, 0, 0, BELL),
      0x26272a,
      dim,
    );
    tapers.put(
      M(0, -0.018, 0, 0.032, 0.03, 0.032, 0, 0, 0, BELL),
      0xc59a3f,
      dim,
    );
    blobs.put(
      M(0, -0.036, 0, 0.008, 0.008, 0.008, 0, 0, 0, BELL),
      0x8a6a2a,
      dim,
    );
    // The cord, from the bell up to the hook on the hatch frame.
    const top = cordTop.set(0, 0, 0).applyMatrix4(BELL).applyMatrix4(toTank),
      hook = cordHook;
    const sag = [
      (top.x + hook.x) / 2,
      (top.y + hook.y) / 2 - 0.05,
      (top.z + hook.z) / 2,
    ];
    rod(posts, [top.x, top.y, top.z], sag, 0.0018, 0xe8dcc0, TANK, dim);
    rod(posts, sag, [hook.x, hook.y, hook.z], 0.0018, 0xe8dcc0, TANK, dim);

    // ---- The ducks.
    viewer.copy(eye.position).applyMatrix4(toTank);
    const opened = smooth((t - state.openedAt - 0.6) / 2.6);
    const run = lap < 8 ? smooth(lap / 1.2) * smooth((8 - lap) / 1.2) : 0;
    const extra = lap < 8 ? tau * smooth(lap / 8) : 0;
    const ripples = [];
    for (const d of ducks) {
      const ring = RINGS[d.ring];
      const p = d.seed;
      const theta =
        d.slot + ring.w * t + extra + (1 - run) * 0.05 * sin(t * 0.21 + p);
      const rho = ring.rho + (1 - run) * 0.025 * sin(t * 0.17 + 2 * p);
      const x = rho * sin(theta),
        z = rho * cos(theta);
      // Along the circle, or round to look at whoever lifted the lid.
      const along =
        atan2(cos(theta), -sin(theta)) + (1 - run) * 0.14 * sin(t * 0.4 + p);
      const look = atan2(viewer.x - x, viewer.z - z);
      const f = opened * (1 - run) * (state.open ? 1 : 0);
      const yaw = along + f * wrap(look - along);
      const beat = run > 0.5 ? t * 3.2 : t * 1.4 + p;
      const s = d.s;
      quat.setFromEuler(
        tilt.set(0.07 * sin(beat), yaw, 0.06 * sin(beat * 0.83 + p)),
      );
      DUCK.compose(
        mid.set(x, WY + 0.004 * sin(beat * 1.2), z),
        quat,
        size.set(s, s, s),
      ).premultiply(TANK);
      duck(d, DUCK, dim);
      if (d.kind === "admiral" || d.ring === 0) ripples.push([x, z, s]);
    }
    // Ripples: from the float and from a few of the fleet.
    const sources = [[0, 0, 0.3], [0, 0, 0.3], ...ripples.slice(0, 6)];
    sources.forEach(([x, z, s], k) => {
      const ph = (t / 3.4 + k * 0.37) % 1;
      const r = (k < 2 ? 0.16 : s * 0.7) + ph * (k < 2 ? 0.2 : 0.12);
      rings.put(
        M(x, WY + 0.0015, z, r, r, 1, -pi / 2, 0, 0, TANK),
        mix(0x7a9e98, deep, smooth(ph)),
        dim,
      );
    });
  }

  // One rubber duck, in its own frame: 1 = its length, +z its bill.
  function duck(d, m, dim) {
    const glow = d.kind === "glow";
    const body = glow ? 0xc8f6b4 : d.kind === "duckling" ? 0xf8dc4e : d.col;
    const k = glow ? 0.75 + 0.25 * sin(clock * 1.7 + d.seed) : 1;
    const skin = glow ? glowBlobs : blobs;
    const kk = glow ? k : dim;
    skin.put(M(0, 0.16, -0.04, 0.64, 0.5, 0.92, 0, 0, 0, m), body, kk);
    skin.put(M(0, 0.36, -0.4, 0.24, 0.3, 0.22, -0.7, 0, 0, m), body, kk);
    skin.put(M(0, 0.6, 0.25, 0.42, 0.42, 0.42, 0, 0, 0, m), body, kk);
    blobs.put(M(0, 0.55, 0.48, 0.24, 0.09, 0.24, 0, 0, 0, m), ORANGE, dim);
    for (const s of [-1, 1])
      blobs.put(
        M(s * 0.13, 0.68, 0.41, 0.07, 0.08, 0.07, 0, 0, 0, m),
        EYE,
        dim,
      );
    if (d.kind === "captain") {
      posts.put(M(0, 0.84, 0.22, 0.3, 0.1, 0.3, -0.12, 0, 0, m), 0xf2f0ea, dim);
      bits.put(M(0, 0.8, 0.38, 0.28, 0.02, 0.12, -0.1, 0, 0, m), 0x15161c, dim);
      bits.put(M(0, 0.86, 0.37, 0.06, 0.04, 0.02, 0, 0, 0, m), 0xd4a63a, dim);
    } else if (d.kind === "pirate") {
      blobs.put(
        M(0, 0.73, 0.22, 0.46, 0.2, 0.46, -0.15, 0, 0, m),
        0xb32a26,
        dim,
      );
      blobs.put(
        M(-0.15, 0.69, 0.43, 0.11, 0.11, 0.035, 0, -0.35, 0, m),
        0x121212,
        dim,
      );
      bits.put(
        M(-0.02, 0.74, 0.3, 0.45, 0.018, 0.018, 0, -0.4, 0.4, m),
        0x121212,
        dim,
      );
    } else if (d.kind === "admiral") {
      bits.put(M(0, 0.88, 0.24, 0.62, 0.16, 0.12, 0, 0, 0, m), 0x1c2850, dim);
      bits.put(M(0, 0.82, 0.24, 0.64, 0.025, 0.13, 0, 0, 0, m), 0xd4a63a, dim);
      blobs.put(M(0, 0.95, 0.24, 0.08, 0.08, 0.08, 0, 0, 0, m), 0xd4a63a, dim);
      blobs.put(M(0, 0.34, 0.37, 0.08, 0.08, 0.03, 0, 0, 0, m), 0xd4a63a, dim);
    }
  }

  function lift(audio, notify) {
    if (state.open) return;
    state.open = true;
    state.from = state.u;
    state.start = clock;
    state.openedAt = clock;
    audio?.toy?.("pop");
    audio?.toy?.(
      "crank",
      [
        [38, 0.4],
        [36, 0.6],
      ],
      0.16,
    );
    notify?.(
      "Under the hatch, a fleet of rubber ducks circles a little lighthouse on a cork float. A card on the hasp says INSPECTED 10/26, ALL SHIPSHAPE.",
      6500,
    );
    if (!state.seen) {
      state.seen = true;
      worked.listen?.("egg", {
        id: "duck-armada",
        name: "All shipshape",
        line: "Climbed the water tank on the roof of the Carmody, lifted the hatch and found a fleet of rubber ducks circling a little lighthouse. They all turned round to look.",
      });
    }
  }
  function close(audio) {
    if (!state.open) return;
    state.open = false;
    state.from = state.u;
    state.start = clock;
    audio?.toy?.(
      "crank",
      [
        [36, 0.4],
        [38, 0.4],
      ],
      0.16,
    );
  }
  function ring(audio) {
    if (!state.open || clock - state.rungAt < 8) return;
    state.rungAt = clock;
    audio?.toy?.(
      "comb",
      [
        [93, 0.5],
        [93, 1],
      ],
      0.3,
    );
  }

  group(TX, roof, TZ, pi / 2, () => {
    animateParts(
      HX,
      HY,
      HZ,
      (m, t) => {
        draw(t);
        return false;
      },
      () => {},
    );
    group(
      HX,
      HY,
      HZ,
      PHI,
      () => {
        touch(
          0,
          CY + 0.03,
          -0.02,
          0.17,
          2.3,
          () => (state.open ? "Close the hatch" : "Lift the hatch"),
          (audio, notify) => {
            sound = audio ?? sound;
            if (state.open) close(audio);
            else lift(audio, notify);
          },
        );
        touch(
          HOOK[0],
          HOOK[1],
          HOOK[2],
          0.06,
          2.3,
          () => "Ring the lighthouse bell",
          (audio) => {
            sound = audio ?? sound;
            ring(audio);
          },
          () => state.open && state.u > 0.9,
        );
      },
      1,
      BETA,
    );
  });
  draw(0);

  if (typeof window !== "undefined")
    window.__duetDucks = {
      open: () => lift(null, null),
      close: () => close(null),
      ring: () => ring(null),
      where: { x: hatchWorld.x, y: hatchWorld.y, z: hatchWorld.z },
      get state() {
        return { ...state };
      },
    };
}
