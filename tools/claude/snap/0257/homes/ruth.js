import { hands } from '../time.js';
import { animateParts, add, ball, box, canvas, group, line, pi, plane, pole } from '../render.js';

const cream = 0xffedcb,
  blue = 0x206089,
  dark = 0x1f2531,
  silver = 0xbfc8c2;
const ink = '#122437',
  yellow = '#ffbd23',
  paper = '#fff2ce';

// Ruth's two-colour relief print. The matching paper birds are drying over the tub.
function bird(c) {
  function cut(col, d) {
    c.fillStyle = col;
    c.fill(new Path2D(d));
  }
  cut(
    yellow,
    'M21 189 L79 143 Q140 80 170 91 C196 64 224 78 226 98 L245 105 L223 111 Q211 171 125 167 L39 205 L65 178 Z',
  );
  cut(
    ink,
    'M59 28 L145 67 Q178 83 167 119 Q149 144 97 127 L122 118 Q93 112 72 91 L106 93 Q76 80 55 54 L94 70 Z',
  );
  cut(yellow, 'M60 18 Q172 54 165 106 Q160 135 99 121 L132 114 Q79 105 67 82 L112 91 Q74 73 48 46 L99 65 Z');
  cut(ink, 'M88 44 Q152 68 154 102 Q145 76 88 44 M91 70 Q134 83 142 103 Z M103 95 L137 105 L130 105 Z');
  cut(paper, 'M195 116 Q207 109 218 115 Q206 113 198 123 Z');
  for (const [r, col] of [
    [8, paper],
    [5, ink],
    [1.5, paper],
  ]) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(208, 96, r, 0, 2 * pi);
    c.fill();
  }
}

function poster() {
  canvas('ruthNightFare', 264, 384, (c) => {
    c.fillStyle = paper;
    c.fillRect(0, 0, 264, 384);
    c.fillStyle = ink;
    c.fillRect(8, 8, 248, 368);
    c.fillStyle = paper;
    c.beginPath();
    c.arc(175, 110, 74, 0, 2 * pi);
    c.fill();
    c.fillStyle = ink;
    c.fill(new Path2D('M98 129 L200 87 L242 100 L249 181 L176 208 L121 188 Z'));
    bird(c);
    // The skyline is punched out of the lower block.
    for (let j = 0; j < 10; j++) {
      const x = 12 + j * 24,
        top = 192 + Math.round(27 * Math.sin(j * 0.44)) + (j % 3) * 8;
      c.fillStyle = j % 3 ? paper : yellow;
      c.fillRect(x, top, 22, 282 - top);
      c.fillRect(x + 4, top - 6, 14, 6);
      c.fillStyle = ink;
      for (let y = top + 4; y < 277; y += 10)
        for (let i = 0; i < 3; i++) if ((y + i) % 7) c.fillRect(x + 3 + i * 6, y, 3, 5);
    }
    c.fillStyle = yellow;
    c.fillRect(151, 159, 3, 17);
    c.fillRect(160, 159, 3, 17);
    c.fill(new Path2D('M111 187 L124 185 L137 175 H169 L182 186 L195 188 V200 H111 Z'));
    c.fillStyle = ink;
    c.fill(new Path2D('M130 185 L138 178 H150 V185 Z M154 178 H168 L176 185 H154 Z'));
    for (const x of [129, 177]) {
      c.beginPath();
      c.arc(x, 200, 6, 0, 2 * pi);
      c.fillStyle = paper;
      c.fill();
      c.lineWidth = 4;
      c.strokeStyle = ink;
      c.stroke();
    }
    c.fillStyle = yellow;
    c.textAlign = 'center';
    c.font = 'bold 58px Georgia';
    c.fillText('NIGHT FARE', 132, 333, 229);
    c.fillStyle = paper;
    c.font = 'bold 12px Georgia';
    c.fillText('A   P I C T U R E   B Y   R U T H   E L L I S O N', 132, 359, 217);
    for (let j = 1; j <= 2600; j++) {
      c.fillStyle = j % 2 ? '#fff0b533' : '#0f182529';
      c.fillRect((j * 79) % 264, (j * j * 0.859) % 384, 1.5, 1);
    }
  });
  group(4.865, 1.889, -1.98, -pi / 2, () => {
    box(0, 0, 0.021, 1.108, 1.58, 0.044, dark);
    plane(0, 0, 0.045, 1.041, 1.514, 0xffffff, 'ruthNightFare', 0, 0, 0, 'sign');
  });
}

function laundry() {
  canvas('ruthDrying', 252, 220, bird);
  // The line runs along the bath between the two end walls.
  for (const z of [-7.88, -5.757]) {
    ball(4.252, 2.057, z, 0.044, 0.044, 0.044, silver);
    line(4.252, 2.057, z, 4.252, 1.964, -6.787, 0.004, cream);
  }
  for (const k of [-1, 0, 1]) {
    const z = -6.936 + k * 0.333;
    const y = 1.964 + (0.093 * Math.abs(z + 6.787)) / (z < -6.787 ? 1.093 : 1.03);
    box(4.252, y, z, 0.028, 0.074, 0.015, 0xc28349, 'wood', 0, 0.1 * k);
    // Pivot each cutout on the tail in the clothespin.
    const a = -2.52 + 0.18 * k;
    const y0 = y + 0.1 * Math.sin(a) + 0.097 * Math.cos(a);
    const z0 = z + 0.1 * Math.cos(a) - 0.097 * Math.sin(a);
    plane(4.252, y0, z0, 0.282, 0.246, 0xffffff, 'ruthDrying', -pi / 2, 0, a);
  }
}

function lunch() {
  group(1.89, 0.947, -5.073, 0, () => {
    for (const s of [-1, 1])
      group(s * 0.175, 0, 0, 0.1 * s, () => {
        add('cushion', 0, 0.045, 0, 0.212, 0.09, 0.136, cream);
        for (const a of [-1, 1]) {
          add('pebble', a * 0.108, 0.051, 0, 0.049, 0.084, 0.129, 0xe3c496);
          box(a * 0.049, 0.045, 0, 0.005, 0.092, 0.138, 0x992526);
        }
        box(0, 0.045, 0, 0.228, 0.094, 0.004, 0x992526);
      });
    pole(0, 0.022, 0, 0.038, 0.044, blue);
    pole(0, 0.044, 0, 0.034, 0.004, 0xe2a52b);
    line(-0.015, 0.044, -0.01, 0.013, 0.103, -0.083, 0.004, silver);
  });
}

function alarm() {
  // The clock looks down the length of the bed.
  group(-1.528, 0.556, -6.907, -0.84, () => {
    const y = 0.099;
    for (const side of [-1, 1]) {
      line(0.063 * side, 0.003, 0, 0.026 * side, 0.075, 0, 0.007, silver);
      line(0.051 * side, 0.177, 0, 0.032 * side, 0.141, 0, 0.005, silver);
      add('cap', 0.048 * side, 0.179, 0, 0.068, 0.029, 0.068, silver, 'white', 0, 0, -0.51 * side);
    }
    line(0, y, -0.035, 0, y, 0.032, 0.08, blue);
    line(0, y, 0.032, 0, y, 0.036, 0.07, cream);
    for (let k = 0; k < 12; k++) {
      const a = (k * pi) / 6;
      box(Math.sin(a) * 0.059, y + Math.cos(a) * 0.059, 0.037, 0.003, 0.01, 0.002, dark, 'white', 0, 0, -a);
    }
    for (const [period, z, len, width, color] of [
      [60, 0.044, 0.054, 0.0012, 0x94332c],
      [3600, 0.041, 0.052, 0.002, dark],
      [43200, 0.039, 0.037, 0.0028, dark],
    ]) {
      animateParts(
        0,
        y,
        z,
        (m, t) => hands(m, t, period),
        () => line(0, y - 0.006, z, 0, y + len, z, width, color),
      );
    }
    ball(0, y, 0.045, 0.012, 0.012, 0.009, blue);
  });
}

export function ruth() {
  poster();
  laundry();
  lunch();
  alarm();
  // A pair of paper reservations folded over the backs of the aisle seats.
  group(3.91, 0, -2.01, 1.5 * pi - 0.117, () => {
    for (const [x, name] of [
      [-0.174, 'DOT'],
      [-0.088, 'SAL'],
    ]) {
      const key = 'ruthGuest' + name;
      canvas(key, 96, 32, (c) => {
        c.fillStyle = paper;
        c.fillRect(0, 0, 96, 32);
        c.fillStyle = ink;
        c.font = 'bold 27px Georgia';
        c.textAlign = 'center';
        c.fillText(name, 48, 26);
        c.fillRect(1, 1, 5, 30);
        c.fillRect(90, 1, 5, 30);
      });
      box(x, 0.073, 0.198, 0.042, 0.015, 0.014, cream);
      plane(x, 0.073, 0.2055, 0.041, 0.014, 0xffffff, key);
    }
  });
}
