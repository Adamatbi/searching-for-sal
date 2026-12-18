// Celeste's spider plant. It came up the stairs at 48 years ago as a baby
// in a coffee can, a runner off the one Dot kept on her radiator, and it is
// now the size of a tutu. Every May it goes out on an iron bracket screwed
// into the pier beside the left-hand dormer of the top floor, and every year
// it stays out a little later than it should: two days before Halloween it
// is still out there, hanging in a jute macramé cradle, its striped leaves
// spilling over the pot and a dozen pale runners trailing down the face of
// the building, some of them two metres long, down past the eave and the
// slates to the head of Ari and Luis's window. Each runner carries its
// babies, little rosettes with their roots already out, one at the end and
// more on the way down, and a few have tiny white star flowers. They sway
// in the wind off the river.
// Inside, on the window stool, Celeste has potted three of the babies in
// yogurt cups for the girls who come up for fittings. One of them has a
// card on a pearl-headed pin, written in pencil on the back of one of her
// measurement cards: FREE BABIES, take one home.
import * as T from "three";
import {
  add,
  line,
  plane,
  ball,
  pole,
  ring,
  box,
  group,
  canvas,
  shapes,
  animateParts,
  pi,
} from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { hand } from "./handwriting.js";
import { variation } from "./street-trees.js";

const { sin, cos, min, max, sqrt } = Math;

// 48 Hudson (A. SCHULTE) is the west building centred on z = -8 (block.js:
// group(-4, 0, 2 - 10 i, pi / 2), i = 1). Its top floor is an attic behind
// a mansard (floors[3] = 10.4) lit by two dormers at local x -2.828 and
// 2.971 (addresses.js). We work in the frame of the left one as seen from
// the street, origin on the floor line at the face of the wall, x along the
// facade (to the right from the street), z out toward the pavement:
//   world = (-4 + z, 10.4 + y, -5.172 - x).
// The window glass is at z = 0, from y 0.441 to 2.52. Outside, the sill and
// its drip lip reach z 0.373 at y 0.43, and the mansard's eave band runs at
// y 0.76 to 0.93 out to z 0.383. Inside, the stool is at y 0.461 from
// z -0.36 to -0.10 (sashes.js). The dormer's left pier carries a cream strip
// at x -0.768 whose face is at z 0.263 (facades.js, pitched).
const pier = { x: -0.768, z: 0.263 };
const crown = { x: -0.768, y: 1.62, z: 0.6 };

const iron = 0x2a2927,
  jute = 0xd9c79c,
  terracotta = 0xb5683f,
  soil = 0x3a2a1e,
  stem = 0xbccb8a,
  root = 0xdccfae;

// ---- Shapes -------------------------------------------------------------
// A leaf one unit long, rooted at the origin, rising along +z at 'elev'
// radians and bending over by 'elev + droop' by the tip, folded along its
// midrib with the edges turned up. Both faces are built, so it reads from
// below as well as above.
function leafShape(key, elev, droop, curl) {
  if (shapes[key]) return;
  const N = 12,
    rows = [];
  let y = 0,
    z = 0;
  for (let i = 0; i <= N; i++) {
    const s = i / N,
      th = elev - (elev + droop) * s ** 1.4;
    if (i) {
      const tm = elev - (elev + droop) * ((i - 0.5) / N) ** 1.4;
      z += cos(tm) / N;
      y += sin(tm) / N;
    }
    const x = curl * s * s,
      w = 0.052 * (s < 0.1 ? 0.5 + 5 * s : 1) * max(0, 1 - s * s) ** 0.8,
      lift = 0.22 * w,
      ny = cos(th),
      nz = -sin(th);
    rows.push([
      [x - w / 2, y + ny * lift, z + nz * lift],
      [x, y, z],
      [x + w / 2, y + ny * lift, z + nz * lift],
      s,
    ]);
  }
  const pos = [],
    uv = [],
    idx = [];
  for (const back of [false, true]) {
    const base = pos.length / 3;
    for (const [L, M, R, s] of rows) {
      pos.push(...L, ...M, ...R);
      uv.push(0, s, 0.5, s, 1, s);
    }
    for (let i = 0; i < N; i++) {
      const a = base + i * 3,
        b = a + 3;
      const tris = [
        [a, b, a + 1],
        [a + 1, b, b + 1],
        [a + 1, b + 1, a + 2],
        [a + 2, b + 1, b + 2],
      ];
      for (const [p, q, r] of tris)
        back ? idx.push(p, r, q) : idx.push(p, q, r);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  shapes[key] = g;
}
const leafKinds = [
  ["duetSpiderLeaf0", 1.0, 2.0, 0.05],
  ["duetSpiderLeaf1", 0.75, 1.6, -0.04],
  ["duetSpiderLeaf2", 1.2, 2.6, 0.02],
  ["duetSpiderLeaf3", 0.5, 1.3, 0.08],
];

function prepare() {
  for (const k of leafKinds) leafShape(...k);
  // A flowerpot, wide at the rim.
  shapes.duetSpiderPot ??= new T.CylinderGeometry(0.5, 0.36, 1, 18);
  // Green margins and a cream stripe down the middle; the older leaves have
  // the brown tips every spider plant gets.
  const leaf = (tip) => (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, "#2f6a24");
    g.addColorStop(0.2, "#3f8030");
    g.addColorStop(0.31, "#5a9440");
    g.addColorStop(0.36, "#e6e2b4");
    g.addColorStop(0.64, "#eee9bf");
    g.addColorStop(0.69, "#5a9440");
    g.addColorStop(0.8, "#3f8030");
    g.addColorStop(1, "#2f6a24");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    // Fine parallel veins.
    c.strokeStyle = "rgba(40,80,30,0.18)";
    c.lineWidth = 1;
    for (const u of [7, 13, 50, 57]) {
      c.beginPath();
      c.moveTo(u, 0);
      c.lineTo(u, h);
      c.stroke();
    }
    // Paler toward the base, where the leaves crowd out of the crown.
    const b = c.createLinearGradient(0, h, 0, h - 50);
    b.addColorStop(0, "rgba(235,235,200,0.45)");
    b.addColorStop(1, "rgba(235,235,200,0)");
    c.fillStyle = b;
    c.fillRect(0, h - 50, w, 50);
    if (tip) {
      c.fillStyle = "#8a6a3f";
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(w, 0);
      c.lineTo(w, 10);
      c.bezierCurveTo(w * 0.7, 20, w * 0.4, 8, 0, 18);
      c.closePath();
      c.fill();
      c.fillStyle = "rgba(170,140,80,0.6)";
      c.fillRect(0, 14, w, 6);
    }
  };
  canvas("duetSpiderLeaf", 64, 256, leaf(false));
  canvas("duetSpiderLeafTip", 64, 256, leaf(true));
  // A small white six-pointed star with a yellow eye.
  canvas("duetSpiderFlower", 64, 64, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.translate(w / 2, h / 2);
    for (let k = 0; k < 6; k++) {
      c.save();
      c.rotate((k * pi) / 3);
      c.fillStyle = k % 2 ? "#f4f2ea" : "#ffffff";
      c.beginPath();
      c.ellipse(0, -14, k % 2 ? 5 : 7, 15, 0, 0, pi * 2);
      c.fill();
      c.restore();
    }
    c.fillStyle = "#e9d26a";
    c.beginPath();
    c.arc(0, 0, 5, 0, pi * 2);
    c.fill();
  });
  // One of Celeste's measurement cards, turned over and written on.
  canvas("duetSpiderCard", 256, 160, (c, w, h) => {
    c.fillStyle = "#f5eedb";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(190,110,110,0.35)";
    c.lineWidth = 2;
    c.strokeRect(6, 6, w - 12, h - 12);
    c.fillStyle = "#3b3a40";
    c.font = hand("celeste", 46, "pencil");
    c.fillText("FREE BABIES!", 18, 62);
    c.font = hand("celeste", 32, "pencil");
    c.fillText("take one home", 30, 104);
    c.font = hand("celeste", 24, "pencil");
    c.fillText("water Sundays  — C.", 54, 140);
  });
  canvas("duetSpiderCardBack", 256, 160, (c, w, h) => {
    c.fillStyle = "#f5eedb";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(150,70,70,0.55)";
    c.font = "bold 15px Georgia, serif";
    c.fillText("CELESTE  ·  COSTUMES", 20, 28);
    c.font = "13px Georgia, serif";
    const rows = ["NAME", "BUST", "WAIST", "HIP", "GIRTH", "INSEAM"];
    rows.forEach((t, k) => {
      const y = 52 + k * 18;
      c.fillText(t, 20, y);
      c.fillRect(90, y + 2, 140, 1);
    });
  });
}

// One leaf of size L from (x, y, z), heading 'yaw', tipped up by 'lift'.
function leaf(r, x, y, z, L, yaw, lift, tipped, tint = 0xffffff) {
  const [key] = leafKinds[Math.floor(r(0, leafKinds.length))];
  add(
    key,
    x,
    y,
    z,
    L,
    L,
    L,
    tint,
    tipped ? "duetSpiderLeafTip" : "duetSpiderLeaf",
    -lift,
    yaw,
    r(-0.25, 0.25),
  );
}

// A plantlet: a little rosette of leaves standing up from its base, with
// its first roots hanging under it.
function baby(r, x, y, z, size, roots = true) {
  const n = 5 + Math.floor(r(0, 4)),
    turn = r(0, 2 * pi);
  for (let k = 0; k < n; k++) {
    const yaw = turn + (k * 2 * pi) / n + r(-0.3, 0.3);
    leaf(r, x, y, z, size * r(0.6, 1), yaw, r(0.15, 0.55), false, 0xf4f8ec);
  }
  if (roots)
    for (let k = 0; k < 3; k++) {
      const a = r(0, 2 * pi),
        d = r(0.006, 0.014);
      line(
        x,
        y - 0.003,
        z,
        x + d * sin(a),
        y - r(0.012, 0.03),
        z + d * cos(a),
        0.0012,
        root,
      );
    }
}

// ---- The wind ----------------------------------------------------------
// The same gusts as the wind chime and the washing (washline.js).
function gust(t) {
  const s = sin((2 * pi * t) / 23 + 0.6 * sin((2 * pi * t) / 61));
  return max(0, s) ** 5;
}

export function spiderPlant() {
  prepare();
  const r = variation(4812);
  const E = new T.Euler();
  const cups = [0, 1, 2].map(() => ({ gone: false, back: 0 }));
  const state = { now: 0, seen: false };

  group(-4, 0, -8, pi / 2, () =>
    group(-2.828, 10.4, 0, 0, () => {
      // ---- The bracket: an iron arm with a scroll under it, screwed into
      // the cream strip on the pier.
      const bx = pier.x;
      box(bx, 2.06, pier.z + 0.006, 0.045, 0.2, 0.012, iron);
      for (const y of [1.98, 2.14])
        ball(bx, y, pier.z + 0.013, 0.012, 0.012, 0.006, 0x4a4844);
      line(bx, 2.12, pier.z + 0.01, bx, 2.12, 0.632, 0.006, iron);
      line(bx, 1.985, pier.z + 0.01, bx, 2.115, 0.47, 0.005, iron);
      ring(bx, 2.055, 0.345, 0.04, 0.0045, iron, 0, pi / 2);
      ring(bx, 2.128, 0.63, 0.012, 0.0035, iron, 0, pi / 2);
      // The S hook, and the brass ring the hanger is gathered on.
      line(bx, 2.116, crown.z, bx, 2.068, crown.z, 0.0028, iron);
      ring(bx, 2.06, crown.z, 0.009, 0.0025, iron, 0, pi / 2);
      ring(bx, 2.035, crown.z, 0.022, 0.004, 0xb38851);

      // ---- The hanger. Four pairs of cords from a wrapped gathering knot,
      // a square knot in each pair, round the pot and gathered again under
      // it into a tassel.
      const cx = crown.x,
        cz = crown.z;
      pole(cx, 1.985, cz, 0.012, 0.04, jute);
      line(cx, 2.0, cz, cx, 2.016, cz, 0.004, jute);
      const rimY = 1.62,
        footY = 1.47;
      for (let k = 0; k < 4; k++) {
        const a = pi / 4 + (k * pi) / 2,
          s = sin(a),
          c = cos(a);
        for (const off of [-0.07, 0.07]) {
          const b = a + off;
          const knot = [cx + 0.07 * s, 1.81, cz + 0.07 * c];
          line(cx, 1.965, cz, ...knot, 0.0025, jute);
          line(
            ...knot,
            cx + 0.13 * sin(b),
            rimY + 0.01,
            cz + 0.13 * cos(b),
            0.0025,
            jute,
          );
          line(
            cx + 0.13 * sin(b),
            rimY + 0.01,
            cz + 0.13 * cos(b),
            cx + 0.095 * sin(b),
            footY,
            cz + 0.095 * cos(b),
            0.0025,
            jute,
          );
          line(
            cx + 0.095 * sin(b),
            footY,
            cz + 0.095 * cos(b),
            cx,
            1.42,
            cz,
            0.0025,
            jute,
          );
        }
        ball(cx + 0.07 * s, 1.81, cz + 0.07 * c, 0.016, 0.022, 0.016, jute);
        ball(cx + 0.11 * s, 1.7, cz + 0.11 * c, 0.013, 0.018, 0.013, jute);
      }
      pole(cx, 1.415, cz, 0.013, 0.035, jute);
      for (let k = 0; k < 10; k++) {
        const a = (k * 2 * pi) / 10;
        line(
          cx,
          1.4,
          cz,
          cx + 0.018 * sin(a),
          1.25 + r(-0.02, 0.02),
          cz + 0.018 * cos(a),
          0.0018,
          jute,
        );
      }

      // ---- The pot, an old clay one gone white at the rim.
      add("duetSpiderPot", cx, 1.545, cz, 0.24, 0.15, 0.24, terracotta);
      pole(cx, 1.603, cz, 0.127, 0.035, 0xc9906d);
      pole(cx, 1.612, cz, 0.113, 0.012, soil);

      // ---- The mother plant: a fountain of leaves, the ones toward the
      // wall shorter where they have been brushing the pier all summer.
      for (let k = 0; k < 60; k++) {
        const yaw = r(0, 2 * pi),
          back = cos(yaw) < -0.2;
        const inner = k < 18;
        const L = inner ? r(0.18, 0.28) : back ? r(0.2, 0.27) : r(0.28, 0.44);
        const lift = inner ? r(0.4, 0.75) : r(-0.2, 0.35);
        const d = r(0, 0.05);
        leaf(
          r,
          cx + d * sin(yaw),
          crown.y,
          cz + d * cos(yaw),
          L,
          yaw,
          lift,
          !inner && r() < 0.3,
          r() < 0.5 ? 0xffffff : 0xe8f0dc,
        );
      }

      // ---- The runners. Each arches up out of the leaves and falls away
      // under its own weight, with babies along it and one at the end. Each
      // swings from the crown on its own, slower the longer it is.
      const n = 13;
      for (let k = 0; k < n; k++) {
        const yaw = -1.9 + (3.8 * (k + 0.5)) / n + r(-0.12, 0.12);
        const long = Math.abs(yaw) < 1.2;
        const len = long ? r(0.9, 2.4) : r(0.35, 0.8);
        const th0 = r(0.35, 0.75),
          tau = r(0.12, 0.22),
          ds = 0.06,
          dx = sin(yaw),
          dz = cos(yaw);
        const pts = [];
        let x = cx + 0.03 * dx,
          y = crown.y + 0.02,
          z = cz + 0.03 * dz;
        pts.push([x, y, z]);
        for (let s = ds; s <= len + 1e-6; s += ds) {
          const th = th0 - (th0 + pi / 2) * (1 - Math.exp(-(s - ds / 2) / tau));
          x += cos(th) * dx * ds;
          z += cos(th) * dz * ds;
          y += sin(th) * ds;
          pts.push([x, y, z]);
        }
        // Babies at the end and every 0.6 to 0.8 m along a long runner.
        const nodes = [pts.length - 1];
        for (let s = r(0.5, 0.7); s < len - 0.35; s += r(0.6, 0.8))
          nodes.push(Math.round(s / ds));
        const flower =
          r() < 0.35 ? Math.round(r(0.2, 0.5) * (pts.length - 1)) : -1;
        const amp = 0.05 / sqrt(max(0.4, len)),
          w = 0.5 * sqrt(9.8 / max(0.4, len)),
          ph = r(0, 2 * pi),
          ph2 = r(0, 2 * pi),
          ph3 = r(0, 2 * pi);
        const rr = variation(900 + k);
        animateParts(
          pts[0][0],
          pts[0][1],
          pts[0][2],
          (mat, time) => {
            const g = gust(time),
              az =
                amp *
                (0.6 * sin(time * w + ph) +
                  0.5 * sin(time * w * 1.7 + ph2) * (0.4 + g)),
              ax = 0.25 * amp * sin(time * w * 0.8 + ph3) * (0.6 + g);
            mat.makeRotationFromEuler(E.set(ax, 0, az));
            return false;
          },
          () => {
            for (let j = 1; j < pts.length; j++)
              line(...pts[j - 1], ...pts[j], 0.0021, stem);
            for (const [i, j] of nodes.entries())
              baby(rr, ...pts[j], i === 0 ? rr(0.08, 0.11) : rr(0.055, 0.08));
            if (flower > 0) {
              const [fx, fy, fz] = pts[flower];
              plane(
                fx + 0.004,
                fy,
                fz + 0.004,
                0.016,
                0.016,
                0xffffff,
                "duetSpiderFlower",
                yaw,
              );
              plane(
                fx + 0.004,
                fy,
                fz + 0.004,
                0.016,
                0.016,
                0xeeeeea,
                "duetSpiderFlower",
                yaw + pi,
              );
              plane(
                fx - 0.006,
                fy - 0.012,
                fz,
                0.012,
                0.012,
                0xffffff,
                "duetSpiderFlower",
                yaw + 0.6,
              );
              plane(
                fx - 0.006,
                fy - 0.012,
                fz,
                0.012,
                0.012,
                0xeeeeea,
                "duetSpiderFlower",
                yaw + 0.6 + pi,
              );
            }
          },
          26,
        );
      }

      // ---- Inside, on the window stool: three babies in yogurt cups, the
      // middle one with Celeste's card on a pin.
      const stoolY = 0.461,
        cupZ = -0.21,
        bands = [0x5d86c4, 0xe58aa0, 0xf0b44a];
      [0.12, 0.27, 0.42].forEach((ux, k) => {
        const cup = cups[k];
        const cr = variation(77 + k);
        animateParts(
          ux,
          stoolY,
          cupZ,
          (mat, time) => {
            state.now = time;
            if (cup.gone && time > cup.back) cup.gone = false;
            if (cup.gone) mat.makeScale(1e-4, 1e-4, 1e-4);
            return false;
          },
          () => {
            add(
              "duetSpiderPot",
              ux,
              stoolY + 0.037,
              cupZ,
              0.07,
              0.074,
              0.07,
              0xf7f5ef,
            );
            pole(ux, stoolY + 0.05, cupZ, 0.0338, 0.024, bands[k]);
            pole(ux, stoolY + 0.07, cupZ, 0.032, 0.006, soil);
            baby(cr, ux, stoolY + 0.073, cupZ, cr(0.07, 0.09), false);
            if (k === 1) {
              // A dressmaker's pin with a pearl head, through the card.
              const py = stoolY + 0.07,
                pz = cupZ - 0.02;
              line(ux, py, pz, ux, py + 0.13, pz, 0.0006, 0xc8c8c8);
              ball(ux, py + 0.132, pz, 0.006, 0.006, 0.006, 0xf3eee4);
              plane(
                ux,
                py + 0.095,
                pz - 0.0012,
                0.09,
                0.056,
                0xffffff,
                "duetSpiderCard",
                pi,
              );
              plane(
                ux,
                py + 0.095,
                pz - 0.0008,
                0.09,
                0.056,
                0xffffff,
                "duetSpiderCardBack",
                0,
              );
            }
          },
          6,
        );
      });
      touch(
        0.27,
        stoolY + 0.06,
        cupZ,
        0.16,
        1.3,
        () => "Take a baby spider plant",
        (audio) => {
          // The card's cup goes last.
          const cup = [2, 0, 1].map((k) => cups[k]).find((c) => !c.gone);
          if (!cup) return;
          cup.gone = true;
          // Celeste pots up another from the runners before long.
          cup.back = state.now + 90;
          audio?.toy?.("pop");
          if (!state.seen) {
            state.seen = true;
            worked.listen?.("egg", {
              id: "spider-plant",
              name: "Free babies",
              line: "Took a baby spider plant in a yogurt cup from Celeste’s window at 48. The mother plant hangs outside on its bracket until the first frost, trailing babies halfway down the building, and every girl who comes up for a fitting goes home with one.",
            });
          }
        },
        () => cups.some((c) => !c.gone),
      );
    }),
  );
}
