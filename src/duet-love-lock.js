// Two padlocks on the fire escape at 47. On the end rail of the lowest
// landing, outside Sol Bell's windows, hangs an old warded brass padlock,
// gone brown and green with sixty-odd winters. Somebody with a watchmaker's
// graver cut "B & B" into it, with a heart between, and 1953 under that:
// Sol's mother and father, the year the old man took the shop downstairs.
// The key went off the Christopher Street pier the same afternoon.
//
// Last Sunday Lucy came over with her laundry, a hardware-store lock and a
// tin of sign enamel left over from the Navy Yard shed, and hung a red one
// one bay along: a little yellow cab, LUCY + POP, once around the block,
// and the date. On the back, in smaller letters, "after B & B, 1953".
//
// They sway on the rail in the gusts. From the landing the old one can be
// turned up to the light to read, and when it drops back it knocks the new
// one and both of them ring.
import * as T from "three";
import {
  add,
  line,
  plane,
  group,
  canvas,
  shapes,
  animateParts,
  eye,
  pi,
} from "./render.js";
import { swing } from "./washline.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";

const { sin, cos, min, max, exp, atan2 } = Math;

// 47 Hudson (block.js: group(15.35, 0, 2, -pi / 2), facade id 3). Its lowest
// landing (facades.js platform(): floors[1] + 0.24 = 4.34) has end rails at
// local x = +-2.678 running along z, the top one at y + 1.032, 0.036 wide
// and 0.035 tall, with balusters every 0.14 from z = 0.313. The locks hang
// from the +x end rail, in the two bays nearest the front, and their
// engraved faces look back along the rail toward the windows (local -z).
// World: x = 15.35 - local z, z = 2 + local x.
const front = { x: 15.35, z: 2, yaw: -pi / 2 };
const rail = { x: 2.678, y: 4.34 + 1.032 };
// The shackle is a half ring of centre radius 0.0335 and wire 0.0035, and
// it rests on the rail's two top corners, so its centre is 6.5 mm below
// the rail's centre line.
const RC = 0.0335,
  WIRE = 0.0035,
  pivotY = rail.y - 0.0065;
const locks = [
  { z: 1.363, rest: 0.35, phase: 0.7 }, // B & B, 1953
  { z: 1.223, rest: -0.25, phase: 2.9 }, // Lucy's, last Sunday
];

const brass = 0x8d7038,
  chrome = 0xc3c6c9,
  enamel = 0xa3241d;

function engrave(c, text, x, y, font) {
  c.font = font;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = "rgba(236,214,150,0.55)";
  c.fillText(text, x + 1.2, y + 1.4);
  c.fillStyle = "#2e220f";
  c.fillText(text, x, y);
}

function brassGround(c, w, h, seed) {
  const g = c.createRadialGradient(w * 0.45, h * 0.4, 4, w / 2, h / 2, w * 0.7);
  g.addColorStop(0, "#b4924d");
  g.addColorStop(0.6, "#8f7238");
  g.addColorStop(1, "#5b4a26");
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  // Verdigris where the rain sits, along the bottom and in the corners.
  let s = seed;
  const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 70; i++) {
    const x = r() * w,
      y = h * (0.55 + 0.45 * r()) * (r() < 0.3 ? r() : 1);
    c.fillStyle = `rgba(${70 + 30 * r()},${110 + 30 * r()},${85 + 20 * r()},${0.12 + 0.18 * r()})`;
    c.beginPath();
    c.ellipse(x, y, 3 + 9 * r(), 2 + 5 * r(), r() * pi, 0, 2 * pi);
    c.fill();
  }
  // Fine scratches from the rail and from keys that never fitted.
  c.lineWidth = 0.7;
  for (let i = 0; i < 26; i++) {
    const x = r() * w,
      y = r() * h,
      a = (r() - 0.5) * 0.8;
    c.strokeStyle = `rgba(${r() < 0.5 ? "230,205,140" : "45,34,16"},${0.25 + 0.3 * r()})`;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + cos(a) * (6 + 22 * r()), y + sin(a) * (6 + 22 * r()));
    c.stroke();
  }
}

function heart(c, x, y, s, fill, stroke) {
  c.beginPath();
  c.moveTo(x, y + s * 0.9);
  c.bezierCurveTo(x - s * 1.3, y, x - s * 0.8, y - s * 1.0, x, y - s * 0.35);
  c.bezierCurveTo(x + s * 0.8, y - s * 1.0, x + s * 1.3, y, x, y + s * 0.9);
  c.closePath();
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.stroke();
  }
}

function faces() {
  if (shapes.duetLockArc) return;
  // The upper half of a ring, in the x-y plane.
  shapes.duetLockArc = new T.TorusGeometry(1, WIRE / RC, 6, 18, pi);

  // The old lock's engraved face: B (heart) B, 1953, in a graver's script
  // inside a cut border, worn soft at the top where thumbs have rubbed it.
  canvas("duetLockOldIn", 264, 136, (c, w, h) => {
    brassGround(c, w, h, 53);
    c.strokeStyle = "#3a2b12";
    c.lineWidth = 1.6;
    c.strokeRect(9, 8, w - 18, h - 16);
    c.strokeStyle = "rgba(236,214,150,0.5)";
    c.strokeRect(10.5, 9.5, w - 18, h - 16);
    engrave(c, "B", w / 2 - 46, 54, "italic 56px Georgia, serif");
    engrave(c, "B", w / 2 + 46, 54, "italic 56px Georgia, serif");
    c.lineWidth = 2.2;
    heart(c, w / 2 + 1, 57, 13, null, "rgba(236,214,150,0.55)");
    heart(c, w / 2, 56, 13, null, "#2e220f");
    engrave(c, "1953", w / 2, 106, "italic 30px Georgia, serif");
    // A flourish under the initials.
    c.strokeStyle = "#2e220f";
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(w / 2 - 70, 84);
    c.bezierCurveTo(w / 2 - 30, 92, w / 2 + 30, 76, w / 2 + 70, 84);
    c.stroke();
  });
  // Its street side: the keyhole and a stamp half worn away.
  canvas("duetLockOldOut", 264, 136, (c, w, h) => {
    brassGround(c, w, h, 11);
    engrave(c, "SOLID BRASS", w / 2, 24, "bold 17px Arial, sans-serif");
    c.fillStyle = "#1c150a";
    c.beginPath();
    c.arc(w / 2, 70, 13, 0, 2 * pi);
    c.fill();
    c.beginPath();
    c.moveTo(w / 2 - 6, 74);
    c.lineTo(w / 2 + 6, 74);
    c.lineTo(w / 2 + 4, 112);
    c.lineTo(w / 2 - 4, 112);
    c.closePath();
    c.fill();
    c.strokeStyle = "rgba(236,214,150,0.5)";
    c.lineWidth = 2;
    c.beginPath();
    c.arc(w / 2, 70, 22, pi * 0.9, pi * 2.1);
    c.stroke();
  });

  // Lucy's: red enamel, the cab and the words in sign paint.
  canvas("duetLockNewIn", 256, 154, (c, w, h) => {
    c.fillStyle = "#a3241d";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      c.fillStyle = `rgba(${i % 2 ? "255,120,100" : "70,8,6"},0.06)`;
      c.fillRect(0, (i * h) / 40, w, 2);
    }
    // The cab, side on, heading right.
    const x = 70,
      y = 18;
    c.fillStyle = "#f2c21b";
    c.beginPath();
    c.moveTo(x, y + 40);
    c.lineTo(x + 6, y + 22);
    c.lineTo(x + 34, y + 20);
    c.lineTo(x + 46, y + 4);
    c.lineTo(x + 84, y + 4);
    c.lineTo(x + 98, y + 20);
    c.lineTo(x + 118, y + 24);
    c.lineTo(x + 120, y + 40);
    c.closePath();
    c.fill();
    c.fillStyle = "#cfe3ec";
    c.fillRect(x + 48, y + 8, 16, 12);
    c.fillRect(x + 68, y + 8, 16, 12);
    c.fillStyle = "#f7f1e4";
    c.fillRect(x + 56, y - 4, 16, 7);
    c.fillStyle = "#1b1714";
    for (const u of [x + 24, x + 96]) {
      c.beginPath();
      c.arc(u, y + 41, 9, 0, 2 * pi);
      c.fill();
    }
    c.fillStyle = "#9a9a96";
    for (const u of [x + 24, x + 96]) {
      c.beginPath();
      c.arc(u, y + 41, 3.5, 0, 2 * pi);
      c.fill();
    }
    // Brush lettering, a little uneven.
    c.fillStyle = "#fbf6ea";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "bold 34px Arial, sans-serif";
    c.save();
    c.translate(w / 2, 88);
    c.rotate(-0.025);
    c.fillText("LUCY + POP", 0, 0);
    c.restore();
    c.font = "italic 19px Georgia, serif";
    c.fillText("once around the block", w / 2, 116);
    c.font = "17px Arial, sans-serif";
    c.fillText("10 · 25 · 26", w / 2, 138);
  });
  canvas("duetLockNewOut", 256, 154, (c, w, h) => {
    c.fillStyle = "#a3241d";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#fbf6ea";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "italic 24px Georgia, serif";
    c.fillText("after B & B,", w / 2, 58);
    c.fillText("1953", w / 2, 92);
    c.lineWidth = 2.4;
    heart(c, w / 2, 124, 9, "#f2c21b", null);
  });
}

// Shackle and body, built about the shackle's centre. The engraved face
// looks along local -z.
function oldLock() {
  add("duetLockArc", 0, 0, 0, RC, RC, RC, brass, "white", 0, 0, 0, "alloy");
  for (const s of [-1, 1])
    line(
      s * RC,
      0,
      0,
      s * RC,
      -0.018,
      0,
      WIRE,
      brass,
      "pole",
      "white",
      "alloy",
    );
  add(
    "box",
    0,
    -0.034,
    0,
    0.076,
    0.036,
    0.018,
    brass,
    "white",
    0,
    0,
    0,
    "alloy",
  );
  // The rounded foot.
  add(
    "pole",
    0,
    -0.052,
    0,
    0.076,
    0.018,
    0.036,
    brass,
    "white",
    pi / 2,
    0,
    0,
    "alloy",
  );
  plane(0, -0.034, -0.0096, 0.072, 0.034, 0xffffff, "duetLockOldIn", pi);
  plane(0, -0.034, 0.0096, 0.072, 0.034, 0xffffff, "duetLockOldOut", 0);
}
function newLock() {
  add("duetLockArc", 0, 0, 0, RC, RC, RC, chrome, "white", 0, 0, 0, "metal");
  for (const s of [-1, 1])
    line(
      s * RC,
      0,
      0,
      s * RC,
      -0.03,
      0,
      WIRE,
      chrome,
      "pole",
      "white",
      "metal",
    );
  add("box", 0, -0.049, 0, 0.072, 0.042, 0.02, enamel, "white");
  add(
    "box",
    0,
    -0.0275,
    0,
    0.074,
    0.003,
    0.022,
    chrome,
    "white",
    0,
    0,
    0,
    "metal",
  );
  plane(0, -0.05, -0.0106, 0.068, 0.039, 0xffffff, "duetLockNewIn", pi);
  plane(0, -0.05, 0.0106, 0.068, 0.039, 0xffffff, "duetLockNewOut", 0);
}

const smooth = (u) => {
  const k = min(1, max(0, u));
  return k * k * (3 - 2 * k);
};
// A knock dies away as a quick shiver on the rail.
const shiver = (d, a) =>
  d < 0 || d > 6 ? 0 : a * exp(-d / 0.9) * sin(8.5 * d);

export function loveLock() {
  faces();
  const st = {
    req: false,
    t0: null,
    target: 0,
    knock: -1e9,
    audio: null,
    found: false,
  };
  const q = new T.Quaternion(),
    qy = new T.Quaternion(),
    qx = new T.Quaternion(),
    ax = new T.Vector3(1, 0, 0),
    ay = new T.Vector3(0, 1, 0),
    az = new T.Vector3(0, 0, 1),
    zero = new T.Vector3(),
    one = new T.Vector3(1, 1, 1);

  // Where the reader is, in the lock's own frame (facade-local, from the
  // shackle centre), so the old lock turns its face to them.
  const aim = () => {
    const p = eye.position;
    const dx = p.z - front.z - rail.x,
      dz = front.x - p.x - locks[0].z;
    // The face looks along -z, turned by psi: (-sin psi, 0, -cos psi).
    const psi = atan2(-dx, -dz);
    return max(-0.7, min(0.7, psi));
  };

  group(front.x, 0, front.z, front.yaw, () => {
    locks.forEach((L, i) => {
      group(rail.x, pivotY, L.z, 0, () => {
        animateParts(
          0,
          0,
          0,
          (m, time) => {
            let psi = L.rest,
              tilt = 0;
            if (i === 0) {
              if (st.req) {
                st.req = false;
                st.t0 = time;
                st.target = aim();
              }
              if (st.t0 !== null) {
                const u = time - st.t0;
                const k = smooth(u / 0.6) * (1 - smooth((u - 4.6) / 0.6));
                psi = L.rest + (st.target - L.rest) * k;
                tilt = 0.38 * k;
                if (u > 5.2) {
                  st.t0 = null;
                  st.knock = time;
                  // It drops back against Lucy's and both of them ring.
                  st.audio?.toy?.(
                    "marble",
                    [
                      [88, 0.22],
                      [93, 0.3],
                      [86, 0],
                    ],
                    0.22,
                  );
                }
              }
            }
            const kick =
              i === 0
                ? shiver(time - st.knock, 0.2)
                : shiver(time - st.knock - 0.07, -0.14);
            const phi = 0.55 * swing(time + L.phase) + kick;
            q.setFromAxisAngle(az, phi)
              .multiply(qy.setFromAxisAngle(ay, psi))
              .multiply(qx.setFromAxisAngle(ax, tilt));
            m.compose(zero, q, one);
            return false;
          },
          i === 0 ? oldLock : newLock,
          14,
        );
        if (i === 0)
          touch(
            0,
            -0.036,
            0,
            0.06,
            1.6,
            () => "Read the old lock",
            (audio) => {
              st.audio = audio;
              st.req = true;
              audio?.toy?.(
                "marble",
                [
                  [91, 0.18],
                  [96, 0],
                ],
                0.3,
              );
              if (!st.found) {
                st.found = true;
                worked.listen?.("egg", {
                  id: "love-lock",
                  name: "B & B, 1953",
                  line: "Turned up the old brass padlock on the fire escape at 47: B & B, 1953, cut with a watchmaker's graver. Beside it hangs Lucy's red one with a yellow cab on it, LUCY + POP, put up last Sunday.",
                });
              }
            },
            () => st.t0 === null && !st.req,
          );
      });
    });
  });
}
