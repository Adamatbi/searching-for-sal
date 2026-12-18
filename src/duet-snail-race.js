// The Snail 500. Since the rain the tree bed north of the bicycle has been
// full of snails, and some kids borrowed three of them for a race on the
// flag beside it, in front of 46: three chalk lanes, a START and a FINISH, a
// checkered flag, bottle caps for lane numbers and a lettuce leaf for the
// winner. Each runner has a dab of nail polish on its shell so the kids can
// tell them apart: Ruby in red, Blue Moon in blue and Disco in glitter.
// Jules's pop calls the races from her window on the third floor, the way he
// calls a doubleheader between the sanitation truck and the bakery van.
// The scoreboard has the results so far. Race four started on Monday.
// The snails crawl at a few millimetres a second, mostly the wrong way,
// leaving slime that shines behind them. When one wanders too far a kid puts
// it back on the start line. Get small enough and you can cheer for Disco:
// the eye stalks go up and it puts on a little speed, for about a second
// and a half.
import * as T from "three";
import {
  add,
  line,
  plane,
  group,
  canvas,
  shapes,
  animateParts,
  pi,
} from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";
import { hand } from "./handwriting.js";

const { sin, cos, min, max, atan2, hypot } = Math;

// The flag at the building side of the snail bed (bed 0, x 0.505 to 1.615),
// on the west sidewalk. The drawing reads from the curb, START nearest the
// bed and FINISH toward the buildings, so a plane with ry π/2 and rx -π/2:
// the canvas top points to -x and its right-hand edge to -z.
const P = { x: -0.8, z: -0.3, w: 0.9, h: 1.0 }; // w spans z, h spans x
const px = 1000; // canvas pixels a metre
const W = P.w * px,
  H = P.h * px;
const wz = (u) => P.z + P.w / 2 - u / px; // canvas column to world z
const wx = (v) => P.x - P.h / 2 + v / px; // canvas row to world x
// Lanes, start and finish in canvas pixels.
const lane = [120, 240, 360],
  laneEdges = [60, 180, 300, 420],
  startV = 880,
  finishV = 180;
const kid = "snail race kid aged 8";
const chalkLift = 0.0003,
  slimeLift = 0.0011;

const runners = [
  // name, polish, lane, speed (m/s), how it wanders, head start (m)
  {
    name: "RUBY",
    polish: 0xc8162a,
    lane: 0,
    speed: 0.0024,
    bend: 0.9,
    seed: 4471,
    s0: 0.19,
  },
  {
    name: "BLUE MOON",
    polish: 0x2348b0,
    lane: 1,
    speed: 0.0019,
    bend: -16,
    fade: 0.4,
    seed: 1893,
    s0: 0.27,
  },
  {
    name: "DISCO",
    polish: 0xb9a6f0,
    lane: 2,
    speed: 0.0028,
    bend: 2.6,
    seed: 7302,
    s0: 0.11,
  },
];
const L = 0.52, // how far one gets before a kid carries it back
  ds = 0.004,
  N = Math.round(L / ds);

// Each runner's way across the flag, worked out once. It sets off for the
// finish and soon thinks better of it; the kerb of the bed, the joints and
// the scoreboard are where it turns back.
function course(r) {
  const rand = variation(r.seed);
  const p0 = [rand(), rand(), rand()].map((v) => v * 2 * pi);
  let x = wx(startV) - 0.012,
    z = wz(lane[r.lane]),
    yaw = pi / 2 + (rand() - 0.5) * 0.4;
  const pts = [[x, z, yaw]];
  for (let i = 1; i <= N; i++) {
    const s = i * ds;
    // A steady bend of its own, then a slow wander on top.
    let k =
      r.bend * (r.fade ? max(0, 1 - s / r.fade) : 1) +
      3.2 * sin(s * 17 + p0[0]) +
      2.1 * sin(s * 41 + p0[1]) +
      1.2 * sin(s * 7 + p0[2]);
    // Turn back from the edges of the flag and the kerb of the bed.
    const nx = x - sin(yaw) * 0.06,
      nz = z - cos(yaw) * 0.06;
    if (nx > -0.33 || nx < -1.9 || nz > 0.8 || nz < -0.8) {
      const want = atan2(-(-1.0 - x), -(0 - z));
      let d = want - yaw;
      d = atan2(sin(d), cos(d));
      k += 18 * Math.sign(d);
    }
    yaw += k * ds;
    x -= sin(yaw) * ds;
    z -= cos(yaw) * ds;
    pts.push([x, z, yaw]);
  }
  return pts;
}
const paths = runners.map(course);
function along(path, s) {
  const f = min(N, max(0, s / ds)),
    i = min(N - 1, Math.floor(f)),
    t = f - i;
  const [ax, az, ay] = path[i],
    [bx, bz, by] = path[i + 1];
  let dy = by - ay;
  dy = atan2(sin(dy), cos(dy));
  return [ax + (bx - ax) * t, az + (bz - az) * t, ay + dy * t];
}

// Chalk on the flag: lines laid on their side, letters pressed hard, then
// the grit of the concrete taking bits away.
function drawing() {
  canvas("duetSnailTrack", W, H, (c, w, h) => {
    const r = variation(3305);
    c.clearRect(0, 0, w, h);
    c.lineCap = "round";
    c.lineJoin = "round";
    const stroke = (pts, col, width) => {
      c.strokeStyle = col;
      c.lineWidth = width;
      c.beginPath();
      pts.forEach(([u, v], i) => (i ? c.lineTo(u, v) : c.moveTo(u, v)));
      c.stroke();
    };
    // A wobbly ruled line, the way a kid walks backwards drawing one.
    const rule = (u0, v0, u1, v1, col, width) => {
      const pts = [];
      for (let k = 0; k <= 12; k++) {
        const t = k / 12;
        pts.push([
          u0 + (u1 - u0) * t + r(-2, 2),
          v0 + (v1 - v0) * t + r(-2, 2),
        ]);
      }
      stroke(pts, col, width);
    };
    const white = "#efe9dc",
      yellow = "#f4dc7c",
      pink = "#f2a9b1",
      blue = "#9ecbe0",
      green = "#b5dc9a";
    // The lanes.
    for (const u of laneEdges) rule(u, startV + 18, u, finishV - 12, white, 7);
    rule(laneEdges[0] - 8, startV, laneEdges[3] + 8, startV, yellow, 11);
    rule(laneEdges[0] - 8, finishV, laneEdges[3] + 8, finishV, pink, 11);
    // A second finish line, because the first was crooked.
    rule(laneEdges[0], finishV + 14, laneEdges[3], finishV + 14, pink, 4);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = yellow;
    c.font = hand(kid, 62, "chalk");
    c.fillText("START", 240, startV + 62);
    c.fillStyle = pink;
    c.font = hand(kid, 60, "chalk");
    c.fillText("FINISH", 230, finishV - 48);
    // The runners' names down their lanes, written sideways at the start.
    c.font = hand(kid, 30, "chalk");
    runners.forEach((run, i) => {
      c.save();
      c.translate(lane[i], startV - 120);
      c.rotate(-pi / 2);
      c.fillStyle = [pink, blue, "#e3c8f5"][i];
      c.fillText(run.name, 0, 0);
      c.restore();
    });
    // The checkered flag, on a pole, waving.
    stroke(
      [
        [470, 230],
        [468, 40],
      ],
      white,
      7,
    );
    for (let a = 0; a < 4; a++)
      for (let b = 0; b < 3; b++) {
        const u = 472 + a * 24,
          v = 44 + b * 24 + 7 * sin(a * 1.4);
        c.strokeStyle = white;
        c.lineWidth = 3;
        c.strokeRect(u, v, 24, 24);
        if ((a + b) % 2 === 0) {
          c.fillStyle = white;
          c.fillRect(u + 2, v + 2, 20, 20);
        }
      }
    // The scoreboard.
    const box = [520, 250, 350, 520];
    rule(box[0], box[1], box[0] + box[2], box[1], white, 6);
    rule(box[0] + box[2], box[1], box[0] + box[2], box[1] + box[3], white, 6);
    rule(box[0] + box[2], box[1] + box[3], box[0], box[1] + box[3], white, 6);
    rule(box[0], box[1] + box[3], box[0], box[1], white, 6);
    c.textAlign = "left";
    c.fillStyle = yellow;
    c.font = hand(kid, 54, "chalk");
    c.fillText("SNAIL 500", box[0] + 30, box[1] + 50);
    rule(box[0] + 28, box[1] + 82, box[0] + 290, box[1] + 84, yellow, 4);
    const rows = [
      ["RACE 1", "RUBY", pink],
      ["RACE 2", "all asleep", white],
      ["RACE 3", "BLUE MOON", blue],
      ["", "(went home)", blue],
      ["RACE 4", "still going", green],
    ];
    rows.forEach(([a, b, col], i) => {
      const v = box[1] + 140 + i * 66;
      c.fillStyle = white;
      c.font = hand(kid, 36, "chalk");
      if (a) c.fillText(a, box[0] + 22, v);
      c.fillStyle = col;
      c.font = hand(kid, i === 3 ? 28 : 36, "chalk");
      c.fillText(b, box[0] + 150, v);
    });
    c.fillStyle = blue;
    c.font = hand(kid, 28, "chalk");
    c.fillText("called by POP", box[0] + 120, box[1] + box[3] - 30);
    // An arrow up at the third floor, for anyone who doubts it.
    stroke(
      [
        [box[0] + 330, box[1] + box[3] - 30],
        [box[0] + 330, box[1] + box[3] - 110],
      ],
      blue,
      4,
    );
    stroke(
      [
        [box[0] + 316, box[1] + box[3] - 92],
        [box[0] + 330, box[1] + box[3] - 112],
        [box[0] + 344, box[1] + box[3] - 92],
      ],
      blue,
      4,
    );
    // A little snail with a crown by the scoreboard.
    c.strokeStyle = green;
    c.lineWidth = 4;
    c.beginPath();
    for (let k = 0; k <= 40; k++) {
      const a = k * 0.42,
        rr = 4 + k * 0.7;
      const u = 700 + rr * cos(a),
        v = 160 + rr * sin(a);
      k ? c.lineTo(u, v) : c.moveTo(u, v);
    }
    c.stroke();
    stroke(
      [
        [660, 194],
        [750, 194],
        [762, 176],
      ],
      green,
      4,
    );
    stroke(
      [
        [684, 128],
        [690, 110],
        [700, 124],
        [710, 108],
        [718, 126],
      ],
      yellow,
      3,
    );
    // The concrete's tooth.
    for (let j = 0; j < 26000; j++)
      c.clearRect(r(0, w), r(0, h), r(0.4, 3), r(0.6, 4.5));
  });
  plane(
    P.x,
    chalkLift,
    P.z,
    P.w,
    P.h,
    0xffffff,
    "duetSnailTrack",
    pi / 2,
    -pi / 2,
    0,
    "chalk",
  );
}

// Bottle caps, open side up, with lane numbers in marker on the liners.
function caps() {
  shapes.duetSnailCap ??= new T.CylinderGeometry(0.5, 0.5, 1, 21);
  const colors = [0xb52a22, 0x2a4f9a, 0xc9a43e];
  runners.forEach((run, i) => {
    canvas("duetSnailCap" + i, 64, 64, (c, w, h) => {
      c.clearRect(0, 0, w, h);
      c.fillStyle = "#e9e4d6";
      c.beginPath();
      c.arc(32, 32, 29, 0, 2 * pi);
      c.fill();
      c.fillStyle = "#1b1b22";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = hand("snail race kid aged 8", 44, "felt");
      c.fillText(String(i + 1), 32, 35);
    });
    const x = wx(startV) + 0.05,
      z = wz(lane[i]);
    add(
      "duetSnailCap",
      x,
      0.003,
      z,
      0.029,
      0.006,
      0.029,
      colors[i],
      "white",
      0,
      0,
      0,
      "metal",
    );
    plane(
      x,
      0.0062,
      z,
      0.025,
      0.025,
      0xffffff,
      "duetSnailCap" + i,
      pi / 2,
      -pi / 2,
    );
  });
}

// The prize: a lettuce leaf past the finish line, a bit curled.
function lettuce() {
  shapes.duetSnailBead ??= new T.SphereGeometry(0.5, 14, 10);
  const x = wx(80),
    z = wz(240);
  group(x, 0, z, 0.5, () => {
    add(
      "duetSnailBead",
      0,
      0.004,
      0,
      0.07,
      0.006,
      0.05,
      0xa9d36f,
      "white",
      0.08,
      0,
      0.05,
    );
    add(
      "duetSnailBead",
      0.014,
      0.006,
      -0.008,
      0.045,
      0.006,
      0.034,
      0x93c45c,
      "white",
      -0.12,
      0.4,
      0.1,
    );
    add(
      "duetSnailBead",
      -0.017,
      0.005,
      0.009,
      0.04,
      0.005,
      0.03,
      0xbfe08a,
      "white",
      0.1,
      -0.3,
      -0.06,
    );
    line(-0.032, 0.006, 0.002, 0.03, 0.008, -0.004, 0.0018, 0xe9f0c8);
  });
  // Two stubs of chalk by the scoreboard.
  line(
    wx(780) + 0.005,
    0.006,
    wz(500),
    wx(780) + 0.03,
    0.006,
    wz(530),
    0.006,
    0xf3de7c,
  );
  line(wx(820), 0.0055, wz(470), wx(830), 0.0055, wz(430), 0.0055, 0xf2b0b6);
}

// A garden snail at true size: about six and a half centimetres head to
// tail, its shell under three across, facing -z.
function snailBody(polish, glitter) {
  const skin = 0x8a7762,
    dark = 0x6f5d4b;
  add(
    "duetSnailBead",
    0,
    0.0016,
    0.002,
    0.019,
    0.0032,
    0.064,
    0xa89782,
    "white",
    0,
    0,
    0,
    "dew",
  );
  add(
    "duetSnailBead",
    0,
    0.0036,
    0.002,
    0.015,
    0.0075,
    0.056,
    skin,
    "white",
    0,
    0,
    0,
    "dew",
  );
  add(
    "duetSnailBead",
    0,
    0.0028,
    0.03,
    0.009,
    0.005,
    0.022,
    skin,
    "white",
    0,
    0,
    0,
    "dew",
  );
  add(
    "duetSnailBead",
    0,
    0.0075,
    -0.022,
    0.011,
    0.012,
    0.02,
    dark,
    "white",
    -0.3,
    0,
    0,
    "dew",
  );
  for (const s of [-1, 1])
    line(
      0.002 * s,
      0.0055,
      -0.03,
      0.005 * s,
      0.0035,
      -0.037,
      0.0008,
      dark,
      "twig",
      "white",
      "dew",
    );
  // The shell, with its whorl showing on both sides.
  add(
    "duetSnailWhorl",
    0,
    0.0185,
    0.006,
    0.0135,
    0.0125,
    0.0095,
    0xffffff,
    "duetSnailShell",
    0,
    pi / 2,
    -0.12,
  );
  // The polish, a thick dab on the top of the shell.
  add(
    "duetSnailBead",
    0,
    0.0306,
    0.005,
    0.011,
    0.0035,
    0.01,
    polish,
    "white",
    0,
    0,
    0,
    "dew",
  );
  if (glitter) {
    const r = variation(919);
    for (let k = 0; k < 11; k++) {
      const a = r() * 2 * pi,
        d = r() * 0.0042;
      add(
        "duetSnailBead",
        d * cos(a),
        0.0322,
        0.005 + d * sin(a),
        0.0011,
        0.0006,
        0.0011,
        [0xf6d36b, 0xff9ed2, 0xe8f2ff, 0x8fe3ff][k % 4],
        "white",
        0,
        0,
        0,
        "metal",
      );
    }
  }
}
function stalks() {
  const dark = 0x6f5d4b;
  for (const s of [-1, 1]) {
    line(
      0.003 * s,
      0.011,
      -0.027,
      0.0065 * s,
      0.026,
      -0.038,
      0.0011,
      dark,
      "twig",
      "white",
      "dew",
    );
    add(
      "duetSnailBead",
      0.0067 * s,
      0.0268,
      -0.0386,
      0.0028,
      0.0028,
      0.0028,
      0x2a2018,
      "white",
      0,
      0,
      0,
      "dew",
    );
  }
}
function shellArt() {
  if (shapes.duetSnailWhorl) return;
  // The spiral of a shell from the side, a logarithmic one, with its ridges
  // raised in the surface and banded in the texture.
  const phase = (x, y) => 14.6 * Math.log(0.134 + hypot(x, y)) + atan2(y, x);
  const g = (shapes.duetSnailWhorl = new T.SphereGeometry(1, 36, 24));
  const p = g.attributes.position,
    uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const k = 1 - 0.15 * ((1 + sin(phase(x, y))) * 0.5) ** 4;
    p.setXYZ(i, x * (1 - 0.13 * y), y, z * k);
    uv.setXY(i, 0.5 + 0.5 * x, 0.5 + 0.5 * y);
  }
  g.computeVertexNormals();
  canvas("duetSnailShell", 128, 128, (c, w, h) => {
    const img = c.createImageData(w, h),
      r = variation(5150);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const x = (i - 64) / 64,
          y = (64 - j) / 64,
          a = phase(x, y);
        const stripe = (0.5 + 0.5 * sin(a)) ** 3,
          band = 0.5 + 0.5 * cos(a * 3 - 0.8);
        const f =
          (1 - 0.55 * stripe - 0.3 * band + r(-0.1, 0.08)) *
          min(1, 0.7 + hypot(x, y) * 2);
        const k = 4 * (i + j * w);
        img.data[k] = 196 * f;
        img.data[k + 1] = 150 * f;
        img.data[k + 2] = 92 * f;
        img.data[k + 3] = 255;
      }
    c.putImageData(img, 0, 0);
  });
}

export function snailRace() {
  shapes.duetSnailBead ??= new T.SphereGeometry(0.5, 14, 10);
  shellArt();
  drawing();
  caps();
  lettuce();

  const state = runners.map((run) => ({ s: run.s0, last: -1, cheer: -1e9 }));
  let clock = -1;
  const disco = state[2];
  function think(k, time) {
    const st = state[k];
    if (time === st.last) return;
    const dt = st.last < 0 ? 0 : min(0.1, max(0, time - st.last));
    st.last = time;
    clock = time;
    if (time < st.cheer) st.cheer = -1e9; // the clock was wound back
    const egged = time - st.cheer < 1.6 ? 6 : 1;
    // A snail glides, but not evenly.
    st.s +=
      dt * runners[k].speed * egged * (0.75 + 0.25 * sin(time * 0.7 + k * 2));
    // Too far gone: a kid carries it back to its lane.
    if (st.s >= L - ds) st.s = 0;
    if (k === 2 && spot) {
      const [x, z] = along(paths[2], st.s);
      spot.at.set(x, 0.02, z);
    }
  }

  let spot = null;
  const R = 9,
    B = new T.Matrix4(),
    S = new T.Matrix4(),
    back = new T.Matrix4().makeTranslation(0, -0.011, 0.027);
  const G = { x: P.x, z: P.z };
  group(G.x, 0, G.z, 0, () => {
    runners.forEach((run, k) => {
      const path = paths[k],
        st = state[k];
      const where = (m, time) => {
        think(k, time);
        const [x, z, yaw] = along(path, st.s);
        // The body stretches a little as it reaches forward.
        const reach = 1 + 0.03 * sin(time * 1.3 + k);
        return m
          .makeRotationY(yaw)
          .multiply(S.makeScale(1, 1, reach))
          .setPosition(x - G.x, 0, z - G.z);
      };
      animateParts(
        0,
        0,
        0,
        (m, time) => (where(m, time), false),
        () => snailBody(run.polish, k === 2),
        20,
      );
      // The eye stalks go right up when it is cheered.
      animateParts(
        0,
        0,
        0,
        (m, time) => {
          where(m, time);
          const since = time - st.cheer,
            up =
              since < 0 || since > 2.2
                ? 0
                : min(1, since * 4) * min(1, (2.2 - since) * 1.5);
          const k2 = 1 + 0.55 * up + 0.04 * sin(time * 2.1 + k);
          B.makeTranslation(0, 0.011, -0.027)
            .multiply(S.makeScale(1, k2, k2))
            .multiply(back);
          m.multiply(B);
          return false;
        },
        stalks,
        20,
      );
      // Its slime, a centimetre at a time, shining where it has been.
      for (let i = 0; i + 3 <= N; i += 3) {
        const [ax, az] = path[i],
          [bx, bz] = path[i + 3];
        const mx = (ax + bx) / 2 - G.x,
          mz = (az + bz) / 2 - G.z,
          yaw = atan2(-(bx - ax), -(bz - az)),
          len = hypot(bx - ax, bz - az) + 0.002;
        const behind = (i + 3) * ds + 0.03; // the tail has to be past it
        animateParts(
          mx,
          slimeLift,
          mz,
          (m) => {
            if (st.s < behind) m.makeScale(1e-4, 1e-4, 1e-4);
            return false;
          },
          () =>
            plane(
              mx,
              slimeLift,
              mz,
              0.0065 + 0.0015 * sin(i),
              len,
              i % 2 ? 0xa4a8a8 : 0x9a9f9f,
              "white",
              yaw,
              -pi / 2,
              0,
              "dew",
            ),
          R,
        );
      }
    });
  });

  let cheered = false;
  const [hx, hz] = along(paths[2], disco.s);
  spot = touch(
    hx,
    0.02,
    hz,
    0.035,
    0.4,
    () => "Cheer for the glitter snail",
    (audio) => {
      disco.cheer = clock;
      audio?.toy?.(
        "comb",
        [
          [72, 0],
          [76, 0.12],
          [79, 0.24],
          [84, 0.4],
        ],
        0.32,
      );
      if (!cheered) {
        cheered = true;
        worked.listen?.("egg", {
          id: "snail-race",
          name: "The Snail 500",
          line: "Cheered for Disco, the glitter snail, in race four of the Snail 500 outside 46. Jules's pop has been calling it from her window since Monday. Nobody has finished yet.",
        });
      }
    },
    () => clock - disco.cheer > 2.2,
  );
}
