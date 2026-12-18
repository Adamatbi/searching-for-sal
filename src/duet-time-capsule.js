// Outside 50 Hudson, on the building side of the west sidewalk, one flag
// has a square patch let into it, a shade paler than the rest and a hair
// proud of it, with a dark joint round it where the mortar never took.
// Step on it and it rocks under your foot with a clunk: it is sitting on
// something.
//
// Lift it (F) and it tips over on its back edge onto the next stretch of
// sidewalk. On its underside, in crayon: TIME CAPSULE! NICKY + GABE
// 7-4-76. Below is a shallow hole: the cut edge of the concrete, damp sand
// under it, a pale worm that thinks better of the light and goes back into
// the wall, a few roots, and a dented stars-and-stripes cookie tin with
// masking tape across the lid: TIME CAPSULE, DO NOT OPEN TILL 2026!!
//
// Open the tin (F) and the lid comes off. Inside: a letter folded in four,
// a Bicentennial quarter with the drummer boy, a bubblegum baseball card,
// a little plastic astronaut and a Polaroid of three kids on a stoop.
//
// The story. On July 3, 1976 the city cut out a cracked square here and
// poured a patch. Nicky Szabo (9) and his brother Gabe (6), of 50 Hudson,
// apartment 2, waited till the crew had gone, lifted the new square while
// the bed was still soft sand, wrote on the bottom of it and slid the tin
// in. The tin was a little too tall, which is why it has rocked ever since.
//
// How it is drawn. The flag is a solid box that cannot be cut, so the hole
// is a peep show: once the slab is up, a mask the size of the hole writes
// the far depth there (no colour), and the hole is drawn after it. It can
// only show where the mask cleared the depth. The mask runs only in the
// camera's own picture (not shadows or mirrors), and writes the far plane
// whichever way the depth runs (farZ, as the sky does).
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
  plane,
} from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { write } from "./handwriting.js";
import { farZ } from "./photography.js";

const { sin, cos, min, max, abs, exp, hypot } = Math;
const tau = 2 * pi;

// The patch, in flag W j=1 k=-10 (centre -1.2, -19.1). The street side of
// the hole is +x; the building is -x.
const SX = -1.3,
  SZ = -19.3,
  H = 0.3, // half the side
  THICK = 0.06,
  TOP = 0.004, // proud of the flag, which is at 0
  HINGE_X = SX - H,
  HINGE_Y = 0.002,
  BED = -0.15; // damp sand at the bottom of the hole
// The tin: sunk in the sand, its lid just under the slab.
const TIN = { x: SX + 0.06, z: SZ + 0.05, r: 0.12, y0: -0.14, y1: -0.062 };

const LETTER = `Dear Person in 2026,
Hi! My name is Nicky Szabo and I am 9. I live at 50 Hudson St apt 2. Today the city fixed the sidewalk and me and my brother Gabe put this under it.
Do you have flying cars? Do people live on the moon yet? I bet yes.
Please put it back for 2076!!
Your friend, Nicky
P.S. Gabe put in the astronaut. He says it is a real one.`;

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
  mesh.name = "duet / time capsule";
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
// at (x, y, z) in 'parent' (the world unless given).
const out = new T.Matrix4(),
  turn = new T.Matrix4(),
  shift = new T.Matrix4(),
  WORLD = new T.Matrix4();
function M(x, y, z, sx, sy, sz, ax = 0, ay = 0, az = 0, parent = WORLD) {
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
  size = new T.Vector3();
function rod(p, a, b, r, col) {
  dir.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = dir.length();
  mid.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  quat.setFromUnitVectors(up, dir.normalize());
  out.compose(mid, quat, size.set(2 * r, len, 2 * r));
  p.put(out, col);
}

// ---- Pictures ----------------------------------------------------------------
function stars(c, x0, y0, w, h, n, rad) {
  c.fillStyle = "#f4efe2";
  for (let i = 0; i < n; i++) {
    const x = x0 + ((i * 0.618 + 0.13) % 1) * w,
      y = y0 + ((i * 0.381 + 0.27) % 1) * h;
    c.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = (k * pi) / 5 - pi / 2,
        r = k % 2 ? rad * 0.42 : rad;
      c.lineTo(x + r * cos(a), y + r * sin(a));
    }
    c.fill();
  }
}
function pictures() {
  // The tin's side: a band of stars over red and white stripes, worn.
  canvas("duetCapsuleTin", 512, 128, (c, w, h) => {
    for (let i = 0; i < 7; i++) {
      c.fillStyle = i % 2 ? "#efe7d6" : "#b8302c";
      c.fillRect(0, 34 + (i * (h - 34)) / 7, w, (h - 34) / 7 + 1);
    }
    c.fillStyle = "#24346e";
    c.fillRect(0, 0, w, 36);
    stars(c, 6, 6, w - 12, 24, 22, 6);
    c.fillStyle = "#c9c2b0";
    c.fillRect(0, h - 5, w, 5);
    // Rust and scuffs.
    for (let i = 0; i < 40; i++) {
      c.fillStyle = `rgba(${110 + (i % 5) * 12},${62 + (i % 3) * 8},34,${0.15 + (i % 4) * 0.08})`;
      c.beginPath();
      c.arc((i * 97) % w, h - 6 - ((i * 37) % 30), 2 + (i % 5), 0, tau);
      c.fill();
    }
  });
  // The lid, seen from above: a star field, a dent, masking tape.
  canvas("duetCapsuleLid", 512, 512, (c, w, h) => {
    c.fillStyle = "#c9c2b0";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#24346e";
    c.beginPath();
    c.arc(w / 2, h / 2, w / 2 - 14, 0, tau);
    c.fill();
    c.save();
    c.beginPath();
    c.arc(w / 2, h / 2, w / 2 - 14, 0, tau);
    c.clip();
    stars(c, 30, 30, w - 60, h - 60, 46, 15);
    // The dent: a soft crescent of shade and a highlight.
    const g = c.createRadialGradient(
      w * 0.7,
      h * 0.72,
      4,
      w * 0.7,
      h * 0.72,
      70,
    );
    g.addColorStop(0, "rgba(0,0,0,.45)");
    g.addColorStop(0.7, "rgba(0,0,0,.12)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(255,255,255,.35)";
    c.lineWidth = 5;
    c.beginPath();
    c.arc(w * 0.68, h * 0.7, 52, pi * 1.05, pi * 1.6);
    c.stroke();
    c.restore();
    // Masking tape, yellowed, torn at the ends.
    c.save();
    c.translate(w / 2, h / 2);
    c.rotate(-0.08);
    c.fillStyle = "#e3cf98";
    c.beginPath();
    c.moveTo(-250, -46);
    for (let x = -250; x <= 250; x += 25) c.lineTo(x, -46 + ((x / 25) % 2) * 2);
    c.lineTo(254, -30);
    c.lineTo(248, -10);
    c.lineTo(255, 10);
    c.lineTo(250, 46);
    for (let x = 250; x >= -250; x -= 25) c.lineTo(x, 46 - ((x / 25) % 2) * 2);
    c.lineTo(-255, 24);
    c.lineTo(-247, 0);
    c.lineTo(-256, -24);
    c.fill();
    c.fillStyle = "rgba(120,90,40,.18)";
    c.fillRect(-250, -46, 500, 6);
    write(c, "TIME CAPSULE", -230, -8, {
      who: "nicky szabo aged 9",
      px: 44,
      width: 460,
      align: "center",
      tool: "felt",
      color: "#1b1b1b",
    });
    write(c, "DO NOT OPEN TILL 2026!!", -230, 34, {
      who: "nicky szabo aged 9",
      px: 34,
      width: 460,
      align: "center",
      tool: "felt",
      color: "#b0221e",
    });
    c.restore();
  });
  // The slab's underside: grey concrete, crayon.
  canvas("duetCapsuleSlab", 512, 512, (c, w, h) => {
    c.fillStyle = "#a8a39a";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      c.fillStyle = i % 2 ? "rgba(60,55,50,.12)" : "rgba(255,255,255,.08)";
      c.fillRect((i * 131) % w, (i * 71) % h, 2 + (i % 3), 2 + (i % 2));
    }
    // Sand still stuck to it in patches.
    c.fillStyle = "rgba(150,122,86,.45)";
    for (let i = 0; i < 14; i++) {
      c.beginPath();
      c.ellipse(
        (i * 173) % w,
        (i * 113) % h,
        20 + (i % 4) * 9,
        12 + (i % 3) * 6,
        i,
        0,
        tau,
      );
      c.fill();
    }
    write(c, "TIME CAPSULE!", 30, 150, {
      who: "nicky szabo aged 9",
      px: 62,
      width: 452,
      align: "center",
      tool: "crayon",
      color: "#c23b22",
    });
    write(c, "NICKY + GABE", 30, 270, {
      who: "nicky szabo aged 9",
      px: 52,
      width: 452,
      align: "center",
      tool: "crayon",
      color: "#2c4fa0",
    });
    write(c, "7-4-76", 30, 370, {
      who: "nicky szabo aged 9",
      px: 52,
      width: 452,
      align: "center",
      tool: "crayon",
      color: "#2c4fa0",
    });
    // Gabe's arrow, pointing down into the hole.
    c.strokeStyle = "#2f8a3a";
    c.lineWidth = 10;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(w / 2 + 6, 400);
    c.lineTo(w / 2 - 4, 480);
    c.moveTo(w / 2 - 34, 448);
    c.lineTo(w / 2 - 4, 482);
    c.lineTo(w / 2 + 28, 452);
    c.stroke();
  });
  // The letter, unfolded enough to read the start.
  canvas("duetCapsuleLetter", 380, 480, (c, w, h) => {
    c.fillStyle = "#f2ecd8";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(90,120,190,.45)";
    c.lineWidth = 2;
    for (let y = 58; y < h; y += 30) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
    }
    c.strokeStyle = "rgba(200,80,80,.5)";
    c.beginPath();
    c.moveTo(40, 0);
    c.lineTo(40, h);
    c.stroke();
    // Fold creases.
    c.strokeStyle = "rgba(0,0,0,.14)";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(w / 2, 0);
    c.lineTo(w / 2, h);
    c.moveTo(0, h / 2);
    c.lineTo(w, h / 2);
    c.stroke();
    write(c, LETTER.split("\n").slice(0, 3).join("\n"), 48, 52, {
      who: "nicky szabo aged 9",
      px: 22,
      leading: 30,
      width: w - 60,
      tool: "pencil",
      color: "#3a3a44",
    });
    // Age spots.
    for (let i = 0; i < 9; i++) {
      c.fillStyle = "rgba(150,110,50,.12)";
      c.beginPath();
      c.arc((i * 151) % w, (i * 89) % h, 6 + (i % 4) * 5, 0, tau);
      c.fill();
    }
  });
  // The Bicentennial quarter: the drummer boy and the torch.
  canvas("duetCapsuleQuarter", 128, 128, (c, w, h) => {
    c.fillStyle = "#b9bcbe";
    c.beginPath();
    c.arc(w / 2, h / 2, 62, 0, tau);
    c.fill();
    c.strokeStyle = "#8f9294";
    c.lineWidth = 4;
    c.beginPath();
    c.arc(w / 2, h / 2, 58, 0, tau);
    c.stroke();
    c.fillStyle = "#7e8184";
    // The drummer: head, body, drum, sticks.
    c.beginPath();
    c.arc(54, 40, 9, 0, tau);
    c.fill();
    c.fillRect(46, 50, 16, 30);
    c.fillRect(46, 80, 6, 22);
    c.fillRect(56, 80, 6, 22);
    c.beginPath();
    c.ellipse(70, 74, 13, 11, 0, 0, tau);
    c.fill();
    // The torch with its thirteen stars, small, at the left.
    c.fillRect(28, 46, 4, 34);
    c.beginPath();
    c.moveTo(24, 46);
    c.lineTo(36, 46);
    c.lineTo(30, 32);
    c.fill();
    c.font = "bold 11px serif";
    c.textAlign = "center";
    c.fillText("1776-1976", w / 2, 116);
  });
  // A bubblegum card. The player and the team are made up.
  canvas("duetCapsuleCard", 192, 268, (c, w, h) => {
    c.fillStyle = "#f3ecd9";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#e9792b";
    c.fillRect(10, 10, w - 20, h - 20);
    c.fillStyle = "#7fb3d8";
    c.fillRect(20, 20, w - 40, 172);
    // The batter.
    c.fillStyle = "#5a3a28";
    c.beginPath();
    c.arc(96, 70, 17, 0, tau);
    c.fill();
    c.fillStyle = "#1d3c6e";
    c.fillRect(80, 54, 34, 9);
    c.fillStyle = "#f2f0ea";
    c.fillRect(76, 88, 40, 56);
    c.fillRect(78, 144, 14, 40);
    c.fillRect(100, 144, 14, 40);
    c.strokeStyle = "#c79a5a";
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(118, 96);
    c.lineTo(150, 42);
    c.stroke();
    c.fillStyle = "#fff";
    c.font = "bold 18px sans-serif";
    c.textAlign = "center";
    c.fillText("BUSTER OKAFOR", w / 2, 216);
    c.font = "bold 13px sans-serif";
    c.fillStyle = "#1d3c6e";
    c.fillText("HARBOR GULLS · 3RD BASE", w / 2, 236);
    // A pink stain from the gum.
    c.fillStyle = "rgba(230,120,160,.35)";
    c.fillRect(24, 22, 60, 26);
  });
  // The Polaroid: three kids on a stoop, July 1976, faded.
  canvas("duetCapsulePolaroid", 220, 268, (c, w, h) => {
    c.fillStyle = "#f1efe8";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#b99f86";
    c.fillRect(14, 14, w - 28, w - 28);
    // Brownstone, a door, the stoop.
    c.fillStyle = "#8d6650";
    c.fillRect(14, 14, w - 28, 120);
    c.fillStyle = "#4e3a30";
    c.fillRect(84, 30, 52, 104);
    c.fillStyle = "#a58a72";
    for (let i = 0; i < 4; i++)
      c.fillRect(40 - i * 8, 134 + i * 16, 140 + i * 16, 16);
    // The kids: Ana, Nicky, Gabe.
    const kid = (x, y, s, shirt, hair) => {
      c.fillStyle = "#c79c78";
      c.beginPath();
      c.arc(x, y, 11 * s, 0, tau);
      c.fill();
      c.fillStyle = hair;
      c.beginPath();
      c.arc(x, y - 4 * s, 11 * s, pi, tau);
      c.fill();
      c.fillStyle = shirt;
      c.fillRect(x - 12 * s, y + 10 * s, 24 * s, 28 * s);
      c.fillStyle = "#3e4f7a";
      c.fillRect(x - 11 * s, y + 38 * s, 22 * s, 14 * s);
    };
    kid(70, 120, 1, "#e2b23c", "#2b1d16");
    kid(110, 112, 1.1, "#c8443a", "#5b3a22");
    kid(150, 134, 0.85, "#5a9a5e", "#6a4426");
    // The fade.
    c.fillStyle = "rgba(255,210,150,.18)";
    c.fillRect(14, 14, w - 28, w - 28);
    write(c, "Nicky, Gabe + Ana next door, July '76", 16, 236, {
      who: "mrs szabo 1976",
      px: 15,
      width: w - 30,
      align: "center",
      tool: "felt",
      color: "#2a3b8a",
    });
  });
}

// ---- The state of things -----------------------------------------------------
const state = {
  lifted: false,
  u: 0, // the slab: 0 down, 1 tipped over
  uFrom: 0,
  uStart: -1,
  open: false,
  v: 0, // the lid: 0 on, 1 off
  vFrom: 0,
  vStart: -1,
  liftedAt: -1,
  rockAt: -1,
  onSlab: false,
  seen: false,
};
let clock = 0,
  sound = null; // the last audio a touch was given: the rock's clunk
function smooth(u) {
  u = min(1, max(0, u));
  return u * u * (3 - 2 * u);
}
// The slab's swing: over in 0.7 s with a small bounce as it lands.
function swing(k) {
  if (k < 0.8) return smooth(k / 0.8);
  const b = (k - 0.8) / 0.2;
  return 1 - 0.04 * sin(b * pi);
}
function eyeNear(r) {
  const p = eye.position;
  return p.y > 0.01 && hypot(p.x - SX, p.z - SZ) < r;
}

export function timeCapsule() {
  pictures();
  const box = shapes.box,
    pole = shapes.pole,
    ball = shapes.ball,
    sheet = shapes.plane;
  const tinSide = new T.CylinderGeometry(1, 1, 1, 32, 1, true);
  const disc = new T.CircleGeometry(0.5, 32);

  // The joint round the patch: always there, part of the street.
  group(SX, 0, SZ, 0, () =>
    plane(
      0,
      0.0012,
      0,
      2 * H + 0.03,
      2 * H + 0.03,
      0x4a4640,
      "white",
      0,
      -pi / 2,
    ),
  );

  // Always drawn: the slab and its underside.
  const slab = pool(box, "stone", "lit", 1, 7, false);
  const under = pool(sheet, "duetCapsuleSlab", "label", 1, 7, false);
  const lidTop = pool(disc, "duetCapsuleLid", "label", 1, 7, false);
  const lidRim = pool(tinSide, "duetCapsuleTin", "label", 1, 7, false);

  // The mask that clears the depth over the hole.
  const live = { value: 0 };
  const mask = new T.Mesh(
    new T.PlaneGeometry(2 * H, 2 * H),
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
  mask.matrix.copy(M(SX, 0.0005, SZ, 1, 1, 1, -pi / 2));
  mask.frustumCulled = false;
  mask.renderOrder = 5;
  mask.visible = false;
  mask.name = "duet / time capsule mask";
  mask.onBeforeRender = (renderer, s, camera) => {
    live.value = camera === eye ? 1 : 0;
    mask.material.uniformsNeedUpdate = true;
  };
  scene.add(mask);

  // Drawn only with the slab up, from above ground nearby.
  const concrete = pool(sheet, "stone", "label", 4, 6, true);
  const soil = pool(sheet, "humus", "label", 6, 6, true);
  const roots = pool(pole, "white", "label", 8, 6, true);
  const worm = pool(ball, "white", "label", 8, 6, true);
  const tin = pool(tinSide, "duetCapsuleTin", "label", 1, 6, true);
  const inside = pool(pole, "white", "label", 6, 6, true);
  const toy = pool(box, "white", "label", 8, 6, true);
  const knobs = pool(ball, "white", "label", 6, 6, true);
  const letter = pool(sheet, "duetCapsuleLetter", "label", 1, 6, true);
  const quarter = pool(sheet, "duetCapsuleQuarter", "label", 1, 6, true);
  const card = pool(sheet, "duetCapsuleCard", "label", 1, 6, true);
  const photo = pool(sheet, "duetCapsulePolaroid", "label", 1, 6, true);

  const PATCH = 0xcfccc5,
    CUT = 0x8f8b83,
    SAND = 0x8c7758,
    ROOT = 0x6e5236,
    WORM = 0xd9a0a0,
    TIN_IN = 0x9a9a92,
    SILVER = 0xbfc2c4;
  const hinge = new T.Matrix4(),
    rest = new T.Matrix4();

  function draw(t) {
    clock = t;
    // The slab and the lid ease toward where they are going.
    if (state.uStart >= 0) {
      const k = min(1, (t - state.uStart) / 0.85);
      const target = state.lifted ? 1 : 0;
      state.u = state.lifted
        ? state.uFrom + (1 - state.uFrom) * swing(k)
        : state.uFrom + (target - state.uFrom) * smooth(k);
      if (k >= 1) {
        state.uStart = -1;
        state.u = target;
        if (!state.lifted) sound?.toy?.("pop");
      }
    }
    if (state.vStart >= 0) {
      const k = min(1, (t - state.vStart) / 0.6);
      state.v = state.vFrom + ((state.open ? 1 : 0) - state.vFrom) * smooth(k);
      if (k >= 1) state.vStart = -1;
    }
    // Stepping on it: it rocks on the tin, with a clunk.
    const p = eye.position;
    const on =
      !state.lifted &&
      state.u < 0.01 &&
      p.y > 0.02 &&
      p.y < 2.2 &&
      abs(p.x - SX) < H &&
      abs(p.z - SZ) < H;
    if (on && !state.onSlab) {
      state.rockAt = t;
      sound?.toy?.("pop");
    }
    state.onSlab = on;
    const r = state.rockAt < 0 ? 0 : t - state.rockAt;
    const rock =
      state.rockAt < 0 || r > 1.2 ? 0 : 0.026 * exp(-5 * r) * sin(19 * r);

    const gate = state.u > 0.01 && eyeNear(14);
    for (const q of pools) {
      q.mesh.count = 0;
      if (q.gated) q.mesh.visible = gate;
    }
    mask.visible = gate;

    // ---- The slab: about its back edge when lifted, about its middle (on
    // the tin) when it rocks.
    const a = pi * state.u;
    hinge
      .makeTranslation(HINGE_X, HINGE_Y, SZ)
      .multiply(turn.makeRotationZ(a))
      .multiply(shift.makeTranslation(H, TOP - HINGE_Y, 0));
    if (rock) hinge.multiply(turn.makeRotationZ(rock));
    slab.put(M(0, -THICK / 2, 0, 2 * H, THICK, 2 * H, 0, 0, 0, hinge), PATCH);
    // Its underside, read from the curb once it lies on its back: the
    // canvas top toward the building, the text running to -z.
    if (state.u > 0.05)
      under.put(
        M(
          0,
          -THICK - 0.0012,
          0,
          2 * H - 0.02,
          2 * H - 0.02,
          1,
          -pi / 2,
          pi / 2,
          pi,
          hinge,
        ),
        0xffffff,
      );

    // ---- The lid: on the tin, or set down on the sidewalk by the hole.
    const v = state.v;
    const lift = sin(v * pi) * 0.12;
    const lx = TIN.x + (SX + H + 0.2 - TIN.x) * v,
      lz = TIN.z + (SZ - 0.12 - TIN.z) * v,
      ly = TIN.y1 + 0.006 + (0.012 - TIN.y1 - 0.006) * v + lift,
      tilt = sin(v * pi) * 0.5;
    rest.makeTranslation(lx, ly, lz).multiply(turn.makeRotationZ(-tilt));
    // The lid's rim and top. Its top shows the tape the right way up from
    // the curb (canvas top toward the building).
    if (state.u > 0.01 || v > 0) {
      lidRim.put(
        M(0, -0.006, 0, TIN.r + 0.004, 0.014, TIN.r + 0.004, 0, 0, 0, rest),
        0xffffff,
      );
      lidTop.put(
        M(
          0,
          0.0012,
          0,
          2 * TIN.r + 0.008,
          2 * TIN.r + 0.008,
          1,
          -pi / 2,
          pi / 2,
          0,
          rest,
        ),
        0xffffff,
      );
    }

    if (!gate) return finish();

    // ---- The hole: the cut concrete, then sand.
    const band = 0.1,
      deep = -BED;
    for (const [x, z, ay] of [
      [SX - H, SZ, pi / 2],
      [SX + H, SZ, -pi / 2],
      [SX, SZ - H, 0],
      [SX, SZ + H, pi],
    ]) {
      concrete.put(M(x, -band / 2, z, 2 * H, band, 1, 0, ay), CUT);
      soil.put(
        M(x, -band - (deep - band) / 2, z, 2 * H, deep - band, 1, 0, ay),
        0x6a5640,
      );
    }
    soil.put(M(SX, BED, SZ, 2 * H, 2 * H, 1, -pi / 2), SAND);
    // A smear of damp darker sand where the tin has sat for fifty years.
    soil.put(
      M(
        TIN.x,
        BED + 0.001,
        TIN.z,
        2 * TIN.r + 0.06,
        2 * TIN.r + 0.06,
        1,
        -pi / 2,
      ),
      0x5c4a36,
    );

    // Roots, coming through the sand under the concrete.
    const R = [
      [[SX - H, -0.11, SZ - 0.18], [SX - 0.05, -0.135, SZ - 0.26], 0.004],
      [[SX - H, -0.12, SZ + 0.12], [SX - 0.18, -0.145, SZ + 0.2], 0.003],
      [[SX - 0.18, -0.145, SZ + 0.2], [SX - 0.1, -0.148, SZ + 0.27], 0.002],
      [[SX + 0.1, -0.105, SZ - H], [SX + 0.22, -0.14, SZ - 0.16], 0.0035],
      [[SX + 0.22, -0.14, SZ - 0.16], [SX + H, -0.125, SZ - 0.06], 0.0025],
    ];
    for (const [a0, b0, w] of R) rod(roots, a0, b0, w, ROOT);

    // The worm: it wriggles, then goes back into the wall, tail last.
    const since = state.liftedAt < 0 ? 0 : t - state.liftedAt;
    const gone = smooth((since - 4) / 5);
    for (let i = 0; i < 7; i++) {
      const s = i * 0.011 - gone * 0.09; // along its body, toward the wall
      if (s < -0.003) continue;
      const wig = 0.008 * sin(t * 5 - i * 0.9) * (1 - gone);
      const x = SX + H - 0.004 - s * 0.9,
        z = SZ + 0.2 + wig + s * 0.3;
      const r = 0.0042 * (i === 0 ? 0.85 : i > 4 ? 0.8 : 1);
      worm.put(
        M(x, BED + r * 0.8, z, 2 * r, 1.6 * r, 2 * r),
        i === 1 ? 0xe2b0a8 : WORM,
      );
    }

    // ---- The tin.
    const th = TIN.y1 - TIN.y0;
    tin.put(
      M(TIN.x, (TIN.y0 + TIN.y1) / 2, TIN.z, TIN.r, th, TIN.r, 0, 0.4),
      0xffffff,
    );
    inside.put(
      M(
        TIN.x,
        TIN.y0 + 0.002,
        TIN.z,
        2 * TIN.r - 0.002,
        0.003,
        2 * TIN.r - 0.002,
      ),
      TIN_IN,
    );
    if (state.v < 0.02) return finish();

    // ---- What is in it. The Polaroid at the bottom, the card on it, the
    // quarter on the card, the astronaut beside, the letter standing up.
    const floor = TIN.y0 + 0.004;
    photo.put(
      M(
        TIN.x + 0.035,
        floor,
        TIN.z - 0.02,
        0.088,
        0.107,
        1,
        -pi / 2,
        pi / 2 + 0.3,
      ),
      0xffffff,
    );
    card.put(
      M(
        TIN.x + 0.055,
        floor + 0.002,
        TIN.z + 0.045,
        0.064,
        0.089,
        1,
        -pi / 2,
        pi / 2 - 0.5,
      ),
      0xffffff,
    );
    inside.put(
      M(TIN.x + 0.06, floor + 0.004, TIN.z + 0.04, 0.0242, 0.0018, 0.0242),
      SILVER,
    );
    quarter.put(
      M(
        TIN.x + 0.06,
        floor + 0.0052,
        TIN.z + 0.04,
        0.0244,
        0.0244,
        1,
        -pi / 2,
        pi / 2,
      ),
      0xffffff,
    );
    // The astronaut, 4 cm, on its back, helmet toward the curb.
    {
      const ax = TIN.x - 0.005,
        az = TIN.z - 0.075,
        y = floor + 0.007;
      const W = 0xeeeeea;
      toy.put(M(ax, y, az, 0.018, 0.01, 0.012), W); // body
      toy.put(M(ax - 0.006, y + 0.005, az, 0.01, 0.006, 0.014), 0xd8d8d2); // pack
      toy.put(M(ax - 0.017, y, az - 0.0035, 0.016, 0.008, 0.005), W); // legs
      toy.put(M(ax - 0.017, y, az + 0.0035, 0.016, 0.008, 0.005), W);
      toy.put(M(ax + 0.002, y, az - 0.009, 0.012, 0.006, 0.004, 0, 0.5), W); // arms
      toy.put(M(ax + 0.002, y, az + 0.009, 0.012, 0.006, 0.004, 0, -0.5), W);
      toy.put(M(ax + 0.003, y + 0.0052, az, 0.004, 0.001, 0.004), 0x2a4ca0); // flag patch
      knobs.put(M(ax + 0.016, y + 0.001, az, 0.014, 0.013, 0.014), W); // helmet
      knobs.put(M(ax + 0.0215, y + 0.002, az, 0.006, 0.009, 0.01), 0xd6a43c); // gold visor
    }
    // The letter, folded in four and standing up against the far side of
    // the tin, leaning back so it faces the curb.
    {
      const lean = 0.62,
        h = 0.12,
        bx = TIN.x - TIN.r + 0.025,
        by = floor;
      letter.put(
        M(
          bx - (h / 2) * sin(lean),
          by + (h / 2) * cos(lean),
          TIN.z + 0.005,
          0.095,
          h,
          1,
          0,
          pi / 2,
          lean,
        ),
        0xffffff,
      );
    }
    finish();
  }
  function finish() {
    for (const q of pools) {
      q.mesh.instanceMatrix.needsUpdate = true;
      q.mesh.instanceColor.needsUpdate = true;
    }
  }

  // ---- The clock and the hand ---------------------------------------------
  group(SX, 0, SZ, 0, () => {
    animateParts(
      0,
      0,
      0,
      (m, t) => {
        draw(t);
        return false;
      },
      () => {},
    );
    touch(
      0,
      0.01,
      0,
      0.3,
      2.4,
      () =>
        !state.lifted
          ? "Lift the loose slab"
          : !state.open
            ? "Open the tin"
            : "Read the letter",
      (audio, notify) => {
        sound = audio ?? sound;
        if (!state.lifted) lift(audio);
        else if (!state.open) open(audio, notify);
        else read(notify);
      },
    );
    touch(
      -2 * H,
      0.06,
      0,
      0.28,
      2.4,
      () => "Put the slab back",
      (audio) => {
        sound = audio ?? sound;
        close(audio);
      },
      () => state.lifted && state.u > 0.9,
    );
  });

  function lift(audio) {
    if (state.lifted) return;
    state.lifted = true;
    state.uFrom = state.u;
    state.uStart = clock;
    state.liftedAt = clock;
    audio?.toy?.("crank");
    audio?.toy?.("pop");
  }
  function open(audio, notify) {
    if (!state.lifted || state.open) return;
    state.open = true;
    state.vFrom = state.v;
    state.vStart = clock;
    audio?.toy?.("pop");
    notify?.(
      "Inside: a folded letter, a 1976 quarter with a drummer boy on it, a baseball card, a little plastic astronaut and a Polaroid of three kids on a stoop.",
      6000,
    );
    if (!state.seen) {
      state.seen = true;
      worked.listen?.("egg", {
        id: "time-capsule",
        name: "Do not open till 2026",
        line: "Lifted the loose square outside 50 Hudson and found Nicky and Gabe's time capsule from July 1976, right on schedule.",
      });
    }
  }
  function read(notify) {
    notify?.(LETTER.replace(/\n/g, " "), 11000);
  }
  function close(audio) {
    if (!state.lifted) return;
    // The lid goes back on, then the slab comes down on it.
    if (state.open) {
      state.open = false;
      state.vFrom = state.v;
      state.vStart = clock;
    }
    state.lifted = false;
    state.uFrom = state.u;
    state.uStart = clock;
    audio?.toy?.("crank");
  }
  window.__duetCapsule = {
    lift: () => lift(null),
    open: () => {
      lift(null);
      open(null, null);
    },
    close: () => close(null),
    get state() {
      return { ...state };
    },
  };
}
