// In one of the wash-water gaps through the kick board at the edge of the
// closed Hudson-Perry platform, where sixty years of mopping have pushed
// everything small, lies a paper transfer from before the station was
// sealed in 1962. It is folded across the middle, the printed half flat on
// the yellow edge strip and the other half sprung up, the paper gone the
// colour of tea, the red band at the top faded to pink, and the hour
// punched out with a clean round hole. From the platform it is behind the
// grille and below the eye; small enough, you can walk into the gap and
// stand beside it.
import { add, ball, plane, group, canvas, pi } from './render.js';
import { touch } from './touch.js';
import { worked } from './works.js';
import { lens } from './lens.js';
import { scuppers } from './survey.js';

function seeded(s) {
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// The whole slip is 140 by 300; each half is painted from it.
function paint(c, w, h, top) {
  const r = seeded(top ? 1962 : 2691);
  c.save();
  if (!top) c.translate(0, -150);
  const W = 140,
    H = 300;
  c.fillStyle = '#d6c49a';
  c.fillRect(0, 0, W, H);
  // Tea-coloured stains, darker at the edges.
  for (let k = 0; k < 14; k++) {
    const g = c.createRadialGradient(0, 0, 2, 0, 0, 40);
    const x = r() * W,
      y = r() * H;
    g.addColorStop(0, 'rgba(120,92,52,0.18)');
    g.addColorStop(1, 'rgba(120,92,52,0)');
    c.save();
    c.translate(x, y);
    c.fillStyle = g;
    c.fillRect(-40, -40, 80, 80);
    c.restore();
  }
  c.strokeStyle = 'rgba(110,84,50,0.5)';
  c.lineWidth = 5;
  c.strokeRect(0, 0, W, H);
  // The red band, faded nearly to pink.
  c.fillStyle = '#c98c82';
  c.fillRect(6, 8, W - 12, 46);
  c.fillStyle = '#efe2c8';
  c.font = 'bold 21px Georgia, serif';
  c.textAlign = 'center';
  c.fillText('TRANSFER', W / 2, 39);
  // The hour grid.
  c.strokeStyle = 'rgba(60,46,36,0.55)';
  c.lineWidth = 1;
  c.fillStyle = 'rgba(48,38,30,0.7)';
  c.font = '15px Georgia, serif';
  for (let k = 0; k < 12; k++) {
    const col = k % 3,
      row = Math.floor(k / 3),
      x = 14 + col * 38,
      y = 62 + row * 46;
    c.strokeRect(x, y, 36, 42);
    c.fillText(String(k + 1), x + 18, y + 27);
  }
  // Punched for six o'clock.
  c.fillStyle = '#2a2622';
  c.beginPath();
  c.arc(14 + 2 * 38 + 18, 62 + 46 + 12, 8, 0, 2 * pi);
  c.fill();
  // The fold, a soft crease right across.
  c.restore();
  const gy = top ? h - 3 : 3;
  c.fillStyle = 'rgba(90,70,44,0.4)';
  c.fillRect(0, gy - 3, w, 6);
}

export function perryTransfer() {
  canvas('ccTransferTop', 140, 150, (c, w, h) => paint(c, w, h, true));
  canvas('ccTransferFoot', 140, 150, (c, w, h) => paint(c, w, h, false));
  // The platform floor is at y -5.52 and the yellow edge strip on it is
  // 4.8 mm thick. The kick board runs at x 9.7475 to 9.8285; this gap is
  // the one at z -3.894, 124 mm wide.
  const floor = -5.52 + 0.0048,
    z = scuppers[2];
  // Laid through the gap: local +z points out of it, towards the platform.
  group(9.762, floor, z + 0.018, -pi / 2 + 0.22, () => {
    const len = 0.0375,
      wide = 0.035,
      lift = 0.32;
    // The top half, header and hour grid, flat and furthest in.
    plane(0, 0.0005, -len / 2, wide, len, 0xffffff, 'ccTransferTop', 0, -pi / 2, 0, 'lit');
    // The foot, sprung up from the fold towards the platform, so that what
    // faces you is the plain stained back of the paper.
    const y = 0.0005 + Math.sin(lift) * (len / 2),
      z2 = Math.cos(lift) * (len / 2);
    plane(0, y, z2, wide, len, 0xffffff, 'ccTransferFoot', 0, -pi / 2 - lift, 0, 'lit');
    add('box', 0, y - Math.cos(lift) * 0.0002, z2 + Math.sin(lift) * 0.0002, wide, len, 0.0003, 0xa99a7a, 'white', -pi / 2 - lift, 0, 0, 'lit');
    // Grit and fluff washed in with it.
    const r = seeded(77);
    for (let k = 0; k < 16; k++) {
      const u = (r() - 0.5) * 0.09,
        v = (r() - 0.8) * 0.07;
      if (Math.abs(u) < 0.022 && v > -0.042 && v < 0.04) continue;
      ball(u, 0.0006, v, 0.0016 + r() * 0.002, 0.0012, 0.0018, [0x3d3833, 0x57504a, 0x2c2925][k % 3], 'white', 'lit');
    }
  });
  let found = 0;
  touch(9.755, floor + 0.01, z + 0.018, 0.04, 0.06, 'A transfer', (audio, notify) => {
    audio?.fixture?.('paper');
    notify?.('A paper transfer, punched for six o’clock, from before the platform closed in 1962. The mops have been pushing it into this gap ever since.');
    if (!found++)
      worked.listen?.('egg', {
        id: 'cc-perry-transfer',
        name: 'Last train',
        line: 'Found a 1962 transfer in a gap at the edge of the closed platform.',
      });
  }, () => lens.height < 0.1);
}
