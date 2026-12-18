// Two hearts cut into the kerb outside 49, low on the road face of the
// granite where only somebody kneeling in the gutter would ever see them.
//
// Where. Hudson has no stoops on this block: the eight addresses are shop
// buildings with their street doors at grade (shopfronts.js, landings.js),
// and the stoops in view (neighbors.js: entrance()) are down Perry and
// Charles, past the barricades and out of reach. The stone this block sits
// on, the one people sit on with their boots in the gutter, is its kerb. So
// the carving is on the east kerb, block.js paving(): box(9.72, -0.055,
// k * 1.91, 0.16, 0.114, 1.9) for k = -4, the stone from z -8.595 to -6.685.
// Its road face is at x 9.64 and looks west, from the gutter strip (top
// y -0.1175, block.js: box(9.52, -0.119, ...)) up to the flags at y 0.002.
// It is the stretch between the hydrant at (10.27, -5.079) and the yellow
// cab's back bumper (curb.js parking.uptown, z -13.22 + 2.51), where nobody
// may park, so no tyre has ever rubbed the face. In late October the leaves
// of the street's plane trees bank up against it, and today they cover most
// of the newer heart.
//
// The story. In June 1962 the city reset the granite on this side of
// Hudson, and on the setting gang was Lenny Glass, twenty-two, who had been
// watching a girl walk past to the subway every morning for a week. Evie
// Shea had been a Rockette for one Christmas (see the eulogy on the deck
// behind 44, yards/yard-44.js, and docs/people/ken.md: Evelyn Glass, the
// woman with the two wirehaired dachshunds). On the gang's last afternoon
// Lenny got down in the gutter with a point and a borrowed lettering chisel
// and cut LG + ES 1962 into the face of the stone she stepped off, low,
// where the foreman wouldn't see it and the sweepers' brooms wouldn't wear
// it. He told her on their first date. Later, when she did the grocery list
// backward on the inside of the M20 window, he was the one on this sidewalk
// taking it down.
//
// On the sixteenth of June 2012, fifty years to the day, Lenny knelt in the
// same gutter at seventy-two with the same chisel and Danny holding the
// dogs, and cut it again beside the first: the same two sets of initials,
// because the girl he cut the first one for was Evie Shea, inside a bigger
// heart, with 50 YEARS and the date. The old one has had sixty-four winters
// of salt and grit and road water: soft, broken in places, dark in the
// grooves. The new one is still pale and sharp, with the little bruises
// round it where the chisel struck. Evelyn walked Frank and Beans past it
// every morning at six. Ken is writing her eulogy this week.
//
// Kneel, or come down small, and brush the leaves aside: they slide off
// along the gutter and lie flat, and the newer heart is there entire.
import * as T from "three";
import { plane, group, canvas, animateParts, point, pi } from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

const { sin, cos, min, max, PI } = Math;

// The kerb frame: origin on the road face at the gutter, x 9.64, y -0.1175,
// z -7.40; yaw -pi/2 so local +z comes out of the face (world -x, toward the
// road), local +x runs along the kerb (world +z) and y is up. In the world:
// (9.64 - z, -0.1175 + y, -7.40 + x).
const KERB = { x: 9.64, y: -0.1175, z: -7.4 };
const FACE = 0.1195; // gutter to the top of the face
// The carving, flush on the face: 0.40 along the kerb, 0.104 high.
const CW = 0.4,
  CH = 0.104,
  CY = 0.06,
  PX = 3000; // texels to the metre
// Hearts in kerb-local x: the old one left, the new one right, as read
// from the road.
const OLD = { x: -0.105, y: 0.06 },
  NEW = { x: 0.062, y: 0.058 };

const state = { brushed: false, start: null, from: 0, to: 0, seen: false };
const rigs = [];
let told = 0;

// Canvas units: px from the plane's left edge and from its top.
const cx = (x) => (x + CW / 2) * PX;
const cy = (y) => (CY + CH / 2 - y) * PX;

// A heart, drawn round its centre in canvas units; s is its full height.
// Jitter makes it a hand cut, not a stencil.
function heartPath(c, x0, y0, s, wobble, r) {
  const k = s / 30;
  c.beginPath();
  const n = 64;
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * 2 * PI;
    const hx = 16 * sin(t) ** 3,
      hy = 13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t);
    const j = i === n ? 0 : wobble * (r() - 0.5);
    const x = x0 + hx * k * 1.04 + j,
      y = y0 - (hy + 2.5) * k + j * 0.6;
    if (i) c.lineTo(x, y);
    else c.moveTo(x, y);
  }
  c.closePath();
}

// Each groove is drawn three times: the lit lower wall a little below, the
// shadowed upper wall a little above, then the floor of the cut over the
// middle. Light comes from above, so an incised line reads dark on top and
// pale underneath.
function cut(c, tone, g, shape) {
  const layers = [
    [tone.lip, 0.32 * g, 1],
    [tone.wall, -0.3 * g, 1],
    [tone.floor, 0, 0.55],
  ];
  for (const [colour, dy, thin] of layers) {
    c.save();
    c.translate(0, dy);
    c.strokeStyle = c.fillStyle = colour;
    c.lineWidth = g * thin;
    c.lineJoin = c.lineCap = "round";
    shape(c, thin);
    c.restore();
  }
}

// Letters one at a time, each a little off true, as a chisel sets them.
function letters(c, text, x, y, size, font, r, tilt) {
  c.font = font.replace("SIZE", size.toFixed(0));
  c.textAlign = "center";
  c.textBaseline = "middle";
  const widths = [...text].map((ch) => c.measureText(ch).width + size * 0.06);
  let u = x - widths.reduce((a, b) => a + b, 0) / 2;
  const marks = [];
  [...text].forEach((ch, i) => {
    marks.push([
      ch,
      u + widths[i] / 2,
      y + (r() - 0.5) * tilt * 4,
      (r() - 0.5) * tilt * 0.12,
    ]);
    u += widths[i];
  });
  return (cc, thin) => {
    cc.font = font.replace("SIZE", size.toFixed(0));
    cc.textAlign = "center";
    cc.textBaseline = "middle";
    for (const [ch, lx, ly, a] of marks) {
      cc.save();
      cc.translate(lx, ly);
      cc.rotate(a);
      if (thin < 1) {
        // The floor of a letter: the glyph drawn a touch smaller.
        cc.scale(0.93, 0.9);
      }
      cc.fillText(ch, 0, 0);
      cc.restore();
    }
  };
}

function paintings() {
  // The carving. Transparent but for the cuts and the chisel bruises.
  canvas(
    "duetKerbHearts",
    CW * PX,
    CH * PX,
    (c, w, h) => {
      c.clearRect(0, 0, w, h);
      const r = variation(19621);
      // 1962: worn soft, the grooves full of sixty years of road.
      const worn = { lip: "#cbc3b0", wall: "#37332d", floor: "#5f5a50" };
      const ox = cx(OLD.x),
        oy = cy(OLD.y);
      c.save();
      c.translate(ox, oy);
      c.rotate(-0.06);
      c.translate(-ox, -oy);
      cut(c, worn, 10, (cc) => {
        heartPath(cc, ox, oy, 168, 5, variation(77));
        cc.stroke();
      });
      cut(
        c,
        worn,
        5,
        letters(c, "LG+ES", ox, oy - 26, 38, "bold SIZEpx Arial", r, 1.4),
      );
      cut(
        c,
        worn,
        5,
        letters(c, "1962", ox, oy + 18, 32, "bold SIZEpx Arial", r, 1.4),
      );
      c.restore();
      // Weather: the cut has crumbled away in places, and what is left of
      // it holds grime and a little lichen.
      const span = [ox - 110, oy - 100, 220, 200];
      c.globalCompositeOperation = "destination-out";
      for (let i = 0; i < 340; i++) {
        c.fillStyle = "rgba(0,0,0," + (0.5 + r() * 0.5).toFixed(2) + ")";
        c.beginPath();
        c.arc(
          span[0] + r() * span[2],
          span[1] + r() * span[3],
          1 + r() * 3.2,
          0,
          2 * PI,
        );
        c.fill();
      }
      c.globalCompositeOperation = "source-atop";
      for (let i = 0; i < 260; i++) {
        c.fillStyle = ["#2a2722", "#4d4a3c", "#6f7560", "#8a8676"][i % 4];
        c.fillRect(
          span[0] + r() * span[2],
          span[1] + r() * span[3],
          1 + r() * 3,
          1 + r() * 2,
        );
      }
      c.globalCompositeOperation = "source-over";

      // 2012: crisp, pale where the crystals were bruised by the chisel.
      const fresh = { lip: "#fbf8f0", wall: "#6e675a", floor: "#e7e1d3" };
      const nx = cx(NEW.x),
        ny = cy(NEW.y);
      cut(c, fresh, 9, (cc) => {
        heartPath(cc, nx, ny, 282, 1.6, variation(2012));
        cc.stroke();
      });
      const firm = "bold SIZEpx Georgia";
      cut(c, fresh, 5, letters(c, "LG + ES", nx, ny - 50, 42, firm, r, 0.5));
      cut(c, fresh, 5, letters(c, "50 YEARS", nx, ny - 4, 38, firm, r, 0.5));
      cut(
        c,
        fresh,
        4,
        letters(c, "6\u00b716\u00b72012", nx, ny + 34, 27, firm, r, 0.5),
      );
      // Bruises: little pale flakes where the point skidded or the edge
      // spalled, close round the new work.
      for (let i = 0; i < 70; i++) {
        const a = r() * 2 * PI,
          d = 0.7 + r() * 0.35;
        const x = nx + cos(a) * 150 * d,
          y = ny - 8 - sin(a) * 140 * d;
        c.fillStyle = r() < 0.7 ? "#f3efe6" : "#d9d3c5";
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + 2 + r() * 4, y + r() * 3);
        c.lineTo(x + r() * 3, y + 2 + r() * 4);
        c.fill();
      }
      // A slip: the first stroke of the 2 went too long.
      cut(c, fresh, 3, (cc) => {
        cc.beginPath();
        cc.moveTo(nx + 76, ny + 46);
        cc.lineTo(nx + 94, ny + 51);
        cc.stroke();
      });
    },
    false,
    CW * PX * CH * PX,
  );
  // Plane-tree leaves, three of them, gone brown and yellow.
  const hues = [
    ["#c99a3a", "#8a5a22"],
    ["#b8782c", "#6e4218"],
    ["#d8b14a", "#9a6a26"],
  ];
  hues.forEach(([fill, vein], v) => {
    canvas(
      "duetKerbLeaf" + v,
      128,
      128,
      (c, w, h) => {
        const r = variation(4410 + v * 31);
        c.clearRect(0, 0, w, h);
        c.translate(w / 2, h * 0.56);
        // Five lobes round the stalk, the middle one longest.
        const lobes = [
          [-PI / 2, 52],
          [-PI / 2 - 0.85, 42],
          [-PI / 2 + 0.85, 42],
          [-PI / 2 - 1.75, 26],
          [-PI / 2 + 1.75, 26],
        ];
        c.beginPath();
        const pts = [];
        for (let i = 0; i <= 120; i++) {
          const a = -PI / 2 + (i / 120) * 2 * PI;
          let rad = 14;
          for (const [la, len] of lobes) {
            const d = Math.atan2(sin(a - la), cos(a - la));
            rad = max(rad, len * Math.exp(-(d * d) / 0.06));
          }
          rad *= 0.94 + 0.08 * r();
          pts.push([cos(a) * rad, sin(a) * rad]);
        }
        pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
        c.closePath();
        const g = c.createRadialGradient(0, -6, 4, 0, -6, 56);
        g.addColorStop(0, fill);
        g.addColorStop(1, vein);
        c.fillStyle = g;
        c.fill();
        // Dry spots and a curled, darker edge.
        c.save();
        c.clip();
        for (let i = 0; i < 26; i++) {
          c.fillStyle = "rgba(70,40,15," + (0.15 + r() * 0.3).toFixed(2) + ")";
          c.beginPath();
          c.arc((r() - 0.5) * 90, (r() - 0.7) * 90, 1 + r() * 5, 0, 2 * PI);
          c.fill();
        }
        c.lineWidth = 5;
        c.strokeStyle = "rgba(60,35,12,0.55)";
        pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
        c.stroke();
        c.restore();
        c.strokeStyle = vein;
        c.lineWidth = 2;
        for (const [la, len] of lobes) {
          c.beginPath();
          c.moveTo(0, 4);
          c.lineTo(cos(la) * len * 0.85, sin(la) * len * 0.85);
          c.stroke();
        }
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(0, 4);
        c.lineTo(3, 30);
        c.stroke();
      },
      false,
      16384,
    );
  });
}

// The leaves, in kerb-local units. Banked: leaning on the face with the
// foot on the gutter. Brushed: flat on the gutter strip (local z 0.005 to
// 0.235), pushed along it, mostly downstream.
const LEAVES = [
  { x: 0.012, s: 0.092, tilt: 0.36, spin: 0.4, v: 0, to: [0.34, 0.11, 1.9] },
  { x: 0.07, s: 0.104, tilt: 0.3, spin: -0.5, v: 1, to: [0.45, 0.15, -0.7] },
  { x: 0.118, s: 0.088, tilt: 0.42, spin: 2.8, v: 2, to: [0.56, 0.09, 2.6] },
  { x: 0.04, s: 0.078, tilt: 0.48, spin: -2.2, v: 2, to: [-0.36, 0.13, 0.9] },
  { x: 0.158, s: 0.096, tilt: 0.33, spin: 0.9, v: 0, to: [0.66, 0.16, -1.8] },
  { x: 0.095, s: 0.072, tilt: 0.55, spin: 1.6, v: 1, to: [-0.47, 0.1, -2.4] },
];

const qa = new T.Quaternion(),
  qb = new T.Quaternion(),
  qi = new T.Quaternion(),
  qc = new T.Quaternion(),
  eu = new T.Euler(),
  vp = new T.Vector3(),
  one = new T.Vector3(1, 1, 1),
  tm = new T.Matrix4();

const ease = (u) => {
  u = min(1, max(0, u));
  return u * u * (3 - 2 * u);
};

function leaf(L, i) {
  const layer = 0.0028 + 0.0011 * i; // keeps the leaves off each other
  const base = {
    x: L.x,
    y: (L.s / 2) * cos(L.tilt) + 0.0006,
    z: (L.s / 2) * sin(L.tilt) + layer,
  };
  const rx = -L.tilt;
  qa.setFromEuler(eu.set(rx, 0, L.spin, "YXZ"));
  const from = qa.clone(),
    fromInv = qa.clone().invert(),
    to = qb.setFromEuler(eu.set(-pi / 2, L.to[2], 0, "YXZ")).clone();
  const flat = { x: L.to[0], y: 0.0007 + 0.0003 * i, z: L.to[1] };
  const delay = i * 0.06,
    time = 0.75;
  const rig = animateParts(
    base.x,
    base.y,
    base.z,
    (m, now) => {
      if (state.start === null) state.start = now;
      const u = ease((now - state.start - delay) / time);
      const k = state.from + (state.to - state.from) * u;
      // Along an arc out of the corner and down onto the gutter.
      vp.set(
        (flat.x - base.x) * k,
        (flat.y - base.y) * k + 0.035 * sin(PI * k),
        (flat.z - base.z) * k,
      );
      qc.slerpQuaternions(from, to, k);
      qi.multiplyQuaternions(qc, fromInv);
      m.compose(vp, qi, one);
      return u >= 1;
    },
    () =>
      plane(
        base.x,
        base.y,
        base.z,
        L.s,
        L.s,
        0xffffff,
        "duetKerbLeaf" + L.v,
        0,
        rx,
        L.spin,
      ),
    6,
  );
  rigs.push(rig);
}

function brush(on = true) {
  if (state.brushed === on) return;
  state.brushed = on;
  state.from = on ? 0 : 1;
  state.to = on ? 1 : 0;
  state.start = null;
  for (const rig of rigs) rig.asleep = false;
}

const TALES = [
  "Lenny Glass set this stretch of kerb for the city in June 1962, and cut the first heart low, where the foreman wouldn’t see it, for Evie Shea, who had been a Rockette for one Christmas. Fifty years on to the day he knelt in the gutter with the same chisel and cut the second.",
  "Evie became Evelyn Glass, and walked Frank and Beans past this stone every morning at six. Same initials in the new heart: he cut it for the girl he cut the first one for.",
];

export function stoopCarvings() {
  paintings();
  let centre, oldAt, newAt;
  group(KERB.x, KERB.y, KERB.z, -pi / 2, () => {
    // Flush on the face, a hair proud of it.
    plane(0, CY, 0.0015, CW, CH, 0xffffff, "duetKerbHearts");
    LEAVES.forEach(leaf);
    centre = point(0, CY, 0);
    oldAt = point(OLD.x, OLD.y, 0);
    newAt = point(NEW.x, NEW.y, 0);
    touch(
      0.02,
      CY,
      0.05,
      0.12,
      2.0,
      () => (state.brushed ? "Look closer" : "Brush the leaves aside"),
      (audio, notify) => {
        if (!state.brushed) {
          brush(true);
          notify?.(
            "Under the leaves, cut into the road face of the kerb: two hearts. A worn one, LG + ES 1962, and beside it a crisp one, LG + ES, 50 YEARS, 6·16·2012.",
            6200,
          );
          if (!state.seen) {
            state.seen = true;
            worked.listen?.("egg", {
              id: "stoop-carvings",
              name: "Fifty years",
              line: "Brushed the leaves off the kerb outside 49 and found two hearts cut into the granite: LG + ES 1962, worn soft, and beside it, crisp, LG + ES 50 YEARS 6·16·2012.",
            });
          }
          return;
        }
        notify?.(TALES[told++ % TALES.length], 7600);
      },
    );
  });
  // A sanity check that the face height holds both hearts.
  if (CY + CH / 2 > FACE) console.warn("Kerb carving taller than the kerb");
  if (typeof window !== "undefined")
    window.__duetStoopCarvings = {
      where: () => ({
        carving: centre.toArray().map((v) => +v.toFixed(4)),
        old1962: oldAt.toArray().map((v) => +v.toFixed(4)),
        new2012: newAt.toArray().map((v) => +v.toFixed(4)),
        faceX: KERB.x,
        facing: "-x (the road)",
      }),
      brush: () => brush(true),
      reset: () => brush(false),
      state: () => ({ brushed: state.brushed, seen: state.seen }),
    };
}
