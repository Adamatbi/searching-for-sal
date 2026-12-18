// Glasses on the roof. Sun Park checks her negatives against the open sky,
// the way she did in the house on Forty-sixth Street, and this morning she
// did it on the roof of the cream coupe outside 45, coffee in the other
// hand. Then the twins needed something, and up she went. Her reading
// glasses are still up there, folded on the strip of negatives so it won't
// blow away, beside a Village Coffee with the lid on.
//
// Somebody walking past has stuck a yellow note on the passenger window,
// on the sidewalk side: "your glasses are on the roof!", with an arrow.
// The note lifts in the gusts off the river and a thin curl of steam still
// leaves the sip hole of the cup, so it hasn't been long.
import * as T from "three";
import {
  add,
  plane,
  group,
  canvas,
  animateParts,
  shapes,
  pi,
} from "./render.js";
import { frame } from "./coachwork.js";
import { parking } from "./curb.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { write } from "./handwriting.js";
import { variation } from "./street-trees.js";

const { sin, cos, exp, atan2, asin, hypot, max } = Math;

// The cream coupe is car index 5, body type 2. Every parked car is turned
// half round, so its +x side (the driver's) faces the road on this curb
// and its -x side faces the sidewalk.
const { roof, side } = frame(2);

const tortoise = 0x7a4521,
  paper = 0xf2eee4,
  lidWhite = 0xf7f6f2,
  noteYellow = 0xffffff;

function paints() {
  // Tortoiseshell: dark brown with honey blotches.
  canvas("duetTortoise", 128, 64, (c, w, h) => {
    c.fillStyle = "#3b200f";
    c.fillRect(0, 0, w, h);
    const r = variation(7741);
    for (let i = 0; i < 46; i++) {
      const x = r() * w,
        y = r() * h,
        s = 3 + r() * 9;
      c.fillStyle = `rgba(${(170 + r() * 50) | 0},${(95 + r() * 40) | 0},${(30 + r() * 20) | 0},${0.35 + r() * 0.45})`;
      c.beginPath();
      c.ellipse(x, y, s * 1.6, s, r() * pi, 0, 2 * pi);
      c.fill();
    }
    for (let i = 0; i < 18; i++) {
      c.fillStyle = "rgba(25,10,4,0.55)";
      c.beginPath();
      c.ellipse(
        r() * w,
        r() * h,
        2 + r() * 5,
        1 + r() * 3,
        r() * pi,
        0,
        2 * pi,
      );
      c.fill();
    }
  });

  // A cut strip of five 35 mm negatives, amber base, sprockets both edges.
  canvas("duetNegStrip", 640, 128, (c, w, h) => {
    c.fillStyle = "#b8743a";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#f4e2c3";
    for (let x = 6; x < w; x += 16) {
      c.fillRect(x, 6, 8, 11);
      c.fillRect(x, h - 17, 8, 11);
    }
    c.fillStyle = "rgba(60,30,10,0.9)";
    c.font = "bold 9px Arial";
    c.fillText("KODAK 400TX", 12, 28);
    c.fillText("12  ▸ 12A", w - 90, 28);
    const r = variation(812);
    for (let f = 0; f < 5; f++) {
      const x0 = 8 + f * 126,
        fw = 118;
      // A negative: the bright sky is dense, the stoops are thin.
      c.fillStyle = "#2b170c";
      c.fillRect(x0, 34, fw, 60);
      c.fillStyle = "#d39a5c";
      for (let k = 0; k < 4; k++) {
        const bx = x0 + 6 + k * 28,
          bh = 18 + r() * 22;
        c.fillRect(bx, 94 - bh, 22, bh);
      }
      // Little figures on the steps.
      c.fillStyle = "#e8b77a";
      for (let k = 0; k < 3; k++) {
        const fx = x0 + 20 + r() * 80;
        c.fillRect(fx, 76, 5, 14);
        c.beginPath();
        c.arc(fx + 2.5, 73, 3.5, 0, 2 * pi);
        c.fill();
      }
    }
  });

  // The cup sleeve, kraft card with the café's name.
  canvas("duetCupSleeve", 256, 64, (c, w, h) => {
    c.fillStyle = "#b48a5e";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(255,255,255,0.08)";
    for (let y = 0; y < h; y += 3) c.fillRect(0, y, w, 1);
    c.fillStyle = "#2f3f33";
    c.font = "bold 15px Georgia";
    c.textAlign = "center";
    c.fillText("VILLAGE COFFEE", w * 0.25, 38);
    c.fillText("VILLAGE COFFEE", w * 0.75, 38);
    c.font = "9px Georgia";
    c.fillText("careful, it's hot", w * 0.25, 52);
    c.fillText("careful, it's hot", w * 0.75, 52);
  });

  // A curl of steam, faint.
  canvas("duetRoofSteam", 64, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      const t = i / 40,
        x = w / 2 + 12 * sin(t * 7) * t,
        y = h * (1 - t);
      c.fillStyle = `rgba(255,255,255,${0.1 * (1 - t) * (0.4 + t)})`;
      c.beginPath();
      c.arc(x, y, 6 + 10 * t, 0, 2 * pi);
      c.fill();
    }
  });

  // The passer-by's note.
  canvas("duetRoofNote", 192, 192, (c, w, h) => {
    c.fillStyle = "#fbe36a";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(0,0,0,0.05)";
    c.fillRect(0, 0, w, 26);
    const ink = {
      who: "passer-by on hudson",
      px: 25,
      tool: "pen",
      color: "#1f2a6b",
    };
    write(c, "your glasses", 14, 92, ink);
    write(c, "are on the", 14, 122, ink);
    write(c, "roof!", 14, 152, ink);
    // An arrow pointing up, to the roof.
    c.strokeStyle = "#1f2a6b";
    c.lineWidth = 4;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(150, 168);
    c.quadraticCurveTo(160, 110, 152, 44);
    c.moveTo(136, 62);
    c.lineTo(152, 40);
    c.lineTo(170, 60);
    c.stroke();
    c.font = "16px Arial";
    c.fillStyle = "#1f2a6b";
    c.fillText("☺", 106, 178);
  });
}

function geometries() {
  shapes.duetGlassRim ??= new T.TorusGeometry(1, 0.13, 6, 28);
  shapes.duetLensDisc ??= new T.CylinderGeometry(0.5, 0.5, 1, 28);
  const cup = new T.CylinderGeometry(0.0405, 0.0292, 0.112, 28, 1, false);
  cup.translate(0, 0.056, 0);
  shapes.duetToGoCup ??= cup;
  const sleeve = new T.CylinderGeometry(0.0373, 0.0338, 0.046, 28, 1, true);
  sleeve.translate(0, 0.075, 0);
  shapes.duetToGoSleeve ??= sleeve;
  shapes.duetToGoLid ??= new T.CylinderGeometry(0.0418, 0.0418, 0.009, 28);
  shapes.duetToGoDome ??= new T.CylinderGeometry(0.034, 0.039, 0.007, 28);
}

// Sit something on the roof skin at (u, k), level with the surface there.
function rest(u, k, lift, fn) {
  const p = roof(u, k),
    a = roof(u + 0.01, k),
    b = roof(u, k + 0.01);
  const du = [a[0] - p[0], a[1] - p[1], a[2] - p[2]],
    dk = [b[0] - p[0], b[1] - p[1], b[2] - p[2]];
  // Normal = dk x du, pointing up.
  let n = [
    dk[1] * du[2] - dk[2] * du[1],
    dk[2] * du[0] - dk[0] * du[2],
    dk[0] * du[1] - dk[1] * du[0],
  ];
  if (n[1] < 0) n = n.map((v) => -v);
  const l = hypot(...n);
  n = n.map((v) => v / l);
  const roll = -asin(n[0]),
    pitch = atan2(n[2], n[1]);
  group(
    p[0] + n[0] * lift,
    p[1] + n[1] * lift,
    p[2] + n[2] * lift,
    0,
    fn,
    1,
    pitch,
    roll,
  );
}

function glasses() {
  const mode = "lit";
  // Folded, lenses down on the film, arms crossed behind the front.
  for (const s of [-1, 1]) {
    add(
      "duetGlassRim",
      0.0265 * s,
      0.0032,
      0,
      0.0245,
      0.0168,
      0.026,
      tortoise,
      "duetTortoise",
      pi / 2,
      0,
      0,
      mode,
    );
    add(
      "duetLensDisc",
      0.0265 * s,
      0.0028,
      0,
      0.047,
      0.0016,
      0.032,
      0xdfe8ea,
      "white",
      0,
      0,
      0,
      "glass",
    );
    // Hinge pins at the outer corners.
    add(
      "ball",
      0.054 * s,
      0.0045,
      -0.012,
      0.0055,
      0.004,
      0.0055,
      0xc9b48a,
      "white",
      0,
      0,
      0,
      "metal",
    );
  }
  // The keyhole bridge.
  add(
    "box",
    0,
    0.0042,
    -0.0105,
    0.009,
    0.0032,
    0.004,
    tortoise,
    "duetTortoise",
    0,
    0,
    0,
    mode,
  );
  // Two arms folded across, the second resting on the first.
  add(
    "box",
    0.006,
    0.0068,
    -0.016,
    0.112,
    0.0028,
    0.0035,
    tortoise,
    "duetTortoise",
    0,
    0.035,
    0.03,
    mode,
  );
  add(
    "box",
    -0.005,
    0.0092,
    -0.0125,
    0.11,
    0.0028,
    0.0035,
    tortoise,
    "duetTortoise",
    0,
    -0.04,
    -0.035,
    mode,
  );
  // The ear tips curl down at the far ends.
  add(
    "box",
    -0.058,
    0.0062,
    -0.017,
    0.014,
    0.0026,
    0.0034,
    tortoise,
    "duetTortoise",
    0,
    0.035,
    0.42,
    mode,
  );
  add(
    "box",
    0.056,
    0.0083,
    -0.012,
    0.014,
    0.0026,
    0.0034,
    tortoise,
    "duetTortoise",
    0,
    -0.04,
    -0.42,
    mode,
  );
  // Light from the sky catches the lenses.
  for (const s of [-1, 1])
    add(
      "duetLensDisc",
      0.0265 * s + 0.006,
      0.0038,
      0.004,
      0.012,
      0.0004,
      0.006,
      0xffffff,
      "white",
      0,
      0.5,
      0,
      "glass",
    );
}

function cup() {
  add("duetToGoCup", 0, 0, 0, 1, 1, 1, paper, "white");
  add("duetToGoSleeve", 0, 0, 0, 1, 1, 1, 0xffffff, "duetCupSleeve");
  add("duetToGoLid", 0, 0.1155, 0, 1, 1, 1, lidWhite, "white");
  add("duetToGoDome", 0, 0.1235, 0, 1, 1, 1, lidWhite, "white");
  // Sip hole and a lipstick-free rim: a dark slot on the lid's raised edge.
  add(
    "box",
    0.026,
    0.1273,
    0,
    0.011,
    0.0014,
    0.0045,
    0x2a1d16,
    "white",
    0,
    0,
    0,
    "lit",
  );
  // A bead of coffee on the lid beside the hole.
  add(
    "ball",
    0.02,
    0.1272,
    0.008,
    0.004,
    0.0012,
    0.004,
    0x5a3418,
    "white",
    0,
    0,
    0,
    "glaze",
  );
}

export function roofGlasses() {
  paints();
  geometries();
  const [x, z] = parking.ivory;
  const r = variation(5205);
  const phase = r() * 20;
  const state = { at: null, now: 0, seen: false };

  // The note sits on the passenger glass, sidewalk side, low and forward.
  const zN = 0.25,
    tN = 0.47;
  const g = side(zN, tN),
    g1 = side(zN, tN - 0.15),
    g2 = side(zN, tN + 0.15);
  const lean = atan2(g1[0] - g2[0], g2[1] - g1[1]); // inward lean of the glass
  // Outward normal on the -x side: (-cos lean, sin lean).
  const nx = -cos(lean),
    ny = sin(lean);
  const half = 0.038;
  // Top edge of the note, where the glue strip holds it.
  const ex = -g[0] + nx * 0.004 + sin(lean) * half,
    ey = g[1] + ny * 0.004 + cos(lean) * half;

  group(x, -0.12, z, pi, () => {
    // Negatives under the glasses.
    rest(-0.42, 0.42, 0.0015, () => {
      plane(0, 0, 0, 0.19, 0.038, 0xffffff, "duetNegStrip", 0.32, -pi / 2, 0);
      group(0.012, 0.0006, 0.002, 0.35, glasses);
    });
    // The cup, a hand's width toward the windscreen.
    rest(-0.2, 0.74, 0.0, cup);

    // Steam: two crossed wisps that lean with the wind.
    const top = roof(-0.2, 0.74),
      hole = [top[0] + 0.026, top[1] + 0.1285, top[2]];
    animateParts(
      ...hole,
      (m, time) => {
        state.now = time;
        const t = time + phase;
        const gust = 0.5 + 0.5 * sin(0.37 * t) * sin(0.83 * t + 1);
        m.makeRotationZ(0.25 + 0.5 * gust + 0.08 * sin(3.1 * t));
        const k = 0.85 + 0.25 * sin(1.7 * t);
        m.multiply(new T.Matrix4().makeScale(k, 1.1 - 0.3 * gust, k));
        return false;
      },
      () =>
        group(...hole, 0, () => {
          for (const a of [0, pi / 2, pi, -pi / 2])
            plane(
              0,
              0.05,
              0,
              0.05,
              0.1,
              0xffffff,
              "duetRoofSteam",
              a,
              0,
              0,
              "powder",
            );
        }),
      14,
    );

    // The note, hinged on its glue strip along the top edge.
    animateParts(
      ex,
      ey,
      zN,
      (m, time) => {
        const t = time + phase;
        const gust = max(0, sin(0.29 * t) * sin(0.71 * t + 2) - 0.2);
        let flap = 0.03 + 0.28 * gust * (0.7 + 0.3 * sin(9 * t));
        const s = state.at === null ? -1 : time - state.at;
        if (s >= 0 && s < 4)
          flap += 0.45 * exp(-1.4 * s) * (0.6 + 0.4 * cos(8 * s));
        if (s >= 4) state.at = null;
        // Lift the bottom edge away from the glass (toward -x).
        m.makeRotationZ(-flap);
        return false;
      },
      // Hang it down the glass from the top edge, tipped in with the glass.
      () =>
        group(
          ex,
          ey,
          zN,
          0,
          () =>
            plane(
              0,
              -half,
              0,
              2 * half,
              2 * half,
              noteYellow,
              "duetRoofNote",
              -pi / 2,
              0,
              0,
              "label",
            ),
          1,
          0,
          -lean,
        ),
      10,
    );

    touch(
      -0.84,
      1.1,
      zN,
      0.12,
      1.1,
      () => "Tap on the window",
      (audio) => {
        state.at = state.now;
        audio?.toy?.("pop");
        if (!state.seen) {
          state.seen = true;
          worked.listen?.("egg", {
            id: "roof-glasses",
            name: "On the roof",
            line: "Tapped on the cream coupe outside 45. Nobody's in it. Sun Park's reading glasses are still folded on the roof, on the negatives she was checking against the sky, next to a Village Coffee that's still steaming. Someone left her a note.",
          });
        }
      },
      () => state.at === null || state.now - state.at > 1,
    );
  });
}
