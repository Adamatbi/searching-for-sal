// A rainforest under Lou Byrne's air conditioner. Lou never takes the unit
// out of his second-floor window at 45, and the pan in its case still holds
// the last of Tuesday's rain, so every eight or ten seconds a drop gathers
// on the back corner, swells and lets go. It has been landing on the same
// spot of the flag outside Tiny Town for years. The concrete has spalled
// into a little basin there, a crack runs from it to the foot of the shop
// window, and the wet has grown its own world: a damp halo on the flag,
// cushions of bright moss with their red stalks and capsules up, a fern
// rooted in the seam against the bulkhead, and a patch of liverwort holding
// up its tiny green umbrellas. A woodlouse lives there. At seven
// centimetres it is a jungle, and the drop comes down out of the sky.
import * as T from "three";
import { add, line, group, shapes, animateParts, pi } from "./render.js";
import { blade } from "./vines.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

const { sin, cos, min, max, sqrt, hypot, atan2 } = Math;

// 45 Hudson (east side) stands in group(15.35, 0, 12, -π/2): world x =
// 15.35 - local z, world z = 12 + local x. The window unit is in the third
// bay of the second floor (sashes.js units[1], bay x 2.916). Its galvanized
// case runs out to local z 0.4345 with its bottom at 4.1 + 0.479 = 4.579;
// the drip gathers on the street-side corner at local x 3.236, z 0.428,
// just clear of the sill's drip lip (z 0.373). That is world (14.922,
// 4.579, 15.236), over the east flags (x 13.47..15.37, z 14.325..16.235).
// Everything here is built in a frame at the foot of the drop with the
// building's own axes: +z out to the street, +x along the front towards
// the lobby door; the bulkhead face of Tiny Town's window is at z -0.316.
const at = { x: 14.922, z: 15.236 };
const source = 4.579; // where the drop hangs, above the flag
const seam = -0.311; // just in front of the bulkhead
const fall = sqrt((2 * source) / 9.81); // 0.966 s
const pool = 0.0034; // the water surface in the basin

const damp = [0xaaa59c, 0x9d978d, 0x8e887e];
const mosses = [0x5c8f2c, 0x4d7f27, 0x6f9e33, 0x3f6d24, 0x7aa83a];
const ferns = [0x5f9a3c, 0x4f8a36, 0x3f7432, 0x6aa448];

const q = new T.Quaternion(),
  e = new T.Euler(),
  p = new T.Vector3(),
  s = new T.Vector3();

export function dripMoss() {
  shapes.duetMossDisc ??= new T.CircleGeometry(0.5, 16);
  shapes.duetDrop ??= new T.SphereGeometry(0.5, 12, 8);
  shapes.duetRipple ??= new T.TorusGeometry(1, 0.035, 4, 36);
  const r = variation(4545);
  // Flat discs on the flag, lying face up.
  const disc = (x, z, w, d, y, col, yaw = 0) =>
    add("duetMossDisc", x, y, z, w, d, 1, col, "stone", -pi / 2, yaw, 0);

  const state = {
    last: -1,
    // drop: 'forming' from 'born' to 'ripe', then falling from 'drop'.
    born: -1,
    ripe: 0,
    dropAt: -1,
    size: 0.0028,
    splash: -10,
    hurry: false,
    caught: false,
    glisten: -100,
  };
  const think = (time) => {
    if (time === state.last) return;
    state.last = time;
    if (state.born < 0) {
      state.born = time;
      state.ripe = time + 6 + 4 * r();
    }
    if (state.dropAt < 0) {
      if (state.hurry || time >= state.ripe) {
        // Let go: a drop that was only just starting is a small one.
        const k = min(
          1,
          (time - state.born) / max(0.1, state.ripe - state.born),
        );
        state.size = 0.0028 * (0.55 + 0.45 * k);
        state.dropAt = time;
        state.caught = state.hurry;
        state.hurry = false;
      }
    } else if (time - state.dropAt >= fall) {
      state.splash = state.dropAt + fall;
      if (state.caught) state.glisten = state.splash;
      state.dropAt = -1;
      state.born = time;
      state.ripe = time + 6.5 + 4.5 * r();
    }
  };

  group(at.x, 0, at.z, -pi / 2, () => {
    // ---- The flag: a damp halo, the spalled basin and its crack. ----
    // The halo is darkest under the drop and runs back towards the seam,
    // where the water has nowhere else to go.
    const halo = [
      [0.0, 0.0, 0.26, 0.21, 0],
      [-0.06, -0.14, 0.24, 0.2, 0],
      [-0.1, -0.25, 0.34, 0.12, 0],
      [0.05, -0.08, 0.18, 0.2, 1],
      [-0.03, -0.18, 0.16, 0.16, 1],
      [-0.12, -0.28, 0.26, 0.07, 1],
      [0.0, 0.0, 0.14, 0.12, 2],
    ];
    halo.forEach(([x, z, w, d, k], i) =>
      disc(x, z, w, d, 0.0021 + 0.00015 * i, damp[k], r(-0.4, 0.4)),
    );
    // The basin: a broken rim a shade pale where the surface flaked, a dark
    // floor, and the water.
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * 2 * pi;
      disc(
        0.058 * cos(a),
        0.046 * sin(a),
        r(0.022, 0.034),
        r(0.012, 0.02),
        0.0034,
        0xbab4a8,
        -a,
      );
    }
    disc(0, 0, 0.112, 0.088, 0.0036, 0x5d5850, 0.2);
    add(
      "duetMossDisc",
      0,
      pool + 0.0004,
      0,
      0.096,
      0.074,
      1,
      0x3e4648,
      "white",
      -pi / 2,
      0.2,
      0,
      "dew",
    );
    // Grains of grit in the bottom, seen through the water.
    for (let i = 0; i < 9; i++)
      add(
        "duetDrop",
        r(-0.03, 0.03),
        0.0037,
        r(-0.024, 0.024),
        0.003,
        0.0012,
        0.0025,
        0x8a8174,
      );
    // The crack: from the basin back to the bulkhead, in short slanted runs.
    let cx = -0.01,
      cz = -0.044;
    for (let i = 0; i < 14; i++) {
      const nx = cx - 0.006 + r(-0.012, 0.009),
        nz = cz - (seam + 0.044) / -14;
      const len = hypot(nx - cx, nz - cz);
      add(
        "box",
        (cx + nx) / 2,
        0.0039,
        (cz + nz) / 2,
        0.0022,
        0.0006,
        len,
        0x3b3731,
        "white",
        0,
        atan2(nx - cx, nz - cz),
        0,
      );
      cx = nx;
      cz = nz;
    }
    const crackFoot = { x: cx, z: seam + 0.004 };

    // ---- Moss: cushions along the seam, round the basin and the crack. ----
    const cushions = [];
    const cushion = (x, z, w) => {
      const h = w * r(0.32, 0.5);
      add(
        "ball",
        x,
        h * 0.35,
        z,
        w,
        h,
        w * r(0.75, 1.1),
        mosses[cushions.length % 5],
        "white",
        0,
        r(0, pi),
        0,
        "fur",
      );
      cushions.push({ x, z, w, h });
    };
    for (let i = 0; i < 24; i++)
      cushion(r(-0.32, 0.06), seam + r(0.004, 0.03), r(0.018, 0.034));
    for (let i = 0; i < 14; i++) {
      const a = r(0.5 * pi, 1.75 * pi);
      cushion(0.064 * cos(a), 0.052 * sin(a), r(0.012, 0.022));
    }
    for (let i = 0; i < 12; i++) {
      const t = r(0.15, 0.95);
      cushion(
        -0.01 + (crackFoot.x + 0.01) * t + r(-0.008, 0.008),
        -0.044 + (seam + 0.044) * t,
        r(0.01, 0.018),
      );
    }
    // Sporophytes: red stalks, each with a capsule nodding at the top.
    for (let i = 0; i < 46; i++) {
      const c = cushions[i % cushions.length];
      const x = c.x + r(-0.35, 0.35) * c.w,
        z = c.z + r(-0.3, 0.3) * c.w,
        y = c.h * 0.6,
        H = r(0.011, 0.021),
        lean = r(-0.2, 0.2),
        lx = x + lean * H,
        lz = z + r(-0.15, 0.15) * H;
      line(
        x,
        y,
        z,
        lx,
        y + H,
        lz,
        0.00028,
        i % 3 ? 0x8f3b1d : 0xa8562a,
        "twig",
      );
      add(
        "duetDrop",
        lx + 0.0008,
        y + H - 0.0006,
        lz,
        0.0014,
        0.0026,
        0.0014,
        0x6e4b20,
        "white",
        0,
        0,
        -0.9 - lean,
      );
    }

    // ---- A fern rooted in the seam, its fronds out over the wet. ----
    const fernAt = { x: -0.085, z: seam + 0.006 };
    for (let i = 0; i < 7; i++) {
      const a = -1.15 + (2.3 * i) / 6 + r(-0.12, 0.12),
        len = 0.11 * r(0.55, 1),
        height = 0.1 * r(0.5, 1);
      let X = fernAt.x,
        Y = 0.002,
        Z = fernAt.z;
      for (let j = 1; j <= 8; j++) {
        const t = j / 8,
          v = t * len,
          u = fernAt.x + v * sin(a),
          b = 0.002 + height * (2 * t - 1.6 * t * t),
          w = fernAt.z + v * cos(a);
        line(X, Y, Z, u, b, w, 0.0009, 0x6e8a35, "twig");
        const size = (0.14 - 0.08 * t + 0.15 * sin(t * pi)) * len;
        for (const k of [-1, 1])
          blade(
            u,
            b,
            w,
            size,
            size * 0.3,
            a + k * 0.9,
            0.82 * t - 0.5,
            ferns[(i + j) % 4],
            "lanceolate",
            k * 0.12,
          );
        X = u;
        Y = b;
        Z = w;
      }
    }
    // One late fiddlehead, still curled.
    for (let j = 0; j < 9; j++) {
      const t = j / 8,
        a = t * 1.7 * pi,
        rr = 0.009 * (1 - 0.7 * t);
      add(
        "ball",
        fernAt.x + 0.012,
        0.026 - 0.012 * t + rr * sin(a),
        fernAt.z + 0.012 + rr * cos(a),
        0.004 - 0.002 * t,
        0.004 - 0.002 * t,
        0.004 - 0.002 * t,
        0x7b9b3e,
        "white",
        0,
        0,
        0,
        "fur",
      );
    }
    line(
      fernAt.x + 0.003,
      0.002,
      fernAt.z + 0.004,
      fernAt.x + 0.012,
      0.017,
      fernAt.z + 0.012,
      0.0011,
      0x7b9b3e,
      "twig",
    );

    // ---- Liverwort: forked green ribbons flat on the flag, gemma cups on
    // them, and three umbrellas on stalks. ----
    const wort = { x: -0.22, z: seam + 0.035 };
    for (let i = 0; i < 9; i++) {
      const a = r(0, 2 * pi),
        d = r(0.004, 0.03),
        x = wort.x + d * cos(a),
        z = wort.z + 0.6 * d * sin(a),
        yaw = r(-1.2, 1.2);
      for (const k of [-1, 1]) {
        add(
          "ball",
          x + 0.007 * sin(yaw + k * 0.35),
          0.0026,
          z + 0.007 * cos(yaw + k * 0.35),
          0.008,
          0.0016,
          0.019,
          i % 2 ? 0x2f5d2c : 0x3a6a31,
          "white",
          0,
          yaw + k * 0.35,
          0,
        );
      }
      if (i % 3 === 0)
        add("cap", x, 0.0037, z, 0.0034, 0.0016, 0.0034, 0x4d7d3a, "white", pi);
    }
    for (let i = 0; i < 3; i++) {
      const x = wort.x - 0.012 + 0.013 * i,
        z = wort.z + (i === 1 ? -0.008 : 0.006),
        H = 0.016 + 0.005 * i;
      line(x, 0.003, z, x + 0.001, H, z, 0.0007, 0xb7c27a, "twig");
      add("ball", x + 0.001, H + 0.0008, z, 0.0085, 0.0024, 0.0085, 0x5f8a3a);
      for (let k = 0; k < 9; k++) {
        const a = (k / 9) * 2 * pi;
        line(
          x + 0.001,
          H + 0.0008,
          z,
          x + 0.001 + 0.0062 * cos(a),
          H - 0.0012,
          z + 0.0062 * sin(a),
          0.0006,
          0x6a9640,
          "twig",
        );
      }
    }

    // ---- Beads on the moss after a drop is caught. ----
    const beads = [];
    for (let i = 0; i < 14; i++) {
      const c = cushions[(i * 5) % cushions.length];
      beads.push([
        c.x + r(-0.2, 0.2) * c.w,
        c.h * 0.75,
        c.z + r(-0.2, 0.2) * c.w,
        r(0.0016, 0.0028),
      ]);
    }
    const R = 16;
    animateParts(
      0,
      0,
      0,
      (mat, time) => {
        think(time);
        const age = time - state.glisten;
        const k =
          age < 0
            ? 0
            : age < 0.4
              ? age / 0.4
              : age < 24
                ? 1
                : max(0, 1 - (age - 24) / 6);
        if (k <= 0) return (mat.makeScale(1e-4, 1e-4, 1e-4), false);
        mat.makeScale(1, k, 1);
        return false;
      },
      () => {
        for (const [x, y, z, w] of beads)
          add(
            "duetDrop",
            x,
            y,
            z,
            w,
            w * 0.85,
            w,
            0xdfe8ea,
            "white",
            0,
            0,
            0,
            "dew",
          );
      },
      R,
    );

    // ---- The drop: gathers at the corner of the case, swells, falls. ----
    animateParts(
      0,
      0,
      0,
      (mat, time) => {
        think(time);
        let y, w, h;
        if (state.dropAt < 0) {
          const k = min(
            1,
            max(0, (time - state.born) / max(0.1, state.ripe - state.born)),
          );
          w = 0.0028 * (0.25 + 0.75 * k);
          h = w * (1 + 0.35 * k * k); // it sags as it fills
          y = source - h * 0.5;
        } else {
          const t = time - state.dropAt;
          w = state.size;
          h = w * (1 + 0.25 * min(1, t * 3));
          y = source - w * 0.6 - 4.905 * t * t;
          if (y < pool) return (mat.makeScale(1e-4, 1e-4, 1e-4), false);
        }
        p.set(0, y, 0);
        s.set(w, h, w);
        q.identity();
        mat.compose(p, q, s);
        return false;
      },
      () =>
        add("duetDrop", 0, 0, 0, 1, 1, 1, 0xe8f0f2, "white", 0, 0, 0, "dew"),
      R,
    );
    // Two rings on the water, one after the other.
    for (const lag of [0, 0.18]) {
      animateParts(
        0,
        pool + 0.0006,
        0,
        (mat, time) => {
          think(time);
          const t = time - state.splash - lag;
          if (t < 0 || t > 0.9) return (mat.makeScale(1e-4, 1e-4, 1e-4), false);
          const rad = 0.004 + 0.042 * (1 - (1 - t / 0.9) ** 2);
          e.set(-pi / 2, 0, 0);
          q.setFromEuler(e);
          p.set(0, 0, 0);
          s.set(rad, rad * 0.74, 0.25 * (1 - t / 0.9) + 0.05);
          mat.compose(p, q, s);
          return false;
        },
        () =>
          add(
            "duetRipple",
            0,
            0,
            0,
            1,
            1,
            1,
            0xf2f6f6,
            "white",
            0,
            0,
            0,
            "dew",
          ),
        R,
      );
    }
    // A little crown of spray thrown up where it lands.
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 2 * pi + 0.3,
        sp = 0.16 + 0.05 * (i % 3);
      animateParts(
        0,
        pool,
        0,
        (mat, time) => {
          think(time);
          const t = time - state.splash;
          if (t < 0 || t > 0.32)
            return (mat.makeScale(1e-4, 1e-4, 1e-4), false);
          const d = sp * t;
          p.set(d * cos(a), 0.55 * t - 4.905 * t * t + 0.001, d * sin(a) * 0.8);
          const w = 0.0013 * (1 - t / 0.4);
          s.set(w, w, w);
          q.identity();
          mat.compose(p, q, s);
          return false;
        },
        () =>
          add("duetDrop", 0, 0, 0, 1, 1, 1, 0xeef4f5, "white", 0, 0, 0, "dew"),
        R,
      );
    }

    // ---- A woodlouse doing its rounds between the liverwort and the fern. ----
    const path = [
      [-0.27, seam + 0.05],
      [-0.2, seam + 0.062],
      [-0.13, seam + 0.045],
      [-0.07, seam + 0.035],
      [-0.03, seam + 0.07],
      [-0.08, seam + 0.09],
      [-0.17, seam + 0.08],
      [-0.25, seam + 0.075],
    ];
    const seg = [],
      total = path.reduce((acc, a, i) => {
        const b = path[(i + 1) % path.length],
          l = hypot(b[0] - a[0], b[1] - a[1]);
        seg.push(l);
        return acc + l;
      }, 0);
    const where = (u) => {
      u = ((u % total) + total) % total;
      for (let i = 0; i < path.length; i++) {
        if (u <= seg[i]) {
          const a = path[i],
            b = path[(i + 1) % path.length],
            t = u / seg[i];
          return [
            a[0] + (b[0] - a[0]) * t,
            a[1] + (b[1] - a[1]) * t,
            atan2(b[0] - a[0], b[1] - a[1]),
          ];
        }
        u -= seg[i];
      }
      return [path[0][0], path[0][1], 0];
    };
    const bug = { last: -1, u: 0, rest: 0 };
    animateParts(
      0,
      0,
      0,
      (mat, time) => {
        if (time !== bug.last) {
          const dt = bug.last < 0 ? 0 : min(0.1, max(0, time - bug.last));
          bug.last = time;
          // Walks a few centimetres, stops to feel about, goes on.
          const phase = (time * 0.13) % 1;
          if (phase > 0.3) bug.u += dt * 0.0045;
        }
        const [x, z, yaw] = where(bug.u);
        p.set(x, 0.0035 + 0.0003 * sin(time * 9), z);
        e.set(0, yaw, 0);
        q.setFromEuler(e);
        s.set(1, 1, 1);
        mat.compose(p, q, s);
        return false;
      },
      () => {
        add("ball", 0, 0, 0, 0.0046, 0.0028, 0.0085, 0x6f6b66, "white");
        for (let k = -3; k <= 3; k++)
          add(
            "box",
            0,
            0.0011,
            k * 0.0011,
            0.0044 - 0.0005 * Math.abs(k),
            0.0007,
            0.0003,
            0x4f4b47,
          );
        for (const k of [-1, 1]) {
          line(
            0.0007 * k,
            0.0006,
            0.0042,
            0.0026 * k,
            0.001,
            0.0068,
            0.00018,
            0x5a5550,
          );
          line(
            0.0009 * k,
            0.0004,
            -0.0042,
            0.0016 * k,
            0.0003,
            -0.0054,
            0.00016,
            0x5a5550,
          );
        }
      },
      R,
    );
  });

  // ---- Catch a drop: stand in the basin and the next one is yours. ----
  let first = true;
  touch(
    at.x,
    0.01,
    at.z,
    0.07,
    0.6,
    () => "Catch a drop",
    (audio) => {
      state.hurry = true;
      // A tick as it lets go of the case, the plink as it lands, and a
      // smaller one as the bead runs off.
      audio?.toy?.(
        "comb",
        [
          [107, 1],
          [93, 0.35],
          [98, 1],
        ],
        fall,
      );
      if (first) {
        first = false;
        worked.listen?.("egg", {
          id: "drip-moss",
          name: "A rainforest in a drip",
          line: "Caught a drop from Lou Byrne's air conditioner, four and a half metres up. Years of them have grown moss, a fern and a forest of tiny umbrellas outside Tiny Town.",
        });
      }
    },
  );
}
