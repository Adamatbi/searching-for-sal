// Iris Mora's stool on the west sidewalk, facing Sal's cab. All one summer
// Sal sat for her and she painted only the cab; he sent her a postcard
// about it (docs/people/iris.md). This afternoon she has brought a camp
// stool down from 46 and started again: the cab at the curb in yellow
// and grey wash, the trees, the shadow under the sill, and in the
// driver's window Sal, in pencil only, a cap and an ear, waiting to be
// painted when he comes back to sit. She has gone up for clean water.
// The block leans against the stool's legs, the paintbox is open on the
// seat, the jar is on the flags.
import { add, line, plane, group, canvas, pi } from './render.js';
import { write } from './handwriting.js';
import { touch } from './touch.js';
import { worked } from './works.js';

function paint() {
  canvas('ccIrisSketch', 256, 192, (c, w, h) => {
    c.fillStyle = '#f6f1e4';
    c.fillRect(0, 0, w, h);
    const wash = (col, a, fn) => {
      c.globalAlpha = a;
      c.fillStyle = col;
      c.beginPath();
      fn();
      c.fill();
      c.globalAlpha = 1;
    };
    // Shopfronts behind, loose.
    wash('#9a5a44', 0.45, () => c.rect(0, 10, w, 80));
    wash('#5d7f86', 0.35, () => c.rect(18, 40, 60, 46));
    wash('#5d7f86', 0.35, () => c.rect(150, 40, 70, 46));
    // A tree, a few dabs of orange.
    for (let k = 0; k < 14; k++)
      wash('#d07b2a', 0.45, () => c.arc(200 + ((k * 37) % 50), 20 + ((k * 23) % 40), 9 + (k % 4), 0, 2 * pi));
    wash('#4a3a2c', 0.6, () => c.rect(214, 40, 6, 80));
    // The cab: body, roof, wheels, and the light on top.
    wash('#e8b21e', 0.85, () => {
      c.moveTo(30, 140);
      c.lineTo(36, 112);
      c.lineTo(70, 108);
      c.lineTo(92, 84);
      c.lineTo(170, 84);
      c.lineTo(192, 108);
      c.lineTo(226, 114);
      c.lineTo(230, 140);
      c.closePath();
    });
    wash('#8d9aa1', 0.55, () => {
      c.moveTo(98, 90);
      c.lineTo(128, 90);
      c.lineTo(128, 108);
      c.lineTo(80, 108);
      c.closePath();
    });
    wash('#8d9aa1', 0.55, () => {
      c.moveTo(134, 90);
      c.lineTo(164, 90);
      c.lineTo(182, 108);
      c.lineTo(134, 108);
      c.closePath();
    });
    wash('#e8b21e', 0.9, () => c.rect(118, 74, 24, 10));
    for (const x of [72, 190]) wash('#2b2a2c', 0.8, () => c.arc(x, 142, 14, 0, 2 * pi));
    // The checker band, quick.
    c.fillStyle = '#2b2a2c';
    for (let x = 40; x < 222; x += 8) c.fillRect(x, 120 + ((x / 8) % 2) * 3, 4, 3);
    // Shadow under the sill.
    wash('#556070', 0.35, () => c.rect(20, 150, 220, 14));
    // Sal, in pencil, in the driver's window: a cap, an ear, a shoulder.
    c.strokeStyle = 'rgba(70,70,76,0.8)';
    c.lineWidth = 1;
    c.beginPath();
    c.arc(112, 100, 7, pi, 2 * pi);
    c.moveTo(104, 99);
    c.lineTo(122, 99);
    c.moveTo(106, 100);
    c.quadraticCurveTo(105, 108, 112, 108);
    c.moveTo(118, 102);
    c.arc(118, 103, 2, -pi / 2, pi / 2);
    c.moveTo(98, 108);
    c.quadraticCurveTo(108, 104, 124, 108);
    c.stroke();
    write(c, 'Sal  Thurs.   he said he’d sit', 10, 184, { who: 'iris', px: 14, color: '#555' });
  });
}

function stool() {
  const wood = 0x8a6a45,
    seat = 0x3f5a3a;
  // Two X frames and a canvas sling.
  for (const x of [-0.15, 0.15]) {
    line(x, 0, -0.14, x, 0.42, 0.14, 0.012, wood, 'pole', 'white', 'lit');
    line(x, 0, 0.14, x, 0.42, -0.14, 0.012, wood, 'pole', 'white', 'lit');
  }
  for (const z of [-0.14, 0.14]) line(-0.16, 0.42, z, 0.16, 0.42, z, 0.012, wood, 'pole', 'white', 'lit');
  add('box', 0, 0.415, 0, 0.3, 0.008, 0.27, seat, 'white', 0, 0, 0, 'velvet');
  // The paintbox, open on the seat: black tin, twelve pans, white lid.
  group(0.02, 0.42, -0.02, 0.25, () => {
    add('box', 0, 0.01, 0, 0.19, 0.02, 0.085, 0x161616, 'white', 0, 0, 0, 'metal');
    const pans = [0xd9b21e, 0xd07b2a, 0xb3341f, 0x8a2a3a, 0x6b3a7a, 0x2c4a8a, 0x2f6f8f, 0x3d7a43, 0x7c8a2e, 0x8b5a2b, 0x4a3a2c, 0x2a2a2e];
    pans.forEach((col, k) =>
      add('box', -0.075 + (k % 6) * 0.03, 0.021, k < 6 ? -0.018 : 0.018, 0.024, 0.004, 0.03, col, 'white', 0, 0, 0, 'lit'),
    );
    add('box', 0, 0.06, -0.052, 0.19, 0.085, 0.004, 0xf2f0ea, 'white', -0.35, 0, 0, 'lit');
  });
}

export function irisSketch() {
  paint();
  // West sidewalk at (0.6, -2.3), clear between the tree pit at
  // (1.06, -0.84) and the lamp at (1.11, -5.81). Local +z faces Sal's cab
  // at (4.315, -4.14).
  group(0.6, 0, -2.3, 2.02, () => {
    stool();
    // The block, leaning back against the front legs, facing the cab.
    group(0, 0, 0.2, 0, () => {
      add('box', 0, 0.11, -0.008, 0.27, 0.2, 0.012, 0x3a3532, 'white', 0, 0, 0, 'lit');
      plane(0, 0.11, 0.0, 0.256, 0.192, 0xffffff, 'ccIrisSketch', 0, 0, 0, 'label');
    }, 1, -0.32);
    // The water jar, clouded, with two brushes in it.
    group(-0.26, 0, 0.12, 0, () => {
      add('pole', 0, 0.06, 0, 0.075, 0.12, 0.075, 0xa7b2ab, 'white', 0, 0, 0, 'glass');
      line(0, 0.02, 0, 0.02, 0.2, 0.01, 0.004, 0x9c2a22, 'pole', 'white', 'lit');
      line(0.01, 0.02, 0.005, -0.02, 0.19, -0.01, 0.004, 0xd8b04a, 'pole', 'white', 'lit');
    });
    let seen = 0;
    touch(0, 0.12, 0.2, 0.16, 1.5, 'Iris’s painting', (audio, notify) => {
      audio?.fixture?.('paper');
      notify?.('The cab again, in yellow and grey. In the driver’s window Sal is only pencilled in, waiting to be painted. Iris has gone up for clean water.');
      if (!seen++)
        worked.listen?.('egg', {
          id: 'cc-iris-sketch',
          name: 'Sitting for Iris',
          line: 'Looked at the picture Iris Mora is painting of Sal’s cab.',
        });
    });
  });
}
