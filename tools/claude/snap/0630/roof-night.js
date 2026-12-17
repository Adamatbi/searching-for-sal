import { box, pole, ring, line, ball, add, group, plane, solid, pi, canvas, point } from './render.js';
import { brass, cream, iron, label, steam } from './block.js';
import { variation } from './street-trees.js';
import { eased } from './edges.js';

const alloy = 0xb7b4ac,
  slat = 0x946a46,
  indigo = 0x1a394b;
function webChair(x, z, yaw, sage) {
  const straps = sage
    ? [0x30695d, 0x488881, 0xf5daad, 0x448376, 0x2d6256]
    : [0xa43829, 0xd9672f, 0xeee9d2, 0xdc612e, 0xa8472c];
  group(x, 0, z, yaw, () => {
    for (let s of [-1, 1]) {
      const u = s * 0.302;
      for (let t of [-1, 1]) {
        line(u, 0.021, t * 0.338, u, 0.387, -t * 0.287, 0.017, alloy);
        ball(u, 0.023, t * 0.338, 0.042, 0.04, 0.04, alloy);
        ball(u, 0.387, t * 0.287, 0.04, 0.047, 0.041, alloy);
      }
      line(u, 0.387, -0.289, u, 1.036, -0.498, 0.018, alloy);
      line(u, 0.391, 0.199, u, 0.614, 0.212, 0.014, alloy);
      line(u, 0.605, -0.335, u, 0.605, 0.284, 0.014, alloy);
      eased(u, 0.631, -0.037, 0.078, 0.032, 0.656, slat, 0, 0, 0, 'lit', 'wood');
      for (let v of [-0.31, 0.206]) pole(u, 0.648, v, 0.005, 0.003, alloy);
      for (let [y, v] of [[0.021, s * 0.338], [0.399, s * 0.283], ...(s === 1 ? [[1.038, -0.498]] : [])])
        line(-0.302, y, v, 0.302, y, v, 0.017, alloy);
      ball(u, 0.201, 0.003, 0.063, 0.046, 0.046, alloy, 'white', 'metal');
      solid(u, 0.306, -0.05, 0.044, 0.648, 0.345);
    }
    for (let i = -2; i <= 2; i++) {
      const u = i * 0.102;
      box(u, 0.391, 0, 0.087, 0.008, 0.571, straps[i + 2]);
      box(u, 0.715, -0.391, 0.087, 0.685, 0.009, straps[i + 2], 'white', 0, -0.317);
      for (let j = -2; j <= 2; j++) {
        const stripe = straps[j + 2];
        box(u, 0.391 + ((j + i) % 2 ? 0.006 : -0.006), j * 0.109, 0.105, 0.008, 0.073, stripe);
        box(
          u,
          0.691 + j * 0.123,
          -0.378 - j * 0.041 + ((j + i) % 2 ? 0.007 : -0.006),
          0.104,
          0.077,
          0.009,
          stripe,
          'white',
          0,
          -0.317,
        );
      }
    }
    solid(0, 0.391, 0, 0.619, 0.047, 0.6);
    solid(0, 0.747, -0.378, 0.618, 0.712, 0.175);
    if (sage) sketch();
  });
}
function sketch() {
  canvas('sunsetStudy', 512, 336, (c, w, h) => {
    const rng = variation(6217);
    c.fillStyle = '#efe3c3';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#cdba9d';
    c.fillRect(243, 0, 19, h);
    c.font = 'italic 21px Georgia';
    c.fillStyle = '#504739';
    c.fillText('Oct 29', 33, 51);
    c.font = 'italic 18px Georgia';
    c.fillText('Two hours earlier,', 32, 86);
    c.fillText('the tank shadow', 38, 111);
    c.fillText('hit the cornice.', 37, 134);
    c.strokeStyle = '#836c56';
    for (let j = 0; j < 4; j++) {
      const X = 76 + j * 28;
      c.beginPath();
      c.moveTo(X, 289);
      c.lineTo(X - 3, 182);
      c.lineTo(X + 42, 214);
      c.stroke();
    }
    c.save();
    c.beginPath();
    c.rect(275, 21, 217, 291);
    c.clip();
    const g = c.createLinearGradient(0, 23, 0, 280);
    g.addColorStop(0, '#8f9abb');
    g.addColorStop(0.47, '#ffce8b');
    g.addColorStop(1, '#ec975a');
    c.fillStyle = g;
    c.fillRect(269, 0, 259, 336);
    for (let j = 0; j < 62; j++) {
      c.fillStyle = j % 3 ? '#ffe2ad3f' : '#b3645934';
      c.fillRect(rng(234, 463), rng(7, 166), rng(8, 90), rng(3, 11));
    }
    for (let j = 0; j < 62; j++) {
      const x = rng(233, 496),
        y = rng(126, 184) + j * 1.687;
      c.fillStyle = ['#654a56', '#3d4051', '#a95f44', '#c57743'][j % 4];
      c.fillRect(x, y, 43, 140);
      c.fillStyle = '#ffd884';
      for (let i = 0; i < 5; i++) c.fillRect(x + 8, y + i * 14 + 7, 7, 7);
    }
    for (let j = 0; j < 10; j++) {
      c.strokeStyle = '#41334238';
      c.lineWidth = 3;
      c.strokeRect(379 + rng(-3, 3), 126, 61, 65);
    }
    c.fillStyle = '#44333a';
    c.fillRect(381, 128, 58, 64);
    c.beginPath();
    c.moveTo(368, 129);
    c.lineTo(410, 104);
    c.lineTo(451, 129);
    c.fill();
    c.fillRect(389, 190, 6, 79);
    c.fillRect(426, 190, 6, 79);
    c.restore();
  });
  group(0.013, 0.409, 0.061, 0.191, () => {
    box(0, 0, 0, 0.398, 0.012, 0.253, 0x9e5039);
    plane(0, 0.007, 0, 0.39, 0.248, cream, 'sunsetStudy', 0, -pi / 2, 0, 'sign');
    for (let j = 0; j < 9; j++) ring(0, 0.008, j * 0.026 - 0.096, 0.013, 0.0014, iron);
    for (let j = 0; j < 2; j++)
      line(
        0.12 + 0.042 * j,
        0.013,
        -0.103,
        0.14 + 0.044 * j,
        0.015,
        0.041,
        0.005,
        j ? 0x966337 : 0x35353c,
        'twig',
      );
    add('pebble', -0.16, 0.015, -0.081, 0.063, 0.026, 0.047, 0x9b8071);
  });
}
function mug(x, z, c, full) {
  group(x, 0, z, 0.416, () => {
    pole(0, 0.049, 0, 0.047, 0.098, c);
    pole(0, 0.102, 0, 0.043, 0.007, full ? 0x673520 : 0xaaa69b);
    ring(0, 0.103, 0, 0.045, 0.0034, indigo, pi / 2);
    ring(0.052, 0.061, 0, 0.028, 0.0042, c);
    for (let j = 0; j < 4; j++) ball(0.015 + j * 0.003, 0.101, 0.043, 0.004, 0.009, 0.006, 0x573a2e);
    if (full) steam.push([point(0, 0.11, 0), 0.068, 0.152]);
  });
}
function wireless() {
  group(-0.203, 0.099, -0.154, -0.126, () => {
    eased(0, 0, 0, 0.288, 0.191, 0.081, 0x7a4626, 0, 0, 0, 'lit', 'wood');
    eased(0, 0.003, 0.04, 0.276, 0.166, 0.009, 0xffe4a6);
    for (let i = 0; i < 23; i++) box(-0.125 + i * 0.006, 0.002, 0.046, 0.003, 0.123, 0.003, iron);
    for (let v of [0.043, 0.104]) add('pole', v, -0.037, 0.058, 0.038, 0.023, 0.038, iron, 'white', pi / 2);
    plane(
      0.073,
      0.042,
      0.047,
      0.117,
      0.034,
      0xffe3a8,
      label('radioBand', '88  90  93  97  104', '#21241e', '#d98b32', 'Arial', 4),
      0,
      0,
      0,
      'sign',
    );
    line(0.106, 0.089, -0.009, 0.239, 0.438, -0.018, 0.003, alloy);
    ball(0.24, 0.441, -0.018, 0.011, 0.011, 0.011, alloy);
    for (let s of [-1, 1]) line(s * 0.111, 0.1, 0, s * 0.113, 0.142, 0, 0.006, iron);
    line(-0.116, 0.143, 0, 0.116, 0.143, 0, 0.006, iron);
  });
}
export function meeting() {
  // Two seats, one poured cup. Whoever brought the second mug has
  // already spent long enough here to see the tower shadow move.
  webChair(-1.973, -2.433, -0.322, true);
  webChair(-0.152, -2.599, 0.263, false);
  group(-1.052, 0, -2.421, 0.051, () => {
    for (let s of [-1, 1])
      for (let k of [-1, 1]) box(s * 0.334, 0.221, k * 0.174, 0.044, 0.439, 0.051, slat, 'wood');
    for (let k = 0; k < 4; k++) {
      for (let s of [-1, 1]) {
        box(0, 0.064 + k * 0.105, s * 0.213, 0.763, 0.083, 0.027, slat, 'wood');
        box(0.376 * s, 0.064 + k * 0.105, 0, 0.026, 0.081, 0.456, 0xb38552, 'wood');
      }
      box(0, 0.451, k * 0.116 - 0.174, 0.759, 0.031, 0.113, slat, 'wood');
    }
    solid(0, 0.231, 0, 0.772, 0.461, 0.438);
    for (let s of [-1, 1])
      plane(
        0,
        0.278,
        0.229 * s,
        0.62,
        0.073,
        0x274335,
        label('cratemark', 'HUDSON MARKET   /   NY', null, '#d6bd89', 'Arial', 9),
        s < 0 ? pi : 0,
        0,
        0,
        'sign',
      );
    group(0, 0.471, 0, 0, () => {
      pole(-0.013, 0.168, -0.054, 0.073, 0.329, 0xaba599, 'white', 'metal');
      for (let h of [0.046, 0.259, 0.317]) pole(-0.013, h, -0.054, 0.077, 0.009, iron);
      pole(-0.013, 0.317, -0.054, 0.061, 0.123, 0x762218);
      for (let j = 0; j < 5; j++) pole(-0.013, 0.341 + j * 0.007, -0.054, 0.063, 0.003, 0x4b1715);
      mug(0.193, 0.064, 0x457672, false);
      mug(-0.196, 0.077, cream, true);
      wireless();
    });
  });
}
