// The First National Bank of the Plane Tree.
//
// In the plane tree by the newsstand, low on the side away from the
// gutter, between two root flares, there is a knot hole: a dark oval the
// size of a thumb with a swollen lip of bark round it. From full height it
// is just a knot. From knee height it is darker than a knot should be, and
// there is a warm speck of light far in. Get small and look in.
//
// Inside is a bank. A glow bead hangs in an acorn cap over a teller's
// counter of two popsicle sticks on twig legs. On the counter: a bottle cap
// for a deposit tray, a rubber stamp, and an open ledger of tallies. The
// back wall is a chest of matchbox drawers, each labelled by paw: ACORNS
// (GOOD), ACORNS (OK), PLANE SEEDS, PEANUTS - FROM 46, BUTTONS?,
// EMERGENCY. ACORNS (GOOD) stands half open. Over it all, on a strip of
// card: FIRST NATIONAL BANK OF THE PLANE TREE, EST. LAST TUESDAY.
//
// Make a deposit (F, at your smallest): an acorn slides across the counter
// into the bottle cap, the stamp comes down on the ledger with a thunk, a
// new tally goes in, and the acorn hops back into its drawer.
//
// How it is drawn. The trunk is a solid lathe, so the hollow is a peep
// show, as with the time capsule: a mask the shape of the hole writes the
// far depth there (no colour), only in the camera's own picture, and the
// room is drawn after it. Everything sits in a frame fixed to one flat
// facet of the trunk's 19-sided lathe, so the hole lies flat on the bark.
import * as T from "three";
import { group, canvas, animateParts, scene, eye, material } from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { write } from "./handwriting.js";
import { farZ } from "./photography.js";
import { lens } from "./lens.js";
import { beds } from "./garden-height.js";
import { variation } from "./street-trees.js";

const { sin, cos, min, max, abs, PI, hypot } = Math;
const pi = PI,
  tau = 2 * PI;

// ---- The tree and its bark, exactly as street.js turns the lathe ----------
const TREE = 5; // the pit by the newsstand, (10.6, 1.9)
const [BX, BZ, BS] = beds[TREE];
const grown = variation(16283 + TREE * 7634);
const SPIN = grown(-PI, PI),
  HEIGHT = grown(0.946, 1.077); // an east-side tree: no lift
const PROFILE = [
  [0.334, 0.0],
  [0.303, 0.045],
  [0.293, 0.093],
  [0.29, 0.183],
];
// Lathe vertex k (of 19) on profile row i, in world space.
function lathe(k, i) {
  const [r, y] = PROFILE[i];
  const ph = (tau * k) / 19;
  const x = r * sin(ph),
    z = r * cos(ph);
  const a = Math.atan2(x, z),
    m = 1 + 0.079 * cos(a * 7 + y * 0.86) + 0.057 * sin(a * 4 - y * 1.75);
  const X = x * m + 0.055 * sin(y * 1.9),
    Z = z * m - 0.067 * sin(y * 1.1);
  const c = cos(SPIN),
    s = sin(SPIN);
  return new T.Vector3(
    BX + (X * c + Z * s) * BS,
    y * HEIGHT * BS,
    BZ + (-X * s + Z * c) * BS,
  );
}
// The facet between lathe columns 11 and 12 looks south-east along the
// sidewalk, in the widest gap between root flares. The hole is centred
// HY up, a little over a hand's breadth above the heaped earth.
const HY = 0.105;
const FRAME = new T.Matrix4(),
  ORIGIN = new T.Vector3(),
  OUT = new T.Vector3();
(function facet() {
  const lo = (lathe(11, 2).y + lathe(12, 2).y) / 2,
    hi = (lathe(11, 3).y + lathe(12, 3).y) / 2,
    t = (HY - lo) / (hi - lo);
  const a = lathe(11, 2).lerp(lathe(11, 3), t),
    b = lathe(12, 2).lerp(lathe(12, 3), t);
  const centre = a.clone().add(b).multiplyScalar(0.5);
  const up = lathe(11, 3)
    .add(lathe(12, 3))
    .sub(lathe(11, 2))
    .sub(lathe(12, 2))
    .normalize();
  const chord = b.clone().sub(a);
  OUT.crossVectors(up, chord).normalize();
  if (OUT.x * (centre.x - BX) + OUT.z * (centre.z - BZ) < 0) OUT.negate();
  const right = new T.Vector3().crossVectors(up, OUT).normalize();
  up.crossVectors(OUT, right).normalize();
  // A hair proud of the facet, which creases at the lathe row below.
  ORIGIN.copy(centre).addScaledVector(OUT, 0.004);
  FRAME.makeBasis(right, up, OUT).setPosition(ORIGIN);
})();

// The hole and the room behind it, in the hole's frame: x right, y up,
// z out of the bark toward whoever is looking in.
const RX = 0.026,
  RY = 0.035; // the hole's half-width and half-height
const W = 0.06, // the room's half-width
  Y0 = -0.045, // floor
  Y1 = 0.06, // ceiling
  Z0 = -0.014, // where the throat of the hole opens into the room
  Z1 = -0.12; // the back wall: the drawers
const TOP = Y0 + 0.025; // the counter top
const STICK_Z = [-0.0345, -0.0445]; // the two popsicle sticks
const CAP = { x: 0.032, z: -0.0395, r: 0.0128 }; // the bottle cap
const LEDGER = { x: -0.028, z: -0.0395, w: 0.034, d: 0.0215 };
const STAMP = { x: -0.004, z: -0.04 };
const LAMP = { x: -0.008, y: 0.034, z: -0.062 };
// The half-open drawer: middle column, middle row of the chest.
const DRAWER = { x: 0, y: Y1 - 0.028 - 0.024 - 0.011, w: 0.033, h: 0.022 };
const PULL = 0.032;

// ---- Pools of instances ----------------------------------------------------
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
  mesh.name = "duet / squirrel bank";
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
// M() scales a unit shape, turns it about x, then y, then z, and sets it
// at (x, y, z) in 'parent' (the hole's frame unless given).
const out = new T.Matrix4(),
  turn = new T.Matrix4(),
  shift = new T.Matrix4(),
  local = new T.Matrix4();
function M(x, y, z, sx, sy, sz, ax = 0, ay = 0, az = 0, parent = FRAME) {
  out.makeScale(sx, sy, sz);
  if (ax) out.premultiply(turn.makeRotationX(ax));
  if (ay) out.premultiply(turn.makeRotationY(ay));
  if (az) out.premultiply(turn.makeRotationZ(az));
  return out.premultiply(shift.makeTranslation(x, y, z)).premultiply(parent);
}
const UP = new T.Vector3(0, 1, 0),
  dir = new T.Vector3(),
  mid = new T.Vector3(),
  quat = new T.Quaternion(),
  size = new T.Vector3();
// A rod from a to b (hole frame) of radius r.
function rod(p, a, b, r, col) {
  dir.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = dir.length();
  mid.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  quat.setFromUnitVectors(UP, dir.normalize());
  local.compose(mid, quat, size.set(2 * r, len, 2 * r));
  p.put(local.premultiply(FRAME), col);
}

// ---- Pictures ----------------------------------------------------------------
const PX = 4800; // texels to the metre on the chest of drawers
const LABELS = [
  ["PLANE SEEDS", "EMERGENCY", "BUTTONS?"],
  ["ACORNS (OK)", null, "PEANUTS — FROM 46"],
  ["SHINY", "ACORNS (BAD) (STILL MINE)", "MISC."],
];
const BOXES = [
  ["#b8352b", "#e2c24a", "#3f6aa0"],
  ["#d9893a", "#6f8f3a", "#c9b9a0"],
  ["#4f8a7c", "#a8432f", "#e2c24a"],
];
const TELLER = "the squirrel teller, aged 1";
function wood(c, w, h, base, streak) {
  c.fillStyle = base;
  c.fillRect(0, 0, w, h);
  const r = variation(77);
  for (let i = 0; i < 90; i++) {
    c.strokeStyle = streak;
    c.globalAlpha = r(0.08, 0.3);
    c.lineWidth = r(1, 4);
    const y = r(0, h);
    c.beginPath();
    c.moveTo(0, y);
    for (let x = 0; x <= w; x += 16) c.lineTo(x, y + 5 * sin(x / 40 + i));
    c.stroke();
  }
  c.globalAlpha = 1;
}
function pictures() {
  // The inside of the tree: pale sapwood gone dark, with a grain.
  canvas("duetBankWood", 256, 256, (c, w, h) =>
    wood(c, w, h, "#7a5532", "#3e2614"),
  );

  // The back wall: the bank's sign and its chest of matchbox drawers, lit
  // from above and to the left by the lantern.
  canvas(
    "duetBankChest",
    576,
    504,
    (c, w, h) => {
      wood(c, w, h, "#5a3c22", "#2a180b");
      // The sign: a strip of cereal-box card, pinned with two thorns.
      c.save();
      c.translate(w / 2, 58);
      c.rotate(-0.012);
      c.fillStyle = "#e8dcc0";
      c.beginPath();
      c.moveTo(-246, -46);
      for (let x = -246; x <= 246; x += 12) c.lineTo(x, -46 + 3 * sin(x * 0.7));
      c.lineTo(246, 46);
      for (let x = 246; x >= -246; x -= 12) c.lineTo(x, 46 + 3 * cos(x * 0.9));
      c.closePath();
      c.fill();
      c.fillStyle = "#6b4a2c";
      for (const x of [-232, 232]) {
        c.beginPath();
        c.arc(x, -30, 5, 0, tau);
        c.fill();
      }
      c.restore();
      write(c, "FIRST NATIONAL BANK", 30, 48, {
        who: TELLER,
        px: 34,
        width: w - 60,
        align: "center",
        color: "#2d1f12",
      });
      write(c, "OF THE PLANE TREE", 30, 80, {
        who: TELLER,
        px: 30,
        width: w - 60,
        align: "center",
        color: "#2d1f12",
      });
      write(c, "EST. LAST TUESDAY", 30, 100, {
        who: TELLER,
        px: 15,
        width: w - 60,
        align: "center",
        color: "#7a2a1e",
      });
      // The drawers.
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 3; i++) {
          const x = 43 + 168 * i,
            y = 134 + 115 * j,
            dw = 158,
            dh = 106;
          // The sleeve's edge.
          c.fillStyle = "#1c120a";
          c.fillRect(x - 4, y - 4, dw + 8, dh + 8);
          if (!LABELS[j][i]) {
            // The open drawer's slot: dark, deeper at the back.
            const g = c.createLinearGradient(0, y, 0, y + dh);
            g.addColorStop(0, "#0c0704");
            g.addColorStop(1, "#24170c");
            c.fillStyle = g;
            c.fillRect(x, y, dw, dh);
            continue;
          }
          box(c, x, y, dw, dh, BOXES[j][i]);
          label(c, x, y, dw, dh, LABELS[j][i]);
        }
      // Lamplight from the bead: warm over the middle, dim at the corners.
      const g = c.createRadialGradient(240, 96, 20, 240, 120, 420);
      g.addColorStop(0, "rgba(255,200,120,0.22)");
      g.addColorStop(0.5, "rgba(0,0,0,0)");
      g.addColorStop(1, "rgba(0,0,0,0.55)");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    },
    false,
    300000,
  );

  // The face of the drawer that is out: ACORNS (GOOD).
  canvas(
    "duetBankDrawer",
    160,
    108,
    (c, w, h) => {
      box(c, 0, 0, w, h, BOXES[1][1]);
      label(c, 0, 0, w, h, "ACORNS (GOOD)");
    },
    false,
    40000,
  );

  // The ledger, open: deposits on the left, withdrawals on the right.
  canvas(
    "duetBankLedger",
    340,
    215,
    (c, w, h) => {
      c.fillStyle = "#6e2a1f";
      c.fillRect(0, 0, w, h);
      for (const x0 of [4, w / 2 + 1]) {
        c.fillStyle = "#efe4c8";
        c.fillRect(x0, 4, w / 2 - 5, h - 8);
        c.strokeStyle = "#9fb5c9";
        c.lineWidth = 1.2;
        for (let y = 40; y < h - 6; y += 24) {
          c.beginPath();
          c.moveTo(x0 + 6, y);
          c.lineTo(x0 + w / 2 - 11, y);
          c.stroke();
        }
        c.strokeStyle = "#d98a8a";
        c.beginPath();
        c.moveTo(x0 + 46, 30);
        c.lineTo(x0 + 46, h - 8);
        c.stroke();
      }
      // The gutter.
      const g = c.createLinearGradient(w / 2 - 10, 0, w / 2 + 10, 0);
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(0.5, "rgba(0,0,0,0.3)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g;
      c.fillRect(w / 2 - 10, 4, 20, h - 8);
      const ink = { who: TELLER, px: 15, color: "#2b2118" };
      write(c, "DEPOSITS", 14, 26, { ...ink, px: 17 });
      const days = [
        ["MON", "llll l"],
        ["TUE", "llll llll"],
        ["WED", "(forgot where)"],
        ["THU", "llll ll"],
        ["FRI", "lll"],
        ["TODAY", ""],
      ];
      days.forEach(([d, n], k) => {
        write(c, d, 10, 37 + 24 * k, { ...ink, px: 12 });
        write(c, n, 56, 37 + 24 * k, { ...ink, px: 14 });
      });
      write(c, "WITHDRAWALS", w / 2 + 10, 26, { ...ink, px: 17 });
      write(c, "none.", w / 2 + 56, 61, ink);
      write(c, "NEVER.", w / 2 + 56, 85, ink);
      write(c, "(1 peanut.", w / 2 + 56, 109, ink);
      write(c, "emergency)", w / 2 + 56, 133, ink);
      write(c, "INTEREST:", w / 2 + 10, 165, { ...ink, px: 12 });
      write(c, "yes", w / 2 + 56, 181, ink);
      // An old stamp, a little crooked.
      c.save();
      c.translate(100, 160);
      c.rotate(-0.2);
      c.strokeStyle = "rgba(170,40,40,0.6)";
      c.fillStyle = "rgba(170,40,40,0.6)";
      c.lineWidth = 2;
      c.strokeRect(-46, -12, 92, 22);
      c.font = "bold 13px sans-serif";
      c.textAlign = "center";
      c.fillText("DEPOSITED", 0, 4);
      c.restore();
    },
    false,
    90000,
  );

  // The stamp's fresh print, made today.
  canvas(
    "duetBankMark",
    128,
    40,
    (c, w, h) => {
      c.clearRect(0, 0, w, h);
      c.strokeStyle = "rgba(190,30,35,0.9)";
      c.fillStyle = "rgba(190,30,35,0.9)";
      c.lineWidth = 3;
      c.strokeRect(4, 4, w - 8, h - 8);
      c.font = "bold 20px sans-serif";
      c.textAlign = "center";
      c.fillText("DEPOSITED", w / 2, 27);
    },
    false,
    8000,
  );

  // A popsicle stick, with its joke.
  canvas(
    "duetBankStick",
    512,
    48,
    (c, w, h) => {
      c.fillStyle = "#ecd3a0";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "rgba(60,80,150,0.55)";
      c.font = "15px sans-serif";
      c.textAlign = "center";
      c.fillText("WHY DID THE SQUIRREL OPEN A BANK?", w / 2, 19);
      c.fillText("TO SAVE FOR A RAINY DAY! HA HA", w / 2, 38);
    },
    false,
    25000,
  );
}
function box(c, x, y, w, h, col) {
  // A matchbox: printed paper over card, the striker down one edge.
  c.fillStyle = col;
  c.fillRect(x, y, w, h);
  c.fillStyle = "#4a2d20";
  c.fillRect(x, y, 9, h);
  c.fillStyle = "rgba(255,255,255,0.25)";
  c.fillRect(x + 14, y + 6, w - 22, 4);
  // The paper label the teller glued on.
  c.fillStyle = "#f3ead4";
  c.fillRect(x + 18, y + 16, w - 30, h - 44);
  // The pin for a knob.
  c.fillStyle = "#c9a84a";
  c.beginPath();
  c.arc(x + w / 2 + 4, y + h - 13, 6, 0, tau);
  c.fill();
  c.fillStyle = "#6e5420";
  c.beginPath();
  c.arc(x + w / 2 + 5, y + h - 12, 3, 0, tau);
  c.fill();
}
function label(c, x, y, w, h, text) {
  const long = text.length > 14;
  write(c, text, x + 20, y + (long ? 36 : 44), {
    who: TELLER,
    px: long ? 15 : 19,
    width: w - 34,
    align: "center",
    color: "#2b2118",
  });
}

// ---- State -------------------------------------------------------------------
const state = {
  deposits: 0, // made today, by the visitor
  in: 4, // acorns showing in the open drawer
  at: -1, // when the deposit under way began
  seen: false,
};
let clock = 0,
  sound = null,
  thunked = false,
  hopped = false;
const DEPOSIT = 3.2; // seconds the whole business takes

function smooth(u) {
  u = min(1, max(0, u));
  return u * u * (3 - 2 * u);
}
// Is the eye in front of the hole, near enough to see into it?
const rel = new T.Vector3();
function looking() {
  rel.copy(eye.position).sub(ORIGIN);
  return rel.dot(OUT) > 0.004 && rel.length() < 5;
}

export function squirrelBank() {
  pictures();
  const box1 = new T.BoxGeometry(1, 1, 1),
    sheet = new T.PlaneGeometry(1, 1),
    ball = new T.SphereGeometry(0.5, 14, 10),
    dome = new T.SphereGeometry(0.5, 14, 6, 0, tau, 0, pi / 2),
    pole = new T.CylinderGeometry(0.5, 0.5, 1, 10),
    disc = new T.CircleGeometry(1, 28),
    throat = new T.CylinderGeometry(1, 1, 1, 28, 1, true),
    lip = new T.TorusGeometry(1, 0.2, 8, 32);
  // A crimped crown cork: 21 teeth round its skirt.
  const crown = new T.CylinderGeometry(1, 1.06, 1, 42, 1, true);
  {
    const p = crown.attributes.position;
    for (let i = 0; i < p.count; i++)
      if (i % 2) p.setXYZ(i, p.getX(i) * 0.9, p.getY(i), p.getZ(i) * 0.9);
    crown.computeVertexNormals();
  }

  // Always drawn: the knot hole as seen from the street.
  const bark = pool(lip, "bark", "lit", 1, 0, false);
  const dark = pool(disc, "white", "label", 1, 0, false);
  bark.put(M(0, 0, -0.001, RX * 1.2, RY * 1.17, 0.022), 0xa58b74);
  dark.put(M(0, 0, 0.0005, RX, RY, 1), 0x120a05);
  for (const q of [bark, dark]) {
    q.mesh.instanceMatrix.needsUpdate = true;
    q.mesh.instanceColor.needsUpdate = true;
  }

  // The mask that clears the depth over the hole.
  const live = { value: 0 };
  const mask = new T.Mesh(
    new T.CircleGeometry(1, 28),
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
  mask.matrix.copy(M(0, 0, 0.001, RX, RY, 1));
  mask.matrixWorld.copy(mask.matrix);
  mask.frustumCulled = false;
  mask.renderOrder = 5;
  mask.visible = false;
  mask.name = "duet / squirrel bank mask";
  mask.onBeforeRender = (renderer, s, camera) => {
    live.value = camera === eye ? 1 : 0;
    mask.material.uniformsNeedUpdate = true;
  };
  scene.add(mask);

  // Drawn only from in front of the hole, after the mask.
  const walls = pool(sheet, "duetBankWood", "label", 5, 7, true);
  const tube = pool(throat, "duetBankWood", "label", 1, 7, true);
  const chest = pool(sheet, "duetBankChest", "label", 1, 7, true);
  const face = pool(sheet, "duetBankDrawer", "label", 1, 7, true);
  const tray = pool(box1, "white", "label", 6, 7, true);
  const sticks = pool(sheet, "duetBankStick", "label", 2, 7, true);
  const plain = pool(box1, "white", "label", 8, 7, true);
  const ends = pool(pole, "white", "label", 12, 7, true);
  const nuts = pool(ball, "white", "label", 12, 7, true);
  const caps = pool(dome, "white", "label", 14, 7, true);
  const cork = pool(crown, "white", "label", 1, 7, true);
  const rounds = pool(disc, "white", "label", 3, 7, true);
  const book = pool(sheet, "duetBankLedger", "label", 1, 7, true);
  const mark = pool(sheet, "duetBankMark", "label", 1, 7, true);
  const ink = pool(box1, "white", "label", 24, 7, true);
  const bead = pool(ball, "white", "glow", 1, 7, true);

  const WOOD = 0xe0b88a,
    NUT = 0xa8743a,
    NUT_OK = 0x8c6a3e,
    CUP = 0x6e5330,
    STICK = 0xf2dcaa,
    TWIG = 0x5c3e25,
    RED = 0xb82029,
    TIN = 0xd0ccc2;

  // One acorn, lying on its side (axis along 'yaw' in the floor plane) or
  // standing, at (x, y, z), y being where it rests.
  const A = new T.Matrix4(),
    B = new T.Matrix4();
  function acorn(x, y, z, yaw, lying, s = 1, col = NUT) {
    const len = 0.0105 * s,
      dia = 0.0075 * s;
    A.makeTranslation(x, y + (lying ? dia / 2 : len / 2), z)
      .multiply(B.makeRotationY(yaw))
      .multiply(B.makeRotationZ(lying ? pi / 2 : 0))
      .premultiply(FRAME);
    nuts.put(M(0, 0, 0, dia, len, dia, 0, 0, 0, A), col);
    caps.put(
      M(0, len * 0.18, 0, dia * 1.12, len * 0.75, dia * 1.12, 0, 0, 0, A),
      CUP,
    );
    caps.put(
      M(0, len * 0.54, 0, dia * 0.2, len * 0.22, dia * 0.2, 0, 0, 0, A),
      CUP,
    );
  }

  // The tallies made today: up to four and a gate, then a second gate.
  function tallies(n) {
    const px = 0.0001; // the ledger is 340 texels across 34 mm
    const x0 = LEDGER.x - LEDGER.w / 2,
      z0 = LEDGER.z - LEDGER.d / 2,
      y = TOP + 0.0026;
    const row = 37 + 24 * 5 - 6; // TODAY
    for (let k = 0; k < min(n, 10); k++) {
      const gate = k % 5 === 4,
        g = Math.floor(k / 5);
      const cx = 58 + g * 40 + (gate ? 9 : (k % 5) * 6);
      ink.put(
        M(
          x0 + cx * px,
          y,
          z0 + row * px,
          0.00022,
          0.00008,
          gate ? 0.0021 : 0.0016,
          0,
          gate ? -1.1 : 0.04 * (((k * 7) % 3) - 1),
        ),
        0x2b2118,
      );
    }
  }

  function draw(t) {
    clock = t;
    const gate = looking();
    for (const q of pools) {
      if (!q.gated) continue;
      q.mesh.count = 0;
      q.mesh.visible = gate;
    }
    mask.visible = gate;
    if (!gate) return finish();

    // ---- The room. Warm under the lamp, dim at the edges.
    walls.put(M(0, Y0, (Z0 + Z1) / 2, 2 * W, Z0 - Z1, 1, -pi / 2), 0xffd9a8);
    walls.put(M(0, Y1, (Z0 + Z1) / 2, 2 * W, Z0 - Z1, 1, pi / 2), 0x8f7258);
    walls.put(
      M(-W, (Y0 + Y1) / 2, (Z0 + Z1) / 2, Z0 - Z1, Y1 - Y0, 1, 0, pi / 2),
      0xc9a47c,
    );
    walls.put(
      M(W, (Y0 + Y1) / 2, (Z0 + Z1) / 2, Z0 - Z1, Y1 - Y0, 1, 0, -pi / 2),
      0xa88a68,
    );
    // The throat of the knot hole, through the living wood.
    tube.put(M(0, 0, Z0 / 2, RX, 0.003 - Z0, RY, pi / 2), 0x6e5440);
    chest.put(M(0, (Y0 + Y1) / 2, Z1 + 0.0005, 2 * W, Y1 - Y0, 1), 0xffffff);

    // ---- The drawer that is out, and its acorns.
    const dz = Z1 + PULL,
      dy = DRAWER.y - DRAWER.h / 2;
    face.put(
      M(DRAWER.x, DRAWER.y, dz + 0.0011, DRAWER.w, DRAWER.h, 1),
      0xffffff,
    );
    tray.put(M(DRAWER.x, DRAWER.y, dz, DRAWER.w, DRAWER.h, 0.002), 0x3a2414);
    tray.put(
      M(DRAWER.x, dy + 0.0008, dz - PULL / 2, DRAWER.w, 0.0016, PULL),
      0x8a6a48,
    );
    for (const s of [-1, 1])
      tray.put(
        M(
          DRAWER.x + s * (DRAWER.w / 2 - 0.0008),
          dy + 0.004,
          dz - PULL / 2,
          0.0016,
          0.008,
          PULL,
        ),
        0x9a7a56,
      );
    // Sorted: biggest at the front, two by two, all pointing the same way.
    const slots = [
      [-0.0075, -0.0065],
      [0.0075, -0.0065],
      [-0.0075, -0.0165],
      [0.0075, -0.0165],
      [-0.0075, -0.0265],
      [0.0075, -0.0265],
    ];
    for (let k = 0; k < min(state.in, 6); k++) {
      const [sx, sz] = slots[k];
      acorn(DRAWER.x + sx, dy + 0.0016, dz + sz, pi / 2, true, 1 - k * 0.03);
    }

    // ---- The counter: two popsicle sticks on twig legs.
    for (const z of STICK_Z) {
      sticks.put(M(0, TOP, z, 0.104, 0.0095, 1, -pi / 2), STICK);
      for (const s of [-1, 1])
        ends.put(M(s * 0.052, TOP - 0.0011, z, 0.0095, 0.002, 0.0095), STICK);
    }
    plain.put(
      M(0, TOP - 0.0011, (STICK_Z[0] + STICK_Z[1]) / 2, 0.104, 0.002, 0.019),
      0xc9ad7c,
    );
    for (const x of [-0.044, 0.044])
      for (const z of [-0.036, -0.043])
        rod(ends, [x, Y0, z], [x + 0.001, TOP - 0.0021, z], 0.0022, TWIG);

    // ---- The bottle cap: a deposit tray, upside up.
    cork.put(M(CAP.x, TOP + 0.003, CAP.z, CAP.r, 0.006, CAP.r), RED);
    rounds.put(
      M(CAP.x, TOP + 0.0008, CAP.z, CAP.r * 0.92, CAP.r * 0.92, 1, -pi / 2),
      TIN,
    );

    // ---- The ledger, and the stamp.
    plain.put(
      M(
        LEDGER.x,
        TOP + 0.0011,
        LEDGER.z,
        LEDGER.w + 0.0012,
        0.0022,
        LEDGER.d + 0.001,
      ),
      0x6e2a1f,
    );
    book.put(
      M(LEDGER.x, TOP + 0.0024, LEDGER.z, LEDGER.w, LEDGER.d, 1, -pi / 2),
      0xffffff,
    );
    tallies(state.deposits);
    if (state.deposits > 0)
      mark.put(
        M(
          LEDGER.x - 0.0035,
          TOP + 0.0025,
          LEDGER.z + 0.0058,
          0.011,
          0.0034,
          1,
          -pi / 2,
          0.15,
        ),
        0xffffff,
      );

    // ---- A deposit under way.
    const u = state.at < 0 ? -1 : t - state.at;
    if (u > DEPOSIT) state.at = -1;
    // The stamp: up, over the ledger, down with a thunk, home.
    let sx = STAMP.x,
      sz = STAMP.z,
      sy = 0;
    if (u >= 0.85 && u < 1.95) {
      const k = u - 0.85;
      const over = smooth(min(1, k / 0.3)) * (1 - smooth((k - 0.75) / 0.3));
      sx = STAMP.x + (LEDGER.x - 0.004 - STAMP.x) * over;
      sz = STAMP.z + (LEDGER.z + 0.006 - STAMP.z) * over;
      const press = k > 0.35 && k < 0.6 ? sin(((k - 0.35) / 0.25) * pi) : 0;
      const hover = 0.007 * over;
      sy = hover - (hover - 0.0024) * press;
      if (k > 0.47 && !thunked) {
        thunked = true;
        state.deposits++;
        sound?.toy?.("pop");
        sound?.toy?.("till");
      }
    }
    const base = TOP + sy; // the rubber's face
    plain.put(M(sx, base + 0.0028, sz, 0.009, 0.004, 0.0065), 0x3b2a20);
    plain.put(M(sx, base + 0.0004, sz, 0.0085, 0.0008, 0.006), 0x8a1c1c);
    rod(
      ends,
      [sx, base + 0.0048, sz],
      [sx, base + 0.009, sz],
      0.0012,
      0x7a5232,
    );
    nuts.put(M(sx, base + 0.0105, sz, 0.004, 0.0035, 0.004), 0x6b3b22);

    // The acorn: across the counter into the cap, then home to its drawer.
    if (u >= 0) {
      if (u < 0.75) {
        const k = smooth(u / 0.75);
        const x = 0.004 + (CAP.x - 0.004) * k,
          z = -0.031 + (CAP.z + 0.001 - -0.031) * k,
          j = max(0, (k - 0.3) / 0.7),
          // Over the cap's crimped rim, and in.
          y = TOP + 0.0004 + 0.0085 * sin(j * pi) + 0.0012 * j;
        acorn(x, y, z, -k * 6, true, 1.02, NUT_OK);
      } else if (u < 2.2) {
        acorn(CAP.x, TOP + 0.0016, CAP.z, 0.4, true, 1.02, NUT_OK);
      } else if (u < 2.9) {
        const k = (u - 2.2) / 0.7;
        const slot = slots[min(state.in, 5)];
        const tx = DRAWER.x + slot[0],
          ty = dy + 0.0016,
          tz = dz + slot[1];
        const x = CAP.x + (tx - CAP.x) * k,
          z = CAP.z + (tz - CAP.z) * k,
          y = TOP + 0.0016 + (ty - TOP - 0.0016) * k + 0.03 * sin(k * pi);
        acorn(x, y, z, 0.4 + (pi / 2 - 0.4) * k, true, 1.02, NUT_OK);
      } else if (!hopped) {
        hopped = true;
        state.in = min(6, state.in + 1);
        sound?.toy?.("marble");
      }
    }

    // ---- The lantern: a glow bead in an acorn cap, on a cobweb thread.
    rod(
      ends,
      [LAMP.x, Y1, LAMP.z],
      [LAMP.x, LAMP.y + 0.004, LAMP.z],
      0.0002,
      0xd8d0c0,
    );
    caps.put(
      M(LAMP.x, LAMP.y + 0.0045, LAMP.z, 0.013, -0.009, 0.013),
      0x7a5a32,
    );
    const flicker = 0.93 + 0.05 * sin(t * 7.3) + 0.02 * sin(t * 17.1);
    const g = Math.round(0xd2 * flicker),
      b = Math.round(0x6a * flicker);
    bead.put(
      M(LAMP.x, LAMP.y, LAMP.z, 0.007, 0.007, 0.007),
      (0xff << 16) | (g << 8) | b,
    );

    // ---- Leftovers: a spare acorn on the floor, a peanut by a leg.
    acorn(-0.036, Y0, -0.07, 0.8, true, 0.9);
    nuts.put(
      M(0.046, Y0 + 0.004, -0.055, 0.008, 0.018, 0.008, pi / 2, 0.5),
      0xd8b07a,
    );
    finish();
  }
  function finish() {
    for (const q of pools) {
      q.mesh.instanceMatrix.needsUpdate = true;
      q.mesh.instanceColor.needsUpdate = true;
    }
  }

  // ---- The clock and the hand ---------------------------------------------
  const smallest = () => lens.height < 0.2;
  const mouth = new T.Vector3(0, -0.012, 0.006).applyMatrix4(FRAME),
    side = new T.Vector3(-0.02, -0.022, 0.006).applyMatrix4(FRAME),
    knot = new T.Vector3(0, 0, 0.01).applyMatrix4(FRAME);
  group(0, 0, 0, 0, () => {
    animateParts(
      ORIGIN.x,
      ORIGIN.y,
      ORIGIN.z,
      (m, t) => {
        draw(t);
        return false;
      },
      () => {},
    );
    touch(
      mouth.x,
      mouth.y,
      mouth.z,
      0.016,
      0.4,
      () => (state.deposits ? "Make another deposit" : "Make a deposit"),
      (audio, notify) => {
        sound = audio ?? sound;
        deposit(audio, notify);
      },
      smallest,
    );
    touch(
      side.x,
      side.y,
      side.z,
      0.012,
      0.4,
      () => "Read the ledger",
      (audio, notify) => {
        sound = audio ?? sound;
        notify?.(
          "DEPOSITS: Mon 6. Tue 9. Wed (forgot where). Thu 7. Fri 3." +
            (state.deposits ? ` Today ${state.deposits}, from you.` : "") +
            " WITHDRAWALS: none. NEVER. (1 peanut. Emergency.) INTEREST: yes.",
          9000,
        );
      },
      smallest,
    );
    touch(
      knot.x,
      knot.y,
      knot.z,
      0.04,
      0.9,
      () => "Peer into the knot hole",
      (audio, notify) =>
        notify?.(
          "It goes further back than a knot should, and there is a warm light in there, and a smell of peanuts. You would have to be a great deal smaller.",
          6000,
        ),
      () => !smallest(),
    );
  });

  function deposit(audio, notify) {
    if (state.at >= 0) return;
    state.at = clock;
    thunked = false;
    hopped = false;
    audio?.toy?.("marble");
    const n = state.deposits + 1;
    notify?.(
      n === 1
        ? "You slide an acorn across the counter. Thunk: DEPOSITED. Your balance: 1 acorn. Interest: unclear."
        : `Thunk. DEPOSITED. Your balance: ${n} acorns. The bank thanks you for your custom.`,
      5000,
    );
    if (!state.seen) {
      state.seen = true;
      worked.listen?.("egg", {
        id: "squirrel-bank",
        name: "First National Bank of the Plane Tree",
        line: "Made a deposit at the squirrels' bank in a knot hole of the plane tree by the newsstand. Balance: one acorn. Interest: unclear.",
      });
    }
  }

  window.__duetBank = {
    deposit: () => deposit(null, null),
    get state() {
      return { ...state, hole: ORIGIN.toArray(), out: OUT.toArray() };
    },
  };
}
