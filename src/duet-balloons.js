// Three balloons caught in the tree outside 46. Imani on the third floor
// writes names on cakes for a living, and this year she and her brothers
// Leon and Curtis turned forty together. She had them over for breakfast
// to learn to sing the birthday song three times through. Somebody tied
// a balloon for each of them to the railing, and by the afternoon all
// three had got away together, their ribbons wound into one, and fetched
// up in the street tree just under her windows. Each still has its name
// on it in her own hand, done in white like icing. They bob and turn
// in the breeze, pink in the middle like the middle floor of the cake.
import * as T from 'three';
import { add, line, canvas, shapes, animateParts, pi } from './render.js';
import { write } from './handwriting.js';

const { sin, cos, max } = Math;

// Where the three ribbons wound round a twig at the top of the crown's
// street side, so the balloons ride just clear of the leaves.
const snag = new T.Vector3(3.0, 6.2, -1.5);

// Each balloon: where it floats from the snag, its colour, its name, and
// how it moves. The blue one is three days old and a little soft.
const three = [
  { name: 'Leon', col: 0x3f7fd0, ink: '#ffffff', off: [0.06, 0.48, 0.22], size: 0.92, phase: 0.3, tilt: 0.2 },
  { name: 'Imani', col: 0xf08aa8, ink: '#ffffff', off: [0.16, 0.62, -0.02], size: 1, phase: 2.1, tilt: -0.05 },
  { name: 'Curtis', col: 0xf2c94a, ink: '#ffffff', off: [0.02, 0.5, -0.26], size: 0.98, phase: 4.0, tilt: -0.25 },
];

// An eleven-inch latex balloon, knot at the bottom, laid out as a lathe.
function shape() {
  if (shapes.duetBalloon) return;
  const profile = [
    [0.0, 0.0],
    [0.006, 0.002],
    [0.007, 0.012],
    [0.004, 0.02],
    [0.012, 0.03],
    [0.04, 0.055],
    [0.08, 0.09],
    [0.112, 0.135],
    [0.13, 0.18],
    [0.134, 0.215],
    [0.126, 0.25],
    [0.104, 0.28],
    [0.068, 0.302],
    [0.03, 0.312],
    [0.0, 0.315],
  ];
  shapes.duetBalloon = new T.LatheGeometry(
    profile.map(([r, y]) => new T.Vector2(r, y)),
    28,
  );
}

// The name goes round the fattest part, facing out of the tree.
function lettering(b) {
  const name = 'duetBalloon' + b.name;
  canvas(name, 512, 256, (c, w, h) => {
    c.fillStyle = '#' + b.col.toString(16).padStart(6, '0');
    c.fillRect(0, 0, w, h);
    // A soft shine and the gathered neck, painted into the skin.
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0.88, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,0.25)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    // The top of the canvas is the crown of the balloon and its middle
    // column faces the street, so the name sits round the widest part.
    c.save();
    c.translate(w / 2, h * 0.5);
    write(c, b.name, 0, 0, {
      who: 'imani',
      px: 66,
      tool: 'felt',
      color: b.ink,
      align: 'center',
    });
    // Three little candles over each name, the way she does the cakes.
    c.fillStyle = b.ink;
    for (let k = -1; k <= 1; k++) {
      c.fillRect(k * 20 - 3, -78, 6, 22);
      c.beginPath();
      c.ellipse(k * 20, -86, 4, 7, 0, 0, pi * 2);
      c.fill();
    }
    c.restore();
  });
  return name;
}

export function balloons() {
  shape();
  const rigs = [];
  three.forEach((b, i) => {
    const map = lettering(b);
    const top = new T.Vector3(...b.off).add(snag);
    // The balloon hangs from its ribbon and rocks about the snag. Built at
    // rest with its knot at 'top', its name facing the street (+x).
    rigs.push(
      animateParts(
        snag.x,
        snag.y,
        snag.z,
        (m, time) => {
          const t = time + b.phase;
          const sway = 0.09 * sin(t * 0.83) + 0.04 * sin(t * 2.1 + i),
            nod = 0.07 * sin(t * 0.61 + 1.3) + 0.03 * sin(t * 1.7);
          const turn = 0.25 * sin(t * 0.37 + i * 2);
          m.makeRotationFromEuler(new T.Euler(nod, turn, sway + b.tilt * 0.3, 'YXZ'));
          return false;
        },
        () => {
          // The ribbon from the snag up to the knot.
          line(snag.x, snag.y, snag.z, top.x, top.y, top.z, 0.0016, b.col, 'pole');
          add('duetBalloon', top.x, top.y, top.z, b.size, b.size, b.size, 0xffffff, map, b.tilt * 0.4, -pi / 2, b.tilt, 'porcelain');
        },
        40,
      ),
    );
  });
  // The three ribbons, wound into one, hang down from the twig and curl.
  animateParts(
    snag.x,
    snag.y,
    snag.z,
    (m, time) => {
      const a = 0.12 * sin(time * 1.1) + 0.05 * sin(time * 2.7);
      m.makeRotationFromEuler(new T.Euler(0.06 * sin(time * 0.9), 0, a, 'YXZ'));
      return false;
    },
    () => {
      three.forEach((b, i) => {
        let x = snag.x,
          y = snag.y,
          z = snag.z;
        const n = 14;
        for (let k = 1; k <= n; k++) {
          const u = k / n;
          // Wound together near the twig, coming apart and curling below.
          const spread = 0.012 + 0.05 * max(0, u - 0.45),
            a = i * 2.1 + u * 9;
          const nx = snag.x + spread * cos(a) + 0.03 * u,
            ny = snag.y - 0.75 * u - (i - 1) * 0.08 * u,
            nz = snag.z + spread * sin(a);
          line(x, y, z, nx, ny, nz, 0.0018, b.col, 'pole');
          x = nx;
          y = ny;
          z = nz;
        }
      });
    },
    40,
  );
}
