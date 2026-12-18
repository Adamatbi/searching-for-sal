// A wind chime on the fire escape at 44, outside the fourth-floor window
// where Zoe has her piano and Ken, through the wall, sets type. It is all
// things from the two flats: a plum jam lid for a crown, three spoons of
// three sizes and a fork with a curled tine, Ken's old door key and an iron
// one nobody can place, and a round of frosted river glass for the clapper.
// Zoe filed the spoons until they rang in D. For a sail it has a block of
// wood type, an ampersand, the one left over from the wedding job; being
// type, it reads backwards. Under the sail, where it catches the light,
// hangs Buster's tag.
//
// It hangs from a bent coat hanger hooked over the top rail, out over the
// street, and swings in the same gusts that work the washing line. The
// pieces knock against the glass. A visitor of 7 cm walking the top rail
// arrives right beside it and can set it ringing.
import * as T from "three";
import {
  add,
  box,
  ball,
  line,
  ring,
  plane,
  group,
  canvas,
  animateParts,
  pi,
} from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

const { sin, cos, hypot, max, min, ceil } = Math;

// The hook's tip, out over the street from the top rail of the fire escape
// (washline.js: rail x -2.542, top y 11.6955), in front of the south window.
const H = { x: -2.38, y: 11.76, z: 13.9 };
// The top rail in the hook's frame: centre, half width, top face.
const rail = { x: -2.542 - H.x, top: 11.6955 - H.y, half: 0.024, h: 0.037 };

const lidY = -0.06, // underside of the jar lid, where the strings are knotted
  holeR = 0.033, // ring of knots under the lid
  clapY = -0.165, // the glass clapper's middle
  clapR = 0.021,
  depth = lidY - clapY; // from a knot down to the clapper's level

const steel = 0xc6c9cc,
  worn = 0xb4b2a9,
  brass = 0xc49a45,
  iron = 0x4a4640,
  twine = 0xe8e0cd,
  gold = 0xc9a54e;

// The six hanging pieces, round the lid. 'str' is the string from the knot
// to the piece, 'h' its half thickness where the clapper strikes it.
const kinds = [
  {
    kind: "spoon",
    str: 0.035,
    lh: 0.09,
    bw: 0.026,
    bh: 0.04,
    col: steel,
    h: 0.003,
  },
  { kind: "yale", str: 0.07, col: brass, h: 0.0016 },
  { kind: "fork", str: 0.02, col: worn, h: 0.0016 },
  {
    kind: "spoon",
    str: 0.05,
    lh: 0.07,
    bw: 0.02,
    bh: 0.032,
    col: steel,
    h: 0.003,
  },
  { kind: "skeleton", str: 0.055, col: iron, h: 0.0018 },
  {
    kind: "spoon",
    str: 0.03,
    lh: 0.105,
    bw: 0.034,
    bh: 0.052,
    col: worn,
    h: 0.0035,
  },
];
const pieces = kinds.map((k, i) => {
  const a = 0.4 + (i * pi) / 3,
    ell = k.str + 0.06; // a rough pendulum length
  return {
    ...k,
    a,
    sx: holeR * cos(a),
    sz: holeR * sin(a),
    w2: 9.8 / ell,
    kw: 2.6 + 0.3 * (i % 3),
    phase: 1.7 * i + 0.4,
    u: [0, 0],
    v: [0, 0],
  };
});

// ---- The wind ----------------------------------------------------------
// The same gusts as the washing line (washline.js), so the line and the
// chime lift together. 'time' is the city clock.
function gust(time) {
  const s = sin((2 * pi * time) / 23 + 0.6 * sin((2 * pi * time) / 61));
  return max(0, s) ** 5;
}
function wind(t) {
  const dir = 1.9 + 0.5 * sin(t / 37) + 0.3 * sin(t / 13.3),
    s = 0.35 + 0.16 * sin(0.41 * t) + 0.09 * sin(1.37 * t + 1) + 1.4 * gust(t);
  return [s * cos(dir), s * sin(dir), s];
}

// ---- The swing ---------------------------------------------------------
// Small-angle pendulums, kept as horizontal displacement per unit length.
// U: the whole chime about the hook. V: the clapper and sail about the
// centre knot. W: the tag under the sail. Twists about the vertical.
const S = {
  t: null,
  U: [0, 0],
  Uv: [0, 0],
  acc: [0, 0],
  tw: 0,
  twv: 0,
  V: [0, 0],
  Vv: [0, 0],
  Vacc: [0, 0],
  tc: 0,
  tcv: 0,
  W: [0, 0],
  Wv: [0, 0],
};
const wA = 62,
  wC = 9.8 / 0.13,
  wT = 240;
function substep(h, t) {
  const [Fx, Fz, s] = wind(t);
  // The whole chime.
  for (let j = 0; j < 2; j++) {
    const F = j ? Fz : Fx,
      turb = s * 0.35 * sin(3.1 * t + j * 2.3 + sin(0.7 * t));
    const a = -wA * S.U[j] - 1.3 * S.Uv[j] + 1.5 * F + turb;
    S.acc[j] = a;
    S.Uv[j] += a * h;
    S.U[j] += S.Uv[j] * h;
  }
  S.twv +=
    (-3 * (S.tw - 0.45 * sin(t / 11)) - 1.1 * S.twv + 0.5 * s * sin(0.9 * t)) *
    h;
  S.tw += S.twv * h;
  // The pieces, shaken by the lid and the air.
  for (const p of pieces) {
    for (let j = 0; j < 2; j++) {
      const F = j ? Fz : Fx,
        noise =
          s *
          (0.55 * sin(7.3 * t + p.phase + j) +
            0.35 * sin(11.9 * t + 2 * p.phase - j));
      const a =
        -p.w2 * p.u[j] - 1.0 * p.v[j] + p.kw * F + noise - 0.5 * S.acc[j];
      p.v[j] += a * h;
      p.u[j] += p.v[j] * h;
    }
  }
  // The clapper and the sail, which catches the most wind.
  for (let j = 0; j < 2; j++) {
    const F = j ? Fz : Fx,
      noise = s * (0.6 * sin(5.3 * t + 2 * j) + 0.4 * sin(9.7 * t + 1 - j));
    const a = -wC * S.V[j] - 0.9 * S.Vv[j] + 3.3 * F + noise - 0.5 * S.acc[j];
    S.Vacc[j] = a;
    S.Vv[j] += a * h;
    S.V[j] += S.Vv[j] * h;
  }
  const target = 0.7 * sin(0.31 * t) + 0.5 * gust(t) * sin(1.7 * t);
  S.tcv +=
    (-4 * (S.tc - target) - 1.4 * S.tcv + s * 1.2 * sin(1.3 * t + 0.5)) * h;
  S.tc += S.tcv * h;
  for (let j = 0; j < 2; j++) {
    const a =
      -wT * S.W[j] -
      2.2 * S.Wv[j] -
      0.8 * S.Vacc[j] +
      s * 3 * sin(13 * t + 3 * j);
    S.Wv[j] += a * h;
    S.W[j] += S.Wv[j] * h;
  }
  // The glass knocks against the pieces at its own level.
  const cx = depth * S.V[0],
    cz = depth * S.V[1];
  for (const p of pieces) {
    const px = p.sx + depth * p.u[0],
      pz = p.sz + depth * p.u[1];
    let nx = px - cx,
      nz = pz - cz;
    const d = hypot(nx, nz) || 1e-6,
      gap = d - clapR - p.h;
    if (gap >= 0) continue;
    nx /= d;
    nz /= d;
    // Relative closing speed along the line between them.
    const rel = depth * ((p.v[0] - S.Vv[0]) * nx + (p.v[1] - S.Vv[1]) * nz);
    // The glass and sail are the heavier; a spoon jumps away.
    const share = 0.8;
    if (rel < 0) {
      const j = (-(1 + 0.45) * rel) / depth;
      p.v[0] += j * share * nx;
      p.v[1] += j * share * nz;
      S.Vv[0] -= j * (1 - share) * nx;
      S.Vv[1] -= j * (1 - share) * nz;
    }
    const push = -gap / depth;
    p.u[0] += push * share * nx;
    p.u[1] += push * share * nz;
    S.V[0] -= push * (1 - share) * nx;
    S.V[1] -= push * (1 - share) * nz;
  }
}
function sync(time) {
  if (S.t === null || time < S.t || time - S.t > 0.5) {
    S.t = time;
    return;
  }
  const dt = time - S.t;
  if (dt <= 0) return;
  const n = min(40, ceil(dt * 240)),
    h = dt / n;
  for (let k = 0; k < n; k++) substep(h, S.t + (k + 1) * h);
  S.t = time;
}

// ---- Poses -------------------------------------------------------------
const E = new T.Euler(),
  m1 = new T.Matrix4(),
  m2 = new T.Matrix4(),
  m3 = new T.Matrix4(),
  m4 = new T.Matrix4(),
  m5 = new T.Matrix4();
// A pendulum's rotation for a displacement vector [x, z] per unit length.
const tilt = (out, d) => out.makeRotationFromEuler(E.set(-d[1], 0, d[0]));
function about(out, x, y, z, d, twist = 0) {
  tilt(out, d);
  if (twist) out.multiply(m3.makeRotationY(twist));
  out.premultiply(m2.makeTranslation(x, y, z));
  return out.multiply(m2.makeTranslation(-x, -y, -z));
}
const whole = (m) => tilt(m, S.U).multiply(m1.makeRotationY(S.tw));

// ---- Drawings ----------------------------------------------------------
function drawings() {
  // The ampersand, as type is cut: reversed, standing proud of a routed
  // ground, inked black and worn back to the maple on the high spots.
  canvas("duetChimeAmpFace", 240, 300, (c, w, h) => {
    c.fillStyle = "#9a7146";
    c.fillRect(0, 0, w, h);
    const r = variation(4401);
    c.strokeStyle = "rgba(70,45,22,0.35)";
    c.lineWidth = 2;
    for (let k = 0; k < 26; k++) {
      const y = r(0, h);
      c.beginPath();
      c.moveTo(0, y);
      c.bezierCurveTo(
        w * 0.3,
        y + r(-12, 12),
        w * 0.7,
        y + r(-12, 12),
        w,
        y + r(-6, 6),
      );
      c.stroke();
    }
    c.save();
    c.translate(w, 0);
    c.scale(-1, 1);
    c.font = "bold 270px Georgia";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.lineWidth = 14;
    c.strokeStyle = "#d8b27a";
    c.strokeText("&", w / 2, h / 2 + 14);
    c.fillStyle = "#1f1b18";
    c.fillText("&", w / 2, h / 2 + 14);
    c.restore();
    // Wear: the ink rubbed off the edges of the letter.
    c.globalCompositeOperation = "source-atop";
    c.fillStyle = "rgba(205,170,120,0.55)";
    for (let k = 0; k < 140; k++)
      c.fillRect(r(30, w - 30), r(40, h - 30), r(1, 4), r(1, 3));
    c.globalCompositeOperation = "source-over";
  });
  canvas("duetChimeAmpBack", 240, 300, (c, w, h) => {
    c.fillStyle = "#c99d66";
    c.fillRect(0, 0, w, h);
    const r = variation(4402);
    c.strokeStyle = "rgba(110,72,36,0.3)";
    c.lineWidth = 2;
    for (let k = 0; k < 20; k++) {
      const x = r(0, w);
      c.beginPath();
      c.moveTo(x, 0);
      c.bezierCurveTo(
        x + r(-10, 10),
        h * 0.4,
        x + r(-10, 10),
        h * 0.6,
        x + r(-6, 6),
        h,
      );
      c.stroke();
    }
    c.fillStyle = "rgba(60,58,62,0.85)";
    c.textAlign = "center";
    c.font = "italic 30px Georgia";
    c.fillText("the & from", w / 2, 120);
    c.fillText("the wedding job", w / 2, 158);
    c.font = "italic 34px Georgia";
    c.fillText("— K.", w / 2 + 40, 214);
  });
  // Buster's tag, stamped on both sides.
  canvas("duetChimeTagFront", 128, 128, (c, w, h) => {
    c.fillStyle = "#c49a45";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#5a4220";
    c.textAlign = "center";
    c.font = "bold 30px Georgia";
    c.fillText("BUSTER", w / 2, 62);
    c.font = "bold 15px Georgia";
    c.fillText("44 HUDSON 4F", w / 2, 92);
  });
  canvas("duetChimeTagBack", 128, 128, (c, w, h) => {
    c.fillStyle = "#bf9542";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#5a4220";
    c.textAlign = "center";
    c.font = "bold 24px Georgia";
    c.fillText("GOOD", w / 2, 56);
    c.fillText("DOG", w / 2, 88);
  });
  // The lid, from the rail: Zoe's marker on the gold.
  canvas("duetChimeLid", 128, 128, (c, w, h) => {
    c.fillStyle = "#c9a54e";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(30,26,24,0.9)";
    c.textAlign = "center";
    c.font = "italic bold 32px Georgia";
    c.fillText("PLUM", w / 2, 58);
    c.font = "italic 22px Georgia";
    c.fillText("Sept ’26", w / 2, 92);
  });
}

// ---- The pieces, each hanging down -y from its knot, face along +z -------
function knot(str, top) {
  line(0, 0, 0, 0, top, 0, 0.0006, twine);
  ball(0, 0, 0, 0.0028, 0.0022, 0.0028, twine);
  ring(0, top - 0.0025, 0, 0.0024, 0.0006, twine);
}
function spoon({ str, lh, bw, bh, col }) {
  const top = -str;
  knot(str, top);
  ball(0, top - 0.0025, 0.0014, 0.0024, 0.0024, 0.001, 0x2a2826);
  add(
    "twig",
    0,
    top - lh / 2,
    0,
    0.011,
    lh,
    0.0025,
    col,
    "white",
    0,
    0,
    pi,
    "metal",
  );
  ball(0, top - lh - bh / 2 + 0.005, 0, bw, bh, 0.0072, col, "white", "metal");
}
function fork({ str, col }) {
  const top = -str,
    lh = 0.1;
  knot(str, top);
  add(
    "twig",
    0,
    top - lh / 2,
    0,
    0.0105,
    lh,
    0.0024,
    col,
    "white",
    0,
    0,
    pi,
    "metal",
  );
  const y0 = top - lh;
  box(0, y0 - 0.008, 0, 0.021, 0.017, 0.0025, col, "white", 0, 0, 0, "metal");
  for (let i = 0; i < 4; i++) {
    const x = -0.0076 + 0.00507 * i,
      y = y0 - 0.0165;
    if (i === 0) {
      // Bent out, from opening a paint tin.
      add(
        "box",
        x,
        y - 0.016,
        0.004,
        0.0027,
        0.034,
        0.002,
        col,
        "white",
        0.25,
        0,
        0,
        "metal",
      );
    } else if (i === 3) {
      // Curled round a pencil into a little loop.
      box(
        x,
        y - 0.008,
        0,
        0.0027,
        0.016,
        0.002,
        col,
        "white",
        0,
        0,
        0,
        "metal",
      );
      ring(x, y - 0.021, 0.001, 0.005, 0.0013, col, 0, pi / 2, "metal");
    } else
      box(
        x,
        y - 0.017,
        0,
        0.0027,
        0.034,
        0.002,
        col,
        "white",
        0,
        0,
        0,
        "metal",
      );
  }
}
function yale({ str, col }) {
  const top = -str;
  knot(str, top);
  add(
    "pole",
    0,
    top - 0.012,
    0,
    0.024,
    0.0022,
    0.024,
    col,
    "white",
    pi / 2,
    0,
    0,
    "metal",
  );
  ball(0, top - 0.004, 0.0012, 0.003, 0.003, 0.001, 0x2a2826);
  box(
    0.0,
    top - 0.026,
    0,
    0.012,
    0.006,
    0.0026,
    col,
    "white",
    0,
    0,
    0,
    "metal",
  );
  box(
    -0.001,
    top - 0.045,
    0,
    0.0075,
    0.034,
    0.0022,
    col,
    "white",
    0,
    0,
    0,
    "metal",
  );
  const cuts = [0.004, 0.0025, 0.0045, 0.002, 0.0035];
  cuts.forEach((c, k) =>
    box(
      0.0035 + c / 2 - 0.0005,
      top - 0.033 - k * 0.0055,
      0,
      c,
      0.003,
      0.0022,
      col,
      "white",
      0,
      0,
      0,
      "metal",
    ),
  );
}
function skeleton({ str, col }) {
  const top = -str;
  knot(str, top);
  ring(0, top - 0.011, 0, 0.0085, 0.0019, col, 0, 0, "metal");
  line(
    0,
    top - 0.019,
    0,
    0,
    top - 0.078,
    0,
    0.0018,
    col,
    "pole",
    "white",
    "metal",
  );
  box(0, top - 0.024, 0, 0.0055, 0.003, 0.004, col, "white", 0, 0, 0, "metal");
  box(
    0.0048,
    top - 0.07,
    0,
    0.0075,
    0.013,
    0.0024,
    col,
    "white",
    0,
    0,
    0,
    "metal",
  );
  box(0.0068, top - 0.07, 0, 0.0035, 0.004, 0.0026, 0x2a2826);
}
const make = { spoon, fork, yale, skeleton };

// ---- Sound -------------------------------------------------------------
// Tuned by Zoe: the spoons and keys in D, Buster's tag the low D.
const notes = [74, 76, 78, 81, 83, 86, 88, 90];
let rings = 0,
  found = false;
function phrase() {
  rings++;
  if (rings % 5 === 0)
    // Zoe's check that they are still in tune.
    return [
      [74, 0.5],
      [78, 0.5],
      [81, 0.5],
      [86, 1.2],
      [90, 0],
    ];
  const r = variation(9171 + rings * 31),
    out = [];
  let last = -1;
  const n = 6 + Math.floor(r(0, 3));
  for (let k = 0; k < n; k++) {
    let i = Math.floor(r(2, notes.length));
    if (i === last) i = (i + 3) % notes.length;
    last = i;
    out.push([notes[i], k === n - 1 ? 0 : r(0.35, 0.9)]);
  }
  out.splice(Math.floor(r(2, n)), 0, [74, r(0.6, 1)]);
  return out;
}

// ---- Build -------------------------------------------------------------
export function windChime() {
  drawings();
  group(H.x, H.y, H.z, 0, () => {
    // The coat hanger, bent over the rail and out to a hook.
    const wire = 0x9a9c9a,
      r = 0.0012,
      inX = rail.x - rail.half - 0.003,
      outX = rail.x + rail.half + 0.003,
      over = rail.top + 0.003;
    const path = [
      [inX, rail.top - rail.h + 0.004],
      [inX, over],
      [outX, over],
      [outX, rail.top - rail.h - 0.002],
      [outX - 0.012, rail.top - rail.h - 0.009],
    ];
    for (let k = 1; k < path.length; k++)
      line(
        path[k - 1][0],
        path[k - 1][1],
        0,
        path[k][0],
        path[k][1],
        0,
        r,
        wire,
        "pole",
        "white",
        "metal",
      );
    const arm = [
      [outX, over],
      [-0.1, -0.034],
      [-0.045, -0.006],
      [-0.012, 0.01],
      [-0.004, 0.001],
      [0.004, -0.001],
      [0.01, 0.006],
      [0.011, 0.014],
    ];
    for (let k = 1; k < arm.length; k++)
      line(
        arm[k - 1][0],
        arm[k - 1][1],
        0,
        arm[k][0],
        arm[k][1],
        0,
        r,
        wire,
        "pole",
        "white",
        "metal",
      );

    const R = 28;
    // The lid and its cord, swinging from the hook.
    animateParts(
      0,
      0,
      0,
      (m, time) => {
        sync(time);
        whole(m);
        return false;
      },
      () => {
        ring(0, -0.0015, 0, 0.0028, 0.0007, twine, 0, pi / 2);
        line(0, -0.003, 0, 0, lidY + 0.0105, 0, 0.0007, twine);
        ball(0, lidY + 0.0105, 0, 0.004, 0.003, 0.004, twine);
        add(
          "pole",
          0,
          lidY + 0.0045,
          0,
          0.076,
          0.009,
          0.076,
          gold,
          "white",
          0,
          0,
          0,
          "metal",
        );
        plane(
          0,
          lidY + 0.0091,
          0,
          0.052,
          0.052,
          0xffffff,
          "duetChimeLid",
          0,
          -pi / 2,
        );
        ring(0, lidY + 0.0045, 0, 0.0385, 0.0012, 0xb08e3c, pi / 2, 0, "metal");
      },
      R,
    );
    // The six pieces.
    for (const p of pieces) {
      animateParts(
        0,
        0,
        0,
        (m, time) => {
          sync(time);
          whole(m);
          return (m.multiply(about(m4, p.sx, lidY, p.sz, p.u)), false);
        },
        () => group(p.sx, lidY, p.sz, pi / 2 - p.a, () => make[p.kind](p)),
        R,
      );
    }
    // The glass clapper, the type sail and the tag below it.
    const column = (m) => {
      whole(m);
      return m.multiply(about(m4, 0, lidY, 0, S.V, S.tc));
    };
    animateParts(
      0,
      0,
      0,
      (m, time) => {
        sync(time);
        column(m);
        return false;
      },
      () => {
        line(0, lidY, 0, 0, -0.307, 0, 0.0006, twine);
        ball(0, lidY, 0, 0.003, 0.0024, 0.003, twine);
        add("pole", 0, clapY, 0, 2 * clapR, 0.007, 2 * clapR, 0x9cc1a6);
        ball(0, clapY + 0.0045, 0, 0.0034, 0.0026, 0.0034, twine);
        ball(0, clapY - 0.0045, 0, 0.0034, 0.0026, 0.0034, twine);
        // The block of wood type: a type-high slab of end-grain maple.
        const by = -0.2725;
        ring(0, -0.2315, 0, 0.003, 0.0008, worn, 0, 0, "metal");
        box(0, by, 0, 0.06, 0.075, 0.0233, 0xbf9262);
        plane(0, by, 0.01175, 0.058, 0.073, 0xffffff, "duetChimeAmpFace");
        plane(0, by, -0.01175, 0.058, 0.073, 0xffffff, "duetChimeAmpBack", pi);
        ring(0, -0.3125, 0, 0.0028, 0.0008, worn, 0, 0, "metal");
      },
      R,
    );
    const tagAt = -0.316;
    animateParts(
      0,
      0,
      0,
      (m, time) => {
        sync(time);
        column(m);
        return (m.multiply(about(m5, 0, tagAt, 0, S.W)), false);
      },
      () => {
        ring(0, tagAt - 0.0005, 0, 0.0042, 0.0007, steel, 0, pi / 2, "metal");
        add(
          "pole",
          0,
          tagAt - 0.0165,
          0,
          0.025,
          0.0015,
          0.025,
          brass,
          "white",
          pi / 2,
          0,
          0,
          "metal",
        );
        plane(
          0,
          tagAt - 0.0165,
          0.0009,
          0.0172,
          0.0172,
          0xffffff,
          "duetChimeTagFront",
        );
        plane(
          0,
          tagAt - 0.0165,
          -0.0009,
          0.0172,
          0.0172,
          0xffffff,
          "duetChimeTagBack",
          pi,
        );
      },
      R,
    );

    // Walk the rail to it and give the glass a push.
    touch(0, lidY, 0, 0.07, 0.45, "Ring the chime", (audio) => {
      const r = variation(311 + rings * 17),
        a = r(0, 2 * pi);
      S.Vv[0] += 1.9 * cos(a);
      S.Vv[1] += 1.9 * sin(a);
      S.Uv[0] += 0.25 * cos(a);
      S.Uv[1] += 0.25 * sin(a);
      S.tcv += r(-3, 3);
      for (const p of pieces) {
        p.v[0] += r(-0.4, 0.4);
        p.v[1] += r(-0.4, 0.4);
      }
      audio?.toy?.("comb", phrase(), 0.22);
      if (!found) {
        found = true;
        worked.listen?.("egg", {
          id: "wind-chime",
          name: "Spoons and an ampersand",
          line: "Rang the chime on the fire escape at 44: Zoe’s tuned spoons, Ken’s wooden ampersand and Buster’s tag.",
        });
      }
    });
  });
}
