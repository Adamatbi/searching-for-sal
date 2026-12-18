// Yesterday's sun print, washing in the yard behind 50. A cyanotype comes
// off the roof grey-green and only turns blue in water: Dee Ruiz leaves it
// face up in an enamel tray of cold water by the yard wall and changes the
// water from the bucket now and then, until the yellow has all run out.
// Yesterday's was Celeste's: three swan feathers and a scrap of tulle from
// the costume she is making on the top floor of 48, laid on the paper and
// left in the sun. They have come up white on Prussian blue. A brown bottle
// of peroxide stands by to deepen it; her rubber gloves hang on the bucket.
// This is the second half of the print going on the roof upstairs.
import { add, ball, line, plane, group, section, canvas, animateParts, pi } from './render.js';
import { touch } from './touch.js';
import { worked } from './works.js';

function paint() {
  canvas('ccSwanPrint', 160, 200, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#1f3f78');
    g.addColorStop(1, '#173264');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    // The brushed edge of the sensitizer, ragged against the white paper.
    c.fillStyle = '#eef0ec';
    c.fillRect(0, 0, w, 8);
    c.fillRect(0, h - 10, w, 10);
    for (let x = 0; x < w; x += 6) {
      c.fillRect(x, 8, 4, (x * 7) % 5);
      c.fillRect(x + 2, h - 12, 3, (x * 5) % 4);
    }
    // Three feathers: a quill and soft vanes either side.
    const feather = (x0, y0, len, ang) => {
      c.save();
      c.translate(x0, y0);
      c.rotate(ang);
      c.fillStyle = 'rgba(240,244,248,0.92)';
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(-len * 0.22, -len * 0.45, -2, -len);
      c.quadraticCurveTo(len * 0.18, -len * 0.5, 0, 0);
      c.fill();
      c.strokeStyle = 'rgba(255,255,255,1)';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(0, 6);
      c.quadraticCurveTo(-3, -len * 0.5, -2, -len);
      c.stroke();
      // Wisps at the base.
      c.lineWidth = 0.8;
      for (let k = 0; k < 6; k++) {
        c.beginPath();
        c.moveTo(0, -k * 3);
        c.lineTo(-10 + k, -k * 3 - 6);
        c.moveTo(0, -k * 3);
        c.lineTo(9 - k, -k * 3 - 5);
        c.stroke();
      }
      c.restore();
    };
    feather(52, 160, 120, -0.25);
    feather(84, 168, 135, 0.02);
    feather(112, 158, 105, 0.3);
    // The tulle: a net of fine pale lines across one corner.
    c.strokeStyle = 'rgba(220,230,240,0.45)';
    c.lineWidth = 0.7;
    for (let k = -8; k < 12; k++) {
      c.beginPath();
      c.moveTo(k * 7, 120);
      c.lineTo(k * 7 + 60, 200);
      c.moveTo(k * 7 + 60, 120);
      c.lineTo(k * 7, 200);
      c.stroke();
    }
  });
  // The water: two states of the light on it, shown in turn.
  for (const k of [0, 1])
    canvas('ccWashWater' + k, 128, 160, (c, w, h) => {
      c.clearRect(0, 0, w, h);
      c.fillStyle = 'rgba(170,200,210,0.16)';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = 'rgba(255,255,255,0.35)';
      c.lineWidth = 1.2;
      for (let j = 0; j < 9; j++) {
        const y = 12 + j * 17 + k * 8;
        c.beginPath();
        c.moveTo(10 + ((j * 37 + k * 20) % 50), y);
        c.quadraticCurveTo(40 + k * 10, y - 4, 70 + ((j * 23) % 40), y + 1);
        c.stroke();
      }
    });
  canvas('ccPeroxide', 64, 96, (c, w, h) => {
    c.fillStyle = '#f2efe6';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#25356a';
    c.font = 'bold 13px sans-serif';
    c.textAlign = 'center';
    c.fillText('HYDROGEN', w / 2, 30);
    c.fillText('PEROXIDE', w / 2, 46);
    c.font = '11px sans-serif';
    c.fillText('3%  USP', w / 2, 66);
  });
}

function tray() {
  const enamel = 0xeceae4,
    rim = 0x1f2f52;
  // An old 16 by 20 developing tray, chipped at one corner.
  add('box', 0, 0.006, 0, 0.44, 0.012, 0.54, enamel, 'white', 0, 0, 0, 'lit');
  for (const s of [-1, 1]) {
    add('box', s * 0.218, 0.032, 0, 0.008, 0.055, 0.54, enamel, 'white', 0, 0, 0, 'lit');
    add('box', 0, 0.032, s * 0.268, 0.44, 0.055, 0.008, enamel, 'white', 0, 0, 0, 'lit');
    add('box', s * 0.218, 0.061, 0, 0.012, 0.005, 0.55, rim, 'white', 0, 0, 0, 'lit');
    add('box', 0, 0.061, s * 0.268, 0.45, 0.005, 0.012, rim, 'white', 0, 0, 0, 'lit');
  }
  add('box', 0.2, 0.062, 0.25, 0.03, 0.006, 0.024, 0x2b2b2b, 'white', 0, 0.4, 0, 'lit');
  // The print, face up under the water.
  plane(0, 0.014, 0, 0.32, 0.4, 0xffffff, 'ccSwanPrint', 0.06, -pi / 2, 0, 'label');
  for (const k of [0, 1])
    animateParts(
      0,
      0.045,
      0,
      (m, t) => {
        if (Math.floor(t / 0.8) % 2 !== k) m.makeScale(1e-4, 1e-4, 1e-4);
        return false;
      },
      () => plane(0, 0.045, 0, 0.42, 0.52, 0xffffff, 'ccWashWater' + k, 0, -pi / 2, 0, 'scar'),
      14,
    );
}

function bucket() {
  // A galvanised bucket of clean water, and the gloves over its rim.
  add('cap', 0, 0.14, 0, 0.32, 0.28, 0.32, 0x9a9e9f, 'white', pi, 0, 0, 'metal');
  add('pole', 0, 0.24, 0, 0.29, 0.002, 0.29, 0x5d7078, 'white', 0, 0, 0, 'lit');
  line(-0.16, 0.28, 0, 0, 0.44, 0, 0.004, 0x7d8182, 'pole', 'white', 'metal');
  line(0, 0.44, 0, 0.16, 0.28, 0, 0.004, 0x7d8182, 'pole', 'white', 'metal');
  for (const s of [-1, 1]) {
    add('box', 0.13, 0.24 + s * 0.01, s * 0.05, 0.1, 0.012, 0.07, 0xe6c23a, 'white', 0, 0.2 * s, -1.2, 'velvet');
    add('box', 0.06, 0.29, s * 0.05, 0.09, 0.01, 0.07, 0xe6c23a, 'white', 0, 0.2 * s, 0.15, 'velvet');
  }
}

export function printWash() {
  paint();
  // Yard of 50 (west side, building 6): in the yard frame x runs north
  // toward Perry, z is minus the depth behind the shopfront. The north side
  // is 50's own brick wall at x 4.94; the door is at x -3.817 on the rear
  // wall (z -11) and swings over the south end. The tray is on the flags
  // against the north wall, midway down the yard.
  group(-4, 0, -18, pi / 2, () =>
    section(2, true, 'yard', () => {
      group(4.36, 0, -14.75, 0.08, tray);
      group(4.55, 0, -15.35, 0.3, bucket);
      // The peroxide, brown glass, by the wall.
      group(4.7, 0, -14.25, 0, () => {
        add('pole', 0, 0.09, 0, 0.07, 0.18, 0.07, 0x4a2a12, 'white', 0, 0, 0, 'lit');
        add('cap', 0, 0.2, 0, 0.07, 0.04, 0.07, 0x4a2a12, 'white', 0, 0, 0, 'lit');
        add('pole', 0, 0.23, 0, 0.032, 0.025, 0.032, 0xeeeeee, 'white', 0, 0, 0, 'lit');
        plane(0, 0.09, 0.0355, 0.05, 0.075, 0xffffff, 'ccPeroxide', 0, 0, 0, 'label');
      });
      let seen = 0;
      group(4.36, 0, -14.75, 0.08, () =>
        touch(0, 0.04, 0, 0.25, 1.6, 'The print in the tray', (audio, notify) => {
          audio?.fixture?.('paper');
          notify?.(
            'Yesterday’s print, washing out. The yellow has run off and the blue has come up: three swan feathers and a scrap of tulle, Celeste’s, white on Prussian blue.',
          );
          if (!seen++)
            worked.listen?.('egg', {
              id: 'cc-print-wash',
              name: 'Blue print',
              line: 'Found Dee’s sun print washing out in the yard behind 50.',
            });
        }),
      );
    }),
  );
}
