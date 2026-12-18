// Theo's tape recorder on the bedroom windowsill at 44, third floor. When
// he and his sister were children they made The Pelham Bay Hour out of
// whatever came through a cassette recorder at Orchard Beach; he still
// counts animals, and this afternoon he has set the old portable going on
// the sill, recording Hudson Street through the glass while he keeps a
// tally on an index card beside it. The reels go round. Press F and he
// has evidently been here before you: the tape runs back a little and
// plays on.
import * as T from 'three';
import { add, ball, line, plane, group, canvas, animateParts, pi } from './render.js';
import { write } from './handwriting.js';
import { touch } from './touch.js';
import { worked } from './works.js';

function paint() {
  canvas('ccTheoTally', 200, 128, (c, w, h) => {
    c.fillStyle = '#fbfaf3';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#c9d6e6';
    for (let y = 30; y < h; y += 14) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
    }
    c.strokeStyle = '#e0a3a3';
    c.beginPath();
    c.moveTo(0, 24);
    c.lineTo(w, 24);
    c.stroke();
    const pen = { who: 'theo', color: '#3a3a40', px: 11 };
    write(c, 'HUDSON from 3F  Thu 3:10 -', 6, 18, { ...pen, px: 13 });
    const rows = [
      'pigeon  ||||  ||||  ||',
      'sparrow  ||||   dust bath, dry spot',
      'dog  1   wagon back seat, asleep',
      'squirrel  ||',
      'gull  1  high, going to the river',
      'hawk?  ask Ruth',
      'cat  1  in the window at 48 (again)',
    ];
    rows.forEach((r, i) => write(c, r, 6, 38 + i * 14, pen));
  });
  canvas('ccTheoTapeLabel', 128, 40, (c, w, h) => {
    c.fillStyle = '#efe6cf';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#b8402c';
    c.fillRect(0, 0, w, 6);
    write(c, 'PELHAM BAY HOUR\nHudson St. take 3', 6, 18, { who: 'theo', color: '#222', px: 11, leading: 13 });
  });
}

// Local axes: x along the sill, +z toward the room (the keys), y up.
function recorder(spin, fast) {
  const shell = 0x2b2a2c,
    trim = 0x8c8a86;
  add('box', 0, 0.027, 0, 0.21, 0.054, 0.13, shell, 'white', 0, 0, 0, 'lit');
  add('box', 0, 0.055, 0, 0.212, 0.004, 0.132, trim, 'white', 0, 0, 0, 'metal');
  // The cassette door, smoked, with the cassette and its label under it.
  add('box', -0.045, 0.0575, -0.012, 0.112, 0.003, 0.074, 0x161412, 'white', 0, 0, 0, 'metal');
  plane(-0.045, 0.0593, 0.009, 0.064, 0.02, 0xffffff, 'ccTheoTapeLabel', 0, -pi / 2, 0, 'label');
  for (const x of [-0.072, -0.018]) {
    const at = new T.Vector3(x, 0.0595, -0.022);
    animateParts(
      at.x,
      at.y,
      at.z,
      (m, t) => m.makeRotationY(spin(t)) && false,
      () => {
        add('pole', at.x, at.y, at.z, 0.022, 0.002, 0.022, 0xe9e4d8, 'white', 0, 0, 0, 'lit');
        for (let k = 0; k < 3; k++)
          add('box', at.x, at.y + 0.0012, at.z, 0.004, 0.001, 0.02, 0x2b2a2c, 'white', 0, (k * pi) / 3, 0, 'lit');
      },
      12,
    );
  }
  // Speaker grille on the right.
  add('box', 0.06, 0.0575, -0.01, 0.075, 0.002, 0.085, 0x1b1b1c, 'white', 0, 0, 0, 'lit');
  for (let k = 0; k < 7; k++) add('box', 0.06, 0.0588, -0.046 + k * 0.012, 0.07, 0.0008, 0.003, 0x4c4b49, 'white', 0, 0, 0, 'metal');
  // Piano keys along the front: REC and PLAY held down.
  ['REC', 'PLAY', 'REW', 'FF', 'STOP', 'EJECT'].forEach((key, k) => {
    const down = k < 2 ? 0.006 : 0;
    add('box', -0.075 + k * 0.03, 0.06 - down, 0.05, 0.026, 0.012, 0.028, k === 0 ? 0xa8281e : 0xb5b2ab, 'white', 0, 0, 0, 'lit');
  });
  // The red light that says it is recording.
  ball(0.085, 0.058, 0.052, 0.006, 0.004, 0.006, 0xff3a22, 'white', 'label');
  // A carrying handle folded down at the back.
  line(-0.09, 0.056, -0.06, 0.09, 0.056, -0.06, 0.004, 0x1d1c1d, 'pole', 'white', 'lit');
  // Tape counter window.
  add('box', 0.02, 0.04, 0.0655, 0.03, 0.012, 0.002, 0x111111, 'white', 0, 0, 0, 'metal');
}

export function theoTape() {
  paint();
  // 44's third floor: the inner window stool of the bedroom's street
  // window (centred at z 15.57) tops out at y 7.711, room side of the sash
  // from x -4.36 to -4.10. The recorder faces the room, keys toward the bed.
  let kick = false,
    fastUntil = -1,
    angle = 0,
    last = -1;
  const spin = (t) => {
    if (t !== last) {
      if (kick) {
        fastUntil = t + 1.6;
        kick = false;
      }
      const dt = last < 0 ? 0 : Math.min(1, t - last);
      last = t;
      // Play speed is slow; rewinding goes backwards in a blur.
      angle += dt * (t < fastUntil ? -24 : 1.4);
    }
    return angle;
  };
  group(-4.235, 7.711, 15.4, -pi / 2, () => {
    recorder(spin);
    // The tally card beside it, held flat under a pencil.
    group(0.2, 0.0006, 0.01, 0.12, () => {
      plane(0, 0, 0, 0.125, 0.08, 0xffffff, 'ccTheoTally', 0, -pi / 2, 0, 'label');
      line(-0.07, 0.004, 0.03, 0.06, 0.004, 0.012, 0.0035, 0xd9a23a, 'pole', 'white', 'lit');
    });
    let played = 0;
    touch(0, 0.04, 0, 0.12, 1.5, 'Theo’s tape recorder', (audio, notify) => {
      kick = true;
      audio?.toy?.('whirr');
      notify?.('It runs back a few seconds and plays: a bus kneeling, a pigeon close to the glass, Theo whispering “twenty-two.”');
      if (!played++)
        worked.listen?.('egg', {
          id: 'cc-theo-tape',
          name: 'Hudson Street, take 3',
          line: 'Played back a few seconds of the tape Theo is making of the street.',
        });
    });
  });
}
