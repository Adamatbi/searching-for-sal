// A maple leaf caught under the wiper of the ivory car parked on the east
// side. The blade has its stem pinned to the glass; the rest of the leaf
// lies up the windscreen, and when the wind comes down the street it
// lifts at the tip and flutters, then lies down again. A second leaf, gone
// brown, has slid down into the gutter at the foot of the glass.
import { add, plane, group, canvas, animateParts, pi } from './render.js';
import { parking } from './curb.js';

const { sin, cos, atan, max } = Math;

// The windscreen of this car, measured: its foot is at z 11.99, it rises
// about 0.5 m for every metre back, and it is crowned across, about 4 cm
// lower at the sides than in the middle.
const [cx] = parking.ivory;
const rake = 0.45;
const glassY = (x, z) => 0.88 + (z - 12.04) * 0.5 - 0.12 * (x - cx) ** 2;
const roll = (x) => atan(-0.24 * (x - cx));
// Build something lying on the glass at (x, z), in the glass's own frame:
// local y is out of the glass, local z up it.
const onGlass = (x, z, lift, fn) => group(x, glassY(x, z) + lift, z, 0, fn, 1, -rake, roll(x));

function leaf(name, body, rib) {
  canvas(name, 128, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    // Five lobes round a point a third of the way down, the stem going up.
    const ox = 64,
      oy = 46;
    c.fillStyle = body;
    c.beginPath();
    for (let i = 0; i <= 200; i++) {
      const a = (i / 200) * 2 * pi;
      // Down is the main lobe; the notches fall between lobes.
      const lobes = 0.55 + 0.45 * Math.abs(cos(2.5 * (a - pi / 2)));
      const teeth = 1 + 0.06 * sin(a * 23);
      const fall = a > pi * 1.25 && a < pi * 1.75 ? 0.35 : 1;
      const r = 58 * lobes * teeth * fall;
      c.lineTo(ox + cos(a) * r, oy + 18 + sin(a) * r * 0.95);
    }
    c.fill();
    // Veins out to each lobe, and the stem.
    c.strokeStyle = rib;
    c.lineWidth = 2;
    for (const a of [pi / 2, pi / 2 + 1.26, pi / 2 - 1.26, pi / 2 + 2.5, pi / 2 - 2.5]) {
      c.beginPath();
      c.moveTo(ox, oy + 18);
      c.lineTo(ox + cos(a) * 52, oy + 18 + sin(a) * 50);
      c.stroke();
    }
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(ox, oy + 18);
    c.lineTo(ox + 2, 2);
    c.stroke();
  });
}

function blade(x0, x1, z) {
  const n = 8;
  for (let i = 0; i < n; i++) {
    const a = x0 + ((x1 - x0) * i) / n,
      b = x0 + ((x1 - x0) * (i + 1)) / n,
      m = (a + b) / 2;
    onGlass(m, z, 0, () => {
      add('box', 0, 0.004, 0, b - a + 0.002, 0.008, 0.005, 0x111214, 'white', 0, 0, 0, 'lit');
      add('box', 0, 0.011, 0, b - a + 0.002, 0.006, 0.014, 0x26282b, 'white', 0, 0, 0, 'metal');
    });
  }
}
function arm(px, pz, bx, bz) {
  // From the spindle in the cowl, flat along the glass to the blade's middle.
  const n = 6;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n,
      x = px + (bx - px) * u,
      z = pz + (bz - pz) * u,
      len = Math.hypot(bx - px, bz - pz) / n,
      yaw = Math.atan2(bx - px, bz - pz);
    onGlass(x, z, 0.018, () => add('box', 0, 0, 0, 0.011, 0.006, len + 0.003, 0x1d1e20, 'white', 0, yaw, 0, 'metal'));
  }
  onGlass(px, pz, 0.012, () => add('pole', 0, 0, 0, 0.026, 0.024, 0.026, 0x1d1e20, 'white', 0, 0, 0, 'metal'));
}

export function wiperLeaf() {
  leaf('ccMapleLeaf', '#d9661f', '#b8421a');
  leaf('ccBrownLeaf', '#7b5a36', '#5d3f22');
  const z = 12.075;
  // The driver's blade and the curb-side one, parked along the foot of the glass.
  blade(cx - 0.64, cx - 0.04, z);
  blade(cx + 0.02, cx + 0.6, z);
  arm(cx - 0.58, 11.99, cx - 0.34, z);
  arm(cx + 0.08, 11.99, cx + 0.31, z);
  // The leaf, stem under the curb-side blade near its outer end.
  onGlass(cx + 0.47, z - 0.006, 0.002, () =>
    animateParts(
      0,
      0,
      0,
      (m, t) => {
        // A gust now and then; still air in between.
        const gust = max(0, sin(t * 0.37 + 0.8) * sin(t * 0.91 + 2)) ** 2;
        m.makeRotationX(-(0.06 + gust * (0.35 + 0.18 * sin(t * 11.3))));
        return false;
      },
      () => plane(0, 0, 0.028, 0.085, 0.085, 0xffffff, 'ccMapleLeaf', 0.15, -pi / 2, 0, 'lit'),
      30,
    ),
  );
  // The brown one, slid down into the gutter at the foot of the glass.
  onGlass(cx - 0.18, 12.0, 0.003, () => plane(0, 0, 0, 0.07, 0.07, 0xffffff, 'ccBrownLeaf', 2.4, -pi / 2, 0, 'lit'));
}
