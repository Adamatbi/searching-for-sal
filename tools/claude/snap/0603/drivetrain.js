import * as T from 'three';
import { add, box, ball, plane, ring, group, line, pi, shapes, animateParts, canvas } from './render.js';
const iron = 0x564f47,
  soot = 0x2f2926,
  oxide = 0x75452e,
  steel = 0x938b7e,
  nickel = 0xb6ac98,
  black = 0x181516;
const tau = 2 * pi;
const bolt = (x, y, z, r, c = nickel) => add('nut', x, y, z, r, 0.014, r, c, 'white', 0, z, 0, 'metal');
export function tooling() {
  const coil = [];
  for (let i = 0; i <= 54; i++) {
    const t = i / 54;
    coil.push(new T.Vector3(0.057 * Math.cos(5.25 * t * tau), t * 0.156, 0.057 * Math.sin(5.25 * t * tau)));
  }
  shapes.spring = new T.TubeGeometry(new T.CatmullRomCurve3(coil), 54, 0.0084, 6, false);
  // The folds are pressed outward and rolled over on both sides.
  const g = (shapes.baffle = new T.PlaneGeometry(0.393, 0.717, 26, 17).rotateX(pi / 2));
  const p = g.attributes.position;
  for (let j = 0; j < p.count; j++) {
    const u = p.getX(j),
      v = p.getZ(j);
    p.setY(j, 0.013 * Math.cos(113 * u) - 0.042 * (u / 0.198) ** 2 - 0.026 * (v / 0.361) ** 4);
  }
  g.computeVertexNormals();
  canvas('meshFlex', 152, 208, (c, w, h) => {
    c.fillStyle = '#4b4032';
    c.fillRect(0, 0, w, h);
    for (let i = -22; i < 25; i++) {
      for (const s of [-1, 1]) {
        for (const [weight, colour] of [
          [6, '#6e6658'],
          [2, '#c6ae82'],
        ]) {
          c.beginPath();
          c.moveTo(i * 12, 0);
          c.lineTo(i * 12 + s * 147, h);
          c.lineWidth = weight;
          c.strokeStyle = colour;
          c.stroke();
        }
      }
    }
  });
  canvas('oilNotice', 348, 97, (c) => {
    c.fillStyle = '#d2b681';
    c.fillRect(0, 0, 348, 97);
    c.fillStyle = '#452f21';
    c.font = 'bold 26px monospace';
    c.fillText('10 W 30     •   5 QT', 12, 37, 322);
    c.fillText('SERVICE   09 / 26', 12, 75, 322);
    c.strokeStyle = '#624d36';
    c.lineWidth = 3;
    c.strokeRect(4, 4, 340, 89);
  });
}
function leak(index) {
  // A drop grows over the copper washer, then free falls the last
  // seven centimetres. The growing wave is sampled on the same clock.
  const cycle = index === 0 ? 5.8 : 4.73;
  const drop = index === 0 ? 'engineOil' : 'gearOil';
  const d = index === 0 ? 0.22 : 0.295;
  group(-0.034, 0, 1.581, 0, () => {
    plane(0, 0.00045, 0, d, d, 0xffffff, 'white', 0, -pi / 2, 0, drop);
    ball(0, 0.089, 0, 0.043, 0.011, 0.04, 0x322118, 'white', 'metal');
    animateParts(
      0,
      0.084,
      0,
      (m, t) => {
        const age = t % cycle;
        const dy = 0.073 - Math.min(0.073, 4.91 * age * age);
        const s = age < 0.126 ? 1 : Math.min(1, (age - 0.126) / 3.795);
        m.makeScale(s, 0.96 * s + 0.067 * s * s, s);
        m.setPosition(0, age < 0.126 ? dy - 0.073 : -0.002 * s, 0);
      },
      () => ball(0, 0.078, 0, 0.0087, 0.014, 0.0087, 0x4a2811, 'white', 'metal'),
      4,
    );
    ball(-0.016, 0.0012, -0.007, 0.005, 0.002, 0.004, 0x543423, 'white', 'metal');
  });
}
export function mechanics(i) {
  if (i === 0 || i === 1) leak(i);
  const corrosion = i === 1 || i === 6 ? oxide : steel;
  // Gear case and axle tubes. The stepped rear cover bolts to a flange.
  for (const s of [-1, 1]) {
    line(0.12 * s, 0.192, -1.466, 0.659 * s, 0.205, -1.464, 0.047, soot, 'pole');
    for (let k = 0; k < 4; k++) {
      const x = (0.188 + 0.027 * k) * s;
      add(
        'cap',
        x,
        0.194,
        -1.466,
        0.133 - k * 0.006,
        0.025,
        0.133 - k * 0.006,
        black,
        'white',
        0,
        0,
        (-s * pi) / 2,
      );
    }
    for (const sign of [-1, 1]) {
      const x = 0.596 * s,
        z = 1.454 * sign - 0.139;
      add('pole', x, 0.136, z, 0.132, 0.032, 0.132, corrosion, 'white', 0, 0, 0, 'metal');
      add('pole', x, 0.187, z, 0.049, 0.102, 0.049, soot, 'white', 0, 0, 0, 'metal');
      add('spring', x, 0.141, z, 1, 1, 1, i === 2 ? 0x862c1e : 0x504132, 'white', 0, s, 0, 'metal');
      bolt(x, 0.117, z, 0.036);
      line(0.729 * s, 0.224, z + 0.151, x, 0.146, z, 0.024, iron, 'pole');
      line(0.439 * s, 0.168, z - 0.126, x, 0.146, z, 0.023, corrosion, 'pole');
      bolt(0.436 * s, 0.151, z - 0.126, 0.035);
      // One clipped bleed line running back from the caliper.
      line(0.696 * s, 0.191, z + 0.17, 0.665 * s, 0.151, z + 0.231, 0.006, black, 'rod');
      line(0.665 * s, 0.151, z + 0.231, 0.491 * s, 0.152, z + 0.258, 0.006, black, 'rod');
      line(0.491 * s, 0.152, z + 0.258, 0.407 * s, 0.189, z + 0.253, 0.006, steel, 'rod');
    }
  }
  ball(0.067, 0.202, -1.451, 0.346, 0.193, 0.345, soot);
  add('hub', 0.067, 0.133, -1.451, 0.271, 0.035, 0.249, corrosion, 'white', 0, 0, 0, 'metal');
  add('hub', 0.067, 0.112, -1.451, 0.238, 0.02, 0.223, iron);
  for (let j = 0; j < 9; j++) {
    const a = (tau * j) / 9;
    bolt(0.067 + 0.119 * Math.cos(a), 0.109, -1.451 + 0.109 * Math.sin(a), 0.017);
  }
  bolt(0.119, 0.093, -1.422, 0.028, corrosion);
  for (const u of [-1, 0, 1])
    box(0.034 + 0.024 * u, 0.098, -1.465, 0.011, 0.012, 0.146, steel, 'white', 0, 0, 0, 'metal');
  add('baffle', 0, 0.193, -0.048, 1, 1, 1, 0x92846e, 'white', 0, 0, 0, 'metal');
  for (const s of [-1, 1]) {
    box(0.075 * s, 0.141, -0.061, 0.011, 0.016, 0.466, steel, 'white', 0, 0, 0, 'metal');
    bolt(0.178 * s, 0.173, 0.16, 0.024);
    bolt(0.178 * s, 0.173, -0.31, 0.024);
  }
  add('hub', 0, 0.13, 0.537, 0.079, 0.195, 0.079, nickel, 'meshFlex', pi / 2, 0, 0, 'metal');
  for (const z of [0.44, 0.632])
    add('hub', 0, 0.13, z, 0.084, 0.027, 0.084, steel, 'white', pi / 2, 0, 0, 'metal');
  // A drain with a sealing washer, safety wire, and the garage's sticker.
  add('hub', -0.034, 0.093, 1.581, 0.058, 0.009, 0.058, 0x8f522e, 'white', 0, 0, 0, 'metal');
  ring(-0.034, 0.087, 1.581, 0.019, 0.0027, 0xbd793e, pi / 2, 0, 'metal');
  if (i === 1 || i === 0) {
    box(-0.252, 0.087, 1.422, 0.152, 0.006, 0.047, soot);
    plane(-0.252, 0.083, 1.422, 0.147, 0.042, 0xffffff, 'oilNotice', pi, pi / 2, 0, 'label');
  }
  // Two broad, slightly buckled rubber hangers carry the rear silencer.
  for (const v of [-1, 1]) {
    const z = -1.987 + 0.117 * v;
    add('hub', -0.345, 0.173, z, 0.56, 0.018, 0.162, corrosion, 'white', pi / 2, 0, 0, 'metal');
    bolt(-0.608, 0.146, z, 0.017);
  }
  const screw = i % 3 === 2 ? 0x5a493b : 0x8a6c4a;
  for (const side of [-1, 1]) {
    for (let j = -3; j <= 3; j++) {
      const z = 0.293 * j;
      const x = 0.775 * side;
      bolt(x, 0.199, z, 0.032, screw);
      ring(x, 0.196, z, 0.0171, 0.0019, iron, pi / 2, 0, 'metal');
    }
  }
}
