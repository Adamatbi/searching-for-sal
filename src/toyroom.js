import * as T from 'three';
import {
  add,
  box,
  wall,
  ball,
  solid,
  ring,
  group,
  pole,
  line,
  pi,
  canvas,
  shapes,
  animateParts,
  plane,
} from './render.js';
import { variation } from './street-trees.js';
import { cream, brass, iron } from './block.js';
import { miniature } from './number45.js';
import { editions, plate, ellipse, stains, ink, paperOnWall as sign, till } from './printshop.js';
import { eased } from './edges.js';
import { toyShop } from './toys/index.js';
import { counterTop } from './toys/counter.js';
const { sin, cos, atan2 } = Math;
const red = 0xb63826,
  blue = 0x287887,
  gold = 0xe49722,
  pine = 0x99633d,
  beech = 0xd6a572;
const toys = [red, blue, gold, 0x355182, 0xd96135, 0x6c7636, 0xab5060, 0xefe1b6];
function play(c, i, r) {
  const title = [
    'Cross Town',
    'SKYLARK',
    'TIDE POOL',
    'Monarch',
    'BOING!',
    'THAT WAY',
    'THE JETTY',
    'CIRCUIT',
    'Bird Watch',
    'GO WEST',
    'MILES',
    'Zoo Train',
    'JUMP',
    'ORBIT',
    'STARSHIPS',
    'HUBCAP',
    'ICE AGE',
    'HARBOR',
    'Dino Dash',
    'SAVE THE PIE',
    'Cats!',
    'THE BRIDGE',
    'FROG LAKE',
    'Town Hall',
    'JAM',
    'Barn Dance',
    'Coyote',
    'UP & AWAY',
    'OCEANS',
    'TAG',
    'SUNDAY',
    'Radio',
    'PICKET',
    'HIGH RISE',
    'TIGER',
    'Snow Day',
    'LIFT',
    'MIXTAPE',
    'MYSTERY',
    'After Five',
  ];
  const colors = [
    '#e7d1a1',
    '#bc2d29',
    '#3e7489',
    '#eba735',
    '#28334d',
    '#773855',
    '#3e8763',
    '#ed7650',
    '#f6efdf',
    '#baca63',
  ];
  const bg = colors[i % 10],
    fg = [1, 2, 4, 5, 6].includes(i % 10) ? '#fff1d3' : '#27283c';
  const rect = (x, y, w, h, c1) => {
    c.fillStyle = c1;
    c.fillRect(x, y, w, h);
  };
  rect(0, 0, 240, 240, bg);
  c.strokeStyle = fg;
  c.lineWidth = 2.3;
  if (i % 3 !== 1) c.strokeRect(8, 8, 224, 224);
  if (i % 7 === 0) {
    for (let j = 0; j < 24; j++) {
      const a = (j * pi) / 12;
      ellipse(c, 121 + sin(a) * 78, 129 + cos(a) * 69, 12, 12, colors[(j + 4) % 10]);
    }
    ellipse(c, 112, 139, 38, 37, '#fff4cc');
    for (let j = 0; j < 5; j++) ellipse(c, 88 + 13 * j, 135 + 16 * cos(j * 3.14), 5, 5, '#241616');
  } else if (i % 7 === 1) {
    for (let j = 0; j < 19; j++) {
      const x = r(6, 213),
        y = r(68, 173),
        b = r(5, 33);
      rect(x, y, b, b, colors[(3 * j + i) % 10]);
      ink(c, fg, 'bold ' + Math.floor(b * 0.81) + 'px Georgia', 'ABCD'[j % 4], x, y + b, b);
    }
  } else if (i % 7 === 2) {
    for (let j = 0; j < 5; j++) {
      ellipse(c, 114, 138, 91 - j * 14, 72 - 11 * j, colors[(j + i + 3) % 10], 0.24);
    }
    c.beginPath();
    c.arc(120, 117, 48, 0, 2 * pi);
    c.stroke();
  } else if (i % 7 === 3) {
    ellipse(c, 132, 144, 71, 53, '#e89547');
    for (let s of [-1, 1]) {
      ellipse(c, 132 + 47 * s, 92, 21, 24, fg);
      ellipse(c, 132 + 31 * s, 124, 7, 10, '#161420');
    }
    ellipse(c, 132, 155, 42, 30, '#fbe4aa');
    ellipse(c, 132, 141, 15, 12, '#331c15');
  } else if (i % 7 === 4) {
    for (let j = 0; j < 11; j++) {
      const x = 14 + j * 20,
        y = r(75, 161);
      rect(x, y, 20, 203 - y, colors[(i + 9 + j) % 10]);
      for (let h = y + 4; h < 199; h += 11) rect(x + 4, h, 9, 4, fg);
    }
  } else if (i % 7 === 5) {
    for (let j = 0; j < 5; j++) {
      c.save();
      c.translate(52 + j * 31, 127 + 27 * sin(j * 0.977));
      c.rotate(-0.53 + j * 0.206);
      rect(-17, -51, 39, 102, colors[(j + 3) % 10]);
      ellipse(c, 4, 0, 14, 23, fg);
      c.restore();
    }
  } else {
    rect(41, 143, 160, 37, fg);
    rect(92, 95, 66, 62, colors[(i + 2) % 10]);
    for (let j = 0; j < 3; j++) {
      ellipse(c, 72 + j * 48, 177, 19, 19, '#252837');
      ellipse(c, 72 + j * 48, 177, 11, 11, bg);
    }
  }
  ink(
    c,
    fg,
    i % 4 ? 'bold 42px Arial' : 'italic bold 43px Georgia',
    title[i % title.length],
    120,
    53,
    207,
    'center',
  );
  ink(
    c,
    fg,
    'bold 12px Arial',
    ['FAMILY   2 – 4', '500 PIECE PUZZLE', '6+    PLAY TOGETHER', 'WOODEN SET    3+'][Math.floor(i / 10) % 4],
    119,
    221,
    171,
    'center',
  );
  rect(191, 188, 29, 17, '#fff1cd');
  ink(c, '#26222a', '12px Arial', (i % 29) + 6 + '.95', 192, 201, 28);
  stains(c, r, 312);
}
function nestEgg(x, y, z, d, c) {
  if (!shapes.turnedDoll) {
    const p = [
      [0, 0],
      [0.245, 0],
      [0.323, 0.062],
      [0.347, 0.193],
      [0.305, 0.435],
      [0.254, 0.537],
      [0.273, 0.689],
      [0.226, 0.874],
      [0.134, 0.968],
      [0.033, 1],
      [0, 0.998],
    ];
    shapes.turnedDoll = new T.LatheGeometry(
      p.map(([x, y]) => new T.Vector2(x, y)),
      24,
    );
  }
  group(
    x,
    y,
    z,
    0,
    () => {
      add('turnedDoll', 0, 0, 0, 1, 1, 1, c, 'white', 0, 0, 0, 'dew');
      ball(0, 0.711, 0.193, 0.401, 0.397, 0.189, 0xffcb88);
      ring(0, 0.411, 0, 0.314, 0.012, brass, pi / 2);
      ring(0, 0.132, 0, 0.343, 0.011, cream, pi / 2);
      for (let s of [-1, 1]) {
        ball(0.091 * s, 0.729, 0.279, 0.042, 0.046, 0.041, iron);
        ball(0.129 * s, 0.663, 0.253, 0.074, 0.048, 0.046, 0xee704d);
        for (let j = 0; j < 3; j++)
          ball(s * (j * 0.083 + 0.051), 0.265, 0.316 - 0.027 * j, 0.063, 0.111, 0.026, j % 2 ? gold : cream);
      }
      ball(0, 0.634, 0.276, 0.072, 0.023, 0.026, red);
      ball(0, 0.849, 0.222, 0.233, 0.057, 0.062, pine);
      ball(0, 0.518, 0.266, 0.067, 0.074, 0.051, gold);
    },
    d,
  );
}
function sailor(x, y, z, d, color) {
  group(
    x,
    y,
    z,
    0.15,
    () => {
      add('cap', 0, 0.105, 0, 0.949, 0.21, 0.331, color, 'white', pi);
      box(0, 0.217, 0, 0.96, 0.032, 0.29, cream);
      pole(-0.034, 0.573, 0, 0.012, 0.756, pine);
      box(-0.037, 0.244, 0, 0.051, 0.084, 0.055, brass);
      if (!shapes.gaff) {
        const g = (shapes.gaff = new T.PlaneGeometry(1, 1, 13, 10)),
          p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const a = p.getX(i) + 0.5,
            b = p.getY(i) + 0.5;
          p.setXYZ(i, a * (1 - b), b, 0.131 * sin(pi * a) * (1 - b));
        }
        g.computeVertexNormals();
      }
      add('gaff', -0.008, 0.286, 0, 0.43, 0.612, 0.65, cream);
      add('gaff', -0.061, 0.289, 0, 0.344, 0.541, 0.397, 0xffcd89, 'white', 0, pi);
      for (let s of [-1, 1]) line(-0.034, 0.894, 0, 0.461 * s, 0.23, 0, 0.004, pine);
      box(0.044, 0.927, 0, 0.15, 0.058, 0.009, red);
    },
    d,
  );
}
function marbles(x, y, z, d) {
  group(
    x,
    y,
    z,
    0,
    () => {
      add('pole', 0, 0.446, 0, 0.748, 0.772, 0.748, 0x83acb4, 'white', 0, 0, 0, 'bottleglass');
      ring(0, 0.061, 0, 0.349, 0.029, 0xa2bab9, pi / 2, 0, 'dew');
      pole(0, 0.853, 0, 0.37, 0.073, brass, 'white', 'metal');
      pole(0, 0.925, 0, 0.047, 0.066, pine);
      ball(0, 0.965, 0, 0.154, 0.091, 0.154, pine);
      for (let j = 0; j < 88; j++) {
        const a = j * 2.4,
          b = 0.293 * Math.sqrt((j % 15) / 15);
        ball(
          sin(a) * b,
          0.109 + Math.floor(j / 15) * 0.118,
          cos(a) * b,
          0.141,
          0.133,
          0.141,
          toys[(3 * j + Math.floor(j / 21)) % 8],
          'white',
          'dew',
        );
      }
    },
    d,
  );
}
function puppet(x, y, z, c, i) {
  group(x, y, z, 0, () => {
    box(0, 0, 0, 0.318, 0.012, 0.027, pine);
    box(0, 0, 0, 0.02, 0.014, 0.231, pine);
    animateParts(
      0,
      0,
      0,
      (m, t) => m.makeRotationZ(0.022 * sin(t * 1.31 + i)),
      () => {
        line(0, 0, 0, 0, -0.146, 0, 0.0012, 0xd4c29d);
        ball(0, -0.181, 0, 0.113, 0.128, 0.123, beech);
        add('twig', 0, -0.116, 0, 0.147, 0.076, 0.151, c);
        pole(0, -0.141, 0, 0.084, 0.007, cream);
        ball(0, -0.19, 0.072, 0.032, 0.026, 0.059, red);
        add('cap', 0, -0.294, 0, 0.119, 0.104, 0.088, c);
        for (let s of [-1, 1]) {
          const h = s < 0 ? -0.27 : -0.344;
          ball(0.021 * s, -0.172, 0.056, 0.009, 0.011, 0.009, iron);
          line(0.043 * s, -0.265, 0, 0.103 * s, -0.3, 0.01, 0.017, c);
          ball(0.101 * s, -0.301, 0.009, 0.034, 0.034, 0.034, brass);
          line(0.101 * s, -0.3, 0.008, 0.133 * s, h, 0.051, 0.014, beech);
          line(0.143 * s, 0, 0, 0.133 * s, h, 0.051, 0.0012, cream);
          line(0.031 * s, -0.336, 0, 0.042 * s, -0.408, 0.047, 0.023, beech);
          line(0.042 * s, -0.407, 0.047, 0.052 * s, -0.488, 0.017, 0.02, cream);
          ball(0.052 * s, -0.491, 0.031, 0.069, 0.036, 0.091, iron);
        }
      },
      8,
    );
  });
}
function stock() {
  const r = variation(482);
  editions('games', play, 112);
  let id = 0;
  for (const [x, z, a, n] of [
    [-4.611, -5.949, pi / 2, 0],
    [3.172, -2.011, -pi / 2, 1],
    [-2.568, -7.566, 0, 2],
  ]) {
    group(x, 0, z, a, () => {
      const w = n === 2 ? 4.19 : n === 0 ? 3.31 : 3.201;
      wall(0, 1.343, 0, w, 2.689, 0.308, n === 0 ? pine : n === 2 ? teal : blue, 'wood');
      for (let s of [-1, 1]) box((w / 2 - 0.039) * s, 1.357, 0.133, 0.064, 2.713, 0.69, beech, 'wood');
      let levels =
        n === 1 ? [0.061, 0.627, 1.08, 1.56, 2.037, 2.687] : [0.094, 0.575, 1.013, 1.582, 2.017, 2.61];
      for (let j = 0; j < levels.length; j++) {
        const y = levels[j];
        box(0, y - 0.025, 0.303, w - 0.028, 0.05, 0.426, beech, 'wood');
        box(0, y - 0.035, 0.518, w - 0.043, 0.019, 0.02, n ? red : cream);
        if (j === 5) {
          if (n === 0)
            for (let k = 0; k < 4; k++) sailor(-1.181 + k * 0.758, y, 0.308, 0.407 + 0.053 * k, toys[k]);
          if (n === 1)
            for (let k = 0; k < 7; k++) nestEgg(-1.251 + k * 0.386, y, 0.295, 0.436 - 0.027 * k, toys[k]);
          continue;
        }
        if (n === 2 && j === 4) {
          for (let k = 0; k < 9; k++)
            puppet(-1.769 + k * 0.441, levels[j + 1] - 0.049, 0.327, toys[(k + 3) % 8], k);
          continue;
        }
        if (!n && j === 2) {
          for (let k = 0; k < 3; k++) marbles(-1.313 + k * 0.467, y, 0.321, 0.392);
          for (let k = 0; k < 9; k++) nestEgg(0.053 + k * 0.16, y, 0.351, 0.314 - 0.026 * k, toys[k % 8]);
          continue;
        }
        if (n === 2 && j === 2) {
          for (let k = 0; k < 11; k++)
            sailor(-1.837 + 0.366 * k, y, 0.341, r(0.19, 0.354), toys[(k + 1) % 8]);
          continue;
        }
        const top = levels[j + 1] - 0.062;
        let u = -w / 2 + 0.098;
        while (u < w / 2 - 0.142) {
          const side = r() > 0.63;
          const size = Math.min(top - y, r(0.208, 0.481)),
            b = side ? 0.073 : r(0.161, 0.391);
          if (u + b > w / 2 - 0.046) break;
          const X = u + b / 2;
          const skin = toys[Math.floor(r(0, 8))];
          const z = 0.447 + r(-0.056, 0.026);
          let num = id++ % 100;
          box(X, y + size / 2, z - 0.117, b - 0.003, size, 0.232, skin);
          plate('games', num, X, y + size / 2, z, b - 0.004, size);
          u += b + r(0.004, 0.029);
        }
        for (let k = 0; k < 5; k++)
          if (r() < 0.77) {
            const x = (k - 2) * w * 0.184;
            sign(
              'toypr' + k,
              '$' + (8 + 4 * k) + '.95',
              x,
              y - 0.024,
              0.533,
              0.088,
              0.039,
              '#f9eebf',
              '#241a19',
              'Arial',
            );
          }
      }
    });
  }
}
const teal = 0x265454;
function letters(full) {
  group(0.98, 0, -3.649, -0.271, () => {
    wall(0, 0.381, 0, 1.186, 0.762, 0.721, 0xc4a16f, 'wood');
    box(0, 0.793, 0, 1.252, 0.063, 0.764, 0xe1b572, 'wood');
    if (full) counterTop();
    else till(0.324, 0.821, -0.053, 0.888, 0x394e49);
    for (let i = 0; i < 6; i++) {
      const x = -0.482 + i * 0.188;
      const letter = 'HUDSON'[i];
      eased(x, 0.428, 0.381, 0.174, 0.184, 0.052, toys[i], 0, 0, 0.084 * sin(i));
      sign(
        'ABC' + letter,
        letter,
        x,
        0.431,
        0.409,
        0.161,
        0.158,
        null,
        '#fff1ce',
        'Georgia',
        0,
        0.067 * sin(i),
      );
      if (i < 3) nestEgg(x, 0.824, 0, 0.343 - i * 0.071, toys[4 - i]);
    }
    sign('parcelToys', 'FREE GIFT WRAP', 0, 0.691, 0.362, 0.657, 0.09, '#bc3428', '#fbefbf', 'Arial');
    for (let i = 0; i < 4; i++) {
      const x = -0.262 + 0.114 * i;
      pole(x, 0.882, 0.191, 0.045, 0.114, toys[i]);
      ring(x, 0.932, 0.191, 0.046, 0.002, cream, pi / 2);
    }
  });
}
function balloon(x, z, y, scale, i) {
  group(
    x,
    3.767,
    z,
    0,
    () => {
      const drop = 3.767 - y;
      animateParts(
        0,
        0,
        0,
        (m, t) => m.makeRotationZ(0.038 * sin(0.961 * t + i)),
        () => {
          line(0, 0, 0, 0, -drop + 0.389, 0, 0.0021, iron);
          ball(0, -drop, 0, 0.752, 0.839, 0.75, cream);
          for (let j = 0; j < 8; j++) {
            const a = j * pi * 0.25;
            add(
              'ball',
              sin(a) * 0.173,
              -drop,
              cos(a) * 0.173,
              0.248,
              0.851,
              0.463,
              toys[(j + i) % 6],
              'white',
              0,
              a,
            );
            line(
              0.207 * sin(a),
              -drop - 0.328,
              0.207 * cos(a),
              0.087 * sin(a),
              -drop - 0.593,
              0.087 * cos(a),
              0.0044,
              pine,
            );
          }
          add('cap', 0, -drop - 0.67, 0, 0.217, 0.177, 0.219, 0x824120, 'white', pi);
          ring(0, -drop - 0.589, 0, 0.126, 0.013, gold, pi / 2);
        },
      );
    },
    scale,
  );
}
function train() {
  const at = (a) => [1.247 * cos(a), 0.088, 0.892 * sin(a)];
  for (let j = 0; j < 5; j++) {
    const lead = j === 0,
      color = toys[j % 3];
    animateParts(
      0,
      0,
      0,
      (m, t) => {
        const a = t * 0.533 - 0.361 * j;
        m.makeRotationY(atan2(-0.892 * cos(a), -1.247 * sin(a))).setPosition(...at(a));
      },
      () => {
        box(0, 0.041, 0, 0.288, 0.07, 0.124, color);
        for (let x of [-0.087, 0.087])
          for (let s of [-1, 1]) {
            add('pole', x, 0, 0.071 * s, 0.091, 0.018, 0.091, iron, 'white', pi / 2);
            add('pole', x, 0, 0.081 * s, 0.047, 0.007, 0.047, brass, 'white', pi / 2);
          }
        if (lead) {
          line(-0.043, 0.127, 0, 0.137, 0.127, 0, 0.059, iron);
          add('cap', 0.092, 0.206, 0, 0.04, 0.106, 0.04, iron, 'white', pi);
          box(-0.088, 0.139, 0, 0.094, 0.149, 0.127, red);
          box(-0.088, 0.217, 0, 0.127, 0.015, 0.148, iron);
          ball(0.153, 0.143, 0, 0.041, 0.041, 0.041, 0xfcedac, 'white', 'glow');
        } else {
          box(0, 0.106, 0, 0.28, 0.116, 0.129, color);
          for (let k = -2; k <= 2; k++)
            box(0.052 * k, 0.129, 0, 0.034, 0.048, 0.131, 0xffc572, 'white', 0, 0, 0, 'glow');
          box(0, 0.177, 0, 0.307, 0.027, 0.156, 0x2a3331);
        }
      },
      16,
    );
  }
}
function electrics() {
  // Lou's maintenance panel lives on the outside of the layout.
  // Under the plywood, the feeders lead to real rail positions above.
  for (let x of [-0.804, 0, 0.817]) box(x, 0.735, 0, 0.058, 0.126, 2.297, pine, 'wood');
  for (let s of [-1, 1]) {
    box(0, 0.72, s * 1.089, 3.013, 0.149, 0.055, pine, 'wood');
    let p = [1.374, 0.693, s * 0.891];
    for (let k = 0; k < 24; k++) {
      const q = [
        1.374 - k * 0.108,
        0.684 - 0.061 * sin((pi * (k % 6)) / 6),
        s * 0.892 - 0.094 * cos(k * 0.47),
      ];
      line(...p, ...q, 0.0056, s < 0 ? blue : red);
      p = q;
      if (k % 6 === 0) box(...q, 0.013, 0.036, 0.032, iron);
    }
  }
  group(0.671, 0, 1.163, 0, () => {
    box(0, 0.643, 0, 0.507, 0.294, 0.056, 0x345649);
    sign(
      'loopPower',
      'OUTER  /  RETURN  /  LIGHTS',
      0,
      0.697,
      0.03,
      0.387,
      0.039,
      '#eadfcc',
      '#201e2a',
      'Courier',
      0,
      -0.028,
    );
    for (let j = -1; j <= 1; j++) {
      const x = 0.136 * j;
      add('pole', x, 0.625, 0.039, 0.044, 0.032, 0.044, brass, 'white', pi / 2);
      line(x, 0.625, 0.057, x, 0.625 + 0.025 * (j ? 1 : -1), 0.093, 0.0085, iron);
      ball(x, 0.747, 0.037, 0.033, 0.033, 0.031, j ? 0xdd4425 : 0x71c74d, 'white', 'glow');
    }
  });
}
export function tinyTown() {
  stock();
  miniature(letters);
  letters(true);
  toyShop();
  balloon(0.917, -1.354, 2.769, 0.764, 2);
  balloon(-0.53, -4.781, 2.704, 0.647, 1);
  group(-2.469, 0, -2.15, 0, electrics);
  group(-2.469, 0.866, -2.15, 0, train);
}
