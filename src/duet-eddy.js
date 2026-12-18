// The dance in the doorway. The lobby of 45 Hudson is open to the street
// with its door hooked back, and the wind that comes down the block turns
// in its mouth like water behind a rock. Whatever the street lets go of
// ends up here for a while: today a thin white deli bag, THANK YOU printed
// on it five times over, and a handful of leaves. In a lull they lie on the
// floor tiles together. When a gust comes the bag fills, lifts and goes
// round and round with the leaves circling under it, sinks, collapses,
// and fills again.
// The bag doesn't want to be caught, the first time. The second time it
// lets you, and you fold it into a neat little triangle, the way people
// who save bags do, and set it down by the wall. Touch it again to let it
// go back to dancing.
import * as T from "three";
import { add, canvas, shapes, animateParts, pi } from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

const { sin, cos, min, max, abs, atan2 } = Math;

// 45 Hudson stands in group(15.35, 0, 12, -π/2): world x = 15.35 - local z,
// world z = 12 + local x. Its lobby (landings.js lobby(1)) opens between the
// front posts at local x 3.48 and 4.46. Inside, the plaster wall is at local
// x 3.48 (world z 15.48, face 15.544) and the door leaf, swung in and hooked
// back, lies along local x 4.434 (world z 16.434, face 16.408) from the
// threshold to 0.93 m in (world x 15.37..16.28). The floor top is at 0.004.
// The eddy turns in that pocket and spills a little onto the flags.
const C = { x: 15.72, z: 15.97 }; // the eye of the eddy
const floor = 0.005;
// Where the folded bag is set down: on the floor against the plaster wall,
// just inside the mouth.
const shelf = { x: 15.58, z: 15.64 };

// The street's gusts, on the same clock and shape as the washing line's.
function gust(t) {
  const s = sin((2 * pi * t) / 23 + 0.6 * sin((2 * pi * t) / 61));
  return max(0, s) ** 2;
}
// How hard the air turns in the doorway: never quite still.
const strength = (t) =>
  min(1, 0.22 + 0.7 * gust(t) + 0.12 * (0.5 + 0.5 * sin(0.29 * t + 1.1)));

const smooth = (s) => (s <= 0 ? 0 : s >= 1 ? 1 : s * s * (3 - 2 * s));

// ---- The bag ----------------------------------------------------------------
// Thin white film, a few soft creases, red THANK YOU stacked on each face.
function skin() {
  canvas("duetEddyBag", 512, 256, (c, w, h) => {
    c.fillStyle = "#f4f3ee";
    c.fillRect(0, 0, w, h);
    const r = variation(4511);
    // Creases: faint light and shade strokes all over.
    for (let i = 0; i < 70; i++) {
      const x = r(0, w),
        y = r(0, h),
        a = r(-0.6, 0.6) + (r() < 0.5 ? 0 : pi / 2),
        l = r(14, 60);
      c.strokeStyle =
        r() < 0.5 ? "rgba(170,168,160,0.35)" : "rgba(255,255,255,0.7)";
      c.lineWidth = r(0.8, 2.2);
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + cos(a) * l, y + sin(a) * l);
      c.stroke();
    }
    // The print, once on each face (u 0.25 and 0.75 of the way round). The
    // lathe's v runs up the bag, so canvas top is the bag's top.
    for (const u of [0.25, 0.75]) {
      const cx = u * w;
      c.save();
      c.translate(cx, 0);
      c.fillStyle = "#c42b2b";
      c.textAlign = "center";
      c.font = "bold 22px Georgia, serif";
      for (let k = 0; k < 5; k++) {
        c.globalAlpha = 0.95 - k * 0.06;
        c.fillText("THANK YOU", 0, 62 + k * 23);
      }
      c.globalAlpha = 1;
      // A smiling face under the stack and the parting wish.
      c.strokeStyle = "#c42b2b";
      c.lineWidth = 3;
      c.beginPath();
      c.arc(0, 200, 14, 0, 2 * pi);
      c.stroke();
      c.beginPath();
      c.arc(0, 202, 8, 0.15 * pi, 0.85 * pi);
      c.stroke();
      c.fillStyle = "#c42b2b";
      for (const dx of [-5, 5]) c.fillRect(dx - 1.5, 194, 3, 4);
      c.font = "italic 13px Georgia, serif";
      c.fillText("have a nice day", 0, 232);
      c.restore();
    }
  });
}

// The body: a lathe, flattened front to back like a pillow of air, open at
// the top. Centred on its own middle so it turns about it.
const BH = 0.3; // height, bottom to the mouth
function bagShapes() {
  if (shapes.duetEddyBag) return;
  const prof = [
    [0.0, 0.0],
    [0.07, 0.004],
    [0.115, 0.03],
    [0.135, 0.09],
    [0.14, 0.17],
    [0.13, 0.24],
    [0.112, 0.285],
    [0.106, 0.3],
  ].map(([r, y]) => new T.Vector2(r, y - BH / 2));
  const g = new T.LatheGeometry(prof, 20);
  g.scale(1, 1, 0.62);
  // Ruffle the film: a little in and out, fixed, so it never looks turned.
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i);
    const a = atan2(z, x);
    const k =
      1 + 0.045 * sin(7 * a + 11 * y) + 0.03 * sin(13 * a - 17 * y + 1.3);
    pos.setXYZ(i, x * k, y, z * k);
  }
  g.computeVertexNormals();
  shapes.duetEddyBag = g;
  // A handle: half a ring standing on the mouth, across the gusset.
  const hnd = new T.TorusGeometry(0.042, 0.005, 5, 14, pi);
  hnd.rotateY(pi / 2);
  shapes.duetEddyHandle = hnd;
  // The folded triangle: a flat wedge a few millimetres thick.
  const tri = new T.Shape();
  tri.moveTo(-0.06, -0.035);
  tri.lineTo(0.06, -0.035);
  tri.lineTo(0, 0.069);
  tri.closePath();
  const f = new T.ExtrudeGeometry(tri, {
    depth: 0.006,
    bevelEnabled: true,
    bevelSize: 0.002,
    bevelThickness: 0.0015,
    bevelSegments: 1,
  });
  f.rotateX(-pi / 2);
  shapes.duetEddyFold = f;
  // A leaf: a lobed oak-ish outline, stem at the origin.
  const s = new T.Shape();
  const lobes = [
    [0, 0],
    [0.006, 0.008],
    [0.014, 0.012],
    [0.01, 0.02],
    [0.017, 0.028],
    [0.011, 0.036],
    [0.015, 0.045],
    [0.006, 0.05],
    [0, 0.058],
  ];
  s.moveTo(0, 0);
  for (const [x, y] of lobes.slice(1)) s.lineTo(x, y);
  for (const [x, y] of lobes.slice(1, -1).reverse()) s.lineTo(-x, y);
  s.lineTo(0, 0);
  shapes.duetEddyLeaf = new T.ShapeGeometry(s);
}

export function eddy() {
  skin();
  bagShapes();
  const r = variation(2026);

  // One simulation for everything, stepped once per clock tick.
  const sim = {
    t: null,
    th: 0, // the bag's way round the eddy
    h: 0.12, // height of its middle
    puff: 0.3,
    lean: 0,
    spin: 0,
    state: "free", // free, dodging, folding, folded, releasing
    at: 0, // when the state began
    dodged: false,
    caught: false,
    bx: C.x,
    bz: C.z,
    by: 0.1,
  };
  const leaves = Array.from({ length: 7 }, (_, i) => ({
    ph: (i / 7) * 2 * pi + r(-0.3, 0.3),
    rad: r(0.1, 0.3),
    speed: r(0.8, 1.3),
    lift: r(0.15, 0.55),
    h: floor,
    th: 0,
    flip: r(0, 2 * pi),
    flipRate: r(3, 7),
    rest: [C.x + r(-0.25, 0.25), C.z + r(-0.3, 0.25)],
    ry: r(0, 2 * pi),
    col: [0xb5651d, 0xc98a2e, 0x8a4b1f, 0xa33b22, 0xd9a440, 0x7b5a2a, 0xb8782a][
      i
    ],
  }));

  function step(t) {
    if (sim.t === t) return;
    const dt = sim.t === null ? 0 : min(0.1, max(0, t - sim.t));
    sim.t = t;
    const E = strength(t);
    // The way round goes faster in a gust.
    let w = 0.9 + 1.9 * E;
    if (sim.state === "dodging") {
      // Away from the hand: a quick skip round and a jump up.
      const k = (t - sim.at) / 1.4;
      w += 6 * (1 - k) * (k < 1 ? 1 : 0);
      if (k >= 1) sim.state = "free";
    }
    sim.th += w * dt;
    // Rise in a gust, sink in a lull, with a slow breathing of its own.
    const want =
      sim.state === "dodging"
        ? 0.75
        : 0.03 + E * E * (0.55 + 0.35 * sin(0.37 * t));
    sim.h += (want - sim.h) * min(1, dt * (want > sim.h ? 1.6 : 0.7));
    // It fills with moving air and goes slack when the air stops.
    const fill = min(1, 0.15 + 1.1 * E + (sim.state === "dodging" ? 0.5 : 0));
    sim.puff += (fill - sim.puff) * min(1, dt * 2.2);
    // Slack and low, it falls over on its side.
    const over = smooth((0.45 - sim.puff) / 0.3) * smooth((0.2 - sim.h) / 0.15);
    sim.lean += (over - sim.lean) * min(1, dt * 1.5);
    sim.spin += (0.6 + 2.2 * E) * dt;
    for (const l of leaves) {
      l.th += (0.8 + 2.4 * E) * l.speed * dt;
      const lw =
        E > 0.45
          ? smooth((E - 0.45) / 0.3) *
            l.lift *
            (0.6 + 0.4 * sin(1.3 * t + l.ph))
          : 0;
      l.h += (floor + lw - l.h) * min(1, dt * (lw > l.h ? 2 : 0.9));
      l.flip += l.flipRate * (l.h - floor) * 4 * dt;
    }
  }

  // Where the bag is on its loop.
  function orbit(t) {
    const pre = 0.21 * t; // the loop itself turns slowly
    const a = 0.24,
      b = 0.2;
    const ox = a * cos(sim.th),
      oz = b * sin(sim.th);
    return [
      C.x + ox * cos(pre) - oz * sin(pre),
      C.z + ox * sin(pre) + oz * cos(pre),
    ];
  }

  const p = new T.Vector3(),
    q = new T.Quaternion(),
    sc = new T.Vector3(),
    e = new T.Euler(0, 0, 0, "YXZ");

  // The free bag and its two handles share one rig about its own middle.
  animateParts(
    C.x,
    0,
    C.z,
    (m, t) => {
      step(t);
      let [x, z] = orbit(t);
      let s = 1;
      let puff = sim.puff,
        lean = sim.lean,
        y;
      if (sim.state === "folding" || sim.state === "folded") {
        // Down to the wall, squeezed flat and smaller, then gone.
        const k = sim.state === "folded" ? 1 : smooth((t - sim.at) / 1.6);
        x += (shelf.x - x) * k;
        z += (shelf.z - z) * k;
        puff *= 1 - k;
        lean += (1 - lean) * k;
        s = 1 - k;
        if (sim.state === "folding" && t - sim.at >= 1.6) sim.state = "folded";
      } else if (sim.state === "releasing") {
        // Shaken out of its folds by the wall, then off into the loop.
        const k = smooth((t - sim.at) / 2);
        x = shelf.x + (x - shelf.x) * k;
        z = shelf.z + (z - shelf.z) * k;
        s = smooth((t - sim.at) / 0.5);
        if (t - sim.at >= 2) sim.state = "free";
      }
      const sy = 0.5 + 0.5 * puff,
        sxz = 0.62 + 0.38 * puff;
      // Upright the middle stands half a bag up; on its side, half a depth.
      const stand = (BH / 2) * sy * (1 - lean) + 0.045 * sxz * lean;
      y = floor + stand + max(0, sim.h - 0.03) * (1 - lean);
      // Face along the way it's going, with a sway that grows with the wind.
      const yaw = -sim.th - 0.21 * t + pi / 2 + 0.4 * sin(sim.spin);
      const tilt = 0.25 * sin(1.7 * t + 0.4) * puff;
      e.set(tilt + lean * 1.45, yaw, 0.2 * sin(2.3 * t) * puff, "YXZ");
      q.setFromEuler(e);
      p.set(x - C.x, y, z - C.z);
      sc.set(sxz * s + 1e-4, sy * s + 1e-4, sxz * s * (1 - 0.35 * lean) + 1e-4);
      m.compose(p, q, sc);
      sim.bx = x;
      sim.by = y;
      sim.bz = z;
      return false;
    },
    () => {
      add("duetEddyBag", C.x, 0, C.z, 1, 1, 1, 0xffffff, "duetEddyBag");
      for (const side of [-1, 1])
        add(
          "duetEddyHandle",
          C.x + side * 0.072,
          BH / 2 - 0.004,
          C.z,
          1,
          1,
          1,
          0xf1f0ea,
          "white",
          0,
          0,
          side * 0.12,
        );
    },
    25,
  );

  // The folded triangle by the wall.
  animateParts(
    shelf.x,
    floor,
    shelf.z,
    (m, t) => {
      step(t);
      let k = 0;
      if (sim.state === "folding") k = smooth((t - sim.at - 1.1) / 0.6);
      else if (sim.state === "folded") k = 1;
      else if (sim.state === "releasing") k = 1 - smooth((t - sim.at) / 0.4);
      p.set(0, 0, 0);
      q.identity();
      sc.setScalar(k + 1e-4);
      m.compose(p, q, sc);
      return false;
    },
    () => {
      add(
        "duetEddyFold",
        shelf.x,
        floor,
        shelf.z,
        1,
        1,
        1,
        0xf2f1ec,
        "duetEddyBag",
        0,
        0.35,
        0,
      );
    },
    25,
  );

  // The leaves going round under it, or lying where the last lull left
  // them.
  leaves.forEach((l, i) => {
    animateParts(
      C.x,
      0,
      C.z,
      (m, t) => {
        step(t);
        const air = smooth((l.h - floor) / 0.05);
        // In the air they ride the eddy; on the floor they creep toward
        // where they'll lie.
        const a = l.th + l.ph;
        const ox = C.x + l.rad * cos(a),
          oz = C.z + l.rad * 0.85 * sin(a);
        const x = l.rest[0] + (ox - l.rest[0]) * max(air, 0.25),
          z = l.rest[1] + (oz - l.rest[1]) * max(air, 0.25);
        e.set(
          -pi / 2 + air * (0.9 * sin(l.flip) + 0.3),
          l.ry + a * air,
          air * 0.6 * cos(l.flip * 0.7),
          "YXZ",
        );
        q.setFromEuler(e);
        p.set(x - C.x, l.h + 0.001, z - C.z);
        sc.setScalar(1);
        m.compose(p, q, sc);
        return false;
      },
      () => {
        add("duetEddyLeaf", C.x, 0, C.z, 1, 1, 1, l.col, "white");
      },
      25,
    );
  });

  // The hand: it follows the bag about, then the folded triangle.
  const hand = touch(
    C.x,
    0.15,
    C.z,
    0.16,
    2.3,
    () => (sim.state === "folded" ? "Let the bag go" : "Catch the bag"),
    (audio) => {
      const t = sim.t ?? 0;
      if (sim.state === "folded") {
        sim.state = "releasing";
        sim.at = t;
        sim.dodged = false;
        audio?.toy?.("wind");
        return;
      }
      if (!sim.dodged) {
        sim.dodged = true;
        sim.state = "dodging";
        sim.at = t;
        audio?.toy?.("wind");
        return;
      }
      sim.state = "folding";
      sim.at = t;
      audio?.toy?.("comb", [
        [79, 0.25],
        [74, 0.3],
        [72, 0.5],
      ]);
      if (!sim.caught) {
        sim.caught = true;
        worked.listen?.("egg", {
          id: "eddy",
          name: "The dance in the doorway",
          line: "The wind turns in the lobby of 45 Hudson, and a thin THANK YOU bag goes round and round in it with the leaves. It got away the first time. The second time you caught it, folded it into a little triangle, and set it down by the wall.",
        });
      }
    },
    () => sim.state === "free" || sim.state === "folded",
  );
  // Keep the hand on the bag.
  animateParts(
    C.x,
    0,
    C.z,
    () => {
      if (sim.state === "folded") hand?.at.set(shelf.x, floor + 0.01, shelf.z);
      else hand?.at.set(sim.bx, sim.by, sim.bz);
      return false;
    },
    () => {},
    25,
  );
}
