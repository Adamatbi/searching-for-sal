import * as T from 'three';
import {
  add,
  box,
  wall,
  ball,
  plane,
  ring,
  pole,
  solid,
  line,
  group,
  pi,
  pick,
  rand,
  canvas,
  crop,
  point,
  shapes,
} from './render.js';
import { brass, iron, cream, red, glow, steam, label, citizens } from './block.js';
const black = 0x1a1a19,
  nickel = 0xb5b1aa;
function tree(x, z, r) {
  group(
    x,
    0,
    z,
    0,
    () => {
      box(0, 0.008, 0, 1.11, 0.021, 1.63, 0x493420, 'stone');
      solid(0, 1.25, 0, 0.5, 2.5, 0.5);
      function limb(x, y, z, a, b, c, w, k) {
        line(x, y, z, a, b, c, w, 0x664637, 'twig', 'wood');
        if (k === 0) {
          for (let h = 0; h < 2; h++)
            plane(
              a,
              b,
              c,
              rand(2.3, 3.8),
              rand(1.56, 2.63),
              pick([0xfff2bd, 0xe8ad87, 0xffd679, 0xd7b367]),
              'leaves',
              (h * pi) / 3,
              rand(-0.85, 0.85),
              rand(-0.47, 0.47),
              'leaf',
            );
          return;
        }
        for (let i = 0; i < (k === 3 ? 4 : 2); i++) {
          const angle = i * 2.4 + rand(0, 0.98),
            len = rand(0.55, 1.61);
          limb(
            a,
            b,
            c,
            a + Math.sin(angle) * len,
            b + rand(0.36, 1.51),
            c + Math.cos(angle) * len,
            w * 0.455,
            k - 1,
          );
        }
      }
      limb(0, 0, 0, 0.17, 2.84, 0, 0.225, 3);
      for (let i = 0; i < 12; i++) {
        const x = 0.47 * Math.sin(i),
          z = 0.73 * Math.cos(i);
        line(0, 0.29, 0, x, 0, z, 0.074, 0x543623, 'twig', 'wood');
      }
      for (let i = 0; i < 144; i++) {
        const x = rand(-0.54, 0.54),
          z = rand(-0.8, 0.8),
          s = rand(0.01, 0.057);
        add('pebble', x, 0.02, z, s, s * 0.68, s * 0.9, pick([0x874d27, 0x523e23, 0x65552f, 0x3f3a2e]));
        if (i % 4 === 0)
          line(x, 0.02, z, x + rand(-0.035, 0.035), rand(0.06, 0.172), z, 0.005, 0x727523, 'twig');
      }
    },
    r,
  );
}
function hydrant(x, z) {
  group(x, 0, z, 0, () => {
    solid(0, 0.49, 0, 0.4, 0.98, 0.4);
    pole(0, 0.46, 0, 0.169, 0.87, red, 'white', 'metal');
    ball(0, 0.88, 0, 0.416, 0.34, 0.416, red, 'white', 'metal');
    for (let i = 0; i < 12; i++) {
      const x = 0.19 * Math.cos(i * 0.524),
        z = 0.19 * Math.sin(i * 0.524);
      pole(x, 0.875, z, 0.013, 0.045, iron);
      pole(x, 0.117, z, 0.018, 0.044, iron);
    }
    for (let y of [0.05, 0.12, 0.81, 0.85]) pole(0, y, 0, 0.222, 0.048, 0x9d2b20);
    pole(0, 1.08, 0, 0.064, 0.079, iron);
    for (let a = 0; a < 3; a++)
      group(0, 0, 0, (a * pi) / 2, () => {
        add('pole', 0, 0.564, 0.177, 0.198, 0.22, 0.198, red, 'white', pi / 2);
        ring(0, 0.564, 0.275, 0.102, 0.013, iron);
        box(0, 0.564, 0.309, 0.06, 0.06, 0.068, iron);
      });
    for (let i = 0; i < 21; i++) {
      let t = i / 20;
      ring(
        0.222 * t,
        0.49 - 0.295 * Math.sin(t * pi),
        0.309 - 0.116 * t,
        0.021,
        0.005,
        black,
        0,
        i % 2 ? 1.32 : 0,
      );
    }
    plane(0, 0.385, 0.176, 0.198, 0.104, 0xffffff, label('nyc', 'NYC', '#ddd4af', '#292620', 'Arial', 2));
  });
}
function lamp(x, z, sign) {
  group(x, 0, z, 0, () => {
    solid(0, 1.98, 0, 0.33, 3.96, 0.33);
    pole(0, 1.95, 0, 0.078, 3.9, iron);
    pole(0, 0.45, 0, 0.153, 0.9, black);
    for (const [y, r, h] of [
      [0.084, 0.265, 0.165],
      [0.23, 0.209, 0.115],
      [0.82, 0.2, 0.115],
      [0.95, 0.168, 0.09],
      [1.16, 0.116, 0.085],
      [3.56, 0.146, 0.19],
      [3.84, 0.229, 0.068],
    ])
      pole(0, y, 0, r, h, iron);
    for (let i = 0; i < 10; i++)
      pole(0.15 * Math.cos(i * 0.628), 0.51, 0.15 * Math.sin(i * 0.628), 0.019, 0.54, iron);
    add('cap', 0, 4.181, 0, 0.556, 0.616, 0.556, 0xffd882, 'white', pi, 0, 0, 'glow');
    for (let i = 0; i < 6; i++) {
      let dx = Math.sin((i * pi) / 3),
        dz = Math.cos((i * pi) / 3);
      line(dx * 0.16, 3.841, dz * 0.16, dx * 0.278, 4.5, dz * 0.278, 0.02, iron);
    }
    add('cap', 0, 4.62, 0, 0.706, 0.257, 0.706, iron);
    ball(0, 4.81, 0, 0.118, 0.168, 0.118, iron);
    glow(0, 4.19, 0, 1.86);
    if (sign) {
      for (let i = 0; i < 2; i++)
        group(0, 0, 0, (i * pi) / 2, () => {
          const text = i ? 'Perry St' : 'Hudson St',
            h = 3.16 + i * 0.31;
          box(0, h, 0, 1.55, 0.302, 0.061, cream);
          for (const s of [-1, 1])
            plane(
              0,
              h,
              s * 0.034,
              1.52,
              0.276,
              0xffffff,
              label(text, text, '#095343', '#fffdee', 'Arial', 5.2),
              s === 1 ? 0 : pi,
              0,
              0,
              'label',
            );
        });
    }
    plane(0, 0.51, 0.169, 0.166, 0.233, 0xffffff, 'flyer', 0, 0, 0.094);
  });
}
function bicycle(x, z) {
  group(x, 0, z, 1.34, () => {
    const c = 0x264556;
    for (let s of [-1, 1]) {
      const X = 0.561 * s;
      ring(X, 0.36, 0, 0.333, 0.028, black);
      ring(X, 0.36, 0, 0.303, 0.011, nickel);
      for (let i = 0; i < 27; i++) {
        let a = (i * 2 * pi) / 27;
        line(X, 0.36, 0, X + 0.305 * Math.cos(a), 0.36 + 0.305 * Math.sin(a), 0, 0.002, nickel, 'twig');
      }
      add('pole', X, 0.36, 0, 0.104, 0.1, 0.104, iron, 'white', pi / 2);
    }
    for (const [x, y, X, Y] of [
      [-0.56, 0.36, -0.18, 0.86],
      [-0.18, 0.86, 0.334, 0.81],
      [0.334, 0.81, 0.56, 0.36],
      [0.334, 0.81, 0.036, 0.339],
      [0.036, 0.339, -0.18, 0.86],
      [0.036, 0.339, -0.56, 0.36],
      [0.334, 0.81, 0.32, 1.05],
      [-0.18, 0.86, -0.221, 0.972],
    ])
      line(x, y, 0.002, X, Y, 0.002, 0.023, c);
    ball(-0.197, 0.977, 0, 0.315, 0.084, 0.186, 0x773a1e);
    line(0.32, 1.052, -0.245, 0.32, 1.052, 0.245, 0.024, nickel);
    for (let s of [-1, 1]) {
      line(0.32, 1.052, 0.244 * s, 0.182, 1.052, 0.267 * s, 0.034, 0x783c23);
      line(0.02, 0.342 + s * 0.085, 0.042, -0.57, 0.36 + s * 0.052, 0.042, 0.006, iron);
    }
    ring(0.02, 0.342, 0.052, 0.093, 0.012, nickel);
    for (let j = 0; j < 6; j++)
      line(
        0.02,
        0.342,
        0.056,
        0.02 + 0.083 * Math.sin((j * pi) / 3),
        0.342 + 0.083 * Math.cos((j * pi) / 3),
        0.056,
        0.01,
        iron,
      );
    solid(0, 0.51, 0, 1.61, 0.89, 0.167);
  });
}
function chassis() {
  // A set of transverse sections forms the hood, pillars and trunk.
  function loft(name, sections) {
    const verts = [],
      idx = [];
    sections.forEach(([z, b, t, wb, wt], i) => {
      for (const [x, y] of [
        [-wb, b + 0.07],
        [-wb, (b + t) * 0.5],
        [-wt, t - 0.052],
        [-wt * 0.92, t],
        [wt * 0.92, t],
        [wt, t - 0.052],
        [wb, (b + t) * 0.5],
        [wb, b + 0.07],
        [wb * 0.91, b],
        [-wb * 0.91, b],
      ])
        verts.push(x, y, z);
      if (i)
        for (let j = 0; j < 10; j++) {
          const a = i * 10 + j,
            b = i * 10 + ((j + 1) % 10);
          idx.push(a - 10, b - 10, b, a - 10, b, a);
        }
    });
    for (const i of [0, (sections.length - 1) * 10])
      for (let j = 1; j < 9; j++) idx.push(i, i + j, i + j + 1);
    let g = (shapes[name] = new T.BufferGeometry());
    g.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
  }
  loft('sedan', [
    [-2.36, 0.226, 0.818, 0.773, 0.78],
    [-2.09, 0.215, 0.938, 0.907, 0.861],
    [-1.02, 0.185, 1, 0.938, 0.889],
    [1.1, 0.185, 0.916, 0.938, 0.893],
    [2.09, 0.21, 0.786, 0.88, 0.794],
    [2.32, 0.26, 0.688, 0.766, 0.726],
  ]);
  loft('cab', [
    [-1.712, 0.855, 0.98, 0.81, 0.79],
    [-0.875, 0.912, 1.465, 0.877, 0.695],
    [-0.58, 0.913, 1.517, 0.884, 0.688],
    [0.312, 0.912, 1.47, 0.858, 0.672],
    [1.223, 0.88, 0.943, 0.796, 0.762],
  ]);
  canvas('checker', 512, 56, (c, w, h) => {
    c.fillStyle = '#fbbe28';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#201a18';
    for (let i = 0; i < 19; i++) c.fillRect(i * 28, (i % 2) * 28, 28, 28);
  });
}
function car(x, z, c, turn, taxi) {
  group(
    x,
    -0.115,
    z,
    turn,
    () => {
      add('sedan', 0, 0, 0, 1, 1, 1, c, 'white', 0, 0, 0, 'metal');
      add('cab', 0, 0, 0, 1, 1, 1, 0x344051, 'white', 0, 0, 0, 'glass');
      box(0, 1.488, -0.28, 1.339, 0.065, 1.137, c, undefined, 0, 0.035);
      solid(0, 0.635, 0, 1.786, 0.852, 4.53);
      solid(0, 1.175, -0.22, 1.678, 0.654, 2.72);
      if (taxi) {
        box(0, 1.631, -0.18, 0.685, 0.223, 0.426, iron);
        for (const s of [-1, 1])
          plane(
            0,
            1.636,
            -0.18 + s * 0.217,
            0.653,
            0.209,
            0xffffff,
            label('cab', 'TAXI', '#fbc345', '#211b0f', 'Arial', 3),
            s === 1 ? 0 : pi,
          );
      }
      for (let s of [-1, 1]) {
        line(s * 0.68, 1.46, 0.31, s * 0.889, 0.923, 1.207, 0.041, c);
        line(s * 0.686, 1.49, -0.884, s * 0.9, 0.955, -1.646, 0.061, c);
        line(s * 0.706, 1.51, -0.14, s * 0.991, 0.94, -0.15, 0.043, iron);
        ball(s * 0.953, 1, 0.77, 0.276, 0.148, 0.187, c);
        box(s * 0.94, 0.447, 0, 0.03, 0.058, 2.31, iron);
        if (taxi) plane(s * 0.947, 0.719, 0, 2.18, 0.125, 0xffffff, 'checker', (s * pi) / 2);
        for (let a of [-1, 1]) {
          const z = a * 1.47;
          add('pole', s * 0.86, 0.324, z, 0.667, 0.246, 0.667, black, 'white', 0, 0, pi / 2);
          add('pole', s * 0.987, 0.324, z, 0.454, 0.022, 0.454, 0x625f58, 'white', 0, 0, pi / 2);
          ring(s * 1.002, 0.324, z, 0.223, 0.021, nickel, 0, pi / 2);
          for (let k = 0; k < 7; k++)
            line(
              s * 1.01,
              0.324,
              z,
              s * 1.01,
              0.324 + 0.21 * Math.cos(k * 0.897),
              z + 0.21 * Math.sin(k * 0.897),
              0.02,
              nickel,
            );
          solid(s * 0.857, 0.327, z, 0.26, 0.65, 0.667);
          box(s * 0.917, 0.807, a * 0.58 - 0.3, 0.04, 0.047, 0.185, iron);
        }
        ball(s * 0.584, 0.588, 2.304, 0.365, 0.158, 0.093, 0xffe6ab, 'white', 'glow');
        glow(s * 0.584, 0.592, 2.364, 0.621);
        box(s * 0.588, 0.694, -2.369, 0.31, 0.162, 0.043, 0xcf2a16);
      }
      for (let k = 0; k < 6; k++) box(0, 0.347 + k * 0.049, 2.333, 0.806, 0.032, 0.038, iron);
      for (let s of [-1, 1])
        plane(
          0,
          0.387,
          s > 0 ? 2.367 : -2.38,
          0.392,
          0.151,
          0xffffff,
          label('plate', 'NY  3D87', '#e0a036', '#231b14', 'Arial', 2.7),
          s > 0 ? 0 : pi,
        );
    },
    1,
  );
}
export function street() {
  chassis();
  for (const z of [-0.84, -11.2, -20.6, 12.35]) tree(1.06, z, 1);
  for (const z of [10.2, 1.9, -7.1, -17.1]) tree(10.6, z, 0.93);
  for (let i = 0; i < 4; i++) {
    lamp(1.11, 3.15 - i * 8.96, i === 1);
    lamp(10.26, 6 - i * 9.31, false);
  }
  bicycle(0.596, 3.14);
  hydrant(1.07, 5.84);
  hydrant(10.27, -7.32);
  car(3.55, -3.86, 0xffbb16, 0, true);
  car(3.53, -12, 0x333e46, 0, false);
  car(7.9, 4.45, 0x772719, pi, false);
  car(8.13, -9.36, 0xffc137, pi, true);
  car(3.44, 13.3, 0x5e7783, 0, false);
  car(8.22, 13.1, 0xe2ddd1, pi, false);
  for (const [x, z] of [
    [2.56, 3.51],
    [7.4, -2.1],
    [3.05, -15.1],
  ]) {
    pole(x, -0.119, z, 0.424, 0.017, iron);
    for (let k = 0; k < 8; k++) ring(x, -0.106, z, 0.065 + k * 0.049, 0.007, black, pi / 2);
    for (let k = -3; k <= 3; k++) box(x + k * 0.074, -0.101, z, 0.036, 0.005, 0.47, black);
    steam.push([point(x, -0.092, z), 1.1]);
  }
  for (let i = 0; i < 6; i++) {
    const [x, z] = [
      [-0.25, -2.76],
      [-2.2, -12.98],
      [0.16, -11.8],
      [11.34, 1.2],
      [12.64, -8.12],
      [-5.522, 1.71],
    ][i];
    citizens.push([i, x, z, rand(1.63, 1.85)]);
  }
  // The weathered newspaper rack across the street conceals a tiny reading room.
  group(13.25, 0, -1, -pi / 2, () => {
    for (let s of [-1, 1]) wall(0.48 * s, 0.184, 0, 0.074, 0.368, 0.72, 0x293835);
    wall(0, 0.827, 0, 1.04, 0.964, 0.752, 0x254e53);
    plane(
      0,
      1.184,
      0.381,
      0.969,
      0.182,
      0xffffff,
      label('news', 'THE VILLAGE PRESS', '#eef2df', '#192637'),
    );
    for (let i = -1; i <= 1; i++)
      plane(i * 0.313, 0.806, 0.384, 0.291, 0.491, 0xffffff, i === 0 ? 'flyer' : 'menu');
    for (let i = 0; i < 8; i++)
      box(0.21, 0.013 + i * 0.014, 0.135, 0.185, 0.012, 0.19, i % 2 ? cream : 0xc79869, 'white', i * 0.054);
    for (let i = 0; i < 15; i++) {
      let h = rand(0.11, 0.235);
      box(-0.414 + i * 0.042, h / 2, -0.266, 0.041, h, 0.172, pick([greenColor(), red, brass, cream]));
    }
    box(-0.196, 0.103, 0.09, 0.16, 0.204, 0.189, 0xa9442d);
    plane(-0.196, 0.103, 0.186, 0.132, 0.169, 0xffffff, 'flyer');
    glow(0, 0.255, 0.015, 0.145);
  });
}
function greenColor() {
  return 0x345245;
}
