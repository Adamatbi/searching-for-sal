// Ed Vega's alarm clock, in for repair at Brass & Bell. Ed lives upstairs
// at 51 and works the night run on the 1 train, so he sleeps through the
// morning and the alarm is set for the afternoon. A chrome twin-bell
// wind-up, stopped at 3:47 with its red alarm hand on a quarter past two,
// stands at the north end of the long sideboard with the shop's ticket
// tied to one foot. The shop does not touch quartz; this is the kind of
// clock it takes in.
import * as T from 'three';
import { add, ball, line, ring, plane, group, section, canvas, shapes, pi } from './render.js';
import { write } from './handwriting.js';

const chrome = 0xd8dade,
  shade = 0x6d7075,
  manila = 0xffffff;

function paint() {
  canvas('ccAlarmDial', 256, 256, (c, w) => {
    const r = w / 2;
    c.fillStyle = '#f3ecda';
    c.fillRect(0, 0, w, w);
    c.translate(r, r);
    // A faint ring where the bezel has shaded the paper for sixty years.
    const age = c.createRadialGradient(0, 0, r * 0.6, 0, 0, r);
    age.addColorStop(0, 'rgba(0,0,0,0)');
    age.addColorStop(1, 'rgba(120,96,52,0.35)');
    c.fillStyle = age;
    c.fillRect(-r, -r, w, w);
    c.fillStyle = '#1b1a18';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = 'bold 30px Georgia';
    for (let k = 0; k < 60; k++) {
      const a = (k * pi) / 30;
      c.save();
      c.rotate(a);
      c.fillRect(k % 5 ? -1 : -2.5, -r * 0.93, k % 5 ? 2 : 5, k % 5 ? 7 : 14);
      c.restore();
      if (k % 5 === 0) {
        const n = k / 5 || 12;
        c.fillText(n, Math.sin(a) * r * 0.68, -Math.cos(a) * r * 0.68 + 1);
      }
    }
    c.font = 'bold 13px Arial';
    c.fillText('TWIN BELL', 0, -r * 0.33);
    c.font = '10px Arial';
    c.fillText('MADE IN U.S.A.', 0, r * 0.36);
    // Hands: stopped at 3:47, the alarm on 2:15.
    const hand = (turn, len, width, color, tip) => {
      c.save();
      c.rotate(turn * 2 * pi);
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(-width / 2, len * 0.18);
      c.lineTo(width / 2, len * 0.18);
      c.lineTo(width / 4, -len);
      c.lineTo(-width / 4, -len);
      c.fill();
      if (tip) {
        c.beginPath();
        c.moveTo(0, -len - 12);
        c.lineTo(7, -len + 2);
        c.lineTo(-7, -len + 2);
        c.fill();
      }
      c.restore();
    };
    hand((2 + 15 / 60) / 12, r * 0.42, 4, '#b8241c', true);
    hand((3 + 47 / 60) / 12, r * 0.5, 9, '#1b1a18');
    hand(47 / 60, r * 0.78, 6, '#1b1a18');
    c.fillStyle = '#1b1a18';
    c.beginPath();
    c.arc(0, 0, 8, 0, 2 * pi);
    c.fill();
    c.fillStyle = '#b8241c';
    c.beginPath();
    c.arc(0, 0, 3.5, 0, 2 * pi);
    c.fill();
  });
  // The shop's repair ticket: printed head, the bench's handwriting below.
  canvas('ccAlarmTag', 128, 192, (c, w, h) => {
    c.fillStyle = '#e9d6a6';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#7a1f17';
    c.font = 'bold 13px Georgia';
    c.textAlign = 'center';
    c.fillText('BRASS & BELL', w / 2, 30);
    c.font = '9px Georgia';
    c.fillText('51 HUDSON ST  ·  REPAIRS', w / 2, 43);
    c.fillText('No.  3318', w / 2, 58);
    c.fillRect(10, 64, w - 20, 1.5);
    // The reinforced hole for the string.
    c.fillStyle = '#c9b27c';
    c.beginPath();
    c.arc(w / 2, 13, 6, 0, 2 * pi);
    c.fill();
    c.fillStyle = '#3b3020';
    c.beginPath();
    c.arc(w / 2, 13, 3, 0, 2 * pi);
    c.fill();
    write(c, 'E. Vega, 2nd fl\ntwin bell\nalarm won\u2019t let off\nhammer spring, clean\nest $25\nready Fri 10/30', 8, 80, {
      who: 'brass and bell bench',
      px: 13,
      width: w - 12,
      color: '#1d2a4a',
      leading: 14.5,
    });
  });
}

// Standing on its feet at the origin, dial toward +z.
function alarm() {
  const cy = 0.066,
    R = 0.052;
  // The drum of the case and its two rims.
  add('pole', 0, cy, 0, R * 2, 0.046, R * 2, chrome, 'white', pi / 2, 0, 0, 'metal');
  ring(0, cy, 0.023, R * 0.98, 0.0045, chrome, 0, 0, 'metal');
  ring(0, cy, -0.023, R * 0.98, 0.0035, shade, 0, 0, 'metal');
  add('ccDisc', 0, cy, 0.0234, R * 1.86, R * 1.86, 1, 0xffffff, 'ccAlarmDial', 0, 0, 0, 'lit');
  // Two bells on posts, splayed a little, and the hammer between them.
  for (const s of [-1, 1]) {
    const bx = s * 0.037,
      by = cy + R + 0.03;
    line(s * 0.022, cy + R * 0.93, -0.004, bx, by - 0.012, -0.004, 0.0022, chrome, 'pole', 'white', 'metal');
    // Each bell is a shallow dome, open side down, tipped outward.
    add('ccDome', bx, by - 0.012, -0.004, 0.052, 0.05, 0.052, chrome, 'white', 0, 0, -s * 0.3, 'metal');
    ball(bx + s * 0.007, by + 0.012, -0.004, 0.007, 0.006, 0.007, shade, 'white', 'metal');
    // Splayed feet, ball-ended.
    line(s * 0.024, cy - R * 0.9, 0.0, s * 0.04, 0.005, 0.004, 0.0028, chrome, 'pole', 'white', 'metal');
    ball(s * 0.041, 0.005, 0.004, 0.011, 0.01, 0.011, chrome, 'white', 'metal');
  }
  line(0, cy + R, -0.006, 0, cy + R + 0.03, -0.006, 0.0016, shade, 'pole', 'white', 'metal');
  ball(0, cy + R + 0.032, -0.006, 0.007, 0.009, 0.007, shade, 'white', 'metal');
  // Winding keys and the alarm-set knob on the back.
  for (const [x, y, k] of [
    [-0.026, cy - 0.012, 1],
    [0.026, cy - 0.012, 1],
    [0, cy + 0.024, 0],
  ]) {
    line(x, y, -0.023, x, y, -0.031, 0.0022, chrome, 'pole', 'white', 'metal');
    if (k) add('box', x, y, -0.033, 0.022, 0.017, 0.003, chrome, 'white', 0, 0, 0, 'metal');
    else add('pole', x, y, -0.032, 0.014, 0.004, 0.014, chrome, 'white', pi / 2, 0, 0, 'metal');
  }
}

export function alarmClock() {
  paint();
  shapes.ccDisc ??= new T.CircleGeometry(0.5, 40);
  // The upper half of a sphere, open underneath, for the bells.
  shapes.ccDome ??= new T.SphereGeometry(0.5, 18, 8, 0, 2 * pi, 0, pi / 2);
  // Brass & Bell is 51, the north shop on the east side (section 2).
  // In the shop frame the long sideboard's top is at 1.124 m, from
  // x = 0.77 to 4.53 at z = -7.256. Below, in the sideboard's own frame, the
  // carriage clock stands at x = 0.89 and a parts box at 1.41, so the
  // alarm stands in the gap between them.
  group(15.35, 0, -18, -pi / 2, () =>
    section(2, false, 'shop', () =>
      group(2.653, 1.124, -7.256, 0, () => {
        group(1.15, 0, 0.06, 0.18, alarm);
        // The ticket lies on the top in front of the clock, its string
        // looped round the right foot.
        plane(1.215, 0.0007, 0.135, 0.04, 0.06, manila, 'ccAlarmTag', 0, -pi / 2, 0.35, 'label');
        line(1.19, 0.004, 0.052, 1.205, 0.0015, 0.108, 0.0006, 0xe8e0cc, 'pole', 'white');
      }),
    ),
  );
}
