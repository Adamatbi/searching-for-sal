// Lou Park's frog umbrella. Somebody found it on the sidewalk after the
// rain and did the decent thing: hung it by its crook on the edge of the
// pay station's rain hood, at eye height, where whoever lost it would walk
// past. A child's umbrella, dark green (Lou's colour; Lou picked the green
// of the delivery door for Mrs Park's shelf), furled and strapped, a
// yellow plastic crook. The frog's two eyes are sewn into the crown, so
// hanging tip down the frog is upside down and looks up at you. On a tag
// tied to the crook, in a grown-up's careful capitals: LOU PARK, 45 Hudson 3F.
// Poke it and the strap's snap gives and the furl puffs out like a frog's
// throat, then settles.
import * as T from "three";
import {
  add,
  ball,
  line,
  plane,
  ring,
  pole,
  group,
  canvas,
  shapes,
  animateParts,
  pi,
} from "./render.js";
import { write } from "./handwriting.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

const { sin, cos, exp, min, max, atan2, hypot } = Math;

// The furled canopy, laid out along +y from just above the ferrule. Eight
// soft pleats wound a little round the shaft and pinched in at the strap.
const y0 = 0.022,
  y1 = 0.435,
  strapAt = 0.25;
function furl() {
  if (shapes.duetUmbrellaFurl) return;
  const profile = [
    [0.004, 0.022],
    [0.012, 0.04],
    [0.019, 0.07],
    [0.024, 0.1],
    [0.028, 0.14],
    [0.031, 0.18],
    [0.032, 0.22],
    [0.032, 0.26],
    [0.03, 0.3],
    [0.026, 0.34],
    [0.021, 0.37],
    [0.014, 0.4],
    [0.009, 0.42],
    [0.006, 0.435],
  ];
  // The seam at the back (-z), so the face at +z is one smooth piece.
  const g = new T.LatheGeometry(
    profile.map(([r, y]) => new T.Vector2(r, y)),
    48,
    pi,
    2 * pi,
  );
  const p = g.attributes.position,
    uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      r = hypot(x, z);
    if (r < 1e-6) continue;
    const v = (y - y0) / (y1 - y0),
      a = atan2(x, z);
    const pleat = 1 + 0.075 * cos(8 * (a + 1.1 * v)),
      pinch = 1 - 0.13 * exp(-(((y - strapAt) / 0.018) ** 2)),
      k = pleat * pinch;
    p.setX(i, x * k);
    p.setZ(i, z * k);
    uv.setY(i, v);
  }
  g.computeVertexNormals();
  shapes.duetUmbrellaFurl = g;
}

function paint() {
  // Around the furl, u = 0.5 is the front (+z). The canvas bottom is the
  // ferrule end, which hangs lowest, so the frog's smile is drawn the way
  // you see it from the sidewalk: upside down.
  canvas("duetFrogCloth", 256, 512, (c, w, h) => {
    c.fillStyle = "#2f5d34";
    c.fillRect(0, 0, w, h);
    // A lighter belly down the front, and the folds a shade darker between.
    const belly = c.createLinearGradient(w * 0.3, 0, w * 0.7, 0);
    belly.addColorStop(0, "rgba(110,160,90,0)");
    belly.addColorStop(0.5, "rgba(120,170,95,0.35)");
    belly.addColorStop(1, "rgba(110,160,90,0)");
    c.fillStyle = belly;
    c.fillRect(0, h * 0.62, w, h * 0.38);
    const r = variation(8807);
    for (let k = 0; k < 9; k++) {
      c.fillStyle = "rgba(30,60,30,0.35)";
      c.beginPath();
      c.arc(r() * w, h * (0.35 + 0.5 * r()), 3 + r() * 5, 0, 2 * pi);
      c.fill();
    }
    // The mouth sits just above the eyes on the hanging umbrella.
    const my = h * (1 - (0.108 - y0) / (y1 - y0));
    c.strokeStyle = "#1b2a1a";
    c.lineWidth = 4;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(w * 0.42, my + 2);
    c.quadraticCurveTo(w * 0.5, my - 14, w * 0.58, my + 2);
    c.stroke();
    // Two pink cheeks either side of it.
    c.fillStyle = "#e48a98";
    for (const x of [0.385, 0.615]) {
      c.beginPath();
      c.ellipse(w * x, my - 4, 7, 9, 0, 0, 2 * pi);
      c.fill();
    }
  });
  // The name tag: a buff card tied on with string, the reinforced hole at
  // its top.
  canvas("duetUmbrellaTag", 192, 128, (c, w, h) => {
    c.fillStyle = "#f1e6c8";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#b9a77e";
    c.lineWidth = 3;
    c.strokeRect(1.5, 1.5, w - 3, h - 3);
    c.fillStyle = "#d8c79c";
    c.beginPath();
    c.arc(w / 2, 14, 9, 0, 2 * pi);
    c.fill();
    c.fillStyle = "#5b5141";
    c.beginPath();
    c.arc(w / 2, 14, 4, 0, 2 * pi);
    c.fill();
    write(c, "LOU PARK", w / 2, 62, {
      who: "sun",
      px: 30,
      tool: "felt",
      color: "#22305e",
      align: "center",
    });
    write(c, "45 Hudson 3F", w / 2, 102, {
      who: "sun",
      px: 22,
      tool: "felt",
      color: "#22305e",
      align: "center",
    });
  });
}

// The umbrella in its own frame: the axis up +y from the ferrule tip at
// the origin, the crook curling over towards -x, the frog's face to +z.
const crookY = 0.56,
  crookR = 0.028,
  tube = 0.0065;
const green = 0x2f5d34,
  yellow = 0xf2c230,
  mode = "porcelain";

function canopy() {
  add(
    "duetUmbrellaFurl",
    0,
    0,
    0,
    1,
    1,
    1,
    0xffffff,
    "duetFrogCloth",
    0,
    0,
    0,
    mode,
  );
  // The strap, and the snap on its tab at the front.
  ring(0, strapAt, 0, 0.0285, 0.0032, 0x23452a, pi / 2, 0, mode);
  add(
    "box",
    0.012,
    strapAt,
    0.0285,
    0.024,
    0.009,
    0.004,
    0x23452a,
    "white",
    0,
    0.35,
    0,
    mode,
  );
  ball(0.019, strapAt, 0.031, 0.007, 0.007, 0.004, 0xc9c3b2, "white", "metal");
  // The eyes, bunched in the folds near the tip, looking up at whoever
  // looks at them.
  for (const x of [-0.0125, 0.0125]) {
    ball(x, 0.068, 0.017, 0.021, 0.02, 0.018, 0x4f8a45, "white", mode);
    ball(x, 0.068, 0.023, 0.016, 0.016, 0.012, 0xf6f3ea, "white", mode);
    ball(x * 0.92, 0.071, 0.0285, 0.007, 0.008, 0.004, 0x111111, "white", mode);
    ball(
      x * 0.92 - 0.001,
      0.0728,
      0.0305,
      0.0022,
      0.0022,
      0.001,
      0xffffff,
      "white",
      mode,
    );
  }
}

function handle() {
  // The ferrule: a rounded plastic tip.
  pole(0, 0.012, 0, 0.0038, 0.022, green, "white", mode);
  ball(0, 0.001, 0, 0.0076, 0.006, 0.0076, green, "white", mode);
  // Top notch, the bare shaft and the yellow grip.
  pole(0, y1 + 0.004, 0, 0.0068, 0.012, green, "white", mode);
  pole(0, 0.455, 0, 0.0042, 0.03, 0x9ba1a4, "white", "metal");
  pole(0, (0.47 + crookY) / 2, 0, 0.0085, crookY - 0.47, yellow, "white", mode);
  ball(0, 0.47, 0, 0.017, 0.006, 0.017, yellow, "white", mode);
  // The crook: a half turn over the top, then a short flat tail.
  const n = 12;
  let px = 0,
    py = crookY;
  for (let k = 1; k <= n; k++) {
    const a = (pi * k) / n,
      x = -crookR + crookR * cos(a),
      y = crookY + crookR * sin(a);
    const r = tube + (0.0085 - tube) * max(0, 1 - k / 3);
    line(px, py, 0, x, y, 0, r, yellow, "pole", "white", mode);
    ball(x, y, 0, 2 * r, 2 * r, 2 * r, yellow, "white", mode);
    px = x;
    py = y;
  }
  line(px, py, 0, px - 0.008, py, 0, tube, yellow, "pole", "white", mode);
  ball(px - 0.008, py, 0, 2 * tube, 2 * tube, 2 * tube, yellow, "white", mode);
  // The tag on its string, from the bend of the crook down beside the grip.
  const tx = 0.004,
    ty = 0.505,
    tz = 0.0125;
  line(0.006, crookY + 0.018, 0.004, tx, ty + 0.012, tz, 0.0006, 0xd8d2c0);
  plane(
    tx,
    ty,
    tz,
    0.042,
    0.028,
    0xffffff,
    "duetUmbrellaTag",
    0,
    0.06,
    -0.08,
    "label",
  );
}

export function umbrella() {
  furl();
  paint();
  const r = variation(4511);
  const phase = r() * 10,
    phase2 = r() * 10;
  const state = { at: null, now: 0, seen: false };
  // The pay station on the Hudson Street curb, nearest Perry. In its frame
  // the rain hood is 0.498 m wide and tilts down to the front (+z); the
  // umbrella hangs off its +x edge, which faces up the block.
  group(1.015, 0, -13.524, -pi / 2, () => {
    const z = 0.06,
      edge = 0.249,
      // The hood's top surface at this depth.
      top = 1.845 + 0.018 * cos(0.205) - (z + 0.008) * sin(0.205),
      axis = 0.262,
      lift = top + tube - crookY;
    const S = new T.Matrix4(),
      A = new T.Matrix4().makeTranslation(axis - edge, 0, 0),
      Ai = new T.Matrix4().makeTranslation(edge - axis, 0, 0),
      e = new T.Euler(0, 0, 0, "YXZ");
    // It rests leaning on the machine's side. The wind off the river lifts
    // it away a little and lets it fall back; a poke swings it out further.
    function sway(m, time) {
      state.now = time;
      const t = time + phase;
      let out =
          0.006 * (1 + sin(0.9 * t)) + 0.004 * (1 + sin(2.3 * t + phase2)),
        rock = 0.012 * sin(0.7 * t + 0.4) + 0.004 * sin(1.9 * t);
      const s = state.at === null ? -1 : time - state.at;
      if (s >= 0 && s < 6) {
        out += 0.05 * exp(-1.3 * s) * (1 - cos(4.6 * s));
        rock += 0.02 * exp(-1.6 * s) * sin(5.3 * s);
      }
      e.set(rock, 0, out);
      m.makeRotationFromEuler(e);
      return s;
    }
    function puff(s) {
      if (s < 0 || s > 6) return 1;
      if (s < 0.16) {
        const k = s / 0.16;
        return 1 + 0.3 * k * k * (3 - 2 * k);
      }
      return 1 + 0.3 * exp(-2.6 * (s - 0.16)) * cos((s - 0.16) * 11);
    }
    // Pivot on the corner of the hood where the crook bears.
    animateParts(
      edge,
      top,
      z,
      (m, time) => {
        const s = sway(m, time);
        const k = puff(s);
        S.makeScale(k, 1, k);
        m.multiply(A).multiply(S).multiply(Ai);
        if (s > 6) state.at = null;
        return false;
      },
      () => group(axis, lift, z, 0, canopy),
      8,
    );
    animateParts(
      edge,
      top,
      z,
      (m, time) => {
        sway(m, time);
        return false;
      },
      () => group(axis, lift, z, 0, handle),
      8,
    );
    touch(
      axis,
      lift + 0.2,
      z,
      0.06,
      0.6,
      () => "Poke the frog umbrella",
      (audio) => {
        state.at = state.now;
        audio?.toy?.("pop");
        if (!state.seen) {
          state.seen = true;
          worked.listen?.("egg", {
            id: "frog-umbrella",
            name: "Frog, upside down",
            line: "Poked Lou Park’s frog umbrella, hung up on the pay station on Hudson by whoever found it.",
          });
        }
      },
      () => state.at === null || state.now - state.at > 1.2,
    );
  });
}
