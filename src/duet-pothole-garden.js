// A pothole at the east curb, in the gap between the blue car and the
// place the station wagon left. The city filled it twice and twice it came
// back, so in September Mrs Park on the fourth floor of 45 (she can see it
// from her front window, down the block) filled it herself: a shopping bag
// of potting soil, three pansies at a dollar a pot from the Greenmarket, a
// purple kale for Halloween week, a sprig off her rosemary and a little moss
// lifted from between the flags. In the middle, sunk to her base in the
// soil, stands the plastic swan off Robin and Lou's birthday cake, en pointe,
// one leg up behind. A card taped to a popsicle stick asks the drivers
// nicely. The watering can is a red seltzer cap with a bendy straw pushed
// through its side and a paper clip for a handle.
//
// The leaves shiver when the street's gusts come down the block. Water the
// garden and the little can lifts, tips, sprinkles, and the soil goes dark
// where the water lands, drying back over a minute or so.
import * as T from "three";
import {
  add,
  ball,
  line,
  plane,
  group,
  canvas,
  animateParts,
  pi,
} from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";
import { write } from "./handwriting.js";

const { sin, cos, max, sqrt } = Math;
const sway = new T.Euler();

// On the asphalt just off the east gutter, centred 20 cm short of it. The
// group turns so that local +z faces west, out across the road, and local
// +x runs south along the curb. Road top is y = -0.12.
const at = { x: 9.1, y: -0.12, z: -2.06, yaw: -pi / 2 };
const bed = { w: 0.5, d: 0.375 }; // the broken hole, across the canvas
const mound = { rx: 0.19, rz: 0.14 }; // the soil inside it
const lift = 0.003;

const soil = 0x3b2b20,
  soilWet = 0x1f150e,
  tar = 0x2d2b29,
  leafPansy = 0x3e6a2f,
  leafPansyLight = 0x55813c,
  moss = 0x5f7a35,
  mossLight = 0x7a9440;

// Height of the soil's top at a point in the bed.
function soilY(x, z) {
  const q = 1 - (x / mound.rx) ** 2 - (z / mound.rz) ** 2;
  return 0.004 + 0.007 * sqrt(max(0, q));
}

// The street's gusts, on the same clock and shape as the washing line's.
function gust(t) {
  const s = sin((2 * pi * t) / 23 + 0.6 * sin((2 * pi * t) / 61));
  return max(0, s) ** 2;
}
const ease = (s) => (s <= 0 ? 0 : s >= 1 ? 1 : s * s * (3 - 2 * s));

function canvases() {
  // The hole: a broken lip of asphalt, crumbled pale where the tires
  // chewed it, a dark wall going down, and soil inside.
  canvas("duetPotholeBed", 512, 384, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const rand = variation(4807);
    const edge = (scale, rough, seed) => {
      const r = variation(seed),
        pts = [],
        n = 46;
      const bumps = Array.from({ length: 5 }, (_, j) => [
        j + 2,
        r(0, 2 * pi),
        r(0.4, 1),
      ]);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 2 * pi;
        let k = 1;
        for (const [f, ph, amp] of bumps)
          k += (rough * amp * sin(f * a + ph)) / 3;
        k += rough * 0.4 * (r() - 0.5);
        pts.push([
          w / 2 + (w / 2) * scale * k * cos(a),
          h / 2 + (h / 2) * scale * k * sin(a),
        ]);
      }
      c.beginPath();
      pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
    };
    // The worn lip, a shade paler than the road where the stones show.
    edge(0.95, 0.16, 11);
    c.fillStyle = "#4f4b46";
    c.fill();
    for (let i = 0; i < 900; i++) {
      const a = rand(0, 2 * pi),
        k = rand(0.8, 0.95);
      c.fillStyle = rand() < 0.5 ? "#6d675f" : "#38352f";
      c.fillRect(
        w / 2 + (w / 2) * k * cos(a),
        h / 2 + (h / 2) * k * sin(a),
        rand(1, 4),
        rand(1, 4),
      );
    }
    // The wall of the hole, in shade.
    edge(0.85, 0.14, 23);
    c.fillStyle = "#1d1b19";
    c.fill();
    // Soil, crumbly, a little lighter where it has dried at the edges.
    edge(0.79, 0.1, 37);
    const g = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.42);
    g.addColorStop(0, "#3a2a1f");
    g.addColorStop(1, "#55402f");
    c.fillStyle = g;
    c.fill();
    for (let i = 0; i < 700; i++) {
      const a = rand(0, 2 * pi),
        k = sqrt(rand()) * 0.76;
      c.fillStyle = ["#2a1d15", "#5d4835", "#463326", "#6b6158"][
        (rand() * 4) | 0
      ];
      c.fillRect(
        w / 2 + (w / 2) * k * cos(a),
        h / 2 + (h / 2) * k * sin(a),
        rand(1, 3),
        rand(1, 3),
      );
    }
  });
  // The card on the stick, in Mrs Park's careful hand, in green felt pen.
  canvas("duetPotholeCard", 384, 256, (c, w, h) => {
    c.fillStyle = "#f2eee0";
    c.fillRect(0, 0, w, h);
    // Faint blue rules: it is half an index card.
    c.strokeStyle = "rgba(120,150,200,0.45)";
    c.lineWidth = 2;
    for (let y = 64; y < h; y += 44) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
    }
    c.strokeStyle = "rgba(210,110,120,0.5)";
    c.beginPath();
    c.moveTo(0, 30);
    c.lineTo(w, 30);
    c.stroke();
    const ink = "#1f5a3a";
    write(c, "PLEASE DON’T", w / 2, 72, {
      who: "park",
      px: 46,
      tool: "felt",
      color: ink,
      align: "center",
    });
    write(c, "PARK ON MY", w / 2, 128, {
      who: "park",
      px: 46,
      tool: "felt",
      color: ink,
      align: "center",
    });
    write(c, "GARDEN", w / 2, 186, {
      who: "park",
      px: 52,
      tool: "felt",
      color: ink,
      align: "center",
    });
    c.strokeStyle = ink;
    c.lineWidth = 4;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(w / 2 - 92, 202);
    c.quadraticCurveTo(w / 2, 212, w / 2 + 96, 200);
    c.stroke();
    write(c, "thank you!  — Mrs Park, 45", w - 22, 238, {
      who: "park",
      px: 24,
      tool: "felt",
      color: "#6a2f5a",
      align: "right",
    });
    // A little pansy face in the corner.
    c.fillStyle = "#5b3a8e";
    for (const [x, y] of [
      [36, 214],
      [52, 214],
    ]) {
      c.beginPath();
      c.arc(x, y, 9, 0, 2 * pi);
      c.fill();
    }
    c.fillStyle = "#e8c23a";
    c.beginPath();
    c.arc(44, 228, 11, 0, 2 * pi);
    c.fill();
    c.fillStyle = "#2b1d3a";
    c.beginPath();
    c.arc(44, 226, 4, 0, 2 * pi);
    c.fill();
  });
}

// A leaf lying out from a crown: an ellipsoid with its length on local z,
// turned to 'a' and tilted up by 'tilt'.
function leaf(x, y, z, a, tilt, len, wide, thick, col) {
  const ca = cos(tilt);
  add(
    "ball",
    x + 0.5 * len * sin(a) * ca,
    y + 0.5 * len * sin(tilt),
    z + 0.5 * len * cos(a) * ca,
    wide,
    thick,
    len,
    col,
    "white",
    -tilt,
    a,
    0,
  );
}

// A pansy, its face on local +z of its own little frame.
const varieties = [
  [0x4a2a7d, 0xe9c22f, 0x2a1838], // purple over yellow
  [0xf0d43a, 0xf0d43a, 0x3a1f3e], // yellow with a dark face
  [0x3b2470, 0x5a3a9a, 0x1d1030], // deep violet
  [0xf4f0f2, 0xf4f0f2, 0x5b2a74], // white with a purple face
];
function pansy(x, y, z, yaw, pitch, kind, scale = 1) {
  const [upper, lower, blotch] = varieties[kind];
  group(
    x,
    y,
    z,
    yaw,
    () => {
      for (const s of [-1, 1])
        add(
          "ball",
          s * 0.0062,
          0.0075,
          -0.0004,
          0.0135,
          0.0125,
          0.0022,
          upper,
          "white",
          0,
          0,
          s * 0.3,
        );
      for (const s of [-1, 1])
        add(
          "ball",
          s * 0.0095,
          -0.0008,
          0.0004,
          0.011,
          0.0095,
          0.0022,
          lower,
          "white",
          0,
          0,
          s * 0.5,
        );
      add("ball", 0, -0.0085, 0.0009, 0.0155, 0.012, 0.0022, lower, "white");
      add("ball", 0, -0.0028, 0.0021, 0.0095, 0.008, 0.0012, blotch, "white");
      ball(0, 0.0006, 0.0028, 0.0028, 0.0026, 0.0022, 0xf2c63a);
    },
    scale,
    pitch,
  );
}

// One pansy plant: a clump of leaves and a few flowers on short stems,
// all trembling together about the crown.
function pansyPlant(x, z, seed, kinds, rigs) {
  const rand = variation(seed),
    y = soilY(x, z);
  rigs.push(
    animateParts(
      x,
      y,
      z,
      (m, time) => {
        const g = gust(time + seed * 0.01);
        const a = (0.05 * g + 0.006) * sin(9.5 * time + seed),
          b = (0.04 * g + 0.004) * sin(7.3 * time + seed * 0.7);
        m.makeRotationFromEuler(sway.set(a, 0, b));
      },
      () => {
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * 2 * pi + rand(-0.3, 0.3);
          leaf(
            x,
            y,
            z,
            a,
            rand(0.25, 0.6),
            rand(0.024, 0.034),
            rand(0.015, 0.02),
            0.004,
            rand() < 0.5 ? leafPansy : leafPansyLight,
          );
        }
        kinds.forEach((kind, i) => {
          // Flowers lean out to the road and the light.
          const a = (i - (kinds.length - 1) / 2) * 0.9 + rand(-0.25, 0.25),
            r = rand(0.012, 0.024),
            fx = x + r * sin(a),
            fz = z + r * cos(a),
            fy = y + rand(0.045, 0.065);
          line(x, y + 0.004, z, fx, fy - 0.004, fz, 0.0012, 0x4c7a33);
          pansy(
            fx,
            fy,
            fz,
            a * 0.6,
            -0.55 - rand(0, 0.25),
            kind,
            rand(1.25, 1.5),
          );
        });
      },
      9,
    ),
  );
}

// An ornamental kale: grey-green ruffled outside, magenta at the heart.
function kale(x, z, rigs) {
  const rand = variation(7712),
    y = soilY(x, z);
  rigs.push(
    animateParts(
      x,
      y,
      z,
      (m, time) => {
        const g = gust(time + 3);
        m.makeRotationFromEuler(
          sway.set(
            0.012 * g * sin(6 * time),
            0,
            0.012 * g * sin(5.1 * time + 1),
          ),
        );
      },
      () => {
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * 2 * pi + rand(-0.15, 0.15),
            len = rand(0.06, 0.072),
            tilt = rand(0.3, 0.45);
          leaf(
            x,
            y + 0.004,
            z,
            a,
            tilt,
            len,
            0.05,
            0.007,
            i % 2 ? 0x6f8a78 : 0x7c947f,
          );
          // The frilled margin, frosted pale.
          for (let k = 0; k < 4; k++) {
            const u = 0.45 + 0.15 * k,
              s = k % 2 ? 1 : -1,
              ex = x + u * len * sin(a) * cos(tilt) + s * 0.02 * cos(a),
              ez = z + u * len * cos(a) * cos(tilt) - s * 0.02 * sin(a);
            ball(
              ex,
              y + 0.006 + u * len * sin(tilt),
              ez,
              0.012,
              0.006,
              0.012,
              0xa9b9a6,
            );
          }
        }
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * 2 * pi + 0.4;
          leaf(
            x,
            y + 0.01,
            z,
            a,
            rand(0.55, 0.75),
            rand(0.038, 0.046),
            0.034,
            0.006,
            i % 2 ? 0x9c5f8a : 0xb06b97,
          );
        }
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * 2 * pi + 1.1;
          leaf(
            x,
            y + 0.016,
            z,
            a,
            rand(0.95, 1.2),
            0.026,
            0.024,
            0.006,
            0xd27aa8,
          );
        }
        ball(x, y + 0.03, z, 0.016, 0.014, 0.016, 0xe08ab6);
      },
      9,
    ),
  );
}

// A sprig of rosemary pushed into the soil, a few blue flowers on it.
function rosemary(x, z, rigs) {
  const rand = variation(3390),
    y = soilY(x, z);
  rigs.push(
    animateParts(
      x,
      y,
      z,
      (m, time) => {
        const g = gust(time + 1.5);
        m.makeRotationFromEuler(
          sway.set(
            (0.07 * g + 0.008) * sin(12 * time),
            0,
            (0.05 * g + 0.006) * sin(10.2 * time + 2),
          ),
        );
      },
      () => {
        for (let s = 0; s < 3; s++) {
          const a = s * 2.1 + rand(-0.3, 0.3),
            lean = rand(0.12, 0.3),
            h = rand(0.1, 0.14);
          const tx = x + h * sin(lean) * sin(a),
            tz = z + h * sin(lean) * cos(a),
            ty = y + h * cos(lean);
          line(x, y - 0.01, z, tx, ty, tz, 0.0016, 0x6b5a3e);
          for (let k = 1; k < 15; k++) {
            const u = k / 15,
              px = x + (tx - x) * u,
              py = y - 0.01 + (ty - y + 0.01) * u,
              pz = z + (tz - z) * u;
            for (const side of [-1, 1]) {
              const b = a + side * (1.2 + 0.3 * sin(k * 2.7)) + k * 0.9;
              const l = 0.011 * (1 - 0.35 * u);
              line(
                px,
                py,
                pz,
                px + l * sin(b),
                py + l * 0.55,
                pz + l * cos(b),
                0.0011,
                k % 3 ? 0x4c6648 : 0x617a5c,
              );
            }
            if (s === 1 && k % 5 === 3)
              ball(px + 0.004, py + 0.003, pz, 0.004, 0.0035, 0.004, 0x9fb7e6);
          }
        }
      },
      9,
    ),
  );
}

// The little plastic swan off the twins' birthday cake: white tutu, pink tights,
// arms rounded over her head, one leg out behind.
function swan(x, z) {
  const y = soilY(x, z) - 0.002;
  group(
    x,
    y,
    z,
    0.25,
    () => {
      add("cap", 0, 0.0015, 0, 0.018, 0.004, 0.018, 0xf2ede4);
      const tights = 0xf2c9c0,
        skin = 0xf0d2c3,
        white = 0xfaf8f3;
      line(0, 0.003, 0.0005, 0, 0.03, 0, 0.0011, tights);
      line(0, 0.03, 0, 0, 0.034, -0.017, 0.0011, tights);
      ball(0, 0.0035, 0.0008, 0.0022, 0.0018, 0.003, white);
      ball(0, 0.031, 0, 0.026, 0.0045, 0.026, white);
      ball(0, 0.0335, 0, 0.02, 0.003, 0.02, 0xffffff);
      ball(0, 0.037, 0, 0.0062, 0.0105, 0.005, 0xf4b8c6);
      ball(0, 0.0445, 0, 0.0052, 0.0058, 0.0052, skin);
      ball(0, 0.0455, -0.0026, 0.0026, 0.0026, 0.0026, 0x3a2a20);
      for (const s of [-1, 1]) {
        // Feathers over the ears, and the arms in a ring over the head.
        ball(
          s * 0.0028,
          0.0465,
          -0.0006,
          0.0026,
          0.0016,
          0.0034,
          white,
          "white",
        );
        line(s * 0.003, 0.04, 0, s * 0.0072, 0.047, 0.001, 0.0008, skin);
        line(
          s * 0.0072,
          0.047,
          0.001,
          s * 0.0018,
          0.0535,
          0.0012,
          0.0008,
          skin,
        );
      }
    },
    1,
    -0.06,
    0.07,
  );
}

// The card on the popsicle stick, leaning back a little.
function sign(x, z) {
  const y = soilY(x, z);
  group(
    x,
    y,
    z,
    0.12,
    () => {
      add("box", 0, 0.035, -0.002, 0.0095, 0.115, 0.0022, 0xd8b885, "wood");
      plane(0, 0.075, 0.0002, 0.075, 0.05, 0xffffff, "duetPotholeCard");
      plane(0, 0.075, -0.0034, 0.075, 0.05, 0xe8e3d3, "white", pi);
      // Two bits of tape over the stick, round the back.
      for (const dy of [0.062, 0.088])
        add("box", 0, dy, -0.0039, 0.022, 0.009, 0.0006, 0xe9e2c4, "white");
    },
    1,
    -0.14,
  );
}

const rigs = [];
export function potholeGarden() {
  canvases();
  const state = {
    start: null,
    pending: false,
    watered: 0,
    seen: false,
    wet: 0,
    wetFrom: 0,
  };
  // Where the can stands (on the soil at the front right) and where its
  // straw is when it rests, relative to the can.
  const can = { x: 0.165, z: 0.075 },
    spout = [-0.03, 0.018, 0];
  const canY = soilY(can.x, can.z);
  const pourOf = (time) => {
    if (state.pending) {
      state.start = time;
      state.pending = false;
    }
    if (state.start === null) return { t: 99, p: 0 };
    const t = time - state.start;
    const p = t < 0.5 ? ease(t / 0.5) : t < 2.2 ? 1 : ease(1 - (t - 2.2) / 0.6);
    return { t, p };
  };
  group(at.x, at.y, at.z, at.yaw, () => {
    plane(0, lift, 0, bed.w, bed.d, 0xffffff, "duetPotholeBed", 0, -pi / 2);
    // The soil, heaped a little proud of the road.
    ball(0, 0.004, 0, mound.rx * 2, 0.014, mound.rz * 2, soil, "stone");
    // Where the water goes, spreading out from under the straw.
    rigs.push(
      animateParts(
        can.x - 0.035,
        0,
        can.z,
        (m, time) => {
          const { t } = pourOf(time);
          let s = 0;
          if (state.start !== null) {
            const grow = ease((t - 0.6) / 2.6),
              dry = ease((t - 40) / 30);
            s = max(state.wetFrom * (1 - ease(t / 3)), grow) * (1 - dry);
            state.wet = s;
          }
          m.makeScale(max(0.001, s), 1, max(0.001, s));
          return state.start === null || t > 70.5;
        },
        () =>
          ball(
            0,
            0.0047,
            0,
            mound.rx * 2 + 0.008,
            0.0146,
            mound.rz * 2 + 0.008,
            soilWet,
            "stone",
          ),
        12,
      ),
    );
    // Crumbs and loose stones round the hole: bits of the road.
    const rand = variation(2219);
    for (let i = 0; i < 13; i++) {
      const a = rand(0, 2 * pi),
        k = rand(1.0, 1.25);
      add(
        "pebble",
        0.25 * k * cos(a),
        0.004,
        0.19 * k * sin(a),
        rand(0.012, 0.03),
        rand(0.008, 0.014),
        rand(0.012, 0.028),
        rand() < 0.6 ? tar : 0x47433e,
        "stone",
        rand(0, 1),
        rand(0, 6),
        rand(0, 1),
      );
    }
    // Moss lifted from between the flags, in cushions round the rim.
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 2 * pi + rand(-0.15, 0.15);
      if (cos(a) > 0.6 && sin(a) > 0.1) continue; // leave the can its place
      const k = rand(0.82, 0.97),
        mx = mound.rx * k * cos(a),
        mz = mound.rz * k * sin(a);
      ball(
        mx,
        soilY(mx, mz) + 0.002,
        mz,
        rand(0.022, 0.036),
        rand(0.008, 0.012),
        rand(0.02, 0.03),
        rand() < 0.5 ? moss : mossLight,
      );
    }
    // Soil crumbs on the asphalt, where it was tipped in from the bag.
    for (let i = 0; i < 18; i++) {
      const a = rand(-0.8, 0.8),
        k = rand(1.0, 1.4);
      add(
        "pebble",
        0.21 * k * cos(a + pi),
        0.0035,
        0.16 * k * sin(a + pi),
        0.007,
        0.004,
        0.007,
        0x46352a,
        "stone",
        0,
        rand(0, 6),
        0,
      );
    }
    kale(0.065, -0.03, rigs);
    pansyPlant(-0.115, -0.045, 41, [0, 1, 0], rigs);
    pansyPlant(-0.06, 0.07, 57, [2, 3], rigs);
    pansyPlant(0.13, -0.065, 73, [1, 2, 3], rigs);
    rosemary(-0.015, -0.085, rigs);
    swan(0.015, 0.06);
    sign(-0.15, 0.1);
    // The bottle-cap watering can: it lifts, tips toward the plants and
    // sets down again.
    rigs.push(
      animateParts(
        can.x,
        canY,
        can.z,
        (m, time) => {
          const { t, p } = pourOf(time);
          m.makeRotationZ(0.75 * p).setPosition(0, 0.035 * p, 0);
          return t > 3;
        },
        () => {
          group(can.x, canY, can.z, 0, () => {
            add("pole", 0, 0.0065, 0, 0.03, 0.013, 0.03, 0xc8231d);
            add("pole", 0, 0.0128, 0, 0.026, 0.0009, 0.026, 0xa81b16);
            // Ribs round the cap.
            for (let k = 0; k < 16; k++) {
              const a = (k / 16) * 2 * pi;
              add(
                "box",
                0.0149 * cos(a),
                0.0065,
                0.0149 * sin(a),
                0.0012,
                0.012,
                0.0012,
                0xd53029,
                "white",
                0,
                -a,
              );
            }
            // The bendy straw through its side, and its paper-clip handle.
            line(
              -0.012,
              0.007,
              0,
              spout[0],
              spout[1],
              spout[2],
              0.0022,
              0xf4f1ea,
            );
            line(-0.02, 0.0115, 0, -0.022, 0.0125, 0, 0.0024, 0xe5dfd2);
            ball(
              spout[0],
              spout[1],
              spout[2],
              0.0044,
              0.0016,
              0.0044,
              0x3b6fb0,
            );
            line(0.004, 0.013, 0, 0.004, 0.024, 0, 0.0005, 0xb8bcc0);
            line(0.004, 0.024, 0, 0.013, 0.024, 0, 0.0005, 0xb8bcc0);
            line(0.013, 0.024, 0, 0.013, 0.012, 0, 0.0005, 0xb8bcc0);
          });
        },
        9,
      ),
    );
    // Drops from the straw while the can is tipped.
    for (let k = 0; k < 6; k++) {
      const sx = can.x + spout[0],
        sy = canY + spout[1],
        sz = can.z + spout[2];
      rigs.push(
        animateParts(
          sx,
          sy,
          sz,
          (m, time) => {
            const { t } = pourOf(time);
            if (t < 0.55 || t > 2.35) {
              m.makeScale(0.001, 0.001, 0.001);
              return t > 2.35;
            }
            // Where the straw's end is with the can tipped and lifted.
            const th = 0.75,
              ex = spout[0] * cos(th) - spout[1] * sin(th),
              ey = spout[0] * sin(th) + spout[1] * cos(th) + 0.035;
            const u = ((((t - 0.55) * 2.4 + k / 6) % 1) + 1) % 1;
            m.makeTranslation(
              ex - spout[0] - 0.008 * u,
              ey - spout[1] - 0.06 * u * u,
              0.003 * sin(k * 2.1) * u,
            );
          },
          () => ball(sx, sy, sz, 0.0028, 0.0042, 0.0028, 0xcfe3f0, "white"),
          9,
        ),
      );
    }
  });
  touch(
    at.x,
    at.y + 0.03,
    at.z,
    0.3,
    2.2,
    () => "Water the pothole garden",
    (audio) => {
      state.wetFrom = state.wet;
      state.pending = true;
      state.watered++;
      for (const m of rigs) m.asleep = false;
      audio?.toy?.(
        "marble",
        [
          [96, 0.25],
          [93, 0.25],
          [98, 0.25],
          [95, 0.25],
          [100, 0.5],
        ],
        0.12,
      );
      if (!state.seen) {
        state.seen = true;
        worked.listen?.("egg", {
          id: "pothole-garden",
          name: "Please don’t park",
          line: "Watered the garden Mrs Park from 45 planted in a pothole at the east curb: pansies, a purple kale, rosemary, and the plastic swan off the twins' birthday cake, en pointe in the soil.",
        });
      }
    },
  );
}
