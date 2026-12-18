// The skeleton bike at the last lamp before the corner, on the east
// sidewalk. Somebody cable-locked a red city bike to the lamp post one
// June and never came back. The city tied an orange notice to it: seven
// days. That was 2019. Since then the street has taken what it could:
// the saddle, the rear wheel, both pedals, the grips. What's left is the
// frame, still looped to the post by its faded cable, and the front wheel,
// which survived because a U-lock clamps it to its own fork. The chain has
// rusted orange and hangs off the chainring into a little heap.
//
// June Lee from 49 never learned whose bike it was, and decided after the
// tag went up that it was too late to ask. She packed the wicker basket
// with soil and marigolds and waters them from her thermos lid on the way
// to the train. A morning glory from the tree bed
// has climbed the frame and gone to seed, with two last purple flowers.
// Under the city's notice, in her marker: "it's a garden now".
//
// The bell is seized with rust. Try it and it gives a croak instead of a
// ring, and the house sparrow who sleeps among the marigolds pops up,
// takes a look at you from the rim and leaves for the plane tree.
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
  animateParts,
  pi,
} from "./render.js";
import { write } from "./handwriting.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

const { sin, cos, min, max, atan2, hypot } = Math;

// The lamp (street.js: lamp(10.26, -20.49)). In its group with yaw pi/2,
// local +x is world -z (toward the corner) and local +z is world +x
// (toward the shops). The bike points at the corner with its chain side
// out to the sidewalk, its frame 0.32 m from the post's axis.
const Z0 = 0.32;
const theta = 0.315; // the frame tipped nose-up onto its rear dropouts
const ax = 0.5,
  ay = 0.334; // front axle in the bike's own drawing
function tip(x, y) {
  const dx = x - ax,
    dy = y - ay,
    c = cos(theta),
    s = sin(theta);
  return [ax + dx * c - dy * s, ay + dx * s + dy * c];
}
// Shift the whole bike so the bottom bracket sits just aft of the post.
const shift = -0.05 - tip(-0.075, 0.264)[0];
const P = (x, y, z = Z0) => {
  const [X, Y] = tip(x, y);
  return [X + shift, Y, z];
};
const BB = P(-0.075, 0.264),
  RA = P(-0.5, 0.334),
  ST = P(-0.24, 0.8),
  SS = P(-0.228, 0.76),
  HT = P(0.33, 0.834),
  HB = P(0.37, 0.694),
  FA = P(0.5, 0.334);

const paint = 0x8a4538,
  rust = 0x8b4a20,
  rustDark = 0x5e3a24,
  steel = 0x857a6c;
const steer = 0.4; // the bars turned away from the post

function art() {
  canvas("duetGloryLeaf", 64, 64, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = "#f2f2ea";
    c.beginPath();
    c.moveTo(32, 58);
    c.bezierCurveTo(6, 40, 2, 14, 18, 8);
    c.bezierCurveTo(26, 5, 31, 12, 32, 18);
    c.bezierCurveTo(33, 12, 38, 5, 46, 8);
    c.bezierCurveTo(62, 14, 58, 40, 32, 58);
    c.fill();
    c.strokeStyle = "rgba(90,100,70,0.55)";
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(32, 20);
    c.lineTo(32, 54);
    for (const s of [-1, 1]) {
      c.moveTo(32, 30);
      c.quadraticCurveTo(32 + s * 10, 26, 32 + s * 18, 22);
      c.moveTo(32, 40);
      c.quadraticCurveTo(32 + s * 9, 38, 32 + s * 15, 36);
    }
    c.stroke();
  });
  canvas("duetGloryBloom", 64, 64, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const g = c.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, "#fffbe8");
    g.addColorStop(0.18, "#f1e8f7");
    g.addColorStop(0.3, "#9a72d0");
    g.addColorStop(0.85, "#5b2f9c");
    g.addColorStop(1, "#4a2585");
    c.fillStyle = g;
    c.beginPath();
    // A soft pentagon: the five folds of the trumpet's mouth.
    for (let k = 0; k <= 10; k++) {
      const a = (k * pi) / 5 - pi / 2,
        r = k % 2 ? 26 : 30;
      c.lineTo(32 + r * cos(a), 32 + r * sin(a));
    }
    c.fill();
    c.strokeStyle = "rgba(255,240,250,0.7)";
    c.lineWidth = 1.6;
    for (let k = 0; k < 5; k++) {
      const a = (k * 2 * pi) / 5 - pi / 2;
      c.beginPath();
      c.moveTo(32 + 6 * cos(a), 32 + 6 * sin(a));
      c.lineTo(32 + 28 * cos(a), 32 + 28 * sin(a));
      c.stroke();
    }
  });
  canvas("duetWicker", 128, 64, (c, w, h) => {
    c.fillStyle = "#c9a874";
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8)
      for (let x = 0; x < w; x += 16) {
        const o = (y / 8) % 2 ? 8 : 0;
        c.fillStyle = "rgba(255,240,200,0.35)";
        c.fillRect(x + o, y + 1, 12, 5);
        c.fillStyle = "rgba(70,45,20,0.45)";
        c.fillRect(x + o + 12, y, 4, 8);
      }
    c.fillStyle = "rgba(60,40,25,0.25)";
    c.fillRect(0, h - 10, w, 10);
  });
  canvas("duetThankYouBag", 256, 128, (c, w, h) => {
    c.fillStyle = "#eceae2";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#c2312b";
    c.font = "bold 22px Georgia";
    c.textAlign = "center";
    for (let k = 0; k < 3; k++) c.fillText("THANK YOU", w / 2, 34 + k * 22);
    c.beginPath();
    c.arc(w / 2, 104, 10, 0, 2 * pi);
    c.lineWidth = 3;
    c.strokeStyle = "#c2312b";
    c.stroke();
    c.fillStyle = "rgba(120,110,90,0.22)";
    c.fillRect(0, 0, w, h);
  });
  canvas("duetBikeNotice", 192, 272, (c, w, h) => {
    c.fillStyle = "#eab48e";
    c.fillRect(0, 0, w, h);
    // Six summers of sun: the top half bleached nearly white.
    const fade = c.createLinearGradient(0, 0, 0, h);
    fade.addColorStop(0, "rgba(250,240,225,0.75)");
    fade.addColorStop(0.6, "rgba(250,240,225,0.25)");
    fade.addColorStop(1, "rgba(250,240,225,0)");
    c.fillStyle = fade;
    c.fillRect(0, 0, w, h);
    const r = variation(7731);
    for (let k = 0; k < 140; k++) {
      c.fillStyle = `rgba(110,80,50,${0.05 + 0.08 * r()})`;
      c.fillRect(r() * w, r() * h, 1 + 3 * r(), 1 + 3 * r());
    }
    c.fillStyle = "#d9c9b4";
    c.beginPath();
    c.arc(w / 2, 16, 8, 0, 2 * pi);
    c.fill();
    c.fillStyle = "rgba(150,60,40,0.75)";
    c.textAlign = "center";
    c.font = "bold 30px Arial";
    c.fillText("NOTICE", w / 2, 56);
    c.font = "bold 19px Arial";
    c.fillText("ABANDONED?", w / 2, 84);
    c.font = "15px Arial";
    c.fillText("This bike will be", w / 2, 108);
    c.fillText("removed in 7 days.", w / 2, 126);
    c.font = "12px Arial";
    c.fillText("Posted  6 / 14 / 19", w / 2, 148);
    c.fillStyle = "rgba(150,60,40,0.4)";
    c.fillRect(20, 158, w - 40, 2);
    write(c, "it's a garden", w / 2, 196, {
      who: "june",
      px: 26,
      tool: "felt",
      color: "#1d1d22",
      align: "center",
    });
    write(c, "now", w / 2, 230, {
      who: "june",
      px: 26,
      tool: "felt",
      color: "#1d1d22",
      align: "center",
    });
  });
}

const tube = (a, b, r, c = paint) =>
  line(a[0], a[1], a[2], b[0], b[1], b[2], r, c);
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

function frame(r) {
  tube(BB, HB, 0.016);
  tube(BB, ST, 0.014);
  tube(ST, HT, 0.0135);
  tube(lerp(HT, HB, -0.12), lerp(HB, HT, -0.18), 0.019);
  for (const s of [-1, 1]) {
    tube([BB[0], BB[1], Z0 + s * 0.02], [RA[0], RA[1], Z0 + s * 0.06], 0.0085);
    tube([SS[0], SS[1], Z0 + s * 0.022], [RA[0], RA[1], Z0 + s * 0.06], 0.0075);
    // The rear dropouts, resting in the grit where the wheel used to be.
    add(
      "box",
      RA[0],
      RA[1],
      Z0 + s * 0.06,
      0.04,
      0.034,
      0.006,
      rustDark,
      "white",
      0,
      0,
      theta,
      "metal",
    );
  }
  add(
    "pole",
    BB[0],
    BB[1],
    Z0,
    0.042,
    0.078,
    0.042,
    rustDark,
    "white",
    pi / 2,
    0,
    0,
    "metal",
  );
  // The paint is mostly gone at the welds and wherever hands and locks went.
  const spots = [
    [BB, HB, 0.016],
    [BB, ST, 0.014],
    [ST, HT, 0.0135],
  ];
  for (const [a, b, rr] of spots)
    for (let k = 0; k < 5; k++) {
      const t = 0.08 + 0.84 * r(),
        len = 0.02 + 0.05 * r(),
        u = lerp(a, b, t),
        v = lerp(a, b, min(1, t + len / hypot(b[0] - a[0], b[1] - a[1])));
      tube(u, v, rr + 0.0008, r() < 0.5 ? rust : 0x6d3b22);
    }
  // The seat post, cut short by whoever took the saddle, and the bag
  // somebody tied over its jagged end against the rain.
  const d = [ST[0] - BB[0], ST[1] - BB[1]],
    n = hypot(...d);
  const top = [ST[0] + (d[0] / n) * 0.07, ST[1] + (d[1] / n) * 0.07, Z0];
  tube(ST, top, 0.0115, steel);
  return top;
}

function bag(top, r) {
  const phase = r() * 6;
  animateParts(
    top[0],
    top[1],
    top[2],
    (m, time) => {
      const t = time + phase;
      m.makeRotationFromEuler(
        new T.Euler(0.05 * sin(1.3 * t), 0, 0.06 * sin(0.9 * t + 1), "XYZ"),
      );
      return false;
    },
    () => {
      ball(
        top[0],
        top[1] + 0.012,
        top[2],
        0.085,
        0.1,
        0.08,
        0xffffff,
        "duetThankYouBag",
      );
      ball(top[0] - 0.01, top[1] - 0.035, top[2], 0.05, 0.03, 0.05, 0xd9d6cc);
      ring(top[0], top[1] - 0.03, top[2], 0.019, 0.004, 0xd5d2c6, pi / 2);
      // The two handles, knotted round the post.
      for (const s of [-1, 1])
        ball(
          top[0] + s * 0.02,
          top[1] - 0.045,
          top[2] + s * 0.01,
          0.03,
          0.022,
          0.016,
          0xe4e1d8,
        );
    },
    12,
  );
}

function drive() {
  const cz = Z0 + 0.048;
  ring(BB[0], BB[1], cz, 0.085, 0.0045, rustDark, 0, 0, "metal");
  for (let k = 0; k < 5; k++) {
    const a = 0.3 + (k * 2 * pi) / 5;
    line(
      BB[0],
      BB[1],
      cz,
      BB[0] + 0.074 * cos(a),
      BB[1] + 0.074 * sin(a),
      cz,
      0.004,
      rustDark,
    );
  }
  // Both pedals and the left crank are gone; the right crank points ahead.
  line(
    BB[0],
    BB[1],
    cz + 0.012,
    BB[0] + 0.165,
    BB[1] + 0.004,
    cz + 0.022,
    0.009,
    steel,
    "pole",
    "white",
    "metal",
  );
  add(
    "pole",
    BB[0] + 0.165,
    BB[1] + 0.004,
    cz + 0.035,
    0.012,
    0.03,
    0.012,
    rustDark,
    "white",
    pi / 2,
    0,
    0,
    "metal",
  );
  // The chain: off its missing sprocket, over the top of the ring and
  // down into the grit at both ends, rusted the colour of a fox.
  const at = (deg, rr = 0.088) => {
    const a = (deg * pi) / 180;
    return new T.Vector3(BB[0] + rr * cos(a), BB[1] + rr * sin(a), cz);
  };
  const points = [
    new T.Vector3(BB[0] - 0.42, 0.006, cz + 0.12),
    new T.Vector3(BB[0] - 0.33, 0.006, cz + 0.06),
    new T.Vector3(BB[0] - 0.24, 0.007, cz + 0.07),
    new T.Vector3(BB[0] - 0.15, 0.02, cz + 0.02),
    at(200),
    at(160),
    at(120),
    at(80),
    at(40),
    at(5),
    new T.Vector3(BB[0] + 0.11, 0.035, cz + 0.01),
    new T.Vector3(BB[0] + 0.17, 0.006, cz + 0.05),
    new T.Vector3(BB[0] + 0.22, 0.006, cz + 0.1),
    new T.Vector3(BB[0] + 0.19, 0.006, cz + 0.15),
  ];
  const path = new T.CatmullRomCurve3(points).getSpacedPoints(110);
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i];
    line(
      a.x,
      a.y,
      a.z,
      b.x,
      b.y,
      b.z,
      i % 2 ? 0.0032 : 0.0042,
      i % 3 ? 0xa9531d : 0xbe6a2a,
    );
  }
}

function cable() {
  // The cable lock: once blue vinyl, now the colour of skimmed milk,
  // twice round the post and once through the frame by the down tube.
  const pts = [];
  for (let k = 0; k <= 12; k++) {
    const b = ((50 + (260 * k) / 12) * pi) / 180;
    pts.push(
      new T.Vector3(0.172 * sin(b), 0.58 - 0.05 * (k / 12), 0.172 * cos(b)),
    );
  }
  const D = lerp(BB, HB, 0.42);
  pts.push(
    new T.Vector3(D[0] - 0.05, D[1] + 0.06, Z0 - 0.04),
    new T.Vector3(D[0] - 0.01, D[1] + 0.03, Z0 + 0.035),
    new T.Vector3(D[0] + 0.03, D[1] - 0.03, Z0 + 0.03),
    new T.Vector3(D[0] + 0.035, D[1] - 0.05, Z0 - 0.035),
    new T.Vector3(0.14, 0.42, 0.18),
  );
  const path = new T.CatmullRomCurve3(pts, true).getSpacedPoints(90);
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i];
    line(a.x, a.y, a.z, b.x, b.y, b.z, 0.0058, 0x8ea0ae);
  }
  // The padlock hanging where the two ends meet.
  const L = path[Math.floor(path.length * 0.93)];
  add(
    "box",
    L.x,
    L.y - 0.045,
    L.z,
    0.042,
    0.05,
    0.02,
    0x6f6252,
    "white",
    0,
    0.5,
    0,
    "metal",
  );
  ring(L.x, L.y - 0.017, L.z, 0.015, 0.003, steel, 0, 0.5, "metal");
}

function vine(r) {
  const vineCol = [0x5b7436, 0x6f7040, 0x7d6a3a];
  const leafCol = [0x5d7f35, 0x7d8a3a, 0xc9b14a, 0xb08a3c, 0x8a6a3a];
  const leaf = (p, size) => {
    const c = leafCol[Math.floor(r() * leafCol.length)],
      rz = (r() - 0.5) * 2.4,
      ry = (r() - 0.5) * 0.8;
    plane(p[0], p[1], p[2], size, size, c, "duetGloryLeaf", ry, 0, rz);
    plane(
      p[0],
      p[1],
      p[2] - 0.0006,
      size,
      size,
      c,
      "duetGloryLeaf",
      ry + pi,
      0,
      -rz,
    );
  };
  // Spiral the vine along a tube.
  const wind = (a, b, turns, rr, from = 0, to = 1) => {
    const d = new T.Vector3(b[0] - a[0], b[1] - a[1], 0).normalize(),
      n1 = new T.Vector3(0, 0, 1),
      n2 = new T.Vector3().crossVectors(d, n1);
    let prev = null;
    const N = Math.round(26 * turns);
    for (let k = 0; k <= N; k++) {
      const t = from + ((to - from) * k) / N,
        ang = t * turns * 2 * pi + 0.7;
      const base = lerp(a, b, t);
      const p = [
        base[0] + rr * (cos(ang) * n1.x + sin(ang) * n2.x),
        base[1] + rr * (cos(ang) * n1.y + sin(ang) * n2.y),
        base[2] + rr * (cos(ang) * n1.z + sin(ang) * n2.z),
      ];
      if (prev) line(...prev, ...p, 0.0017, vineCol[k % 3]);
      if (k % 4 === 2) {
        const out = [
          p[0] + 0.02 * n2.x,
          p[1] + 0.02 * n2.y + 0.01,
          p[2] + 0.025 * sin(ang),
        ];
        if (r() < 0.7) leaf(out, 0.04 + 0.025 * r());
        else ball(out[0], out[1], out[2], 0.013, 0.013, 0.013, 0xb39a6a);
      }
      prev = p;
    }
  };
  wind(BB, ST, 3, 0.021, 0.05, 0.75);
  wind(ST, HT, 4, 0.02, 0.02, 0.97);
  wind(BB, HB, 3.5, 0.023, 0.1, 0.9);
  // A tendril that has found the lamp post and started up it.
  let prev = null;
  for (let k = 0; k <= 36; k++) {
    const t = k / 36,
      a = 0.2 + t * 2 * pi * 1.6;
    const p = [0.158 * sin(a), 0.3 + 0.48 * t, 0.158 * cos(a)];
    if (prev) line(...prev, ...p, 0.0014, 0x5b7436);
    if (k % 7 === 3) leaf([1.05 * p[0], p[1], 1.05 * p[2]], 0.034);
    prev = p;
  }
  // The last two flowers: one on the top tube, one by the head tube.
  const bloom = (p, ry) => {
    add(
      "cap",
      p[0],
      p[1],
      p[2],
      0.028,
      0.03,
      0.028,
      0x6a3ea3,
      "white",
      -pi / 2,
      ry,
      0,
    );
    plane(
      p[0] + 0.016 * sin(ry),
      p[1],
      p[2] + 0.016 * cos(ry),
      0.048,
      0.048,
      0xffffff,
      "duetGloryBloom",
      ry,
    );
    line(
      p[0],
      p[1],
      p[2],
      p[0] - 0.01,
      p[1] - 0.03,
      p[2] - 0.02,
      0.0015,
      0x5b7436,
    );
  };
  const b1 = lerp(ST, HT, 0.32);
  bloom([b1[0], b1[1] + 0.035, Z0 + 0.03], 0.2);
  const b2 = lerp(HB, HT, 0.4);
  bloom([b2[0] - 0.02, b2[1], Z0 + 0.035], -0.3);
}

function notice() {
  // Zip-tied to the top tube, hanging on the sidewalk side.
  const t = lerp(ST, HT, 0.55);
  ring(t[0], t[1], Z0, 0.017, 0.0022, 0x1c1c1c, 0, pi / 2);
  add("box", t[0], t[1] - 0.004, Z0 + 0.019, 0.007, 0.007, 0.006, 0x1c1c1c);
  line(
    t[0],
    t[1] - 0.01,
    Z0 + 0.018,
    t[0] + 0.004,
    t[1] - 0.028,
    Z0 + 0.021,
    0.0016,
    0x1c1c1c,
  );
  plane(
    t[0] + 0.006,
    t[1] - 0.09,
    Z0 + 0.024,
    0.085,
    0.12,
    0xffffff,
    "duetBikeNotice",
    0,
    0.08,
    -0.05,
  );
}

// The front end, built about a vertical axis through the head tube so it
// can be turned. Coordinates are relative to that axis.
function front(r, state) {
  const hx = HB[0];
  const W = [FA[0] - hx, FA[1], 0];
  // Fork.
  for (const s of [-1, 1]) {
    const pts = [
      new T.Vector3(0, HB[1] - 0.02, s * 0.034),
      new T.Vector3(W[0] * 0.5 + 0.012, (HB[1] + W[1]) / 2, s * 0.044),
      new T.Vector3(W[0], W[1], s * 0.05),
    ];
    const path = new T.CatmullRomCurve3(pts).getPoints(8);
    for (let i = 1; i < path.length; i++)
      line(
        path[i - 1].x,
        path[i - 1].y,
        path[i - 1].z,
        path[i].x,
        path[i].y,
        path[i].z,
        0.0105,
        paint,
      );
  }
  add("box", 0, HB[1] - 0.02, 0, 0.05, 0.03, 0.085, paint);
  // Wheel: a perished tyre, a rusted rim, a few spokes gone.
  ring(W[0], W[1], 0, 0.317, 0.0165, 0x2c2826);
  ring(W[0], W[1], 0, 0.301, 0.0055, 0x847262, 0, 0, "metal");
  add(
    "pole",
    W[0],
    W[1],
    0,
    0.034,
    0.1,
    0.034,
    steel,
    "white",
    pi / 2,
    0,
    0,
    "metal",
  );
  for (let k = 0; k < 28; k++) {
    if (k === 5 || k === 13 || k === 22) continue;
    const a = (k * 2 * pi) / 28,
      side = k % 2 ? 1 : -1;
    const end = [
      W[0] + 0.297 * cos(a + 0.05 * side),
      W[1] + 0.297 * sin(a + 0.05 * side),
      0,
    ];
    if (k === 17) {
      // One broken spoke, bent out and dangling from the hub.
      line(
        W[0],
        W[1],
        side * 0.022,
        W[0] + 0.12 * cos(a),
        W[1] + 0.12 * sin(a),
        0.03,
        0.0011,
        steel,
      );
      continue;
    }
    line(
      W[0] + 0.02 * cos(a),
      W[1] + 0.02 * sin(a),
      side * 0.022,
      ...end,
      0.0011,
      steel,
    );
  }
  // The U-lock that saved the wheel: shackle over the rim, through the
  // fork, bar under it between the spokes.
  const uy0 = 0.52,
    uy1 = 0.64,
    R = 0.066;
  const ug = W[0] - 0.19;
  add("pole", ug, uy0, 0, 0.034, 0.17, 0.034, 0x1d1c1b, "white", pi / 2);
  for (const s of [-1, 1])
    line(
      ug,
      uy0,
      s * R,
      ug,
      uy1,
      s * R,
      0.008,
      0x9d9a92,
      "pole",
      "white",
      "metal",
    );
  let prev = [ug, uy1, -R];
  for (let k = 1; k <= 10; k++) {
    const a = pi - (k * pi) / 10;
    const p = [ug, uy1 + R * sin(a), R * cos(a)];
    line(...prev, ...p, 0.008, 0x9d9a92, "pole", "white", "metal");
    prev = p;
  }
  // Stem and bars, grips long gone, bare steel ends.
  const d = [HT[0] - HB[0], HT[1] - HB[1]],
    n = hypot(...d);
  const ht = [HT[0] - hx, HT[1], 0];
  const sc = [ht[0] + (d[0] / n) * 0.09 + 0.02, ht[1] + (d[1] / n) * 0.09, 0];
  line(...ht, ...sc, 0.012, steel, "pole", "white", "metal");
  const bars = [];
  for (const s of [-1, 1]) {
    const pts = [
      [sc[0], sc[1], 0],
      [sc[0] - 0.04, sc[1] + 0.01, s * 0.12],
      [sc[0] - 0.14, sc[1] + 0.02, s * 0.22],
      [sc[0] - 0.24, sc[1], s * 0.24],
    ];
    for (let i = 1; i < pts.length; i++)
      line(...pts[i - 1], ...pts[i], 0.011, steel, "pole", "white", "metal");
    bars.push(pts);
  }
  // The bell, on the right of the bars where a thumb finds it.
  const bell = [sc[0] - 0.05, sc[1] + 0.035, 0.13];
  ball(
    bell[0],
    bell[1],
    bell[2],
    0.05,
    0.034,
    0.05,
    0x8c8172,
    "white",
    "metal",
  );
  ball(bell[0], bell[1] + 0.015, bell[2], 0.012, 0.012, 0.012, rust);
  add(
    "box",
    bell[0] + 0.03,
    bell[1] - 0.006,
    bell[2] + 0.005,
    0.022,
    0.005,
    0.01,
    rustDark,
    "white",
    0,
    0.4,
    0,
  );

  // The basket, hooked over the bars and hanging level, packed with soil.
  const bx = sc[0] + 0.17,
    top = sc[1] + 0.035,
    bh = 0.2,
    bw = 0.26,
    bd = 0.3;
  const by = top - bh / 2;
  add("box", bx, top - bh + 0.004, 0, bw, 0.008, bd, 0xb7966a, "duetWicker");
  for (const s of [-1, 1]) {
    add("box", bx + (s * bw) / 2, by, 0, 0.008, bh, bd, 0xffffff, "duetWicker");
    add("box", bx, by, (s * bd) / 2, bw, bh, 0.008, 0xffffff, "duetWicker");
    add("box", bx + (s * bw) / 2, top, 0, 0.016, 0.014, bd + 0.016, 0x9b7a4c);
    add("box", bx, top, (s * bd) / 2, bw + 0.016, 0.014, 0.016, 0x9b7a4c);
    // The wire hooks over the bars.
    line(
      bx - bw / 2,
      top,
      s * 0.08,
      sc[0] - 0.02,
      sc[1] + 0.012,
      s * 0.08,
      0.003,
      steel,
    );
  }
  const soil = top - 0.03;
  add("box", bx, soil - 0.01, 0, bw - 0.01, 0.02, bd - 0.01, 0x2f2219);
  for (let k = 0; k < 14; k++)
    ball(
      bx + (r() - 0.5) * (bw - 0.04),
      soil,
      (r() - 0.5) * (bd - 0.04),
      0.03,
      0.012,
      0.03,
      0x3a2a1e,
    );
  // Marigolds, a bronze one gone over, and their feathery leaves.
  const golds = [
    0xf08a1c, 0xf6b52a, 0xe2701a, 0xf3a01f, 0xd8641c, 0xf6b52a, 0x8a5a2c,
  ];
  for (let k = 0; k < golds.length; k++) {
    const fx = bx + (r() - 0.5) * (bw - 0.06),
      fz = (r() - 0.5) * (bd - 0.06),
      fh = soil + 0.045 + 0.04 * r();
    line(fx, soil, fz, fx + 0.005, fh, fz, 0.0022, 0x4d6b2f);
    ball(fx + 0.005, fh, fz, 0.042, 0.03, 0.042, golds[k]);
    ball(
      fx + 0.005,
      fh + 0.008,
      fz,
      0.022,
      0.016,
      0.022,
      golds[k] === 0x8a5a2c ? 0x6a4424 : 0xc9541a,
    );
    for (let j = 0; j < 4; j++)
      ball(
        fx + (r() - 0.5) * 0.06,
        soil + 0.012 + 0.02 * r(),
        fz + (r() - 0.5) * 0.06,
        0.034,
        0.016,
        0.02,
        0x46622a,
      );
  }
  return { bell, bx, soil, top, bw };
}

function sparrow(spot, state) {
  // A house sparrow, a cock bird: grey crown, chestnut nape, black bib,
  // built facing +x at his spot among the marigolds.
  const [x, y, z] = spot;
  const brown = 0x86643f;
  // Off up the block to the plane tree (local -x is world +z).
  const F = new T.Vector3(-2.6, 2.6, 0.4);
  const pos = new T.Vector3(),
    q = new T.Quaternion(),
    e = new T.Euler(),
    sc = new T.Vector3(1, 1, 1);
  const bez = (a, b, c, t, out) =>
    out.set(
      (1 - t) ** 2 * a.x + 2 * (1 - t) * t * b.x + t * t * c.x,
      (1 - t) ** 2 * a.y + 2 * (1 - t) * t * b.y + t * t * c.y,
      (1 - t) ** 2 * a.z + 2 * (1 - t) * t * b.z + t * t * c.z,
    );
  const home = new T.Vector3(0, -0.012, 0),
    up = new T.Vector3(0, 0.07, 0),
    perch = new T.Vector3(spot.perchDx, spot.perchDy, 0),
    lift = new T.Vector3(0.25, 1.0, 0.45),
    tmp = new T.Vector3();
  const ease = (t) => t * t * (3 - 2 * t);
  animateParts(
    x,
    y,
    z,
    (m, time) => {
      state.now = time;
      const s = state.at === null ? -1 : time - state.at;
      let yaw = 0,
        k = 0.88;
      if (s < 0) pos.copy(home);
      else if (s < 0.3) {
        pos.lerpVectors(home, up, ease(s / 0.3));
        k = 1;
      } else if (s < 0.6) {
        const t = (s - 0.3) / 0.3;
        pos.lerpVectors(up, perch, t);
        pos.y += 0.05 * sin(pi * t);
        k = 1;
      } else if (s < 2.4) {
        pos.copy(perch);
        yaw = 0.5 * sin(2.6 * (s - 0.6)) * (sin(5.1 * s) > 0 ? 1 : 0.4);
        pos.y += 0.006 * max(0, sin(9 * s));
        k = 1;
      } else if (s < 4) {
        const t = (s - 2.4) / 1.6;
        bez(perch, lift, F, ease(t), pos);
        bez(perch, lift, F, min(1, ease(t) + 0.02), tmp);
        yaw = atan2(-(tmp.z - pos.z), tmp.x - pos.x);
        k = 1 - 0.3 * t;
      } else if (s < 26) {
        pos.copy(F);
        k = 0.0001;
      } else if (s < 27.6) {
        const t = (s - 26) / 1.6;
        bez(F, lift, home, ease(t), pos);
        bez(F, lift, home, min(1, ease(t) + 0.02), tmp);
        yaw = atan2(-(tmp.z - pos.z), tmp.x - pos.x);
        k = 0.7 + 0.18 * t;
      } else {
        pos.copy(home);
        state.at = null;
      }
      e.set(0, yaw, 0);
      q.setFromEuler(e);
      sc.set(k, k, k);
      m.compose(pos, q, sc);
      return false;
    },
    () => {
      ball(x, y, z, 0.075, 0.05, 0.048, brown);
      ball(x + 0.008, y - 0.012, z, 0.055, 0.03, 0.04, 0xc8bba6);
      ball(x + 0.038, y + 0.024, z, 0.04, 0.038, 0.036, 0x7c7a74);
      for (const s of [-1, 1])
        ball(x + 0.034, y + 0.022, z + s * 0.012, 0.03, 0.026, 0.016, 0x7a4a2a);
      ball(x + 0.046, y + 0.006, z, 0.026, 0.028, 0.03, 0x26211d);
      add(
        "cap",
        x + 0.064,
        y + 0.022,
        z,
        0.012,
        0.018,
        0.012,
        0x3a332c,
        "white",
        0,
        0,
        -pi / 2,
      );
      for (const s of [-1, 1]) {
        ball(x + 0.05, y + 0.03, z + s * 0.016, 0.007, 0.007, 0.005, 0x0e0e0e);
        add(
          "box",
          x - 0.006,
          y + 0.006,
          z + s * 0.022,
          0.06,
          0.022,
          0.008,
          0x6e4c2c,
          "white",
          0,
          0,
          0.12,
        );
        add(
          "box",
          x - 0.004,
          y + 0.001,
          z + s * 0.025,
          0.012,
          0.012,
          0.004,
          0xe9e2d2,
        );
      }
      add(
        "box",
        x - 0.06,
        y + 0.012,
        z,
        0.05,
        0.006,
        0.026,
        0x5b4128,
        "white",
        0,
        0,
        0.3,
      );
    },
    14,
  );
}

export function skeletonBike() {
  art();
  const r = variation(52419);
  const state = { at: null, now: 0, seen: false };
  group(10.26, 0, -20.49, pi / 2, () => {
    const post = frame(r);
    bag(post, r);
    drive();
    cable();
    vine(r);
    notice();
    group(HB[0], 0, Z0, steer, () => {
      const b = front(r, state);
      const spot = [b.bx - 0.04, b.soil + 0.03, 0.05];
      spot.perchDx = b.bw / 2 + 0.04;
      spot.perchDy = b.top - spot[1] + 0.03;
      sparrow(spot, state);
      touch(
        b.bell[0],
        b.bell[1],
        b.bell[2],
        0.05,
        1.5,
        () => "Ring the old bell",
        (audio) => {
          state.at = state.now;
          audio?.toy?.(
            "crank",
            [
              [83, 0.5],
              [82, 0.5],
              [79, 1],
            ],
            0.11,
          );
          if (!state.seen) {
            state.seen = true;
            worked.listen?.("egg", {
              id: "skeleton-bike",
              name: "It’s a garden now",
              line: "Tried the rusted bell on the bike chained to the last lamp before the corner since 2019, and woke the sparrow who sleeps in its basket of marigolds.",
            });
          }
        },
        () => state.at === null,
      );
    });
  });
}
