// The navy coupe at the east curb, CP 15T. This morning the parking
// officer came down the block with a stick of yellow chalk and swiped a
// stripe across the tread of every rear tyre, to see on the next round
// who had overstayed the two hours. On this one the stripe does not stop
// at the shoulder: somebody crouched by the wheel afterwards and carried
// it on down the sidewall as a long curling tail, and at the end of the
// tail sat a cat, ears, whiskers and all. Up on the windscreen, under the
// curb-side wiper, there is no ticket. There is a paper napkin, folded in
// four, lifting a little in the gusts: "You had 4 minutes left. I put a
// quarter in. — a friend". Nobody on the block owns up to either.
import * as T from "three";
import { add, group, canvas, shapes, animateParts, pi } from "./render.js";
import { frame } from "./coachwork.js";
import { parking } from "./curb.js";
import { hand } from "./handwriting.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

const { sin, cos, max, min, hypot } = Math;

// street.js builds every parked car in group(x, -0.12, z, pi) and the
// marine coupe is the ninth in the survey: index 8, body type 8 % 3 = 2.
// Turned through pi, the car's local -x faces the east sidewalk, so the
// curb-side wheels are s = -1. Local -z is the back of the car.
const [cx, cz] = parking.marine;
const TYPE = 2,
  S = -1,
  REAR = -1.454;

// wheels.js turns each wheel in group(s * 0.836, 0.336, z, s * pi / 2),
// where +Z is the axle pointing out of the car and the tyre is a lathe
// round it. Seen from the sidewalk, +X runs to the front of the car (to
// the viewer's right) and +Y is up. The outer half of the tyre's profile,
// [radius, distance out along the axle], from the tread to the rim:
const tread = 0.337;
const side = [
  [0.336, 0.079],
  [0.329, 0.094],
  [0.318, 0.104],
  [0.306, 0.11],
  [0.292, 0.118],
  [0.272, 0.124],
  [0.251, 0.121],
  [0.234, 0.115],
  [0.228, 0.116],
];
// How far the sidewall stands out at a given radius, and which way is out.
function bulge(r) {
  for (let i = 0; i < side.length - 1; i++) {
    const [r0, y0] = side[i],
      [r1, y1] = side[i + 1];
    if (r <= r0 && r >= r1) {
      const k = (r0 - r) / (r0 - r1),
        slope = (y1 - y0) / (r1 - r0);
      // Walking inward the tangent is (-1, -slope): out is (-slope, 1).
      const l = hypot(slope, 1);
      return [y0 + (y1 - y0) * k, -slope / l, 1 / l];
    }
  }
  return [side.at(-1)[1], 0, 1];
}
const LIFT = 0.0025;

// The officer's stripe crosses the tread just behind and above the axle.
const STRIPE = 2.749,
  SPREAD = 0.05;

// A sheet of quads from a function of (u, v) in [0, 1] that returns a
// position and uv; wound to face 'out' (sampled at the middle).
function sheet(id, cols, rows, fn, out) {
  const pos = [],
    uv = [],
    index = [];
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const [x, y, z, U, V] = fn(i / cols, j / rows);
      pos.push(x, y, z);
      uv.push(U, V);
    }
  const at = (i, j) => j * (cols + 1) + i;
  const p = (k) => new T.Vector3(pos[3 * k], pos[3 * k + 1], pos[3 * k + 2]);
  const mi = cols >> 1,
    mj = rows >> 1;
  const a = p(at(mi, mj)),
    n = new T.Vector3().crossVectors(
      p(at(mi + 1, mj)).sub(a),
      p(at(mi, mj + 1)).sub(a),
    );
  const flip = n.dot(new T.Vector3(...out(mi / cols, mj / rows))) < 0;
  for (let j = 1; j <= rows; j++)
    for (let i = 1; i <= cols; i++) {
      const a = at(i - 1, j - 1),
        b = at(i, j - 1),
        c = at(i, j),
        d = at(i - 1, j);
      if (flip) index.push(a, c, b, a, d, c);
      else index.push(a, b, c, a, c, d);
    }
  const g = (shapes[id] = new T.BufferGeometry());
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
}

// ---- Chalk. Dry yellow chalk on rubber: a few overlapping passes of a
// soft line, then knocked back wherever the rubber's grain held none.
const yellow = (a) => `rgba(246,224,104,${a})`;
function chalk(c, pts, width, r, passes = 5) {
  c.lineCap = c.lineJoin = "round";
  for (let k = 0; k < passes; k++) {
    c.strokeStyle = yellow(r(0.32, 0.58));
    c.lineWidth = width * r(0.4, 0.85);
    const ox = r(-1, 1) * width * 0.16,
      oy = r(-1, 1) * width * 0.16;
    c.beginPath();
    pts.forEach(([x, y], i) => {
      const px = x + ox + r(-1, 1) * width * 0.08,
        py = y + oy + r(-1, 1) * width * 0.08;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    });
    c.stroke();
  }
}
function grain(c, w, h, r, n, size) {
  c.globalCompositeOperation = "destination-out";
  for (let j = 0; j < n; j++) {
    c.fillStyle = `rgba(0,0,0,${r(0.25, 0.8)})`;
    c.fillRect(r(0, w), r(0, h), r(0.5, size), r(0.5, size));
  }
  c.globalCompositeOperation = "source-over";
}
// A smooth path through a few points (Catmull-Rom), as a polyline.
function smooth(points, steps = 8) {
  const out = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[max(0, i - 1)],
      p1 = points[i],
      p2 = points[i + 1],
      p3 = points[min(points.length - 1, i + 2)];
    for (let s = 0; s < steps; s++) {
      const t = s / steps,
        t2 = t * t,
        t3 = t2 * t;
      out.push(
        [0, 1].map(
          (k) =>
            0.5 *
            (2 * p1[k] +
              (-p0[k] + p2[k]) * t +
              (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 +
              (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3),
        ),
      );
    }
  }
  out.push(points.at(-1));
  return out;
}

// The sidewall doodle is drawn flat, in the wheel's own X and Y (metres),
// two pixels to the millimetre, and laid onto the bulge of the sidewall.
const X0 = -0.312,
  X1 = -0.192,
  Y0 = -0.136,
  Y1 = 0.158,
  K = 2000;
const DW = Math.round((X1 - X0) * K),
  DH = Math.round((Y1 - Y0) * K);
const px = ([x, y]) => [(x - X0) * K, (Y1 - y) * K];
const ring = (cx, cy, rx, ry, a0, a1, n = 16) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [cx + rx * cos(a), cy + ry * sin(a)];
  });

function doodle(c) {
  const r = variation(1527);
  c.clearRect(0, 0, DW, DH);
  const draw = (pts, w = 0.0034, passes) =>
    chalk(c, pts.map(px), w * K, r, passes);
  // The end of the officer's stripe where it rolls over the shoulder: a
  // broad swipe that narrows as the hand lifted, then a crouching artist
  // took it on down as a tail.
  const along = (rad, a) => [rad * cos(a), rad * sin(a)];
  for (let k = -3; k <= 3; k++) {
    const a = STRIPE + k * 0.0105;
    const reach = 0.299 - (Math.abs(k) / 3) * 0.006 + r(-0.002, 0.002);
    draw([along(0.312, a), along(reach, STRIPE + k * 0.0045)], 0.0042, 3);
  }
  const hx = -0.263,
    hy = -0.027;
  // The tail, from the stripe down beside the rim to the cat's hip.
  draw(
    smooth([
      along(0.297, STRIPE),
      [-0.266, 0.098],
      [-0.257, 0.075],
      [-0.247, 0.04],
      [-0.242, 0.0],
      [-0.24, -0.035],
      [-0.236, -0.06],
      [-0.238, -0.078],
      [-0.246, -0.085],
    ]),
    0.0036,
  );
  // Head, ears and face.
  draw(ring(hx, hy, 0.0118, 0.0108, 0.3 * pi, 2.7 * pi, 20));
  draw([
    [hx - 0.0092, hy + 0.0066],
    [hx - 0.0098, hy + 0.0215],
    [hx - 0.0026, hy + 0.0108],
  ]);
  draw([
    [hx + 0.0092, hy + 0.0066],
    [hx + 0.0098, hy + 0.0215],
    [hx + 0.0026, hy + 0.0108],
  ]);
  for (const s of [-1, 1])
    draw(
      [
        [hx + s * 0.0045, hy + 0.0022],
        [hx + s * 0.0043, hy + 0.0002],
      ],
      0.0028,
      3,
    );
  draw(
    [
      [hx - 0.0035, hy - 0.0052],
      [hx - 0.0016, hy - 0.0066],
      [hx, hy - 0.0048],
      [hx + 0.0016, hy - 0.0066],
      [hx + 0.0035, hy - 0.0052],
    ],
    0.0022,
    3,
  );
  for (const s of [-1, 1])
    for (const [dy, tip] of [
      [-0.002, 0.004],
      [-0.0035, -0.001],
    ])
      draw(
        [
          [hx + s * 0.0075, hy + dy],
          [hx + s * 0.021, hy + dy + tip],
        ],
        0.0018,
        2,
      );
  // A round sitting body under the head, and two front paws.
  draw(ring(hx, hy - 0.044, 0.0185, 0.0235, 0.64 * pi, 2.36 * pi, 22));
  for (const s of [-1, 1])
    draw(
      ring(hx + s * 0.0062, hy - 0.0665, 0.0052, 0.004, 0, pi, 8),
      0.0026,
      3,
    );
  grain(c, DW, DH, r, 2600, 3.2);
}

// The stripe on the tread: across the full width of the tread, dragged
// sideways in one stroke, so it streaks along its length and skips the
// four grooves. u runs round the tyre, v from the inner edge of the tread
// over the outer shoulder.
const path = [
  [tread, -0.075],
  [tread, 0.079],
  [0.329, 0.094],
  [0.318, 0.104],
  [0.306, 0.11],
];
const lengths = [0];
for (let i = 1; i < path.length; i++)
  lengths.push(
    lengths[i - 1] +
      hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]),
  );
const L = lengths.at(-1);
// Radius, distance out, and the outward normal at arc length s.
function onPath(s) {
  for (let i = 1; i < path.length; i++)
    if (s <= lengths[i] + 1e-9) {
      const k = (s - lengths[i - 1]) / (lengths[i] - lengths[i - 1]);
      const [r0, y0] = path[i - 1],
        [r1, y1] = path[i];
      const dr = r1 - r0,
        dy = y1 - y0,
        l = hypot(dr, dy);
      return [r0 + dr * k, y0 + dy * k, dy / l, -dr / l];
    }
  return [...path.at(-1), 0, 1];
}
const TW = 96,
  TH = 384;
function stripe(c) {
  const r = variation(4410);
  c.clearRect(0, 0, TW, TH);
  // Canvas top is the shoulder end (v = 1).
  const yAt = (s) => (1 - s / L) * TH;
  const half = (0.0122 / tread / (2 * SPREAD)) * TW;
  c.lineCap = "round";
  for (let k = 0; k < 26; k++) {
    const x = TW / 2 + r(-1, 1) * half * 0.92,
      start = yAt(r(0.002, 0.012)),
      end = yAt(L - r(0, 0.01));
    c.strokeStyle = yellow(r(0.18, 0.5));
    c.lineWidth = r(2, 7);
    c.beginPath();
    c.moveTo(x, start);
    c.lineTo(x + r(-3, 3), end);
    c.stroke();
  }
  // The four grooves stay black, where the chalk could not reach.
  c.globalCompositeOperation = "destination-out";
  c.fillStyle = "rgba(0,0,0,0.92)";
  for (const g of [0.052, 0.014, -0.024, -0.059]) {
    const y = yAt(g + 0.075);
    c.fillRect(0, y - 0.0022 * (TH / L), TW, 0.0044 * (TH / L));
  }
  c.globalCompositeOperation = "source-over";
  grain(c, TW, TH, r, 900, 2.4);
}

function chalkSheets() {
  // Sidewall: a sector of the bulge round the doodle, uv straight from X, Y.
  const a0 = 2.62,
    a1 = 3.58,
    rIn = 0.234,
    rOut = 0.306;
  const wall = (u, v) => {
    const a = a0 + (a1 - a0) * u,
      rr = rOut + (rIn - rOut) * v,
      [y, nr, ny] = bulge(rr),
      R = rr + LIFT * nr,
      X = R * cos(a),
      Y = R * sin(a);
    return [X, Y, y + LIFT * ny, (X - X0) / (X1 - X0), (Y - Y0) / (Y1 - Y0)];
  };
  sheet("duetTireCatSheet", 28, 8, wall, () => [0, 0, 1]);
  // Tread and shoulder, a narrow band round the stripe.
  const band = (u, v) => {
    const a = STRIPE - SPREAD + 2 * SPREAD * u,
      [rr, y, nr, ny] = onPath(v * L),
      R = rr + LIFT * nr;
    return [R * cos(a), R * sin(a), y + LIFT * ny, u, v];
  };
  sheet("duetTireStripeSheet", 4, 22, band, (u) => {
    const a = STRIPE;
    return [cos(a), sin(a), 0];
  });
}

// ---- The napkin under the wiper.
const NW = 360,
  NH = 360;
// Fraction of the napkin's height (from its bottom edge) held flat under
// the wiper blade; the rest is the flap that lifts.
const PIN = 0.17;
function napkin(c) {
  const r = variation(9025);
  c.clearRect(0, 0, NW, NH);
  // A cheap paper napkin, folded in four and opened out again, the edges
  // a little soft and torn where it was pulled from the dispenser.
  c.fillStyle = "#f3efe4";
  c.beginPath();
  const edge = [];
  for (let x = 6; x <= NW - 6; x += 18) edge.push([x, 6 + r(-3, 3)]);
  for (let y = 6; y <= NH - 6; y += 18) edge.push([NW - 6 + r(-3, 2), y]);
  for (let x = NW - 6; x >= 6; x -= 18) edge.push([x, NH - 6 + r(-3, 3)]);
  for (let y = NH - 6; y >= 6; y -= 18) edge.push([6 + r(-2, 3), y]);
  edge.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fill();
  // The quilted emboss round the border.
  c.strokeStyle = "rgba(190,182,164,0.55)";
  c.lineWidth = 1.2;
  for (let k = 0; k < 2; k++) {
    const m = 20 + k * 7;
    c.strokeRect(m, m, NW - 2 * m, NH - 2 * m);
  }
  for (let t = 0; t < NW; t += 14) {
    c.fillStyle = "rgba(196,188,170,0.5)";
    for (const [x, y] of [
      [t, 13],
      [t, NH - 13],
      [13, t],
      [NW - 13, t],
    ])
      c.fillRect(x - 1.5, y - 1.5, 3, 3);
  }
  // The two folds, a crease shadow on one side and a highlight on the other.
  c.strokeStyle = "rgba(150,140,120,0.35)";
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(NW / 2 + 1, 8);
  c.lineTo(NW / 2 - 2, NH - 8);
  c.moveTo(8, NH / 2 - 1);
  c.lineTo(NW - 8, NH / 2 + 2);
  c.stroke();
  c.strokeStyle = "rgba(255,255,252,0.7)";
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(NW / 2 + 3, 8);
  c.lineTo(NW / 2, NH - 8);
  c.moveTo(8, NH / 2 + 1.5);
  c.lineTo(NW - 8, NH / 2 + 4.5);
  c.stroke();
  // A faint grey line where the blade has pressed it all day.
  const pin = NH * (1 - PIN);
  c.fillStyle = "rgba(90,86,80,0.14)";
  c.fillRect(8, pin - 2, NW - 16, 4);
  // Blue biro, written against a knee, sloping a little uphill.
  c.save();
  c.translate(34, 84);
  c.rotate(-0.035);
  c.fillStyle = "#24387e";
  c.textBaseline = "alphabetic";
  c.font = hand("a friend", 38, "pen");
  c.fillText("You had 4 minutes", 0, 0);
  c.fillText("left. I put a", 6, 52);
  c.fillText("quarter in.", 12, 104);
  c.font = hand("a friend", 32, "pen");
  c.fillText("\u2014 a friend", 118, 164);
  c.restore();
  // A small drawn quarter, by way of a receipt.
  c.strokeStyle = "#24387e";
  c.lineWidth = 2.2;
  c.beginPath();
  c.arc(76, 238, 17, 0, 2 * pi);
  c.stroke();
  c.font = hand("a friend", 17, "pen");
  c.fillStyle = "#24387e";
  c.fillText("25\u00a2", 61, 244);
}

export function tireChalk() {
  canvas("duetTireCat", DW, DH, doodle, false, DW * DH);
  canvas("duetTireStripe", TW, TH, stripe, false, TW * TH);
  canvas("duetTireNote", NW, NH, napkin, false, 130000);
  chalkSheets();

  // The windscreen of the coupe body, and the curb-side wiper exactly as
  // livery.js lays it: across u = s (0.068 + 0.705 w), up t = 0.085 + 0.029 w.
  const { wind } = frame(TYPE);
  const V = (p) => new T.Vector3(...p);
  const bladeT = (u) => 0.085 + (0.029 * (-u - 0.068)) / 0.705;
  const uc = -0.405,
    span = 0.13,
    below = 0.024,
    above = 0.118,
    skew = 0.09;
  // A point on the napkin: px across [0, 1], py up [0, 1] from its bottom.
  const at = (x, y, lift = 0) => {
    const off = -below + (below + above) * y;
    const u = uc + span * (x - 0.5) + skew * off;
    const curl = off > 0 ? 0.0016 * sin(x * pi) * (off / above) : 0;
    return wind(u, bladeT(u) + off, false, 0.0026 + curl + lift);
  };
  const hingeY = (below + 0.006) / (below + above);
  const H = V(at(0.5, hingeY)),
    across = V(at(0.9, hingeY))
      .sub(V(at(0.1, hingeY)))
      .normalize();
  // A flap rotated about 'across' by a positive angle lifts off the glass.
  const up = V(at(0.5, 0.9)).sub(H).normalize(),
    out = new T.Vector3().crossVectors(across, up).normalize();
  const sign =
    out.dot(V(wind(uc, 0.15, false, 0.01)).sub(V(wind(uc, 0.15, false, 0)))) > 0
      ? 1
      : -1;
  const part = (id, y0, y1) =>
    sheet(
      id,
      10,
      Math.max(2, Math.round((y1 - y0) * 14)),
      (u, v) => {
        const y = y0 + (y1 - y0) * v;
        return [...at(u, y), u, y];
      },
      () => out.toArray(),
    );
  part("duetTireNotePinned", 0, hingeY);
  part("duetTireNoteFlap", hingeY, 1);

  const state = { read: -1, seen: false };
  const gust = (t) => {
    const g = sin((2 * pi * t) / 19 + 0.7 * sin((2 * pi * t) / 53));
    return max(0, g) ** 4;
  };
  const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
  let clock = 0;

  group(cx, -0.12, cz, pi, () => {
    // Chalk on the curb-side rear tyre.
    group(S * 0.836, 0.336, REAR, (S * pi) / 2, () => {
      for (const [shape, map] of [
        ["duetTireCatSheet", "duetTireCat"],
        ["duetTireStripeSheet", "duetTireStripe"],
      ])
        add(shape, 0, 0, 0, 1, 1, 1, 0xffffff, map, 0, 0, 0, "powder");
    });

    add("duetTireNotePinned", 0, 0, 0, 1, 1, 1, 0xffffff, "duetTireNote");
    animateParts(
      H.x,
      H.y,
      H.z,
      (m, time) => {
        clock = time;
        // Read: lifted towards whoever is in front of the car for a few
        // seconds, then let fall back under the blade.
        let k = 0;
        if (state.read >= 0) {
          const u = time - state.read;
          if (u > 7) state.read = -1;
          else
            k =
              u < 0.7 ? ease(u / 0.7) : u < 5.8 ? 1 : 1 - ease((u - 5.8) / 1.2);
        }
        const g = gust(time + 4);
        const flutter =
          0.006 +
          g * (0.11 + 0.07 * sin(time * 17.3) + 0.04 * sin(time * 29.1));
        const a =
          max(0, flutter) * (1 - k) + 0.62 * k + 0.02 * k * sin(time * 9);
        m.makeRotationAxis(across, sign * a);
        return false;
      },
      () => add("duetTireNoteFlap", 0, 0, 0, 1, 1, 1, 0xffffff, "duetTireNote"),
      12,
    );

    const mid = at(0.5, 0.55);
    touch(
      mid[0],
      mid[1],
      mid[2],
      0.08,
      1.05,
      () => "Read the note",
      (audio) => {
        state.read = clock;
        audio?.toy?.("wind");
        if (!state.seen) {
          state.seen = true;
          worked.listen?.("egg", {
            id: "tire-chalk",
            name: "A friend",
            line: "Read the napkin under the wiper of the navy coupe at the east curb: You had 4 minutes left. I put a quarter in. A friend. Down on its back tyre, the parking officer's chalk stripe has been drawn on into a cat.",
          });
        }
      },
      () => state.read < 0,
    );
  });
}
