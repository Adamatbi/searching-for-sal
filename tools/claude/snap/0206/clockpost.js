import { add, box, line, pole, ring, solid, ball, plane, group, pi, animateParts, canvas } from './render.js';
import { brass, cream, label } from './block.js';
import { hands } from './time.js';

// A jeweller's two-dial sidewalk clock. Both trains use city time but each
// face is viewed from its own pavement side, so the hands turn clockwise.
export function sidewalkClock() {
  const paint = 0x243b31,
    lip = 0x436853,
    glass = 0xffedc4;
  canvas(
    'porcelain',
    512,
    512,
    (c, w) => {
      c.fillStyle = '#292e26';
      c.fillRect(0, 0, 512, 512);
      c.translate(256, 256);
      c.fillStyle = '#fff1cc';
      c.beginPath();
      c.arc(0, 0, 252, 0, pi * 2);
      c.fill();
      c.strokeStyle = c.fillStyle = '#231e14';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      for (let i = 1; i <= 60; i++) {
        c.rotate(pi / 30);
        c.fillRect(-1.5, -229, i % 5 ? 2 : 5, i % 5 ? 12 : 21);
        if (i % 5) continue;
        c.font = 'bold 56px Georgia';
        c.save();
        c.translate(0, -173);
        c.rotate((-i * pi) / 30);
        c.fillText(i / 5 + '', 0, 0);
        c.restore();
      }
      for (const r of [234, 203, 132]) {
        c.beginPath();
        c.arc(0, 0, r, 0, pi * 2);
        c.lineWidth = r === 234 ? 5 : 1.5;
        c.stroke();
      }
      c.font = 'bold 24px Georgia';
      c.fillText('AUERBACH', 0, -77);
      c.font = '16px Georgia';
      c.fillText('NEW YORK', 0, -57);
      c.font = 'italic 20px Georgia';
      c.fillText('No.  0764', 0, 74);
    },
    false,
    97500,
  );
  group(10.127, 0, -18.717, 0, () => {
    const h = 3.131;
    solid(0, 0.39, 0, 0.427, 0.78, 0.427);
    solid(0, 1.797, 0, 0.189, 2.1, 0.189);
    for (let i = 0; i < 3; i++)
      box(0, 0.05 + 0.086 * i, 0, 0.479 - 0.032 * i, 0.094, 0.479 - 0.032 * i, i === 2 ? lip : paint);
    box(0, 0.484, 0, 0.344, 0.438, 0.344, paint);
    for (let s of [-1, 1]) for (let k of [-1, 1]) pole(0.162 * s, 0.474, 0.162 * k, 0.023, 0.427, lip);
    for (let s of [-1, 1])
      plane(
        0,
        0.468,
        0.177 * s,
        0.27,
        0.149,
        cream,
        label('clockpost', 'BRASS & BELL|HUDSON  ST.', null, '#dfb76c', 'Georgia', 1.82),
        s < 0 ? pi : 0,
        0,
        0,
        'sign',
      );
    add('cap', 0, 0.832, 0, 0.422, 0.242, 0.422, paint);
    pole(0, 1.731, 0, 0.083, 1.74, paint);
    for (let k = 0; k < 13; k++) {
      const a = (k * pi * 2) / 13;
      pole(0.086 * Math.sin(a), 1.654, 0.086 * Math.cos(a), 0.01, 1.186, lip);
    }
    for (let y of [0.657, 0.732, 0.962, 1.038, 2.261, 2.438, 2.49]) {
      pole(0, y, 0, y < 0.8 ? 0.231 : 0.128, 0.054, lip);
      pole(0, y + 0.032, 0, y < 0.8 ? 0.237 : 0.133, 0.016, brass);
    }
    add('cap', 0, 2.58, 0, 0.413, 0.302, 0.419, paint, 'white', pi);
    for (let s of [-1, 1]) {
      ring(0.257 * s, 2.551, 0, 0.133, 0.022, paint);
      line(0.119 * s, 2.355, 0, 0.393 * s, 2.735, 0, 0.021, paint);
      line(0, 2.568, 0.035, 0.309 * s, 2.749, 0.035, 0.022, brass);
    }
    add('pole', 0, h, 0, 1.135, 0.27, 1.135, paint, 'white', pi / 2);
    for (let s of [-1, 1])
      group(0, h, 0, s < 0 ? pi : 0, () => {
        plane(0, 0, 0.136, 0.981, 0.981, 0xffffff, 'porcelain', 0, 0, 0, 'sign');
        ring(0, 0, 0.144, 0.52, 0.052, paint);
        ring(0, 0, 0.188, 0.485, 0.014, brass);
        ring(0, 0, 0.177, 0.549, 0.012, lip);
        for (const [i, period] of [43200, 3600, 60].entries())
          animateParts(
            0,
            0,
            0.151,
            (m, t) => hands(m, t, period),
            () => {
              const d = [0.249, 0.385, 0.412][i],
                w = [0.026, 0.017, 0.005][i],
                z = 0.15 + i * 0.014,
                col = i === 2 ? 0xb23c28 : 0x17201b;
              box(0, 0.5 * d - 0.031, z, w, d + 0.062, 0.008, col);
              if (i !== 2) {
                ball(0, d - 0.07, z, w * 2.273, 0.117, 0.01, col);
                ball(0, d - 0.07, z + 0.005, w * 0.964, 0.062, 0.006, glass);
              } else ball(0, -0.066, z, 0.045, 0.045, 0.011, col);
            },
          );
        ball(0, 0, 0.184, 0.054, 0.052, 0.019, brass);
      });
    pole(0, 3.697, 0, 0.112, 0.107, paint);
    ball(0, 3.841, 0, 0.19, 0.224, 0.192, brass);
    add('cap', 0, 3.972, 0, 0.085, 0.122, 0.086, paint);
  });
}
