import { hand } from './handwriting.js';
// Wood fire, eight cuts. The dough rises at the rim and pulls back
// at each cut. The same radial sections hold cheese, sauce and crust.
import * as T from 'three';
import {
  add,
  ball,
  box,
  canvas,
  group,
  lettering,
  line,
  pi,
  plane,
  point,
  pole,
  ring,
  shapes,
  solid,
  textures,
  wall,
} from './render.js';
import { iron, cream, brass } from './block.js';
import { variation } from './street-trees.js';
import { eased } from './edges.js';
import {
  photograph,
  framed,
  flat,
  paperOnWall as sign,
  paper,
  print,
  ink,
  ellipse,
  tracks,
  stains,
} from './printshop.js';
import { handhold } from './perches.js';
const { cos, sin, sqrt } = Math;
const porcelain = 0xffedcf,
  aluminium = 0xa9aca6;
const disk = (x, y, z, r, h, c, tex = 'white', mode = 'lit') =>
  add('round', x, y, z, 2 * r, h, 2 * r, c, tex, 0, 0, 0, mode);
function slices() {
  if (shapes.slice0) return;
  canvas(
    'baked',
    488,
    488,
    (c, w, h) => {
      const r = variation(125);
      c.fillStyle = '#d0792e';
      c.fillRect(0, 0, w, h);
      for (let [R, color] of [
        [217, '#9f2711'],
        [198, '#ca3a10'],
      ])
        ellipse(c, 244, 244, R, R, color);
      for (let i = 0; i < 480; i++) {
        const a = i * 2.39,
          d = sqrt(r(0, 1)) * 185,
          x = 244 + d * cos(a),
          y = 244 + d * sin(a);
        ellipse(
          c,
          x,
          y,
          r(5, 29),
          r(3, 16),
          ['#fcc866a8', '#f6c36fb8', '#fff7cca4', '#ffedaa9a', '#fff7cca4', '#d47c0e85'][i % 6],
          a,
        );
      }
      for (let j = 0; j < 19; j++) {
        let a = j * 2.39,
          d = 40 * sqrt(j),
          x = 244 + d * cos(a),
          y = 244 + d * sin(a);
        for (let i = 0; i < 25; i++)
          ellipse(
            c,
            x + r(-23, 23),
            y + r(-15, 15),
            r(5, 19),
            r(4, 13),
            i % 3 ? '#fff3c97a' : '#ffeebc9c',
            a + i,
          );
      }
      for (let i = 0; i < 2451; i++) {
        let a = i * 2.39,
          d = i < 1151 ? sqrt(r(0, 1)) * 222 : r(214, 252),
          x = 244 + d * cos(a),
          y = 244 + d * sin(a);
        let R = r(0.35, 2.9) * (i % 13 ? 1 : 2.3);
        ellipse(c, x, y, 1.6 * R, R, i % 3 ? (i > 1160 ? '#59231294' : '#a24c1b90') : '#ffd494ad', a);
        if (!(i % 9)) ellipse(c, x, y, R, R * 0.72, i > 1160 ? '#301811' : '#7d331a', a);
      }
      stains(c, r, 9107, w, h);
    },
    false,
    219000,
  );
  for (let variant = 0; variant < 4; variant++) {
    let pos = [],
      uv = [],
      idx = [];
    const r = variation(540 + variant);
    const radial = [
      [0.001, 0.004],
      [0.001, 0.021],
      [0.051, 0.02],
      [0.109, 0.021],
      [0.158, 0.021],
      [0.203, 0.02],
      [0.219, 0.025],
      [0.23, 0.039],
      [0.246, 0.043],
      [0.259, 0.035],
      [0.266, 0.018],
      [0.262, 0.005],
      [0.24, 0.003],
      [0.001, 0.004],
    ];
    const n = radial.length;
    for (let j = 0; j <= 16; j++) {
      const a = (j / 16 - 0.5) * 0.774;
      let swell = r(-0.003, 0.004) + 0.003 * sin(a * 30 + variant);
      for (let k = 0; k < n; k++) {
        let [d, y] = radial[k];
        if (d > 0.202) {
          d += swell;
          if (y >= 0.025) y += swell + r(-0.002, 0.002);
        } else if (y > 0.017) y += r(-0.001, 0.002);
        let t = a + variant * pi * 0.5;
        pos.push(sin(a) * d, y, cos(a) * d);
        uv.push(0.5 + d * sin(t) * 1.89, 0.5 - d * cos(t) * 1.89);
        if (j && k) {
          const u = j * n + k;
          idx.push(u - n - 1, u, u - 1, u, u - n - 1, u - n);
        }
      }
    }
    // Seal the exposed cut faces using just the crumb-colored outer edge of the texture.
    for (let j of [0, 16]) {
      const start = pos.length / 3;
      for (let k = 0; k < n; k++) {
        let i = 3 * (j * n + k);
        pos.push(pos[i], pos[i + 1], pos[i + 2]);
        uv.push(0.015 + pos[i + 1], 0.036 + pos[i + 2] * 0.4);
        if (k >= 2) idx.push(start + 1, start + k, start + k - 1);
      }
    }
    const g = (shapes['slice' + variant] = new T.BufferGeometry());
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
  }
}
export function pie(x, y, z, scale = 1, bites = 0, hot = false) {
  slices();
  group(
    x,
    y,
    z,
    1.124 + x,
    () => {
      disk(0, 0.0025, 0, 0.299, 0.005, aluminium);
      ring(0, 0.008, 0, 0.29, 0.0065, 0xb1aaa1, pi / 2);
      let r = variation(955 + bites * 83);
      for (let i = bites; i < 8; i++)
        group(0.003 * sin((i * pi) / 4), 0.003, 0.003 * cos((i * pi) / 4), (i * pi) / 4, () => {
          add('slice' + (i % 4), 0, 0, 0, 1, 1, 1, 0xffffff, 'baked');
          for (let j = 0; j < 2; j++) {
            let x = j ? r(-0.047, 0.042) : r(-0.027, 0.028),
              z = j ? 0.177 : 0.099;
            if (hot) {
              disk(x, 0.023, z, 0.026, 0.006, 0xa73815);
              ring(x, 0.026, z, 0.024, 0.0026, 0x6f2412, pi / 2);
              for (let k = 0; k < 7; k++)
                ball(x + r(-0.015, 0.015), 0.026, z + r(-0.011, 0.01), 0.005, 0.002, 0.004, 0xdb8844);
            } else if (j || i % 3 === 0)
              group(x, 0.022, z, r(0, 6.26), () => {
                add(
                  'ball',
                  0,
                  0.004,
                  0.004,
                  0.027,
                  0.008,
                  0.054,
                  i % 2 ? 0x3a651b : 0x658530,
                  'white',
                  -0.077,
                );
                line(0, 0.007, -0.029, 0, 0.009, 0.023, 0.00089, 0x9da34a, 'twig');
              });
          }
        });
      for (let i = 0; i < bites * 4; i++) {
        const a = r(-0.287, bites * 0.785 - 0.54),
          d = r(0.089, 0.227);
        ball(
          d * sin(a),
          0.006,
          d * cos(a),
          r(0.003, 0.011),
          0.003,
          r(0.004, 0.018),
          i % 4 ? 0xde973e : 0xac2112,
        );
      }
    },
    scale,
  );
}
function cellar(x, y, z) {
  group(x, y, z, 0, () => {
    disk(0, 0.075, 0, 0.036, 0.136, 0x3b301e);
    ball(0, 0.088, 0, 0.121, 0.135, 0.121, 0x3d421e);
    disk(0, 0.185, 0, 0.016, 0.141, 0x373c22);
    disk(0, 0.252, 0, 0.022, 0.021, 0x53391c);
    for (let i = 0; i < 26; i++) {
      let a = (i * 2 * pi) / 26;
      add(
        'ball',
        0.051 * sin(a),
        0.056,
        0.051 * cos(a),
        0.014,
        0.107,
        0.022,
        i % 3 ? 0xd4a659 : 0xe0b676,
        'white',
        0.17,
        a,
      );
    }
    for (let y of [0.017, 0.095, 0.099]) ring(0, y, 0, y < 0.02 ? 0.047 : 0.058, 0.0031, 0xa18140, pi / 2);
    disk(0, 0.31, 0, 0.014, 0.108, porcelain);
    line(0, 0.359, 0, 0.003, 0.369, 0, 0.0019, iron, 'twig');
    for (let i = 0; i < 12; i++) {
      let a = i * 0.5236;
      add(
        'ball',
        0.017 * sin(a),
        0.26 - 0.011 * cos(i * 6.8),
        0.017 * cos(a),
        0.012,
        0.099 + 0.052 * sin(1.93 * i),
        0.009,
        porcelain,
        'white',
        0,
        a,
      );
    }
    ball(0.003, 0.382, 0, 0.014, 0.036, 0.013, 0xffcf5b, 'white', 'glow');
  });
}
export function condiment(x, z, k) {
  group(x, 0.782, z, k * 0.317 - 0.012, () => {
    if (k !== 1) cellar(0.144, 0, -0.229);
    for (let i = 0; i < 3; i++) {
      let x = -0.19 + i * 0.082;
      disk(x, 0.064, -0.28, 0.032, 0.124, 0xd2d6cb, 'white', 'bottleglass');
      const h = 0.047 + 0.027 * sin(7 * i + k);
      disk(x, h / 2 + 0.008, -0.28, 0.028, h, [0x7d8622, 0xc62b0c, 0xffeaac][i]);
      disk(x, 0.115, -0.28, 0.033, 0.023, aluminium);
      for (let j = 0; j < 6; j++)
        disk(x + 0.017 * cos(j * 1.047), 0.127, -0.28 + 0.017 * sin(j * 1.047), 0.003, 0.001, iron);
    }
    if (k === 1) {
      eased(0.129, 0.076, -0.242, 0.161, 0.152, 0.137, aluminium, 0.115);
      box(0.129, 0.085, -0.171, 0.126, 0.066, 0.004, iron, 'white', 0.115);
      box(0.131, 0.103, -0.15, 0.119, 0.077, 0.006, porcelain, 'white', 0.115, -0.39);
    }
  });
}

function flour() {
  // Millimetre coordinates in the slot. Tuesday's delivery ticket
  // kept a wedge clear before it blew toward the back of the firebox.
  canvas(
    'dusted',
    814,
    1060,
    (c, w, h) => {
      const r = variation(4253);
      function puff(x, y, u, v, weight) {
        c.save();
        c.translate(x, y);
        c.scale(u, v);
        const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
        g.addColorStop(0, '#fff4dd');
        g.addColorStop(0.37, '#f6ebd1ba');
        g.addColorStop(1, '#decba600');
        c.fillStyle = g;
        c.globalAlpha = weight;
        c.fillRect(-1, -1, 2, 2);
        c.restore();
      }
      puff(353, 535, 342, 487, 0.94);
      for (let side of [-1, 1]) {
        puff(408 + side * 297, 416, 86, 382, 0.72);
        for (let j = 0; j < 49; j++) {
          puff(414 + side * r(223, 332), r(75, 672), r(22, 56), r(19, 69), r(0.27, 0.62));
        }
      }
      for (let j = 0; j < 70; j++) {
        const a = j * 2.399,
          d = r(0.53, 1);
        puff(389 + 245 * d * cos(a), 535 + 389 * d * sin(a), r(11, 84), r(14, 93), r(0.23, 0.64));
      }
      c.save();
      c.translate(266, 626);
      c.rotate(0.388);
      c.clearRect(-41, -69, 83, 139);
      c.restore();
      tracks(c, 502, 855, -0.119, 17, 43);
    },
    false,
    710000,
  );
}
export function woodbox() {
  flour();
  wall(0, 0.526, -0.402, 2.445, 1.052, 0.22, 0x8c493a, 'brick');
  for (let s of [-1, 1]) {
    wall(s * 1.128, 0.529, 0.109, 0.189, 1.058, 0.809, 0xc6754c, 'brick');
    box(s * 0.992, 0.477, 0.256, 0.071, 0.965, 0.204, iron);
    solid(s * 0.626, 0.375, 0.055, 0.425, 0.707, 0.617);
    const grain = variation(884 + s);
    for (let j = 0; j < 52; j++) {
      const x = s * grain(0.27, 0.406),
        z = grain(-0.27, 0.485);
      box(
        x,
        0.00099,
        z,
        grain(0.001, 0.012),
        0.0017,
        grain(0.004, 0.036),
        j % 3 ? 0x846348 : 0xefbc7b,
        'bark',
        grain(-1, 1),
      );
    }
    for (let j = 0; j < 5; j++)
      for (let k = 0; k < (j === 4 ? 2 : 3); k++) {
        const x = s * (0.416 + k * 0.187 + 0.042 * (j % 2) + (j === 4 ? 0.107 : 0)),
          y = 0.091 + j * 0.163,
          z = 0.443 + sin(48 * x + 23 * j) * 0.043;
        line(x, y, -0.284, x, y, z, 0.091, k % 2 ? 0x765848 : 0x8c6c52, 'pole', 'bark');
        if (k === 0) {
          const a = grain(0.24, 0.65) * s;
          // The grain of a split catches the light across one flank.
          box(
            x - s * 0.076 * cos(a),
            y - 0.076 * sin(a) * s,
            (z - 0.284) * 0.5,
            0.014,
            0.096,
            z + 0.284,
            0xce985b,
            'wood',
            0,
            0,
            a,
          );
          for (let i = 0; i < 9; i++) {
            const dy = grain(-0.041, 0.041);
            line(
              x - s * 0.084 * cos(a) - dy * sin(a),
              y - s * 0.084 * sin(a) + dy * cos(a),
              grain(-0.276, -0.119),
              x - s * 0.084 * cos(a) - dy * sin(a),
              y - s * 0.084 * sin(a) + dy * cos(a),
              z - grain(0.003, 0.138),
              0.0011,
              i % 3 ? 0xb68242 : 0xf0bf87,
              'twig',
            );
          }
        }
        add('pole', x, y, z + 0.001, 0.166, 0.004, 0.166, 0xdfb990, 'endgrain', pi / 2, 0, sin(13 * x));
      }
    box(s * 0.919, 0.989, 0.396, 0.093, 0.112, 0.24, iron, 'white', 0, 0, 0.711 * s);
  }
  wall(0, 1.061, 0.073, 2.445, 0.174, 0.876, 0xc2754d, 'brick');
  box(0, 0.962, 0.489, 2.163, 0.055, 0.054, iron);
  // Chinks between the stacks lead to a little draft across the backplate.
  const r = variation(855);
  print(0, 0.00046, 0.242, 0.814, 1.06, 'dusted', 0, -pi / 2, 0, 'powder');
  for (let j = 0; j < 119; j++) {
    let x = r(-0.253, 0.265),
      z = r(-0.26, 0.687);
    if (Math.hypot(x - 0.045, z - 0.16) < 0.109) continue;
    let size = r(0.002, 0.013);
    ball(x, size * 0.19, z, size, size * 0.54, size * 1.45, j % 2 ? 0xc39969 : 0xedba76);
  }
  for (let i = 0; i < 12; i++) {
    let x = -0.254 + i * 0.046;
    box(x, 0.08, -0.286, 0.018, 0.114, 0.011, 0x43221b);
    box(x, 0.075, -0.278, 0.01, 0.107, 0.005, 0x170f0d);
  }
  // Carbon copy blown from the order rail. Same request travels through the tube.
  group(-0.097, 0.0012, 0.227, -0.435, () => {
    flat(
      'paidSlice',
      'LUCA’S   /   OCT 29|2 LRG   PLAIN|NIGHT SHIFT|by the old platform|PAID      36.00',
      0,
      0,
      0,
      0.083,
      0.139,
      '#ffebc1',
      '#a4312c',
      'Courier',
    );
  });
  disk(0.147, 0.003, 0.058, 0.017, 0.006, 0x97180e);
  for (let i = 0; i < 17; i++)
    disk(0.016 * cos(i * 0.37) + 0.147, 0.003, 0.058 + 0.016 * sin(i * 0.37), 0.002, 0.006, 0xad4931);
  flat('bottlecap', 'RHEINGOLD', 0.147, 0.0062, 0.058, 0.024, 0.006, '#b3291d', '#fff5c6', 'Georgia', -0.341);
}
export function makeLine() {
  group(-2.735, 0, -2.753, pi / 2, () => {
    handhold('Luca’s marble', point(0, 0, 0), point(1, 0, 0), 4.466, 1.138, 1.1965, false, -0.299);
    wall(0, 0.552, 0, 4.314, 1.104, 1.04, 0xfff3dd, 'brick');
    box(0, 1.152, 0, 4.466, 0.089, 1.138, 0xe5d4bd, 'stone');
    for (let z of [-0.521, 0.521]) for (let y of [0.056, 1.069]) box(0, y, z, 4.327, 0.089, 0.019, 0x792c1b);
    for (let i = 0; i < 18; i++)
      box(-2.016 + i * 0.238, 0.97, 0.523, 0.102, 0.102, 0.013, 0x246755, 'white', 0, 0, pi / 4);
    const y = 1.197;
    pie(-0.951, y, 0.107, 0.944);
    pie(-0.244, y, 0.075, 0.999, 4, true);
    // narrow glass guard suspended above, open on the working side
    for (let x of [-1.312, 0.112]) {
      for (let z of [-0.248, 0.435]) pole(x, 1.395, z, 0.017, 0.396, aluminium);
      box(x, 1.593, 0.092, 0.031, 0.026, 0.704, aluminium);
    }
    box(-0.6, 1.592, 0.092, 1.438, 0.009, 0.697, 0xc7d9db, 'white', 0, 0, 0, 'vitrine');
    box(-0.6, 1.396, 0.437, 1.427, 0.398, 0.008, 0xe8eafa, 'white', 0, 0, 0, 'vitrine');
    for (let i of [0, 1])
      sign(
        'sliceType' + i,
        i ? 'PEPPERONI   5' : 'MARGHERITA   4',
        -0.96 + i * 0.716,
        1.242,
        0.457,
        0.249,
        0.064,
        '#fff1cc',
        '#962519',
        'hand:luca:felt',
      );
    for (let k = 0; k < 8; k++)
      group(-1.694, 1.1965 + 0.066 * k, 0.058, 0.031 * sin(k * 4.41), () => {
        box(0, 0.033, 0, 0.594, 0.064, 0.589, porcelain);
        box(0, 0.06, 0, 0.6, 0.009, 0.594, 0xddcbae);
        sign(
          'byLuca',
          '★   LUCA’S    •    WEST VILLAGE   ★',
          0,
          0.029,
          0.296,
          0.56,
          0.046,
          '#ac281f',
          '#ffecc2',
        );
        if (k === 7)
          flat(
            'hotPie',
            'L U C A ’ S|★       ★       ★|CHELSEA 2-0147|WE DELIVER • SINCE 1967',
            0,
            0.066,
            0,
            0.467,
            0.351,
            '#fff5e6',
            '#a42217',
            'Georgia',
          );
      });
    print(0.61, y, 0.062, 0.887, 0.81, 'dusted', 0.26, -pi / 2);
    group(0.538, y, 0.096, 0.326, () => {
      disk(0, 0.013, 0, 0.155, 0.024, 0xffdd9f);
      ring(0, 0.024, 0, 0.141, 0.016, 0xffe9cd, pi / 2);
    });
    // San Marzano puree, a ladle, a damp towel and a board drawer.
    group(1.062, y, 0.111, 0, () => {
      ball(0, 0.068, 0, 0.277, 0.156, 0.277, aluminium);
      disk(0, 0.105, 0, 0.132, 0.024, aluminium);
      disk(0, 0.118, 0, 0.129, 0.006, 0xae2011);
      ring(0, 0.124, 0, 0.133, 0.006, 0xd6d7cd, pi / 2);
      line(-0.047, 0.114, 0, -0.199, 0.372, -0.018, 0.009, aluminium);
      line(-0.144, 0.278, -0.012, -0.2, 0.375, -0.018, 0.017, 0xc32613);
    });
    group(1.69, 1.197, 0.037, -0.067, () => {
      box(0, 0.019, 0, 0.783, 0.038, 0.806, 0xb67d47, 'wood');
      for (let s of [-1, 1]) {
        box(s * 0.38, 0.1, 0, 0.023, 0.17, 0.806, 0xb67941, 'wood');
        box(0, 0.1, s * 0.388, 0.76, 0.17, 0.027, 0xc88043, 'wood');
      }
      for (let i = 0; i < 9; i++)
        if (i !== 2 && i !== 5)
          ball(
            ((i % 3) - 1) * 0.237,
            0.09,
            (Math.floor(i / 3) - 1) * 0.23,
            0.211 + 0.012 * sin(i),
            0.124,
            0.192,
            0xffe4b5,
          );
      sign(
        'batch2',
        '47   /   MON      72 h',
        0,
        0.111,
        0.404,
        0.242,
        0.06,
        '#ffebc6',
        '#1e2d31',
        'hand:luca:felt',
        0,
        -0.041,
      );
    });
  });
}

export function wallMemories() {
  framed(0, 2.17, 2.154, -7.72, 1.435);
  sign('openLuca', 'LUCA  &  MARA      •      1967', 2.17, 1.523, -7.679, 0.832, 0.089, '#f4ebd8', '#423120');
  const guests = [
    'Zio Carlo, Bari ’69',
    'For Mara — Tony B.',
    'Lions Club ’74',
    'Opening night 3/9/67',
    'Aldo, Pier 40',
    '6th Pct. softball ’81',
  ];
  for (let i = 0; i < 6; i++) {
    let x = 2.17 + (i % 2 ? 1 : -1) * (0.896 + 0.062 * cos(i * 7)),
      y = 1.737 + 0.391 * Math.floor(i / 2);
    group(
      x,
      y,
      -7.728,
      0,
      () => {
        box(0, 0, 0, 0.269, 0.319, 0.009, porcelain);
        photograph([15, 6, 7, 8, 13, 10][i], 0, 0.021, 0.006, 0.245);
        sign('lucaSigned' + i, guests[i], 0, -0.124, 0.006, 0.243, 0.047, '#fff3de', '#362927', 'hand:' + guests[i]);
        pole(0, 0.141, 0.01, 0.006, 0.011, brass);
      },
      1,
      0,
      0.147 * sin(i * 2 + 3),
    );
  }
  // Separate scale and mount for each print above the booth.
  group(4.721, 0, -3.243, -pi / 2, () => {
    // Framed red match pennant and the two brass cups from West Side softball.
    box(0, 2.274, 0, 2.591, 1.083, 0.052, 0x643220, 'wood');
    sign(
      'littleHudson',
      'H U D S O N     •     1 9 8 6|W E S T   S I D E    S O F T B A L L',
      0,
      2.341,
      0.03,
      2.441,
      0.764,
      '#2e4447',
      '#ffebae',
    );
    box(0, 1.67, 0.074, 3.774, 0.074, 0.293, 0x793c1f, 'wood');
    for (let x of [-1.536, 1.501]) {
      box(x, 1.781, 0.134, 0.292, 0.154, 0.218, iron);
      box(x, 1.784, 0.245, 0.222, 0.079, 0.007, brass);
      pole(x, 2.023, 0.124, 0.039, 0.351, brass);
      add('cap', x, 2.263, 0.124, 0.264, 0.253, 0.264, brass, 'white', pi);
      for (let s of [-1, 1]) ring(x + 0.123 * s, 2.272, 0.123, 0.073, 0.009, brass);
    }
  });
  // Picture lamp above the opening day photograph.
  for (let x of [1.84, 2.5]) line(x, 3.073, -7.852, x, 3.158, -7.355, 0.017, brass);
  box(2.17, 3.16, -7.353, 1.203, 0.096, 0.146, brass);
  box(2.17, 3.109, -7.362, 1.172, 0.022, 0.108, 0xffd68a, 'white', 0, 0, 0, 'glow');
  // The house stacks clean plates and water just inside the handoff.
  group(2.269, 0, -7.394, 0, () => {
    wall(0, 0.463, 0, 1.967, 0.926, 0.566, 0x782e1b, 'wood');
    box(0, 0.966, 0, 2.033, 0.085, 0.63, 0xc7bb9d, 'stone');
    for (let j = 0; j < 3; j++) {
      box((j - 1) * 0.626, 0.485, 0.292, 0.582, 0.753, 0.036, 0x8e4c23, 'wood');
      ball((j - 1) * 0.626 + 0.189, 0.773, 0.324, 0.052, 0.052, 0.052, brass);
      for (let k = 0; k < 6 + j * 3; k++)
        disk((j - 1) * 0.329, 1.0195 + k * 0.018, 0.026, 0.134, 0.015, porcelain);
    }
    for (let i = 0; i < 2; i++) {
      let x = -0.871 + i * 0.177;
      disk(x, 1.133, 0.085, 0.065, 0.253, 0x244629);
      disk(x, 1.299, 0.085, 0.028, 0.092, 0x244629);
      disk(x, 1.333, 0.085, 0.03, 0.024, 0xc42a19);
    }
  });

  sign(
    'pizzaHome',
    'P I Z Z A|A TAGLIO|HOT     •     25¢',
    4.727,
    2.369,
    -6.337,
    1.193,
    1.312,
    '#98371a',
    '#ffe6ae',
    'Georgia',
    -pi / 2,
  );
  // Health placard faces the street.
  sign('dohA', 'A', 1.483, 1.794, -0.155, 0.288, 0.342, '#f7ffff', '#027fa9', 'Arial');
  sign(
    'dohTop',
    'NYC    HEALTH    •    GRADE',
    1.483,
    1.954,
    -0.153,
    0.284,
    0.034,
    '#138aaa',
    '#fff',
    'Arial',
  );
}
// The slate behind the counter, 3.3 m by 2 m, chalked the way a slice
// shop chalks one: everything Luca makes, in letters about four
// centimetres tall, with the week's notes in the last column.
export function pizzaBoard() {
  if (textures.pizzaBoard) return 'pizzaBoard';
  const W = 1664,
    H = 994;
  lettering(
    'pizzaBoard',
    W,
    H,
    '#1f2927',
    '#f6e6bd',
    (c) => {
      const r = variation(42754);
      // Chalk dust where last season's prices were wiped away.
      for (let i = 0; i < 26; i++) {
        c.globalAlpha = r(0.012, 0.04);
        c.beginPath();
        c.ellipse(r(60, W - 60), r(120, H - 60), r(70, 260), r(14, 46), r(-0.2, 0.2), 0, 7);
        c.fill();
      }
      c.globalAlpha = 1;
      c.lineWidth = 5;
      c.strokeRect(24, 22, W - 48, H - 44);
      c.lineWidth = 2;
      c.strokeRect(36, 34, W - 72, H - 68);
      c.textBaseline = 'alphabetic';
      c.textAlign = 'left';
      c.font = hand('luca', 96, 'chalk');
      c.fillText('Luca’s', 78, 138);
      c.font = hand('luca', 30, 'chalk');
      c.fillText('P I Z Z E R I A', 402, 98);
      c.font = hand('luca', 27, 'chalk');
      c.fillText('wood fire since 1967  ·  47 Hudson Street', 402, 138);
      c.textAlign = 'right';
      c.font = hand('luca', 34, 'chalk');
      c.fillText('CASH ONLY', W - 80, 100);
      c.font = hand('luca', 25, 'chalk');
      c.fillText('pies to go, allow fifteen minutes', W - 80, 138);
      c.fillRect(78, 162, W - 156, 3);
      const wide = 348,
        step = 37;
      let x = 78,
        y = 0;
      const head = (title, note) => {
        y += 18;
        c.textAlign = 'left';
        c.font = hand('luca', 31, 'chalk');
        c.fillText(title, x, y);
        if (note) {
          c.textAlign = 'right';
          c.font = hand('luca', 22, 'chalk');
          c.fillText(note, x + wide, y);
        }
        c.fillRect(x, y + 10, wide, 2);
        y += step + 8;
      };
      const row = (item, price, second) => {
        c.textAlign = 'left';
        c.font = hand('luca', item.startsWith(' ') ? 23 : 26, 'chalk');
        c.fillText(item, x, y);
        if (price) {
          const from = x + c.measureText(item).width + 10;
          c.textAlign = 'right';
          c.fillText(second ?? price, x + wide, y);
          let to = x + wide - c.measureText(second ?? price).width - 10;
          if (second) {
            c.fillText(price, x + wide - 74, y);
            to = x + wide - 74 - c.measureText(price).width - 10;
          }
          for (let d = from; d < to; d += 9) c.fillRect(d, y - 3 + r(-0.7, 0.7), 2.2, 2.2);
        }
        y += step;
      };
      const column = (k) => {
        x = 78 + k * (wide + 39);
        y = 208;
      };
      column(0);
      head('PIES', '14 in.      18 in.');
      for (const [a, b, d] of [
        ['Plain', '14', '18'],
        ['Margherita', '16', '21'],
        ['Pepperoni', '17', '22'],
        ['Sausage and onion', '18', '23'],
        ['Funghi e tartufo', '19', '24'],
        ['Bianca', '16', '21'],
        ['Clam and garlic', '20', '26'],
      ])
        row(a, b, d);
      head('SQUARES', 'the tray');
      row('Grandma', '24');
      row('Sicilian', '25');
      head('ON TOP', 'each');
      row('Any one', '2', '3');
      row(' mushroom · onion · peppers');
      row(' olives · anchovy · more cheese');
      column(1);
      head('SLICES');
      for (const [a, b] of [
        ['Plain', '3'],
        ['Sicilian', '3.75'],
        ['Grandma', '4'],
        ['Pepperoni', '4'],
        ['White', '4'],
        ['Two plain and a soda', '7.50'],
      ])
        row(a, b);
      head('HEROES', 'on seeded bread');
      for (const [a, b] of [
        ['Meatball parm', '11'],
        ['Chicken parm', '12'],
        ['Eggplant parm', '10'],
        ['Sausage and peppers', '11'],
        ['Mara’s combo', '12'],
      ])
        row(a, b);
      row(' ham, provolone, hot cherry peppers');
      column(2);
      head('FROM THE OVEN');
      for (const [a, b] of [
        ['Garlic knots, six', '4'],
        ['Calzone, ricotta', '9'],
        ['Sausage roll', '8'],
        ['Spinach roll', '8'],
        ['Zeppole, five', '4'],
      ])
        row(a, b);
      head('GREENS');
      row('House salad', '7');
      row('Antipasto', '11');
      head('SWEET');
      row('Cannoli', '4');
      row('Italian ice', '2.50');
      row(' lemon or cherry');
      column(3);
      head('TO DRINK');
      for (const [a, b] of [
        ['Fountain soda', '2'],
        ['Espresso soda', '3'],
        ['Lemonade', '3'],
        ['Coffee', '1.50'],
        ['Beer, the bottle', '5'],
        ['House red, the glass', '6'],
      ])
        row(a, b);
      // The last column is written fresh each week, by hand.
      y += 14;
      c.lineWidth = 2;
      c.strokeRect(x - 10, y - 30, wide + 20, 278);
      c.textAlign = 'center';
      c.font = hand('mara', 27, 'chalk');
      c.fillText('THIS WEEK', x + wide / 2, y + 8);
      c.font = hand('mara', 24, 'chalk');
      [
        'Softball Thursday at Pier 40.',
        'Anybody in a Hudson jersey',
        'eats for half.',
        '',
        'No slices after ten on Friday.',
        'We close when the dough is gone.',
      ].forEach((line, i) => c.fillText(line, x + wide / 2, y + 52 + i * 33));
      // A slice, drawn by whoever was minding the till.
      c.lineWidth = 3;
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(x + wide - 96, y + 300);
      c.lineTo(x + wide - 8, y + 318);
      c.lineTo(x + wide - 62, y + 392);
      c.closePath();
      c.stroke();
      for (const [dx, dy] of [
        [-70, 318],
        [-48, 334],
        [-62, 356],
      ]) {
        c.beginPath();
        c.arc(x + wide + dx, y + dy, 7, 0, 7);
        c.stroke();
      }
      c.textAlign = 'left';
      c.font = hand('mara', 23, 'chalk');
      c.fillText('Telephone  CHelsea 2-0147', x - 4, y + 322);
      c.fillText('Ask for Mara.', x - 4, y + 354);
    },
    W * H,
  );
  return 'pizzaBoard';
}
