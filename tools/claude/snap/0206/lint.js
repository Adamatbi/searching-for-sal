import * as T from 'three';
import { canvas, box, ring, pole, line, add, shapes, pi, group, solid, ball, textures } from './render.js';
import { sheet } from './paper.js';
import { label, brass, iron } from './block.js';
import { variation } from './street-trees.js';
const { sin, cos, max, pow } = Math;

// Bundle many differently bent strips of dry grass into one vertex buffer.
// A thin ribbon can twist, flatten and catch a sliver of light at an edge.
function ribbons(name, colour, draw) {
  const vertices = [],
    uv = [],
    faces = [];
  draw((width, length, F) => {
    let prev;
    for (let j = 0; j <= length; j++) {
      const t = j / length;
      const [x, y, z, a, v] = F(t),
        w = width * (0.37 + 0.63 * sin(0.31 + t * 2.791)) * 0.5;
      const k = vertices.length / 3;
      for (const side of [-1, 1]) {
        const u = side * w;
        vertices.push(x + u * sin(a) * cos(v), max(0.0001, y + u * sin(v)), z + u * cos(a) * cos(v));
        uv.push(t, side === 1 ? 1 : 0);
      }
      if (j) faces.push(prev, prev + 1, k, k, prev + 1, k + 1);
      prev = k;
    }
  });
  const g = (shapes[name] = new T.BufferGeometry());
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(faces);
  g.computeVertexNormals();
  add(name, 0, 0, 0, 1, 1, 1, colour);
}
function featherMap() {
  if (textures.down) return;
  canvas('down', 160, 320, (c, w, h) => {
    const r = variation(577);
    for (let j = 0; j < 279; j++) {
      const t = j / 279,
        y = h - 9 - t * 291;
      const x = 76 + 18 * sin(3.8 * t);
      const span = (8 + 55 * pow(sin(pi * t), 0.76)) * r(0.69, 1.08);
      for (let s of [-1, 1]) {
        const v = span * s * (s === 1 ? 0.74 : 1);
        c.beginPath();
        c.moveTo(x, y);
        c.bezierCurveTo(
          x + v * 0.37,
          y + r(-11, 5),
          x + v * 0.81,
          y - 5 - span * 0.2,
          x + v,
          y - r(0.46, 1.02) * span,
        );
        c.strokeStyle = t < 0.26 ? '#c9c8b8b4' : s > 0 ? '#b7b8b1' : '#efead8';
        c.lineWidth = t < 0.26 ? r(0.3, 1.57) : r(1.4, 2.597);
        c.stroke();
      }
    }
    c.beginPath();
    c.moveTo(76, h);
    c.bezierCurveTo(117, 200, 74, 37, 66, 5);
    c.lineWidth = 3;
    c.strokeStyle = '#efe5ce';
    c.stroke();
  });
  const g = (shapes.shaftFeather = new T.PlaneGeometry(1, 1, 6, 18).rotateX(-pi / 2));
  const a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i),
      z = a.getZ(i);
    a.setY(i, 0.16 * max(0, 0.25 - z * z) + 0.361 * x * x + 0.224 * x * z);
  }
  g.computeVertexNormals();
}
export function plume(x, y, z, yaw, len, w, tone, pitch = 0, roll = 0) {
  featherMap();
  add('shaftFeather', x, y, z, w, len, len, tone, 'down', pitch, yaw, roll, 'petal');
}
// A watch escape wheel snagged sideways in lint. Here one model unit is
// one millimetre. The fifteen pointed teeth are slanted at the pallet.
function wheel() {
  const gilt = 0xffbf4d;
  ring(0, 0, 0, 1.937, 0.108, gilt);
  for (let i = 0; i < 15; i++) {
    const a = (i * 2 * pi) / 15,
      X = sin(a),
      Y = cos(a);
    box(2.141 * X, 2.141 * Y, 0, 0.143, 0.625, 0.144, gilt, 'white', 0, 0, -a - 0.43, 'metal');
    box(
      2.405 * X - 0.111 * Y,
      2.405 * Y + 0.111 * X,
      0,
      0.219,
      0.101,
      0.144,
      gilt,
      'white',
      0,
      0,
      -a + 0.09,
      'metal',
    );
    if (i % 3 === 0) line(0, 0, 0, 1.96 * X, 1.96 * Y, 0, 0.103, brass, 'twig');
  }
  add('pole', 0, 0, 0, 0.813, 0.27, 0.813, gilt, 'white', pi / 2);
  add('pole', 0, 0, 0, 0.331, 1.65, 0.331, iron, 'white', pi / 2);
  ring(0, 0, 0.189, 0.28, 0.045, 0xf5e4ba);
}
function tuft(r) {
  group(-0.023, 0.0069, 0.132, -0.116, () => {
    group(0, 0, 0, 0, wheel, 0.001);
    // One trailing warp of cotton crosses the fifth spoke.
    for (let side of [-1, 1]) {
      for (let branch = 0; branch < 2; branch++) {
        const pt = (t) => [
          side * (0.00081 + 0.00294 * t + 0.00087 * sin(t * 5.27)),
          -0.00065 - 0.00614 * t + 0.000395 * sin(t * 13),
          0.000035 + 0.000603 * cos(t * 6 + (branch ? 0 : pi)) - 0.000282 * t,
        ];
        for (let i = 0; i < 11; i++) line(...pt(i / 11), ...pt((i + 1) / 11), 0.000047, 0xe8dcbc, 'twig');
      }
    }
  });
  for (const [k, colour] of [0x988b6f, 0xe4d5b4, 0xf4e6d2, 0xb8c1ae].entries()) {
    ribbons('floss' + k, colour, (make) => {
      for (let i = 0; i < 45; i++) {
        const a = r(0, pi * 2),
          pitch = r(0.5, 3.1),
          sw = r(0.00024, 0.00122);
        const X = -0.023 + r(-0.0044, 0.0042),
          Z = 0.131 + r(-0.0055, 0.001);
        const Y = Math.max(0.00032, 0.0056 - Math.hypot(X + 0.023, (Z - 0.131) * 0.61)) * r(0.46, 1.36);
        const turn = r(13, 30);
        make(r(0.000042, 0.000214), 14, (t) => {
          const u = a + t * turn,
            b = (t - 0.5) * 0.0077,
            loft = Math.pow(sin(t * pi), 0.92);
          return [
            X + b * cos(a) + sw * sin(u),
            0.00023 + (Y + sw * sin(u * pitch)) * loft,
            Z + b * sin(a) + sw * cos(u),
            a + 0.78 * cos(u),
            u * 0.39,
          ];
        });
      }
      for (let j = 0; j < 11; j++) {
        const X = -0.023 + r(-0.0053, 0.0068),
          Z = r(0.124, 0.1368),
          a = r(1, 6);
        make(0.000147, 18, (t) => [
          X + 0.004 * sin(a + t * 6),
          0.0012 + 0.016 * t + 0.0011 * cos(a + t * 16),
          Z - 0.041 * t,
          a + t,
          t * 9,
        ]);
      }
    });
  }
}
export function winterNest() {
  const r = variation(79926);
  for (const [k, colour] of [0x856032, 0xcba56a, 0x947c46, 0xdbbf75, 0x644a31, 0x948565].entries()) {
    ribbons('roost' + k, colour, (make) => {
      for (let i = 0; i < 99; i++) {
        const rad = r(0.046, 0.117),
          theta = r(0, pi * 2),
          turn = r(0.33, 2.46);
        const y = i < 15 ? 0.00014 : r(0.004, 0.072),
          twist = r(-1.9, 2.3),
          phase = r(0.4, 6.184);
        make(r(0.00056, 0.00229), 11, (t) => {
          const a = theta + turn * t,
            angle = phase + 9 * t;
          const v = rad + 0.009 * cos(angle) + 0.011 * sin(a * 2.3 + phase) + 0.008 * (t - 0.5);
          const Y = y + (i < 15 ? 0.0011 : 0.0053) * sin(angle * 0.883) + sin(a * 3.71) * 0.00322;
          return [v * sin(a), max(0.00013, Y), v * 0.88 * cos(a), a, twist * sin(angle * 0.5)];
        });
      }
    });
  }
  for (let i = 0; i < 68; i++) {
    const a = 2.38 * i,
      dist = r(0.039, 0.073);
    plume(
      sin(a) * dist,
      0.009 + r(0.001, 0.051),
      cos(a) * dist,
      a + 1.28,
      r(0.043, 0.083),
      r(0.017, 0.038),
      i % 4 === 0 ? 0x6a6260 : 0xe6d9be,
      r(-0.517, 0.407),
      r(-0.74, 0.739),
    );
  }
  plume(-0.017, 0.0005, 0.109, -1.225, 0.087, 0.029, 0xf4ebde, 0.014, 0.03);
  // A length of blue thread, some paper and the end of a filter.
  for (let j = 0; j < 49; j++) {
    const at = (t) => [0.098 * sin(t), 0.038 + 0.016 * cos(3 * t), 0.109 * cos(t)];
    line(...at(j * 0.127), ...at((j + 1) * 0.127), 0.00068, 0x387796, 'twig');
  }
  for (let s of [-1, 1]) {
    const x = s * (s > 0 ? 0.079 : 0.086);
    line(x, 0.0038, 0.054, x + s * 0.009, 0.0042, 0.073, 0.0037, 0xe3b370);
    line(x + s * 0.009, 0.0042, 0.073, x + s * 0.012, 0.0043, 0.079, 0.0038, 0x695448);
    for (let j = 0; j < 4; j++)
      line(x, 0.0037 + j * 0.00071, 0.054, x - 0.006, 0.005, 0.044 - j * 0.006, 0.000343, 0xeacda3, 'twig');
  }
  solid(0, 0.024, -0.008, 0.174, 0.047, 0.146);
  tuft(r);
  sheet(
    0.086,
    0,
    0.143,
    0.094,
    0.051,
    label('chit', 'BIJOU   1948|BALC   B 12|25¢     00184', '#b83525', '#ffdaa8', 'Georgia', 1.93),
    0.398,
    0.00337,
  );
}
