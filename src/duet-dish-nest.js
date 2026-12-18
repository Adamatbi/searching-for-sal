// A pair of mourning doves nesting in a satellite dish on the roof of 50.
//
// The old dish stands on a weighted roof mount in the front corner of the
// deck, by the party wall with 48. The August storm bent the mount and the
// dish sagged back until it was staring at the sky. The picture went that
// night. A week later two mourning doves found a bowl that held still in the
// wind, and built the kind of nest doves build: a few dozen twigs laid more
// or less across each other, so thin you can see the eggs from underneath.
// This is their third brood of the year, and a late one. One sits all day,
// the other spends the afternoon on the front rail and every so often goes
// off over the street and comes back with one more twig. Somebody's
// Christmas tinsel from last year has been wound twice round a feed strut.
//
// A card zip-tied to the mast, in felt pen: "TV out since August. Not
// fixing it till they move out. — 4F". Under it in pencil: "2 eggs!!"
//
// "Peek into the dish" makes the sitting bird half stand and fluff up, so
// for a moment you can see the two white eggs under her.
import * as T from "three";
import {
  add,
  box,
  pole,
  ring,
  line,
  ball,
  plane,
  group,
  canvas,
  shapes,
  solid,
  animateParts,
  pi,
} from "./render.js";
import { lampPower } from "./moment.js";
import { write } from "./handwriting.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

const { sin, cos, atan2, max, min, PI } = Math;

// 50 Hudson is building 6, on the west side at the far end: group(-4, 0,
// -18, pi/2), roof deck at y 13.55. In the roof frame x runs along the front
// (world z = -18 - x), z runs from the front parapet (z -0.124) back into the
// roof (world x = -4 + z). The chimney is at (-4.08, -2.688), the two seats
// of the roof meeting at x -2 to 0, z -2.4. The mount stands clear of both.
const mount = { x: -3.2, z: -1.3, top: 0.82 };
// The dish: a 90 cm prime-focus reflector. Built with its axis up (+y),
// tipped back by TILT and turned by AIM so that it stares south-west and
// mostly at the sky.
const F = 0.33,
  R = 0.45,
  TILT = 0.49,
  AIM = (3 * pi) / 4;
const depth = (r) => (r * r) / (4 * F);
const axis = new T.Vector3(
  sin(TILT) * sin(AIM),
  cos(TILT),
  sin(TILT) * cos(AIM),
);
const vertex = new T.Vector3(mount.x, mount.top, mount.z).addScaledVector(
  axis,
  0.11,
);
const dishM = new T.Matrix4().compose(
  vertex,
  new T.Quaternion().setFromEuler(new T.Euler(TILT, AIM, 0, "YXZ")),
  new T.Vector3(1, 1, 1),
);
const toRoof = (x, y, z) => new T.Vector3(x, y, z).applyMatrix4(dishM);

// The tilted bowl is lowest a little in from its low rim; the nest sits there.
const NEST_R = 0.31;
const nest = toRoof(0, depth(NEST_R), NEST_R);
// The mate perches on the rim beside the nest to hand over a twig, and the
// rest of the time on the top rail of the front parapet (y 1.114).
const rimAngle = 0.7;
const rimPerch = toRoof(
  R * sin(rimAngle),
  depth(R) + 0.004,
  R * cos(rimAngle),
).add(new T.Vector3(0, 0.056, 0));
const railPerch = new T.Vector3(-2.55, 1.114 + 0.056, -0.124);

const tan_ = 0xb8a58f,
  buff = 0xc8ad9c,
  grey = 0x9b9184,
  galv = 0xa9aca9,
  steel = 0x7e8285;

function materials() {
  if (shapes.duetDish) return;
  // A closed reflector shell, 9 mm thick, with a rolled lip.
  const pts = [];
  const n = 18;
  for (let i = 0; i <= n; i++) {
    const r = (R * i) / n;
    pts.push(new T.Vector2(max(r, 0.0005), depth(r)));
  }
  pts.push(new T.Vector2(R + 0.004, depth(R) - 0.004));
  for (let i = n; i >= 0; i--) {
    const r = (R * i) / n;
    pts.push(new T.Vector2(max(r, 0.0005), depth(r) - 0.009));
  }
  shapes.duetDish = new T.LatheGeometry(pts, 48);

  canvas("duetDishNote", 256, 190, (c, w, h) => {
    c.fillStyle = "#f4efe2";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(90,130,190,0.35)";
    c.lineWidth = 1.2;
    for (let y = 46; y < h; y += 26) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
    }
    c.strokeStyle = "rgba(200,70,70,0.5)";
    c.beginPath();
    c.moveTo(0, 30);
    c.lineTo(w, 30);
    c.stroke();
    write(c, "TV out since August.|Not fixing it till|they move out.", 14, 64, {
      who: "the tenant in 4F at 50",
      px: 27,
      tool: "felt",
      color: "#1c2556",
      leading: 26,
    });
    write(c, "— 4F", 180, 146, {
      who: "the tenant in 4F at 50",
      px: 24,
      tool: "felt",
      color: "#1c2556",
    });
    write(c, "2 eggs!!", 20, 176, {
      who: "a visitor on the roof of 50",
      px: 22,
      tool: "pencil",
      color: "#55524d",
    });
    // A little dove doodle in pencil beside it.
    c.strokeStyle = "#5b5853";
    c.lineWidth = 1.6;
    c.beginPath();
    c.ellipse(132, 168, 14, 7, -0.15, 0, PI * 2);
    c.moveTo(144, 164);
    c.arc(149, 162, 5, PI, PI * 2.9);
    c.moveTo(119, 171);
    c.lineTo(103, 176);
    c.lineTo(119, 166);
    c.stroke();
    c.fillStyle = "#e9d3cb";
    c.globalAlpha = 0.15;
    c.fillRect(0, 0, w, h);
  });
}

// A mourning dove built at the origin facing +z: small round head, plump
// pinkish-buff body held a little nose-up, long pointed tail. Wings are
// separate so they can open (see wing()).
function doveBody(withLegs = true) {
  add("ball", 0, 0, 0, 0.085, 0.082, 0.17, tan_, "white", -0.3, 0, 0);
  add("ball", 0, -0.01, 0.04, 0.074, 0.072, 0.085, buff, "white", -0.3, 0, 0);
  add("ball", 0, 0.024, -0.03, 0.07, 0.03, 0.12, grey, "white", -0.3, 0, 0);
  // Tail: long and pointed, with white tips to the outer feathers.
  add(
    "ball",
    0,
    -0.008,
    -0.135,
    0.036,
    0.012,
    0.15,
    0x8c8279,
    "white",
    -0.18,
    0,
    0,
  );
  for (const s of [-1, 1])
    add(
      "ball",
      s * 0.011,
      -0.02,
      -0.2,
      0.012,
      0.006,
      0.03,
      0xebe7e0,
      "white",
      -0.18,
      0,
      0,
    );
  if (withLegs)
    for (const s of [-1, 1]) {
      line(
        s * 0.014,
        -0.035,
        0.015,
        s * 0.016,
        -0.056,
        0.02,
        0.0025,
        0xc46a6a,
        "twig",
      );
      line(
        s * 0.016,
        -0.056,
        0.02,
        s * 0.016,
        -0.056,
        0.038,
        0.002,
        0xc46a6a,
        "twig",
      );
    }
}
function doveHead() {
  // Built round the neck at (0, 0.04, 0.07).
  ball(0, 0.052, 0.088, 0.04, 0.04, 0.046, 0xb7a38e);
  add(
    "ball",
    0,
    0.048,
    0.113,
    0.007,
    0.007,
    0.02,
    0x2b2421,
    "white",
    0.15,
    0,
    0,
  );
  for (const s of [-1, 1]) {
    ball(s * 0.016, 0.057, 0.094, 0.011, 0.011, 0.011, 0x8fb3c9);
    ball(s * 0.0195, 0.057, 0.095, 0.0065, 0.0075, 0.0075, 0x0e0d0c);
    ball(s * 0.019, 0.042, 0.081, 0.004, 0.006, 0.006, 0x1b1917);
  }
}
const shoulder = (s) => [s * 0.034, 0.024, 0.015];
function wing(s) {
  // Spread, the wing reaches out along s*x from the shoulder.
  const [x, y, z] = shoulder(s);
  add(
    "ball",
    x + s * 0.1,
    y,
    z - 0.02,
    0.2,
    0.012,
    0.085,
    0x9d9184,
    "white",
    0,
    s * 0.18,
    0,
  );
  add(
    "ball",
    x + s * 0.15,
    y - 0.001,
    z - 0.04,
    0.1,
    0.01,
    0.05,
    0x5d5853,
    "white",
    0,
    s * 0.3,
    0,
  );
  for (let k = 0; k < 3; k++)
    ball(
      x + s * (0.03 + 0.022 * k),
      y + 0.006,
      z - 0.012 - 0.008 * k,
      0.012,
      0.004,
      0.01,
      0x24201d,
    );
}

const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const clamp01 = (t) => max(0, min(1, t));
function lerpAngle(a, b, t) {
  let d = ((b - a + PI) % (2 * PI)) - PI;
  if (d < -PI) d += 2 * PI;
  return a + d * t;
}

export function dishNest() {
  materials();
  const r = variation(50117);
  const state = { now: 0, base: 0, peek: -1e9 };
  const E = new T.Euler(),
    Q = new T.Quaternion(),
    S = new T.Vector3(),
    P = new T.Vector3(),
    M = new T.Matrix4(),
    W = new T.Matrix4();

  group(-4, 0, -18, pi / 2, () =>
    group(0, 13.55, 0, 0, () => {
      // ---- The weighted roof mount -------------------------------------
      const { x: mx, z: mz, top } = mount;
      for (const a of [pi / 4, -pi / 4])
        box(mx, 0.02, mz, 1.12, 0.04, 0.05, steel, "white", a, 0, 0, "metal");
      for (let k = 0; k < 4; k++) {
        const a = pi / 4 + (k * pi) / 2,
          bx = mx + 0.5 * cos(a),
          bz = mz + 0.5 * sin(a);
        box(bx, 0.135, bz, 0.39, 0.19, 0.19, 0x8f8b84, "stone", -a, 0, 0);
        for (const s of [-1, 1])
          box(
            bx + s * 0.09 * cos(a),
            0.2305,
            bz - s * 0.09 * sin(a),
            0.13,
            0.002,
            0.13,
            0x3a3835,
            "white",
            -a,
          );
      }
      solid(mx, 0.11, mz, 0.95, 0.22, 0.95);
      pole(mx, top / 2 + 0.03, mz, 0.022, top, galv, "white", "metal");
      solid(mx, 0.5, mz, 0.06, 0.9, 0.06);
      for (let k = 0; k < 4; k++) {
        const a = pi / 4 + (k * pi) / 2;
        line(
          mx,
          0.42,
          mz,
          mx + 0.4 * cos(a),
          0.05,
          mz + 0.4 * sin(a),
          0.008,
          galv,
          "pole",
          "white",
          "metal",
        );
      }
      // The bent elbow, and the arm out to the back of the dish.
      const dishBack = vertex.clone().addScaledVector(axis, -0.03);
      ball(mx, top + 0.03, mz, 0.06, 0.06, 0.06, steel);
      line(
        mx,
        top + 0.03,
        mz,
        dishBack.x,
        dishBack.y,
        dishBack.z,
        0.018,
        galv,
        "pole",
        "white",
        "metal",
      );
      // A rust run down the mast from the bent clamp.
      line(
        mx + 0.021,
        top - 0.02,
        mz,
        mx + 0.021,
        top - 0.32,
        mz,
        0.004,
        0x8a4f2a,
        "twig",
      );

      // The card zip-tied to the mast, facing the middle of the roof (+x).
      plane(
        mx + 0.026,
        0.58,
        mz,
        0.15,
        0.111,
        0xffffff,
        "duetDishNote",
        pi / 2,
        0,
        0.03,
      );
      for (const y of [0.627, 0.533]) {
        box(mx, y, mz, 0.05, 0.005, 0.05, 0x161616);
        box(mx + 0.03, y, mz + 0.03, 0.012, 0.005, 0.004, 0x161616);
      }

      // ---- The dish ----------------------------------------------------
      group(
        vertex.x,
        vertex.y,
        vertex.z,
        AIM,
        () => {
          add("duetDish", 0, 0, 0, 1, 1, 1, 0xd4d6d0, "white");
          ring(0, depth(R), 0, R, 0.006, 0xc7c9c3, pi / 2);
          box(0, -0.035, 0, 0.13, 0.04, 0.13, steel, "white", 0, 0, 0, "metal");
          // Three feed struts to the LNB at the focus, leaving the low
          // side of the bowl clear (where the nest is).
          const lnb = [0, F + 0.01, 0];
          const feet = [-pi / 2, pi / 6, (5 * pi) / 6].map((a) => [
            R * cos(a) * 0.97,
            depth(R * 0.97),
            R * sin(a) * 0.97,
          ]);
          for (const f of feet)
            line(
              f[0],
              f[1],
              f[2],
              lnb[0],
              lnb[1],
              lnb[2],
              0.006,
              0xb9bbb6,
              "pole",
              "white",
              "metal",
            );
          add("cap", 0, F - 0.012, 0, 0.065, 0.05, 0.065, 0x3c3e40);
          box(0, F + 0.04, 0, 0.05, 0.075, 0.055, 0x4b4d4f);
          // The coax, taped down one strut and round the back.
          const hi = feet[0];
          line(
            0,
            F + 0.07,
            0,
            hi[0],
            hi[1] + 0.01,
            hi[2] - 0.01,
            0.0035,
            0x1a1a1a,
            "pole",
          );
          line(
            hi[0],
            hi[1] + 0.01,
            hi[2] - 0.01,
            0,
            -0.03,
            -0.3,
            0.0035,
            0x1a1a1a,
            "pole",
          );
          line(0, -0.03, -0.3, 0, -0.05, -0.02, 0.0035, 0x1a1a1a, "pole");
          // Last year's tinsel, wound twice round the strut nearest the nest.
          const a = new T.Vector3(...feet[1]),
            b = new T.Vector3(...lnb),
            d = b.clone().sub(a).normalize(),
            u = new T.Vector3(0, 1, 0).cross(d).normalize(),
            v = d.clone().cross(u);
          let prev = null;
          for (let i = 0; i <= 40; i++) {
            const s = 0.15 + 0.45 * (i / 40),
              phi = i * 0.32,
              p = a
                .clone()
                .lerp(b, s)
                .addScaledVector(u, 0.012 * cos(phi))
                .addScaledVector(v, 0.012 * sin(phi));
            if (prev)
              line(
                prev.x,
                prev.y,
                prev.z,
                p.x,
                p.y,
                p.z,
                0.0035,
                0xe2e6ea,
                "pole",
                "white",
                "metal",
              );
            if (i % 2 === 0)
              add(
                "ball",
                p.x,
                p.y,
                p.z,
                0.014,
                0.003,
                0.009,
                i % 6 ? 0xdfe4ea : 0xf0f2f5,
                "white",
                r(0, 3),
                r(0, 3),
                0,
                "metal",
              );
            prev = p;
          }
          // Whitewash on the lip below the nest: doves are not tidy.
          for (let k = 0; k < 5; k++) {
            const ang = r(-0.6, 0.6),
              rr = R - r(0.01, 0.06);
            add(
              "ball",
              rr * sin(ang),
              depth(rr) + 0.002,
              rr * cos(ang),
              r(0.008, 0.02),
              0.003,
              r(0.008, 0.016),
              0xeeeee6,
            );
          }
        },
        1,
        TILT,
        0,
      );

      // The loose end of the tinsel, hanging free from the strut and
      // turning in the wind. Built in the roof frame so it hangs plumb.
      {
        const foot = [
          R * cos(pi / 6) * 0.97,
          depth(R * 0.97),
          R * sin(pi / 6) * 0.97,
        ];
        const t0 = new T.Vector3(...foot)
          .lerp(new T.Vector3(0, F + 0.01, 0), 0.6)
          .applyMatrix4(dishM);
        animateParts(
          t0.x,
          t0.y,
          t0.z,
          (mat, time) => {
            const g = 0.6 + 0.4 * sin(time * 0.31) * sin(time * 0.17 + 1);
            mat.makeRotationFromEuler(
              E.set(
                0.35 * g * sin(time * 1.9),
                time * 0.8,
                0.3 * g * sin(time * 1.3 + 1),
                "YXZ",
              ),
            );
            return false;
          },
          () => {
            for (let k = 0; k < 6; k++) {
              const y0 = t0.y - 0.022 * k,
                y1 = y0 - 0.022;
              line(
                t0.x,
                y0,
                t0.z,
                t0.x + 0.003 * sin(k),
                y1,
                t0.z,
                0.0035,
                0xe2e6ea,
                "pole",
                "white",
                "metal",
              );
              add(
                "ball",
                t0.x,
                y1,
                t0.z,
                0.016,
                0.004,
                0.006,
                0xf0f2f5,
                "white",
                0,
                k * 0.9,
                0,
                "metal",
              );
            }
          },
          18,
        );
      }

      // ---- The nest: a flimsy platform of twigs ------------------------
      const twig = [0x7a6447, 0x5e4d38, 0x8d7a5c, 0x6b5a44, 0x9c8a6c, 0x574a3c];
      for (let i = 0; i < 95; i++) {
        const ang = r(0, pi * 2),
          rad = Math.sqrt(r(0, 1)) * 0.1,
          cx = nest.x + rad * cos(ang),
          cz = nest.z + rad * sin(ang),
          dir = r(0, pi * 2),
          len = r(0.05, 0.12),
          // A shallow saucer: the middle sits lower than the edge.
          y = nest.y + 0.004 + (rad / 0.1) * 0.016 + r(0, 0.014);
        line(
          cx - (len / 2) * cos(dir),
          y + r(-0.004, 0.004),
          cz - (len / 2) * sin(dir),
          cx + (len / 2) * cos(dir),
          y + r(-0.004, 0.006),
          cz + (len / 2) * sin(dir),
          r(0.0012, 0.0024),
          twig[i % twig.length],
          "twig",
        );
      }
      // A few long strays over the lip, and a downy feather.
      for (let i = 0; i < 5; i++) {
        const dir = r(-1.2, 1.2) + AIM - pi,
          L = r(0.14, 0.2);
        line(
          nest.x,
          nest.y + 0.018,
          nest.z,
          nest.x - L * sin(dir),
          nest.y + r(-0.02, 0.01),
          nest.z - L * cos(dir),
          0.0016,
          twig[i],
          "twig",
        );
      }
      add(
        "ball",
        nest.x + 0.09,
        nest.y + 0.03,
        nest.z - 0.05,
        0.03,
        0.006,
        0.018,
        0xe5e1da,
        "white",
        0.3,
        0.8,
        0,
      );
      // Two white eggs, hidden under the sitting bird.
      for (const s of [-1, 1])
        add(
          "ball",
          nest.x + s * 0.019,
          nest.y + 0.03,
          nest.z + s * 0.006,
          0.022,
          0.022,
          0.03,
          0xf5f2ec,
          "white",
          0,
          0.5,
          0,
        );

      const PERIOD = 84;
      const cycle = (time) => {
        if (lampPower.value > 0.5) return 10;
        return (((time - state.base) % PERIOD) + PERIOD) % PERIOD;
      };

      // ---- The sitting dove ------------------------------------------
      const sit = nest.clone().add(new T.Vector3(0, 0.062, 0));
      const sitYaw = AIM;
      const rise = (time) => {
        const t = time - state.peek;
        if (t < 0 || t > 5) return 0;
        return t < 0.6
          ? ease(t / 0.6)
          : t < 3.8
            ? 1
            : 1 - ease((t - 3.8) / 1.2);
      };
      const sitPose = (mat, time) => {
        state.now = time;
        const e = rise(time);
        const breathe = 1 + 0.025 * sin(time * 2.4);
        const fluff = 1 + 0.12 * e;
        P.set(0, 0.048 * e, 0);
        Q.setFromEuler(E.set(0.28 - 0.22 * e, sitYaw, 0, "YXZ"));
        S.set(fluff * breathe, fluff * breathe, fluff);
        mat.compose(P, Q, S);
        return false;
      };
      animateParts(
        sit.x,
        sit.y,
        sit.z,
        sitPose,
        () => group(sit.x, sit.y, sit.z, 0, () => doveBody(false)),
        24,
      );
      // Folded wings ride with the body.
      for (const s of [-1, 1])
        animateParts(
          sit.x,
          sit.y,
          sit.z,
          (mat, time) => {
            sitPose(mat, time);
            const e = rise(time);
            const [x, y, z] = shoulder(s);
            W.makeTranslation(x, y, z)
              .multiply(M.makeRotationZ(s * 0.35 * e))
              .multiply(new T.Matrix4().makeRotationY(s * 1.38))
              .multiply(new T.Matrix4().makeTranslation(-x, -y, -z));
            mat.multiply(W);
            return false;
          },
          () => group(sit.x, sit.y, sit.z, 0, () => wing(s)),
          24,
        );
      // Her head turns now and then, and toward her mate when he is on the rim.
      const neck = [0, 0.04, 0.07];
      animateParts(
        sit.x,
        sit.y,
        sit.z,
        (mat, time) => {
          sitPose(mat, time);
          const u = cycle(time);
          let turn = 0.55 * sin(time * 0.13) * sin(time * 0.047 + 2);
          if (u > 47 && u < 58) {
            const want = atan2(rimPerch.x - sit.x, rimPerch.z - sit.z) - sitYaw;
            turn = lerpAngle(turn, want, ease(min(u - 47, 58 - u) / 0.8) * 0.9);
          }
          W.makeTranslation(...neck)
            .multiply(M.makeRotationY(turn))
            .multiply(
              new T.Matrix4().makeTranslation(-neck[0], -neck[1], -neck[2]),
            );
          mat.multiply(W);
          return false;
        },
        () => group(sit.x, sit.y, sit.z, 0, doveHead),
        24,
      );

      // ---- The mate, bringing twigs ----------------------------------
      const far = new T.Vector3(-6, 7.5, 26);
      const out = new T.CatmullRomCurve3([
        railPerch,
        new T.Vector3(-2.4, 1.9, 2.4),
        new T.Vector3(-3.5, 4.5, 12),
        far,
      ]);
      const home = new T.CatmullRomCurve3([
        far,
        new T.Vector3(1.5, 5, 10),
        new T.Vector3(0.6, 2.4, 2.2),
        new T.Vector3(-1.4, 1.5, 0.0),
        rimPerch,
      ]);
      const back = new T.CatmullRomCurve3([
        rimPerch,
        new T.Vector3(-2.0, 1.7, -0.6),
        railPerch,
      ]);
      const railYaw = atan2(rimPerch.x - railPerch.x, rimPerch.z - railPerch.z);
      const rimYaw = atan2(nest.x - rimPerch.x, nest.z - rimPerch.z);
      const tang = new T.Vector3();
      const mate = {
        pos: new T.Vector3(),
        yaw: 0,
        level: 0,
        flap: 0,
        fold: 1.38,
        twig: 0,
        size: 1,
      };
      const fly = (curve, s, from, to, t0, t1, u) => {
        curve.getPoint(s, mate.pos);
        curve.getTangent(min(0.999, max(0.001, s)), tang);
        const yaw = atan2(tang.x, tang.z);
        mate.yaw = lerpAngle(
          lerpAngle(from, yaw, clamp01((u - t0) / 0.5)),
          to,
          clamp01((u - (t1 - 0.5)) / 0.5),
        );
        mate.level = 0.3 - 0.6 * tang.y;
        const open = min(clamp01((u - t0) / 0.3), clamp01((t1 - u) / 0.3));
        mate.fold = 1.38 * (1 - open) + 0.12 * open;
        mate.flap = open * 0.85 * sin(u * 2 * PI * 5.5);
      };
      const mateAt = (time) => {
        const u = cycle(time);
        mate.size = 1;
        mate.flap = 0;
        mate.fold = 1.38;
        mate.level = 0;
        mate.twig = u >= 42 && u < 53 ? 1 : 0;
        if (u < 30 || u >= 61) {
          mate.pos.copy(railPerch);
          mate.yaw = railYaw + 0.35 * sin(time * 0.09) * sin(time * 0.031);
        } else if (u < 34)
          fly(out, ease((u - 30) / 4), railYaw, atan2(-1, 3), 30, 34, u);
        else if (u < 42) {
          mate.pos.copy(far);
          mate.size = 1e-4;
        } else if (u < 47) {
          const s = (u - 42) / 5;
          fly(home, 1 - (1 - s) * (1 - s), atan2(1, -3), rimYaw, 42, 47, u);
          // Glides in for the last stretch.
          if (u > 45) mate.flap *= 0.25;
        } else if (u < 58) {
          mate.pos.copy(rimPerch);
          mate.yaw = rimYaw;
          // Leans in to hand over the twig.
          mate.level =
            u > 51.5 && u < 53.5 ? 0.35 * sin(((u - 51.5) / 2) * PI) : 0;
        } else fly(back, ease((u - 58) / 3), rimYaw, railYaw, 58, 61, u);
        return mate;
      };
      const matePose = (mat, time) => {
        const m = mateAt(time);
        P.copy(m.pos).sub(railPerch);
        Q.setFromEuler(E.set(m.level, m.yaw, 0, "YXZ"));
        S.setScalar(m.size);
        mat.compose(P, Q, S);
        return false;
      };
      animateParts(
        railPerch.x,
        railPerch.y,
        railPerch.z,
        matePose,
        () =>
          group(railPerch.x, railPerch.y, railPerch.z, 0, () => {
            doveBody(true);
            doveHead();
          }),
        40,
      );
      for (const s of [-1, 1])
        animateParts(
          railPerch.x,
          railPerch.y,
          railPerch.z,
          (mat, time) => {
            matePose(mat, time);
            const [x, y, z] = shoulder(s);
            W.makeTranslation(x, y, z)
              .multiply(M.makeRotationZ(s * mate.flap))
              .multiply(new T.Matrix4().makeRotationY(s * mate.fold))
              .multiply(new T.Matrix4().makeTranslation(-x, -y, -z));
            mat.multiply(W);
            return false;
          },
          () => group(railPerch.x, railPerch.y, railPerch.z, 0, () => wing(s)),
          40,
        );
      // The twig in his beak.
      animateParts(
        railPerch.x,
        railPerch.y,
        railPerch.z,
        (mat, time) => {
          matePose(mat, time);
          mat.multiply(
            W.makeScale(
              mate.twig || 1e-4,
              mate.twig || 1e-4,
              mate.twig || 1e-4,
            ),
          );
          return false;
        },
        () =>
          group(railPerch.x, railPerch.y, railPerch.z, 0, () => {
            line(
              -0.05,
              0.046,
              0.112,
              0.055,
              0.05,
              0.12,
              0.0018,
              0x7a6447,
              "twig",
            );
            line(
              0.02,
              0.048,
              0.117,
              0.045,
              0.06,
              0.13,
              0.0012,
              0x7a6447,
              "twig",
            );
          }),
        40,
      );

      // ---- Peek into the dish ------------------------------------------
      let found = false;
      touch(
        nest.x,
        nest.y + 0.05,
        nest.z,
        0.16,
        2.2,
        () => "Peek into the dish",
        (audio) => {
          state.peek = state.now;
          // Her soft, mournful coo: oo-WOO-oo, oo, oo.
          audio?.toy?.(
            "comb",
            [
              [62, 1.1],
              [66, 0.7],
              [62, 1.6],
              [0, 0.6],
              [60, 1.1],
              [60, 1.1],
              [60, 1.3],
            ],
            0.24,
          );
          if (!found) {
            found = true;
            worked.listen?.("egg", {
              id: "dish-nest",
              name: "Not till they move out",
              line: "Found a pair of mourning doves nesting in the bowl of a sagging satellite dish on the roof of 50, two white eggs under the sitting bird. The card on the mast says the TV has been out since August.",
            });
          }
        },
      );
    }),
  );

  if (typeof window !== "undefined")
    window.__duetDishNest = {
      peek: () => (state.peek = state.now),
      visit: () => (state.base = state.now - 28),
    };
}
