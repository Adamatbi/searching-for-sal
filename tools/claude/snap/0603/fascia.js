import * as T from 'three';
import { add, box, plane, line, group, ring, ball, pi, canvas, shapes } from './render.js';
import { eased } from './edges.js';
import { glow } from './block.js';
const black = 0x151415,
  alloy = 0xb4afa6,
  steel = 0x75716b;
const signs = ['8G47', '2S41'];
const frost = 0xd8e0df;
export function glassworks() {
  for (let j = 0; j < 2; j++) {
    // Translucent amber roof sign. Only the inner panel is lit.
    canvas(
      'cabRoof' + j,
      684,
      154,
      (c, w, h) => {
        const paint = c.createLinearGradient(0, 0, 0, h);
        paint.addColorStop(0, '#b88739');
        paint.addColorStop(0.196, '#fbc44b');
        paint.addColorStop(0.536, '#ffdf6e');
        paint.addColorStop(0.864, '#f1ad39');
        paint.addColorStop(1, '#bf8126');
        c.fillStyle = paint;
        c.fillRect(0, 0, w, h);
        for (let x = 2; x < w; x += 4) {
          c.fillStyle = '#8f601819';
          c.fillRect(x, 2, 1, h - 4);
        }
        c.fillStyle = '#181919';
        c.textAlign = 'center';
        c.font = 'bold 147px Arial';
        c.fillText('TAXI', 342, 132, 291);
        for (const x of [84, 598]) {
          c.fillStyle = '#261b13';
          c.fillRect(x - 79, 7, 158, 140);
          c.fillStyle = '#ffc552';
          c.font = 'bold 48px Arial';
          c.fillText(signs[j], x, 72, 132);
          c.font = 'bold 23px Arial';
          c.fillText(j ? 'N.Y.C.' : 'OFF DUTY', x, 116, 129);
        }
      },
      false,
      89642,
    );
  }
  // Spun backs of the high and low beams, and fluted optical glass.
  const pts = [
    [0, -0.034],
    [0.022, -0.032],
    [0.038, -0.027],
    [0.056, -0.014],
    [0.062, -0.002],
    [0.062, 0.004],
  ];
  shapes.reflector = new T.LatheGeometry(
    pts.map((p) => new T.Vector2(...p)),
    32,
  );
  const g = (shapes.optical = new T.PlaneGeometry(1, 1, 64, 5));
  const a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i),
      y = a.getY(i);
    a.setZ(i, 0.009 * (1 - 4 * x * x) + 0.0037 * (1 - 4 * y * y) + 0.00052 * Math.cos(x * 32 * pi * 2));
  }
  g.computeVertexNormals();
  canvas(
    'ruby',
    480,
    172,
    (c, w, h) => {
      c.fillStyle = '#4a1715';
      c.fillRect(0, 0, w, h);
      for (let j = 0; j < 3; j++) {
        for (let y = 0; y < 8; y++)
          for (let x = 0; x < 11; x++) {
            const u = j * 158 + 12 + x * 13,
              v = 14 + y * 18;
            const tint = j === 1 && y === 4 ? '#f2dbc2' : j === 2 && y < 5 ? '#eb601f' : '#ce302b';
            c.fillStyle = tint;
            c.fillRect(u, v, 12, 17);
            c.fillStyle = '#fef2ce8a';
            c.fillRect(u, v, 11, 3);
            c.fillStyle = '#570c0b81';
            c.fillRect(u + 10, v + 3, 2, 13);
          }
      }
      c.fillStyle = '#3a1c10b7';
      c.fillRect(26, 154, 426, 2);
    },
    false,
    64900,
  );
}
export function roofLight(index) {
  const map = 'cabRoof' + Number(index !== 0);
  group(0, 1.538, -0.126, 0, () => {
    eased(0, 0.012, 0, 0.775, 0.058, 0.391, black);
    eased(0, 0.116, 0, 0.722, 0.207, 0.302, 0x322e28, 0, 0, 0, 'metal');
    for (const s of [-1, 1]) {
      box(0.369 * s, 0.122, 0, 0.026, 0.19, 0.286, black);
      for (let j = 0; j < 4; j++) box(0.384 * s, 0.076 + 0.023 * j, 0, 0.003, 0.009, 0.161, 0x363333);
      group(0, 0.122, 0.134 * s, s === 1 ? 0 : pi, () => {
        eased(0, 0, 0.012, 0.748, 0.192, 0.066, black, 0, -0.091, 0, 'lit', 'white', 0.217);
        plane(0, 0.004, 0.047, 0.694, 0.16, 0xffffff, map, 0, -0.091, 0, 'glow');
        for (const n of [-1, 1]) {
          line(0.346 * n, -0.081, 0.041, 0.346 * n, 0.084, 0.054, 0.004, steel, 'rod');
          for (const t of [-1, 1]) ball(n * 0.334, 0.058 * t, 0.05 + t * 0.005, 0.006, 0.006, 0.005, alloy);
        }
      });
    }
    eased(0, 0.219, 0, 0.738, 0.026, 0.286, black);
  });
}
function head(s, type, on) {
  const x = s * (type === 2 ? 0.584 : 0.602);
  const yaw = 0.162 * s;
  const w = type === 2 ? 0.432 : 0.411,
    h = type === 2 ? 0.145 : 0.169;
  group(x, 0.561, 2.395, yaw, () => {
    eased(0, 0, -0.016, w + 0.023, h + 0.027, 0.094, black, 0, 0, 0, 'lit', 'white', 0.211);
    eased(0, 0.001, 0.012, w + 0.002, h, 0.066, alloy, 0, 0, 0, 'alloy');
    box(0, 0, 0.032, w - 0.025, h - 0.022, 0.036, 0x242122);
    for (let j = 0; j < 2; j++) {
      const u = s * (-0.119 + 0.143 * j);
      const scale = type === 2 ? 0.867 : 1;
      group(
        u,
        0.004,
        0.071,
        0,
        () => {
          add('reflector', 0, 0, 0, 1, 1, 1, 0xe0dacc, 'white', pi / 2, 0, 0, 'alloy');
          ring(0, 0, 0.002, 0.065, 0.0042, 0xddd8c8, 0, 0, on ? 'glow' : 'alloy');
          ball(0, 0, -0.006, 0.073, 0.073, 0.044, on ? 0xffdda3 : 0xd6c7ad, 'white', on ? 'glow' : 'alloy');
          ring(0, 0, 0.004, 0.045, 0.0028, on ? 0xffe7c6 : 0xb8b3aa);
          if (on) glow(0, 0, 0.032, j ? 0.217 : 0.31);
        },
        scale,
      );
    }
    for (let k = 0; k < 5; k++) {
      const u = s * (0.103 + k * 0.017);
      box(u, 0, 0.063, 0.016, h - 0.041, 0.032, k % 2 ? 0xf09318 : 0xb95c0e, 'white', 0, 0, 0, 'metal');
      box(u, 0.031, 0.08, 0.015, 0.004, 0.002, 0xf9d292);
    }
    add('optical', 0, 0, 0.085, w - 0.015, h - 0.02, 1, frost, 'white', 0, 0, 0, 'vitrine');
    // Painted surround above the fog lamps. Keep the soft bumper behind
    // the reflector rather than pushing a luminous box through the fascia.
    eased(-0.031 * s, -0.201, -0.011, 0.294, 0.089, 0.114, black, yaw * 0.11);
    eased(
      -0.031 * s,
      -0.203,
      0.041,
      0.231,
      0.039,
      0.027,
      on ? 0xffd79f : 0x898177,
      0,
      0,
      0,
      on ? 'glow' : 'metal',
    );
    line(-0.161, -0.232, 0.045, 0.092, -0.232, 0.045, 0.0032, steel, 'rod');
  });
}
function rear(s, type, colour) {
  group(0.573 * s, 0.665, -2.412, -0.155 * s, () => {
    eased(0, 0, 0.004, 0.452, 0.189, 0.126, colour, 0, 0, 0, 'enamel');
    eased(0, 0.001, -0.041, 0.431, 0.172, 0.058, black);
    eased(0, 0, -0.055, 0.417, 0.156, 0.051, 0x821715, 0, 0, 0, 'metal');
    plane(0, 0.001, -0.082, 0.404, 0.141, 0xffffff, 'ruby', s > 0 ? pi : 0, 0, 0, 'label');
    add('optical', 0, 0.002, -0.084, 0.411, 0.151, 1, 0xcb2d25, 'white', 0, pi, 0, 'vitrine');
    for (const u of [-0.069, 0.068]) box(u, 0, -0.087, 0.006, 0.144, 0.011, 0x521210);
    line(-0.191, 0.078, -0.079, 0.191, 0.078, -0.079, 0.0036, alloy, 'rod');
    if (type !== 2) {
      group(s * 0.228, 0, 0.055, -s * 1.234, () => {
        eased(0, 0, 0, 0.248, 0.148, 0.039, 0x721511, 0, 0, 0, 'metal');
        for (let j = -1; j <= 1; j++)
          box(0, 0.026 * j, -0.021, 0.224, 0.008, 0.003, 0xc13728, 'white', 0, 0, 0, 'metal');
      });
    }
  });
}
function guard(s, taxi, c) {
  // Bumper corners roll round the back rather than ending at the lens.
  const w = taxi ? 0.102 : 0.072;
  group(0.513 * s, 0.361, -2.457, -0.161 * s, () => {
    eased(0, 0, 0.029, 0.588, w, 0.12, c, 0, 0, 0, 'enamel');
    eased(0, 0, -0.026, 0.566, w * 0.71, 0.064, black);
    box(0, 0.023, -0.059, 0.509, 0.008, 0.008, alloy, 'white', 0, 0, 0, 'alloy');
    if (taxi) {
      eased(-s * 0.162, 0.008, -0.031, 0.096, 0.211, 0.093, 0x2d2b29, 0, 0, 0, 'lit', 'white', 0.207);
      for (let j = 0; j < 3; j++) box(-s * 0.162, 0.019 + 0.017 * j, -0.079, 0.069, 0.008, 0.006, black);
    }
  });
}
export function lampSet(s, type, taxi, c, index) {
  head(s, type, taxi);
  rear(s, type, c);
  guard(s, taxi, c);
  const driver = s === 1;
  // Gently recessed handle pulls and the lock barrel in the driver's door.
  const xs = s * 0.948;
  if (driver) {
    add('hub', xs, 0.75, 0.038, 0.027, 0.023, 0.027, steel, 'white', 0, 0, pi / 2, 'alloy');
    box(xs + 0.012, 0.75, 0.038, 0.002, 0.013, 0.003, black);
  }
  // Gasket around the fuel door. It sits just aft of the arch.
  if ((index % 3 === 1) !== driver) {
    group(0.914 * s, 0.639, -1.998, s * 1.434, () => {
      eased(0, 0, 0, 0.211, 0.178, 0.022, 0x26231f, 0, 0, 0, 'lit', 'white', 0.242);
      eased(0, -0.001, 0.004, 0.202, 0.17, 0.022, c, 0, 0, 0, 'enamel', 'white', 0.242);
      box(0.088 * s, 0.006, 0.015, 0.011, 0.026, 0.002, 0x4b4137);
    });
  }
  // Slim chrome return curves round behind the front wheel opening.
  group(0.871 * s, 0.492, 2.183, s * 1.714, () => {
    eased(0, 0, -0.03, 0.391, 0.068, 0.079, black);
    box(0, 0.014, 0.009, 0.371, 0.011, 0.008, alloy, 'white', 0, 0, 0, 'alloy');
  });
}
