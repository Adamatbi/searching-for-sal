// Outside 50 Hudson, on the building side of the west sidewalk, one flag
// has a square let into it: a precast slab the city set in sand in 1976,
// a shade greyer than the old concrete round it, two millimetres proud,
// with a dark joint round it where the grout never took. Step on it and
// it rocks under your foot with a clunk: it is sitting on something.
//
// Lift it (F) and it tips over on its back edge onto the next stretch of
// sidewalk. Its underside is damp, sandy concrete, and on it in crayon:
// TIME CAPSULE, NICKY + GABE, 7-4-76, with a rusty ring above where the
// lid of a tin has pressed for fifty years. Below is the hole: the cut edge
// of the old flag, damp bedding sand heaped against it, a few roots, an
// earthworm half out of its burrow that thinks better of the light and
// draws itself back in, and the tin, sunk in the sand: a Bicentennial
// cookie tin, faded and rusting, with masking tape across the lid: TIME
// CAPSULE, DO NOT OPEN TILL 2026!!
//
// Open the tin (F) and the lid comes off. Inside: a letter folded in four,
// a Bicentennial quarter with the drummer boy, a bubblegum baseball card,
// a little plastic astronaut and a Polaroid of three kids on a stoop.
//
// The story. On July 3, 1976 the city cut out a cracked square here and set
// a new one on a bed of sand, to be grouted the next week. Nicky Szabo (9)
// and his brother Gabe (6), of 50 Hudson, apartment 2, waited till the crew
// had gone, lifted the new square, wrote on the bottom of it, dug a pit in
// the sand and set the tin in it. The tin was a little too tall, so the
// grout never held and the square has rocked ever since.
//
// How it is drawn. The flag is a solid box that cannot be cut, so the hole
// is a peep show: once the slab is up, a mask the size of the hole writes
// the far depth there (no colour), and the hole is drawn after it. It can
// only show where the mask cleared the depth. The mask runs only in the
// camera's own picture (not shadows or mirrors), and writes the far plane
// whichever way the depth runs (farZ, as the sky does).
//
// The slab is drawn as the flags are: the same stone, at the same world
// scale, in the same 'ground' shading, so the wet and the grime run on
// across it. The sand floor is one mesh from the tin's wall out to the cut
// edge, so nothing of it shows inside the tin. The worm is a tube rebuilt
// each frame along its burrow and its path on the sand, only while it is
// out and someone is near.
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
  box,
} from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { write } from "./handwriting.js";
import { farZ } from "./photography.js";

const { sin, cos, min, max, abs, exp, hypot, sqrt, floor } = Math;
const tau = 2 * pi;

// The square, in flag W j=1 k=-10 (centre -1.2, -19.1). The street side of
// the hole is +x; the building is -x.
const SX = -1.3,
  SZ = -19.3,
  H = 0.3, // half the side
  THICK = 0.1, // the old flags are 10.6 cm
  TOP = 0.002, // proud of the flag, which is at 0
  HINGE_X = SX - H,
  HINGE_Y = TOP / 2, // it pivots on its top edge and lands face down at 0
  JOINT = 0.008;
// The tin: sunk in the sand, its lid just under the slab. TU, TV are its
// centre from the square's.
const TIN = { x: SX + 0.06, z: SZ + 0.05, r: 0.11, y0: -0.186 };
TIN.y1 = TOP - THICK - 0.0015;
const TU = TIN.x - SX,
  TV = TIN.z - SZ;
// The worm's burrow, at the foot of the north (-z) wall.
const BU = 0.18,
  BV = -0.285;

// The bed of sand, from the square's centre: heaped a little against the
// cut edge, settled away from the tin, thrown up round it where the boys
// dug, and dimpled at the burrow's mouth.
function bed(u, v) {
  const e = H - max(abs(u), abs(v));
  let y = -0.109 + 0.0075 * exp(-e / 0.02);
  y +=
    0.0011 * sin(u * 57 + 1.3) * sin(v * 43 - 0.4) +
    0.0006 * sin(u * 131 + v * 97) +
    0.0004 * sin(u * 263 - v * 211);
  const d = hypot(u - TU, v - TV) - TIN.r;
  y -= 0.015 * exp(-((max(0, d) / 0.024) ** 2));
  y += 0.0022 * exp(-(((d - 0.045) / 0.022) ** 2));
  y -= 0.0045 * exp(-((hypot(u - BU, v - BV) / 0.008) ** 2));
  return y;
}

const LETTER = `Dear Person in 2026,
Hi! My name is Nicky Szabo and I am 9. I live at 50 Hudson St apt 2. Today the city fixed the sidewalk and me and my brother Gabe put this under it.
Do you have flying cars? Do people live on the moon yet? I bet yes.
Please put it back for 2076!!
Your friend, Nicky
P.S. Gabe put in the astronaut. He says it is a real one.`;

// A generator of its own, so the sand and the gravel never move the
// world's random numbers.
function rng(seed) {
  let a = seed >>> 0;
  return (lo = 0, hi = 1) => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return lo + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (hi - lo);
  };
}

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

// ---- Tubes: the worm and the roots ------------------------------------------
// Rings of m+1 points (the seam doubled for the texture) round n+1 centres.
// The texture runs along the tube in u and round it in v; v = 0.25 is the
// top (the worm's back).
function tubeIndex(n, m, base = 0, idx = []) {
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const a = base + i * (m + 1) + j,
        b = a + m + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  return idx;
}
// Fill positions and normals from centres C (xyz) and radii R. A ring's
// normal leans back along the tube where the radius changes, so the round
// head and the taper shade as they should.
function tubeFill(C, R, n, m, pos, nor) {
  for (let i = 0; i <= n; i++) {
    const a = max(0, i - 1) * 3,
      b = min(n, i + 1) * 3;
    let tx = C[b] - C[a],
      ty = C[b + 1] - C[a + 1],
      tz = C[b + 2] - C[a + 2];
    const len = hypot(tx, ty, tz) || 1e-6;
    tx /= len;
    ty /= len;
    tz /= len;
    // side = t × up, then n = side × t.
    let sx = -tz,
      sz = tx;
    const sl = hypot(sx, sz);
    if (sl < 1e-4) {
      sx = 1;
      sz = 0;
    } else {
      sx /= sl;
      sz /= sl;
    }
    const nx = -sz * ty,
      ny = sz * tx - sx * tz,
      nz = sx * ty;
    const slope = (R[min(n, i + 1)] - R[max(0, i - 1)]) / len;
    const cx = C[i * 3],
      cy = C[i * 3 + 1],
      cz = C[i * 3 + 2],
      r = R[i];
    for (let j = 0; j <= m; j++) {
      const th = (j / m) * tau,
        c = cos(th),
        s = sin(th);
      const dx = c * sx + s * nx,
        dy = s * ny,
        dz = c * sz + s * nz;
      const k = (i * (m + 1) + j) * 3;
      pos[k] = cx + r * dx;
      pos[k + 1] = cy + r * dy;
      pos[k + 2] = cz + r * dz;
      const ex = dx - tx * slope,
        ey = dy - ty * slope,
        ez = dz - tz * slope,
        el = hypot(ex, ey, ez) || 1;
      nor[k] = ex / el;
      nor[k + 1] = ey / el;
      nor[k + 2] = ez / el;
    }
  }
}
function tubeUV(n, m, uv = []) {
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= m; j++) uv.push(i / n, j / m);
  return uv;
}

// ---- Pictures ----------------------------------------------------------------
// Paint something that may cross the edge of a tiling canvas on every side
// it crosses.
function wrapped(w, h, x, y, rad, paint) {
  for (const dx of [-w, 0, w])
    for (const dy of [-h, 0, h]) {
      const X = x + dx,
        Y = y + dy;
      if (X + rad < 0 || X - rad > w || Y + rad < 0 || Y - rad > h) continue;
      paint(X, Y);
    }
}
function stars(c, x0, y0, w, h, n, rad, col = "#efe6d2") {
  c.fillStyle = col;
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
// Rust: a cluster of specks, dense at the heart.
function rust(c, r, x, y, size, a = 1) {
  for (let i = 0; i < size * 9; i++) {
    const d = size * r() ** 1.6,
      t = r(0, tau),
      s = r(0.6, 2.2) * (1 - (0.5 * d) / size);
    c.fillStyle = `rgba(${r(96, 150) | 0},${r(48, 74) | 0},${r(22, 36) | 0},${(r(0.35, 0.8) * a).toFixed(2)})`;
    c.fillRect(x + d * cos(t), y + d * sin(t) * 0.8, s, s);
  }
}
function pictures() {
  // Damp bedding sand: tan grains, darker where it is wetter, with grit
  // and the odd small stone. It tiles every 30 cm.
  canvas(
    "duetCapsuleSand",
    512,
    512,
    (c, w, h) => {
      const r = rng(1976);
      c.fillStyle = "#a2875f";
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) {
        const x = r(0, w),
          y = r(0, h),
          rad = r(30, 110),
          wet = r() < 0.55;
        wrapped(w, h, x, y, rad, (X, Y) => {
          const g = c.createRadialGradient(X, Y, 0, X, Y, rad);
          g.addColorStop(
            0,
            wet ? "rgba(84,58,32,.24)" : "rgba(196,170,128,.18)",
          );
          g.addColorStop(1, "rgba(0,0,0,0)");
          c.fillStyle = g;
          c.fillRect(X - rad, Y - rad, 2 * rad, 2 * rad);
        });
      }
      const grains = [
        "#b0936a",
        "#7d6142",
        "#c4a87e",
        "#6a5136",
        "#9a8060",
        "#d0b88e",
        "#56412c",
        "#a88c6c",
      ];
      for (let i = 0; i < 52000; i++) {
        c.fillStyle = grains[(r() * grains.length) | 0];
        const s = r() < 0.9 ? 1 : 2;
        c.fillRect(r(0, w), r(0, h), s, s);
      }
      // Grit and small stones, lit from the top left.
      for (let i = 0; i < 120; i++) {
        const x = r(0, w),
          y = r(0, h),
          a = r(1.5, i < 20 ? 6 : 3.2),
          b = a * r(0.6, 0.95),
          t = r(0, pi),
          col = ["#8f8a82", "#a39a8c", "#6e675f", "#b5ab9a", "#7c6550"][i % 5];
        wrapped(w, h, x, y, a + 2, (X, Y) => {
          c.fillStyle = "rgba(30,22,14,.45)";
          c.beginPath();
          c.ellipse(X + 0.8, Y + 1, a, b, t, 0, tau);
          c.fill();
          c.fillStyle = col;
          c.beginPath();
          c.ellipse(X, Y, a, b, t, 0, tau);
          c.fill();
          c.fillStyle = "rgba(255,250,235,.25)";
          c.beginPath();
          c.ellipse(X - a * 0.3, Y - b * 0.3, a * 0.45, b * 0.4, t, 0, tau);
          c.fill();
        });
      }
    },
    true,
    512 * 512,
  );
  // The worm, head at the left. The canvas runs from v = 1 at the top to
  // v = 0 at the bottom; its back (v 0.25) is three quarters of the way
  // down and its belly (v 0.75) a quarter. Darker and redder in front,
  // paler behind, a pale belly, the saddle a little lighter and smoother,
  // and the furrows between its segments.
  canvas(
    "duetCapsuleWorm",
    1024,
    64,
    (c, w, h) => {
      const along = c.createLinearGradient(0, 0, w, 0);
      along.addColorStop(0, "#7e3f3e");
      along.addColorStop(0.18, "#94504b");
      along.addColorStop(0.5, "#a7665d");
      along.addColorStop(1, "#b98075");
      c.fillStyle = along;
      c.fillRect(0, 0, w, h);
      const round = c.createLinearGradient(0, 0, 0, h);
      round.addColorStop(0, "rgba(214,160,148,.15)");
      round.addColorStop(0.25, "rgba(222,170,156,.55)");
      round.addColorStop(0.45, "rgba(214,160,148,0)");
      round.addColorStop(0.6, "rgba(70,26,30,0)");
      round.addColorStop(0.75, "rgba(70,26,30,.35)");
      round.addColorStop(0.9, "rgba(70,26,30,0)");
      round.addColorStop(1, "rgba(214,160,148,.15)");
      c.fillStyle = round;
      c.fillRect(0, 0, w, h);
      // The blood vessel down its back, faint, in front.
      const vessel = c.createLinearGradient(0, 0, w * 0.6, 0);
      vessel.addColorStop(0, "rgba(90,20,30,.45)");
      vessel.addColorStop(1, "rgba(90,20,30,0)");
      c.fillStyle = vessel;
      c.fillRect(0, h * 0.75 - 1, w * 0.6, 2);
      // The saddle: swollen, smoother, a lighter orange-pink, most of all
      // over the back.
      const x0 = w * 0.22,
        x1 = w * 0.3;
      const saddle = c.createLinearGradient(0, 0, 0, h);
      saddle.addColorStop(0, "rgba(206,140,112,.6)");
      saddle.addColorStop(0.25, "rgba(206,140,112,.35)");
      saddle.addColorStop(0.75, "rgba(214,150,118,.95)");
      saddle.addColorStop(1, "rgba(206,140,112,.6)");
      c.fillStyle = saddle;
      c.fillRect(x0, 0, x1 - x0, h);
      // Furrows: about 120 segments, closer at the head.
      for (let i = 1; i < 120; i++) {
        const f = i / 120,
          x = w * (f - 0.12 * f * (1 - f));
        const inSaddle = x > x0 && x < x1;
        c.fillStyle = inSaddle ? "rgba(90,40,30,.1)" : "rgba(60,20,22,.3)";
        c.fillRect(x, 0, 1.6, h);
        c.fillStyle = "rgba(255,225,210,.12)";
        c.fillRect(x + 2, 0, 1.2, h);
      }
      // The pointed tip of the head, a little darker.
      c.fillStyle = "rgba(60,20,22,.35)";
      c.fillRect(0, 0, w * 0.012, h);
    },
    false,
    1024 * 64,
  );
  // The tin's side: a band of stars with the dates in gold over red and
  // white stripes, faded by fifty years in the ground, rust coming through
  // from the bottom and at the seam, and sand stain where it sat in it.
  canvas("duetCapsuleTin", 1024, 128, (c, w, h) => {
    const r = rng(74);
    const band = 34;
    for (let i = 0; i < 7; i++) {
      c.fillStyle = i % 2 ? "#e3d8c0" : "#a8392f";
      c.fillRect(0, band + (i * (h - band)) / 7, w, (h - band) / 7 + 1);
    }
    c.fillStyle = "#26386a";
    c.fillRect(0, 0, w, band);
    c.fillStyle = "#c7a24e";
    c.fillRect(0, band - 3, w, 3);
    c.fillRect(0, 2, w, 2);
    stars(c, 6, 7, w - 12, band - 14, 34, 5);
    c.font = "bold 15px Georgia";
    c.textAlign = "center";
    c.textBaseline = "middle";
    for (let i = 0; i < 3; i++) {
      c.fillStyle = "#26386a";
      c.fillRect(((i + 0.5) * w) / 3 - 62, 6, 124, band - 12);
      c.fillStyle = "#d1ad58";
      c.fillText("1776 \u2605 1976", ((i + 0.5) * w) / 3, band / 2 + 1);
    }
    // The fade.
    c.fillStyle = "rgba(214,204,182,.2)";
    c.fillRect(0, 0, w, h);
    // Sand stain up from the bottom, where the tin stood in the sand.
    const stain = c.createLinearGradient(0, h, 0, h * 0.55);
    stain.addColorStop(0, "rgba(92,72,48,.7)");
    stain.addColorStop(0.5, "rgba(92,72,48,.3)");
    stain.addColorStop(1, "rgba(92,72,48,0)");
    c.fillStyle = stain;
    c.fillRect(0, 0, w, h);
    // Rust: blooms along the bottom, at the seam, and freckles.
    for (let i = 0; i < 26; i++) rust(c, r, r(0, w), h - r(2, 26), r(5, 16));
    for (let i = 0; i < 8; i++)
      rust(c, r, w * 0.81 + r(-6, 6), r(10, h), r(3, 7));
    for (let i = 0; i < 40; i++) rust(c, r, r(0, w), r(0, h), r(1.2, 3), 0.8);
    // The seam.
    c.fillStyle = "rgba(40,30,26,.5)";
    c.fillRect(w * 0.81, 0, 2, h);
    // Scratches.
    c.strokeStyle = "rgba(240,232,214,.35)";
    c.lineWidth = 1;
    for (let i = 0; i < 24; i++) {
      const x = r(0, w),
        y = r(0, h);
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + r(-30, 30), y + r(-6, 6));
      c.stroke();
    }
    // The rolled foot.
    c.fillStyle = "rgba(60,46,34,.6)";
    c.fillRect(0, h - 4, w, 4);
  });
  // The lid's skirt: blue with a gold line, rust at the bottom edge.
  canvas("duetCapsuleLidRim", 512, 32, (c, w, h) => {
    const r = rng(7);
    c.fillStyle = "#26386a";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#c7a24e";
    c.fillRect(0, 9, w, 3);
    c.fillStyle = "rgba(214,204,182,.2)";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) rust(c, r, r(0, w), h - r(0, 8), r(2, 6));
  });
  // The lid, seen from above: a star field, a dent, rust, masking tape.
  canvas("duetCapsuleLid", 512, 512, (c, w, h) => {
    const r = rng(1776);
    c.fillStyle = "#b8b2a2";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#26386a";
    c.beginPath();
    c.arc(w / 2, h / 2, w / 2 - 8, 0, tau);
    c.fill();
    c.save();
    c.beginPath();
    c.arc(w / 2, h / 2, w / 2 - 8, 0, tau);
    c.clip();
    c.strokeStyle = "#c7a24e";
    c.lineWidth = 6;
    c.beginPath();
    c.arc(w / 2, h / 2, w / 2 - 30, 0, tau);
    c.stroke();
    stars(c, 46, 46, w - 92, h - 92, 40, 14);
    c.fillStyle = "rgba(214,204,182,.18)";
    c.fillRect(0, 0, w, h);
    // The dent: a soft crescent of shade and a highlight.
    const g = c.createRadialGradient(
      w * 0.7,
      h * 0.72,
      4,
      w * 0.7,
      h * 0.72,
      70,
    );
    g.addColorStop(0, "rgba(0,0,0,.4)");
    g.addColorStop(0.7, "rgba(0,0,0,.1)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(255,255,255,.3)";
    c.lineWidth = 5;
    c.beginPath();
    c.arc(w * 0.68, h * 0.7, 52, pi * 1.05, pi * 1.6);
    c.stroke();
    // Rust round the edge, where the water lay, and freckles.
    for (let i = 0; i < 44; i++) {
      const a = r(0, tau),
        d = w / 2 - r(10, 34);
      rust(c, r, w / 2 + d * cos(a), h / 2 + d * sin(a), r(4, 13));
    }
    for (let i = 0; i < 30; i++)
      rust(c, r, r(40, w - 40), r(40, h - 40), r(1.5, 4));
    // Grains of sand that came down with the slab.
    for (let i = 0; i < 160; i++) {
      c.fillStyle = ["#8a7558", "#a48f6e", "#6b5843"][i % 3];
      const a = r(0, tau),
        d = (w / 2) * sqrt(r());
      c.fillRect(w / 2 + d * cos(a), h / 2 + d * sin(a), 2, 2);
    }
    c.restore();
    // Masking tape, yellowed, torn at the ends.
    c.save();
    c.translate(w / 2, h / 2);
    c.rotate(-0.08);
    c.fillStyle = "#dcc790";
    c.beginPath();
    c.moveTo(-236, -44);
    for (let x = -236; x <= 236; x += 24) c.lineTo(x, -44 + ((x / 24) % 2) * 2);
    c.lineTo(240, -28);
    c.lineTo(234, -10);
    c.lineTo(241, 10);
    c.lineTo(236, 44);
    for (let x = 236; x >= -236; x -= 24) c.lineTo(x, 44 - ((x / 24) % 2) * 2);
    c.lineTo(-241, 24);
    c.lineTo(-233, 0);
    c.lineTo(-242, -24);
    c.fill();
    c.fillStyle = "rgba(120,90,40,.2)";
    c.fillRect(-236, -44, 472, 6);
    c.fillStyle = "rgba(120,90,40,.12)";
    c.fillRect(-236, 36, 472, 8);
    write(c, "TIME CAPSULE", -220, -8, {
      who: "nicky szabo aged 9",
      px: 42,
      width: 440,
      align: "center",
      tool: "felt",
      color: "#1b1b1b",
    });
    write(c, "DO NOT OPEN TILL 2026!!", -220, 32, {
      who: "nicky szabo aged 9",
      px: 32,
      width: 440,
      align: "center",
      tool: "felt",
      color: "#a3261f",
    });
    c.restore();
  });
  // What is on the slab's underside, over its plain stone: the crayon, the
  // ring the lid left, and sand stuck in the pores. Clear elsewhere.
  canvas(
    "duetCapsuleUnder",
    512,
    512,
    (c, w, h) => {
      const r = rng(704);
      // Sand stuck to it: patchy, thickest at the edges where the bed was
      // packed against the old concrete.
      const grains = ["#8a7356", "#a08a68", "#6e5b45", "#b6a07c", "#5c4b3a"];
      for (let i = 0; i < 32; i++) {
        const edge = i < 20,
          a = r(0, 4) | 0,
          x = edge
            ? a < 2
              ? r(0, w)
              : a === 2
                ? r(0, 26)
                : w - r(0, 26)
            : r(40, w - 40),
          y = edge
            ? a >= 2
              ? r(0, h)
              : a === 0
                ? r(0, 26)
                : h - r(0, 26)
            : r(40, h - 40),
          rad = edge ? r(20, 60) : r(8, 26);
        for (let k = 0; k < rad * rad * 0.5; k++) {
          const d = rad * sqrt(r()),
            t = r(0, tau);
          c.fillStyle = grains[k % 5];
          c.fillRect(
            x + d * cos(t),
            y + d * sin(t) * 0.7,
            r(1, 2.6),
            r(1, 2.4),
          );
        }
      }
      // The ring the lid pressed, rusty and broken. The canvas top is
      // toward the street and its right edge to the north, so the tin's
      // centre (6 cm toward the street and 5 cm south of the square's)
      // is up and to the left.
      const cx = (0.5 - TV / (2 * H)) * w,
        cy = (0.5 - TU / (2 * H)) * h,
        rr = ((TIN.r + 0.004) / (2 * H)) * w;
      for (let k = 0; k < 1400; k++) {
        const t = r(0, tau);
        if (sin(t * 3 + 1) + sin(t * 7) > 1.2) continue;
        const d = rr + r(-2.5, 2.5) + 1.5 * sin(t * 11);
        c.fillStyle = `rgba(${r(110, 150) | 0},${r(58, 80) | 0},${r(28, 40) | 0},${r(0.55, 0.95).toFixed(2)})`;
        c.fillRect(cx + d * cos(t), cy + d * sin(t), r(1.5, 3.5), r(1.5, 3.5));
      }
      // The crayon, below the ring, nearer the hole: Nicky's red, then
      // the names and the date in blue.
      c.save();
      c.translate(w / 2, h * 0.68);
      c.rotate(-0.05);
      write(c, "TIME CAPSULE", -200, 0, {
        who: "nicky szabo aged 9",
        px: 46,
        width: 400,
        align: "center",
        tool: "crayon",
        color: "#b23a2c",
      });
      write(c, "NICKY + GABE", -200, 56, {
        who: "nicky szabo aged 9",
        px: 40,
        width: 400,
        align: "center",
        tool: "crayon",
        color: "#2d4f99",
      });
      write(c, "7-4-76", -200, 108, {
        who: "nicky szabo aged 9",
        px: 40,
        width: 400,
        align: "center",
        tool: "crayon",
        color: "#2d4f99",
      });
      c.restore();
    },
    false,
    512 * 512,
  );
  // The letter, unfolded enough to read the start.
  canvas("duetCapsuleLetter", 380, 480, (c, w, h) => {
    c.fillStyle = "#efe7cf";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(90,120,190,.4)";
    c.lineWidth = 2;
    for (let y = 58; y < h; y += 30) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
    }
    c.strokeStyle = "rgba(200,80,80,.45)";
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
    // Age spots and a tide line from the damp.
    for (let i = 0; i < 9; i++) {
      c.fillStyle = "rgba(150,110,50,.1)";
      c.beginPath();
      c.arc((i * 151) % w, (i * 89) % h, 6 + (i % 4) * 5, 0, tau);
      c.fill();
    }
    const tide = c.createLinearGradient(0, h, 0, h - 70);
    tide.addColorStop(0, "rgba(150,110,50,.25)");
    tide.addColorStop(1, "rgba(150,110,50,0)");
    c.fillStyle = tide;
    c.fillRect(0, h - 70, w, 70);
  });
  // The Bicentennial quarter: the drummer boy and the torch.
  canvas("duetCapsuleQuarter", 128, 128, (c, w, h) => {
    c.fillStyle = "#a9acae";
    c.beginPath();
    c.arc(w / 2, h / 2, 62, 0, tau);
    c.fill();
    c.strokeStyle = "#85888a";
    c.lineWidth = 4;
    c.beginPath();
    c.arc(w / 2, h / 2, 58, 0, tau);
    c.stroke();
    c.fillStyle = "#74777a";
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
    // Tarnish.
    const g = c.createRadialGradient(40, 90, 2, 40, 90, 60);
    g.addColorStop(0, "rgba(70,60,40,.3)");
    g.addColorStop(1, "rgba(70,60,40,0)");
    c.fillStyle = g;
    c.beginPath();
    c.arc(w / 2, h / 2, 62, 0, tau);
    c.fill();
  });
  // A bubblegum card. The player and the team are made up.
  canvas("duetCapsuleCard", 192, 268, (c, w, h) => {
    c.fillStyle = "#efe6d0";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#e0782f";
    c.fillRect(10, 10, w - 20, h - 20);
    c.fillStyle = "#86b3d2";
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
    // A pink stain from the gum, and worn corners.
    c.fillStyle = "rgba(230,120,160,.3)";
    c.fillRect(24, 22, 60, 26);
    c.fillStyle = "rgba(255,250,240,.6)";
    for (const [x, y] of [
      [0, 0],
      [w - 8, 0],
      [0, h - 8],
      [w - 8, h - 8],
    ])
      c.fillRect(x, y, 8, 8);
  });
  // The Polaroid: three kids on a stoop, July 1976, faded.
  canvas("duetCapsulePolaroid", 220, 268, (c, w, h) => {
    c.fillStyle = "#ece8de";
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
    c.fillStyle = "rgba(255,210,150,.2)";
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

// ---- The worm ------------------------------------------------------------------
// It lies with its tail down its burrow and the front 7 cm out on the sand.
// Found in the light, it lifts and swings its head for a few seconds, then
// draws itself back down the burrow in a run of pulls, each a shortening
// and thickening of the body, while waves of thickening run along it.
const WN = 72, // rings along it
  WM = 10, // points round each ring
  WLEN = 0.095, // 9.5 cm
  WR = 0.0026, // half its thickness
  OUT = 0.07; // how much of it is out at first
// The path its body follows on the sand, from the burrow's mouth, spaced
// evenly along its length.
const wormPath = (() => {
  const pts = [
    [BU, BV],
    [0.168, -0.257],
    [0.142, -0.236],
    [0.108, -0.232],
    [0.078, -0.218],
    [0.058, -0.193],
    [0.05, -0.16],
  ].map(([u, v]) => new T.Vector3(u, 0, v));
  const curve = new T.CatmullRomCurve3(pts, false, "centripetal");
  return { pts: curve.getSpacedPoints(160), len: curve.getLength() };
})();
// Its half thickness at s, from 0 at the head to 1 at the tail: a round,
// pointed head, the saddle a quarter of the way back, a long taper behind.
function wormRadius(s) {
  let r = WR;
  if (s < 0.07)
    r *=
      0.9 * (sqrt(max(0, 1 - (1 - s / 0.07) ** 2)) * 0.85 + 0.15 * (s / 0.07));
  else if (s < 0.2) r *= 0.9 + (0.1 * (s - 0.07)) / 0.13;
  r *= 1 + 0.11 * exp(-(((s - 0.26) / 0.04) ** 2));
  if (s > 0.55) r *= 1 - 0.28 * ((s - 0.55) / 0.45);
  if (s > 0.97) r *= sqrt(max(0, 1 - ((s - 0.97) / 0.03) ** 2));
  return r;
}
const wormCentres = new Float32Array((WN + 1) * 3),
  wormRadii = new Float32Array(WN + 1);
// Where along its path a body point is: on the sand from the mouth, or down
// the burrow, which drops steeply back under the cut edge.
const pathAt = (p, o) => {
  const P = wormPath.pts,
    n = P.length - 1;
  if (p >= 0) {
    const f = min(n - 1e-6, (p / wormPath.len) * n),
      i = floor(f),
      k = f - i;
    o.x = P[i].x + (P[i + 1].x - P[i].x) * k;
    o.z = P[i].z + (P[i + 1].z - P[i].z) * k;
    o.down = 0;
  } else {
    const dx = P[0].x - P[1].x,
      dz = P[0].z - P[1].z,
      l = hypot(dx, dz);
    o.x = P[0].x - (dx / l) * p * 0.45;
    o.z = P[0].z - (dz / l) * p * 0.45;
    o.down = -p * 0.9;
  }
  return o;
};
const here = { x: 0, z: 0, down: 0 },
  ahead = { x: 0, z: 0, down: 0 };
// Lay its centres and radii out for k seconds after it was found. Returns
// false once it is all the way in.
function poseWorm(k) {
  // Exploring for the first few seconds, then six pulls over eight.
  const q = min(1, max(0, (k - 3) / 8)),
    pulls = 6,
    g = q - sin(tau * pulls * q) / (tau * pulls),
    head = OUT - (OUT + 0.014) * g;
  if (head < -0.012) return false;
  const pull = q > 0 && q < 1 ? sin(pi * pulls * q) ** 2 : 0,
    short = 1 - 0.16 * pull,
    fat = 1 / sqrt(short),
    explore = 1 - min(1, max(0, (k - 2.2) / 1.6)),
    settle = min(1, k / 0.6);
  for (let i = 0; i <= WN; i++) {
    const s = i / WN,
      p = head - s * WLEN * short,
      onSand = min(1, max(0, p / 0.015));
    pathAt(p, here);
    pathAt(p + 0.002, ahead);
    let tx = ahead.x - here.x,
      tz = ahead.z - here.z;
    const tl = hypot(tx, tz) || 1;
    tx /= tl;
    tz /= tl;
    const wave = 1 + 0.07 * sin(tau * (s * 4.5) - k * 2.4);
    const r = wormRadius(s) * fat * wave;
    // The front sways and lifts while it explores; the whole body lies in
    // a slow, shallow S that drifts.
    const front = max(0, 1 - s / 0.38) ** 2;
    const side =
      onSand *
      (explore *
        settle *
        front *
        (0.011 * sin(1.3 * k) + 0.004 * sin(3.4 * k + 1)) +
        0.0018 * sin(tau * s * 1.6 - 0.7 * k) * (1 - 0.6 * q));
    const lift =
      onSand *
      (explore * settle * front ** 1.5 * 0.006 * (0.65 + 0.35 * sin(0.9 * k)) +
        0.0009 * max(0, sin(tau * s * 3 - 1.7 * k)));
    const u = here.x - tz * side,
      v = here.z + tx * side;
    wormCentres[i * 3] = SX + u;
    wormCentres[i * 3 + 1] = bed(u, v) + r * 0.82 + lift - here.down;
    wormCentres[i * 3 + 2] = SZ + v;
    wormRadii[i] = r;
  }
  return true;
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
  wormAt: -1, // when the worm was found
  downAt: -1, // when the slab was last put back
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
  const r = rng(50);
  const cube = shapes.box,
    pebble = shapes.pebble,
    ball = shapes.ball,
    sheet = shapes.plane;
  const tinSide = new T.CylinderGeometry(1, 1, 1, 40, 1, true);
  const disc = new T.CircleGeometry(0.5, 40);
  const bead = new T.TorusGeometry(1, 0.018, 6, 48).rotateX(pi / 2);

  // The joint round the square: always there, part of the street. Dark,
  // like the gaps between the flags, a hair under the square's face.
  group(SX, 0, SZ, 0, () => {
    const y = -0.0045,
      t = 0.011,
      o = H + JOINT / 2;
    for (const s of [-1, 1]) {
      box(
        s * o,
        y,
        0,
        JOINT,
        t,
        2 * H + 2 * JOINT,
        0x3f3a35,
        "stone",
        0,
        0,
        0,
        "ground",
      );
      box(0, y, s * o, 2 * H, t, JOINT, 0x3f3a35, "stone", 0, 0, 0, "ground");
    }
  });

  // Always drawn: the slab, its underside, and the lid (under the slab till
  // it is up).
  const slab = pool(cube, "stone", "ground", 1, 7, false);
  const under = pool(sheet, "stone", "lit", 1, 7, false);
  const writing = pool(sheet, "duetCapsuleUnder", "lit", 1, 7, false);
  const crumbs = pool(pebble, "white", "lit", 16, 7, false);
  const lidTop = pool(disc, "duetCapsuleLid", "label", 1, 7, false);
  const lidRim = pool(tinSide, "duetCapsuleLidRim", "label", 1, 7, false);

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

  // ---- The hole, built once. -------------------------------------------------
  // The sand: rays from the tin's wall out to points evenly round the edge
  // of the hole (the corners among them), so the floor fills the square
  // to its corners and leaves the inside of the tin open.
  const floorGeometry = (() => {
    const per = 24,
      A = 4 * per,
      K = 20,
      pos = [],
      uv = [];
    for (let i = 0; i <= A; i++) {
      const side = i === A ? 0 : floor(i / per),
        f = i === A ? 0 : (i - side * per) / per,
        e = [
          [-H + 2 * H * f, -H],
          [H, -H + 2 * H * f],
          [H - 2 * H * f, H],
          [-H, H - 2 * H * f],
        ][side];
      const dx = e[0] - TU,
        dz = e[1] - TV,
        R = hypot(dx, dz);
      for (let k = 0; k <= K; k++) {
        const g = (k / K) ** 1.5,
          d = TIN.r - 0.0005 + (R - TIN.r + 0.0005) * g,
          u = TU + (dx / R) * d,
          v = TV + (dz / R) * d;
        pos.push(SX + u, bed(u, v), SZ + v);
        uv.push(u * 3.33, v * 3.33);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    g.setIndex(tubeIndex(A, K));
    g.computeVertexNormals();
    return g;
  })();
  // Roots from under the old flags, in and out of the sand, tapering.
  const rootGeometry = (() => {
    const roots = [
      [
        [-0.33, -0.14, -0.006],
        [-0.296, -0.134, 0.0012],
        [-0.25, -0.118, 0.0017],
        [-0.2, -0.124, 0.0011],
        [-0.16, -0.112, 0.0002],
        [-0.12, -0.096, -0.004],
        [-0.09, -0.08, -0.007],
      ],
      [
        [-0.25, -0.118, 0.0015],
        [-0.236, -0.15, 0.0012],
        [-0.214, -0.18, 0.0009],
        [-0.2, -0.205, 0.0004],
        [-0.188, -0.232, -0.004],
      ],
      [
        [0.33, 0.2, -0.006],
        [0.297, 0.207, 0.001],
        [0.265, 0.226, 0.0011],
        [0.232, 0.222, 0.0008],
        [0.21, 0.236, 0.0001],
        [0.19, 0.252, -0.004],
      ],
      [
        [-0.07, 0.33, -0.006],
        [-0.064, 0.296, 0.0006],
        [-0.08, 0.27, 0.0008],
        [-0.1, 0.254, -0.003],
      ],
    ];
    const radii = [
      [0.0024, 0.0013],
      [0.0011, 0.0005],
      [0.0015, 0.0007],
      [0.0009, 0.0005],
    ];
    const n = 40,
      m = 6,
      pos = [],
      nor = [],
      uv = [],
      idx = [];
    roots.forEach((pts, k) => {
      const curve = new T.CatmullRomCurve3(
        pts.map(([u, v, dy]) => new T.Vector3(SX + u, bed(u, v) + dy, SZ + v)),
        false,
        "centripetal",
      );
      const P = curve.getSpacedPoints(n),
        C = new Float32Array((n + 1) * 3),
        R = new Float32Array(n + 1);
      P.forEach((p, i) => {
        C.set([p.x, p.y, p.z], i * 3);
        const s = i / n;
        // Wiry: a little thicker and thinner along it, to a fine tip.
        R[i] =
          (radii[k][0] + (radii[k][1] - radii[k][0]) * s) *
          (1 + 0.12 * sin(i * 2.3 + k)) *
          (s > 0.9 ? max(0.3, (1 - s) / 0.1) : 1);
      });
      const p = new Float32Array((n + 1) * (m + 1) * 3),
        q = new Float32Array(p.length);
      tubeFill(C, R, n, m, p, q);
      tubeIndex(n, m, pos.length / 3, idx);
      pos.push(...p);
      nor.push(...q);
      tubeUV(n, m, uv);
    });
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    return g;
  })();
  // The worm's tube, refilled each frame while it is out.
  const wormGeometry = (() => {
    const g = new T.BufferGeometry(),
      n = (WN + 1) * (WM + 1) * 3;
    g.setAttribute(
      "position",
      new T.BufferAttribute(new Float32Array(n), 3).setUsage(
        T.DynamicDrawUsage,
      ),
    );
    g.setAttribute(
      "normal",
      new T.BufferAttribute(new Float32Array(n), 3).setUsage(
        T.DynamicDrawUsage,
      ),
    );
    g.setAttribute("uv", new T.Float32BufferAttribute(tubeUV(WN, WM), 2));
    g.setIndex(tubeIndex(WN, WM));
    return g;
  })();
  // Gravel in the sand, and the grains the slab brought up with it.
  const gravel = [];
  for (let i = 0; gravel.length < 26 && i < 400; i++) {
    const u = r(-H + 0.01, H - 0.01),
      v = r(-H + 0.01, H - 0.01);
    if (hypot(u - TU, v - TV) < TIN.r + 0.012) continue;
    if (hypot(u - BU, v - BV) < 0.02) continue;
    const s = r(0.003, gravel.length < 6 ? 0.011 : 0.006);
    gravel.push([
      u,
      v,
      s,
      r(0.55, 0.9),
      r(0, tau),
      r(0, tau),
      [0x8d877e, 0x6f6a63, 0xa49c8e, 0x7b6a58, 0x5d5751, 0xb3aa9a][i % 6],
    ]);
  }
  const stuck = [];
  for (let i = 0; i < 16; i++)
    stuck.push([
      r(-H + 0.02, H - 0.02),
      r(-H + 0.02, H - 0.02),
      r(0.0025, 0.006),
      r(0, tau),
      [0x8a7356, 0x7d776e, 0x9c9282, 0x6e5b45][i % 4],
    ]);

  // Drawn only with the slab up, from above ground nearby.
  const sand = pool(floorGeometry, "duetCapsuleSand", "lit", 1, 6, true);
  const walls = pool(sheet, "stone", "lit", 4, 6, true);
  const roots = pool(rootGeometry, "white", "lit", 1, 6, true);
  const stones = pool(pebble, "white", "lit", 26, 6, true);
  const burrow = pool(disc, "white", "lit", 1, 6, true);
  const worm = pool(wormGeometry, "duetCapsuleWorm", "porcelain", 1, 6, true);
  const tin = pool(tinSide, "duetCapsuleTin", "label", 1, 6, true);
  const lining = pool(tinSide, "white", "metal", 1, 6, true);
  const rim = pool(bead, "white", "metal", 1, 6, true);
  const inside = pool(disc, "white", "metal", 2, 6, true);
  const toy = pool(cube, "white", "label", 4, 6, true);
  const knobs = pool(ball, "white", "label", 12, 6, true);
  const letter = pool(sheet, "duetCapsuleLetter", "label", 1, 6, true);
  const quarter = pool(sheet, "duetCapsuleQuarter", "label", 1, 6, true);
  const card = pool(sheet, "duetCapsuleCard", "label", 1, 6, true);
  const photo = pool(sheet, "duetCapsulePolaroid", "label", 1, 6, true);

  // A precast square a shade greyer than the old flags; its underside damp
  // and sandy; the cut face of the old flag.
  const PATCH = 0xd0cec9,
    BELOW = 0x9b9284,
    EDGE = 0xc9c3b9,
    ROOT = 0x8f6d4b,
    LINING = 0xb3a274,
    SILVER = 0xb4b7b9;
  const hinge = new T.Matrix4(),
    rest = new T.Matrix4();
  const wormPos = wormGeometry.attributes.position,
    wormNor = wormGeometry.attributes.normal;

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
    const rk = state.rockAt < 0 ? 0 : t - state.rockAt;
    const rock =
      state.rockAt < 0 || rk > 1.2 ? 0 : 0.012 * exp(-5 * rk) * sin(19 * rk);

    const gate = state.u > 0.01 && eyeNear(14);
    for (const q of pools) {
      q.mesh.count = 0;
      if (q.gated) q.mesh.visible = gate;
    }
    mask.visible = gate;

    // ---- The slab: about its top back edge when lifted, about the tin
    // under its middle when it rocks. The frame's origin is the middle of
    // its top face.
    const a = pi * state.u;
    hinge
      .makeTranslation(HINGE_X, HINGE_Y, SZ)
      .multiply(turn.makeRotationZ(a))
      .multiply(shift.makeTranslation(H, TOP - HINGE_Y, 0));
    if (rock) hinge.multiply(turn.makeRotationZ(rock));
    slab.put(M(0, -THICK / 2, 0, 2 * H, THICK, 2 * H, 0, 0, 0, hinge), PATCH);
    // Its underside, read from the curb once it lies on its back: the
    // canvas top toward the building, the writing running to -z.
    if (state.u > 0.05) {
      const S = 2 * H - 0.004;
      under.put(M(0, -THICK - 0.0005, 0, S, S, 1, pi / 2, 0, 0, hinge), BELOW);
      writing.put(
        M(0, -THICK - 0.001, 0, S, S, 1, pi / 2, pi / 2, 0, hinge),
        0xffffff,
      );
      for (const [x, z, s, spin, col] of stuck)
        crumbs.put(
          M(x, -THICK - s * 0.15, z, s, s * 0.6, s * 0.8, 0.3, spin, 0, hinge),
          col,
        );
    }

    // ---- The lid: on the tin, or set down on the sidewalk by the hole.
    const v = state.v;
    const lift = sin(v * pi) * 0.12;
    const lx = TIN.x + (SX + H + 0.2 - TIN.x) * v,
      lz = TIN.z + (SZ - 0.12 - TIN.z) * v,
      ly = TIN.y1 + 0.0005 + (0.0135 - TIN.y1 - 0.0005) * v + lift,
      tilt = sin(v * pi) * 0.5;
    rest.makeTranslation(lx, ly, lz).multiply(turn.makeRotationZ(-tilt));
    // The lid's skirt and top. Its top shows the tape the right way up from
    // the curb (canvas top toward the building).
    if (state.u > 0.01 || v > 0) {
      lidRim.put(
        M(0, -0.007, 0, TIN.r + 0.003, 0.015, TIN.r + 0.003, 0, 0, 0, rest),
        0xffffff,
      );
      lidTop.put(
        M(
          0,
          0.0007,
          0,
          2 * TIN.r + 0.006,
          2 * TIN.r + 0.006,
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

    // ---- The hole: the cut edge of the old flag, then the sand.
    const deep = 0.118;
    for (const [x, z, ay] of [
      [SX - H, SZ, pi / 2],
      [SX + H, SZ, -pi / 2],
      [SX, SZ - H, 0],
      [SX, SZ + H, pi],
    ])
      walls.put(M(x, -deep / 2, z, 2 * H, deep, 1, 0, ay), EDGE);
    sand.put(WORLD, 0xffffff);
    roots.put(WORLD, ROOT);
    for (const [u, w, s, flat, ay, az, col] of gravel)
      stones.put(
        M(
          SX + u,
          bed(u, w) - s * 0.12,
          SZ + w,
          s,
          s * flat,
          s * 0.85,
          0,
          ay,
          az * 0.2,
        ),
        col,
      );
    burrow.put(
      M(
        SX + BU,
        bed(BU, BV) + 0.0003,
        SZ + BV,
        0.0085,
        0.0075,
        1,
        -pi / 2,
        0.5,
      ),
      0x1f150e,
    );

    // ---- The worm.
    if (state.wormAt >= 0 && eyeNear(8) && poseWorm(t - state.wormAt)) {
      tubeFill(wormCentres, wormRadii, WN, WM, wormPos.array, wormNor.array);
      wormPos.needsUpdate = true;
      wormNor.needsUpdate = true;
      worm.put(WORLD, 0xffffff);
    }

    // ---- The tin, sunk to within a centimetre of its top, its rolled rim
    // and its lacquered lining.
    const th = TIN.y1 - TIN.y0,
      mid = (TIN.y0 + TIN.y1) / 2;
    tin.put(M(TIN.x, mid, TIN.z, TIN.r, th, TIN.r, 0, 0.4), 0xffffff);
    lining.put(
      M(TIN.x, mid + 0.001, TIN.z, TIN.r - 0.0012, th - 0.002, TIN.r - 0.0012),
      LINING,
    );
    rim.put(M(TIN.x, TIN.y1 - 0.002, TIN.z, TIN.r, TIN.r, TIN.r), 0xb9b3a2);
    inside.put(
      M(
        TIN.x,
        TIN.y0 + 0.002,
        TIN.z,
        2 * TIN.r - 0.002,
        2 * TIN.r - 0.002,
        1,
        -pi / 2,
      ),
      LINING,
    );
    if (state.v < 0.02) return finish();

    // ---- What is in it. The Polaroid at the bottom, the card on it, the
    // quarter on the card, the astronaut beside, the letter standing up.
    const bottom = TIN.y0 + 0.003;
    photo.put(
      M(
        TIN.x + 0.035,
        bottom + 0.0006,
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
        TIN.x + 0.05,
        bottom + 0.0014,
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
      M(
        TIN.x + 0.055,
        bottom + 0.0023,
        TIN.z + 0.04,
        0.0242,
        0.0242,
        1,
        -pi / 2,
      ),
      SILVER,
    );
    quarter.put(
      M(
        TIN.x + 0.055,
        bottom + 0.0025,
        TIN.z + 0.04,
        0.0244,
        0.0244,
        1,
        -pi / 2,
        pi / 2,
      ),
      0xffffff,
    );
    // The astronaut, 5 cm of white plastic, on its back, helmet toward the
    // curb, one arm raised.
    {
      const ax = TIN.x - 0.01,
        az = TIN.z - 0.07,
        y = bottom + 0.0065,
        W = 0xebe9e2,
        G = 0xd9d6cc;
      knobs.put(M(ax, y, az, 0.022, 0.012, 0.015), W); // suit
      toy.put(M(ax - 0.002, y - 0.004, az, 0.016, 0.006, 0.013), G); // pack
      knobs.put(M(ax + 0.017, y + 0.0015, az, 0.0135, 0.0125, 0.0135), W); // helmet
      knobs.put(
        M(ax + 0.0215, y + 0.0035, az, 0.006, 0.008, 0.0095, 0, 0, 0.5),
        0xc8963a,
      ); // visor
      for (const s of [-1, 1]) {
        knobs.put(
          M(
            ax - 0.019,
            y - 0.0005,
            az + s * 0.0042,
            0.02,
            0.0072,
            0.0068,
            0,
            s * 0.08,
          ),
          W,
        ); // legs
        knobs.put(
          M(ax - 0.03, y + 0.0005, az + s * 0.005, 0.007, 0.0085, 0.008),
          G,
        ); // boots
      }
      knobs.put(
        M(ax + 0.004, y - 0.0005, az - 0.011, 0.016, 0.0058, 0.0058, 0, 0.5),
        W,
      ); // arms
      knobs.put(
        M(
          ax + 0.008,
          y + 0.004,
          az + 0.0095,
          0.016,
          0.0058,
          0.0058,
          0,
          -0.4,
          0.5,
        ),
        W,
      );
      toy.put(M(ax + 0.002, y + 0.0058, az, 0.005, 0.0008, 0.0065), 0x2a4ca0); // the flag
      toy.put(
        M(ax + 0.002, y + 0.0061, az - 0.0012, 0.005, 0.0008, 0.0018),
        0xb4302a,
      );
    }
    // The letter, folded in four and standing up against the far side of
    // the tin, leaning back so it faces the curb.
    {
      const lean = 0.78,
        h = 0.1,
        bx = TIN.x - TIN.r + 0.022;
      letter.put(
        M(
          bx - (h / 2) * sin(lean),
          bottom + (h / 2) * cos(lean),
          TIN.z + 0.005,
          0.08,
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
      0.1,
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
    // The worm is there the first time, and again once it has had a
    // couple of minutes of dark.
    if (state.wormAt < 0 || clock - state.downAt > 120) state.wormAt = clock;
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
    state.downAt = clock;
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
