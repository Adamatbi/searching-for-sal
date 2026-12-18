// Zoe accompanies string players, and the cellists who come up to the
// fourth floor of 44 to rehearse all sit in the same place on her striped
// rug and plant their endpins in it. Standing, you would never see it.
// Crouch, and there is a little constellation of punctures in the weave
// where the spikes went in, the fibres pushed up round each one, and a
// smaller second cluster where one of them sat further back.
// On the piano lid, the peel of an orange taken off in one long strip,
// still holding the shape of the orange as a loose spiral.
import { add, ball, plane, group, canvas, pi } from './render.js';

function seeded(s) {
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function holes() {
  canvas('ccSpikeHoles', 256, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const r = seeded(4471);
    const prick = (x, y, s) => {
      // Fibres pushed up and pale round the hole.
      c.fillStyle = 'rgba(200,196,180,0.28)';
      c.beginPath();
      c.arc(x, y, s * 2.1, 0, 2 * pi);
      c.fill();
      c.strokeStyle = 'rgba(232,224,204,0.5)';
      c.lineWidth = 0.8;
      for (let k = 0; k < 6; k++) {
        const a = r() * 2 * pi;
        c.beginPath();
        c.moveTo(x + Math.cos(a) * s, y + Math.sin(a) * s);
        c.lineTo(x + Math.cos(a) * s * 2.6, y + Math.sin(a) * s * 2.6);
        c.stroke();
      }
      // The hole itself, dark down to the backing.
      c.fillStyle = 'rgba(22,18,16,0.95)';
      c.beginPath();
      c.arc(x, y, s, 0, 2 * pi);
      c.fill();
    };
    // The main cluster: one chair, one spot, years of rehearsals.
    for (let k = 0; k < 30; k++) {
      const a = r() * 2 * pi,
        d = Math.pow(r(), 0.7) * 34;
      prick(92 + Math.cos(a) * d, 120 + Math.sin(a) * d * 0.8, 2.4 + r() * 1.6);
    }
    // The second, smaller one, further back.
    for (let k = 0; k < 8; k++) {
      const a = r() * 2 * pi,
        d = r() * 14;
      prick(196 + Math.cos(a) * d, 180 + Math.sin(a) * d, 2.4 + r() * 1.4);
    }
  });
  // The plane is 0.2 m square, so one canvas pixel is under a millimetre.
  plane(-7.78, 10.4058, 14.86, 0.2, 0.2, 0xffffff, 'ccSpikeHoles', 0.3, -pi / 2, 0, 'scar');
}

function peel() {
  const skin = 0xe9831f,
    pith = 0xf5ead0;
  // A helix that loosens towards the top, as a peel does when it is
  // set down still curled: about two and a half turns, springing up 9 cm.
  const turns = 2.4,
    n = 72;
  let prev = null;
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      a = t * turns * 2 * pi,
      r = 0.038 - 0.014 * t + 0.005 * Math.sin(t * 9),
      y = 0.007 + 0.085 * t * (0.7 + 0.3 * t);
    const p = [r * Math.cos(a), y, -r * Math.sin(a)];
    if (prev) {
      const dx = p[0] - prev[0],
        dy = p[1] - prev[1],
        dz = p[2] - prev[2],
        len = Math.hypot(dx, dz);
      const mid = [(p[0] + prev[0]) / 2, (p[1] + prev[1]) / 2, (p[2] + prev[2]) / 2];
      const yaw = Math.atan2(-dz, dx),
        roll = Math.atan2(dy, len);
      // The strip is narrower at both ends where the knife started and stopped.
      const wide = 0.014 * Math.min(1, t * 6, (1 - t) * 6 + 0.35);
      group(mid[0], mid[1], mid[2], yaw, () => {
        add('box', 0, 0, 0.0011, len * 1.08, wide, 0.0016, skin, 'white', 0, 0, roll, 'lit');
        add('box', 0, 0, -0.0007, len * 1.08, wide * 0.92, 0.0016, pith, 'white', 0, 0, roll, 'lit');
      });
    }
    prev = p;
  }
  // The navel end, a little puckered button, lying at the top.
  const a = turns * 2 * pi,
    r = 0.024;
  ball(r * Math.cos(a) * 1.1, 0.093, -r * Math.sin(a) * 1.1, 0.01, 0.006, 0.01, 0xd8741a, 'white', 'lit');
  // The first cut, flat on the lid where the strip began.
  ball(0.036, 0.0015, 0, 0.012, 0.003, 0.016, skin, 'white', 'lit');
}

export function zoeRug() {
  holes();
  // The piano lid top is at y 11.7585; the lamp stands at its east end.
  // It has slumped a little to one side.
  group(-7.25, 11.7585, 16.43, 0.6, () => group(0, 0.006, 0, 0, peel, 1, 0, 0.22));
}
