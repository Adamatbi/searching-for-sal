import {
  box,
  add,
  solid,
  wall,
  plane,
  pole,
  ball,
  line,
  ring,
  group,
  pi,
  canvas,
  lettering,
  animateParts,
} from './render.js';
import { brass, cream, iron, label, glow } from './block.js';
import { plans, frontPost } from './geography.js';
import { eased } from './edges.js';
const gilt = 0xc6924c,
  frost = 0xfeeddb,
  ebony = 0x211d19,
  chrome = 0xc9cdc7,
  zinc = 0x657472,
  copper = 0x477764,
  coral = 0xdb4531,
  red = 0xa12520,
  milk = 0xf7e7c7;
const finish = [0x213f4b, 0x2b584f, 0x173d2e, 0xa02b20, 0x27453a, 0x191923, 0x3a312b, 0x4b3928];
const metals = [0xa88d57, copper, chrome, chrome, brass, chrome, 0xb17b42, 0xae7839];

// Fragments of the previous lease. Make the lettering out of small, uneven
// tesserae with grout visible *through* the letters when close to the floor.
function threshold(id, x) {
  const map = 'step' + id;
  const [title, field, ink] = [
    ['O’SHEA  DRY  GOODS', '#e6dbba', '#242823'],
    ['RUGGIERO  •  PANE  •  1921', '#cbd4b2', '#274f43'],
    ['H M    1 9 5 8', '#302e29', '#daa859'],
    ['F. FERRARA  ·  BARBER  1899', '#e3d5c3', '#25231e'],
    ['A. SCHULTE   TOBACCO', '#385446', '#f6e1b7'],
    ['THE  NIGHT  OWL   •   1933', '#19181f', '#d79f58'],
    ['DRUGS    ✦    SODA', '#dac9a5', '#743d27'],
    ['J. AUERBACH  •  WATCHES  •  DIAMONDS', '#201d19', '#e5b864'],
  ][id];
  canvas(
    map,
    1200,
    384,
    (c, w, h) => {
      let seed = id + 737;
      function r() {
        return (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
      }
      c.fillStyle = field;
      c.fillRect(0, 0, w, h);
      c.strokeStyle = c.fillStyle = ink;
      c.lineWidth = 13;
      c.strokeRect(29, 29, w - 58, h - 58);
      c.lineWidth = 4;
      c.strokeRect(54, 54, w - 108, h - 108);
      const l = id === 2 || id === 5;
      if (l)
        for (const s of [-1, 1]) {
          c.save();
          c.translate(w / 2, s > 0 ? 75 : h - 75);
          c.scale(1, s);
          c.beginPath();
          for (let i = -8; i <= 8; i++) {
            c.moveTo(0, 0);
            c.lineTo(i * 56, -32 + Math.sqrt(64 - i * i) * 11);
          }
          c.stroke();
          c.restore();
        }
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font =
        '900 ' +
        (title.length > 25 ? 90 : 116) +
        'px ' +
        (id === 2 || id === 4 || id === 7 ? 'Georgia' : 'Arial');
      c.fillText(title, w / 2, 199, w - 181);
      if (id === 2) {
        for (let j = 0; j < 18900; j++) {
          c.fillStyle = ['#b1aaaa55', '#af896b55', '#4740338a', '#e7d5a555', '#1b231c77'][j % 5];
          c.fillRect(r() * w, r() * h, 2 + r() * 5, 2 + r() * 6);
        }
        // An impact peeled the 1958 terrazzo away from the 1871 tile.
        c.save();
        c.beginPath();
        c.moveTo(0, 237);
        for (let i = 0; i <= 21; i++) c.lineTo(i * 17, 221 + i * 4 + r() * 37);
        c.lineTo(339, 304);
        c.lineTo(366, 345);
        c.lineTo(483, 384);
        c.lineTo(0, 384);
        c.closePath();
        c.lineWidth = 14;
        c.strokeStyle = '#1c1717';
        c.stroke();
        c.clip();
        c.fillStyle = '#bbaa83';
        c.fillRect(0, 200, 490, 185);
        c.fillStyle = '#4e3722';
        c.font = 'bold 32px Georgia';
        c.fillText('H. LUTZ · GROCER', 166, 332, 301);
        c.fillStyle = '#5146328a';
        for (let j = 0; j < 52; j++) {
          c.fillRect(0, 211 + j * 9, 488, 1);
          c.fillRect(j * 9, 211, 1, 178);
        }
        c.restore();
      } else {
        const hex = [0, 1, 4, 6].includes(id);
        c.strokeStyle = '#70665690';
        c.lineWidth = 1.28;
        for (let i = 0; i < 116; i++)
          for (let j = 0; j < 31; j++) {
            const x = hex ? i * 10.5 : i * 13.04,
              y = hex ? (j + (i % 2) * 0.5) * 12.12 : j * 12.8;
            c.beginPath();
            if (hex)
              for (let k = 0; k < 6; k++)
                c.lineTo(x + 7 * Math.cos((k * pi) / 3), y + 7 * Math.sin((k * pi) / 3));
            else c.rect(x, y, 13.04, 12.8);
            c.closePath();
            c.fillStyle = r() < 0.002 ? '#796f5e' : r() < 0.56 ? '#ffeecc1c' : '#21180714';
            c.fill();
            c.stroke();
          }
      }
      for (let i = 0; i < 550; i++) {
        c.fillStyle = '#2926233d';
        c.fillRect(r() * w, r() * h, r() * 9, r() * 3);
      }
      // Scuffed arcs describe the swing of the old door.
      for (let i = 0; i < 39; i++) {
        c.lineWidth = r() * 4;
        c.strokeStyle = i % 2 ? '#251e191c' : '#ead9b218';
        c.beginPath();
        c.arc(1091, 33, 350 + r() * 573, 2.5 + r() * 0.29, 3.13);
        c.stroke();
      }
    },
    false,
    177000,
  );
  const z = [-0.012, 0.18, 0.242, 0.198, -0.04, 0.072, 0.052, 0.015][id];
  plane(x, 0.0034, z, 1.532, 0.492, 0xffffff, map, 0, -pi / 2);
  for (const s of [-1, 1]) box(x + 0.778 * s, 0.002, z, 0.027, 0.006, 0.503, metals[id]);
}
function letters(id, text, x, y, z, w, h, color, font = 'Georgia', mode = 'sign', weight = 700, spacing = 0) {
  const key = 'front-' + id;
  const width = 1152,
    height = Math.min(700, Math.ceil((width * h) / w));
  lettering(
    key,
    width,
    height,
    null,
    color,
    (c, W, H) => {
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = weight + ' ' + H * 1.056 + 'px ' + font;
      if (spacing) c.letterSpacing = spacing * H + 'px';
      c.fillText(text, W * 0.5, H * 0.536, W * 0.986);
    },
    w * h > 2 ? 165000 : 82000,
  );
  plane(x, y, z, w, h, 0xffffff, key, 0, 0, 0, mode);
}
function rosette(x, y, z, metal) {
  for (let k = 0; k < 9; k++) {
    const a = (k * 2 * pi) / 9;
    add(
      'ball',
      x + 0.073 * Math.sin(a),
      y + 0.073 * Math.cos(a),
      z,
      0.044,
      0.122,
      0.066,
      metal,
      'white',
      0,
      0,
      -a,
    );
  }
  ball(x, y, z + 0.046, 0.078, 0.078, 0.061, metal);
}
function pier(id, s) {
  const col = finish[id],
    x = 4.733 * s;
  if (id === 0) {
    const u = s < 0 ? -3.398 : 4.681;
    box(u, 1.634, 0.16, 0.309, 3.274, 0.358, col);
    for (let i = -2; i <= 2; i++) pole(u + i * 0.044, 1.806, 0.342, 0.016, 2.23, 0x355663);
    for (const y of [0.086, 0.487, 0.583, 2.97, 3.067, 3.35]) box(u, y, 0.18, 0.404, 0.064, 0.439, col);
    box(u, 3.194, 0.249, 0.424, 0.232, 0.251, col);
    rosette(u, 3.192, 0.391, metals[id]);
    box(u, 0.334, 0.383, 0.306, 0.157, 0.041, 0x564832);
    plane(
      u,
      0.335,
      0.407,
      0.282,
      0.146,
      cream,
      label('foundry', 'J.B. & W.W. CORNELL|IRON WORKS|N.Y.', null, '#ddd3bc', 'Georgia', 1.94),
      0,
      0,
      0,
      'sign',
    );
  } else if (id === 1) {
    for (let k = -2; k <= 2; k++) box(x + k * 0.078, 1.823, 0.305, 0.032, 2.418, 0.047, copper);
    box(x, 2.952, 0.313, 0.449, 0.434, 0.104, col);
    for (let k = 0; k < 4; k++) box(x, 2.954, 0.383, 0.197, 0.197, 0.047, brass, 'white', 0, 0, (k * pi) / 4);
  } else if (id === 3) {
    for (let j = 0; j < 26; j++)
      for (let k = -1; k <= 1; k++)
        box(
          x + k * 0.147,
          0.063 + j * 0.129,
          0.357,
          0.143,
          0.125,
          0.032,
          [3, 4, 20].includes(j) ? 0x99372a : 0xf7eace,
        );
  } else if (id === 4) {
    const u = s * 4.388;
    pole(u, 1.838, 0.226, 0.094, 2.885, col);
    for (const h of [0.186, 0.57, 2.821, 2.883, 3.11]) pole(u, h, 0.226, 0.144, 0.091, 0x1f332c);
    add('cap', u, 3.049, 0.226, 0.229, 0.264, 0.224, col, 'white', pi);
    pole(u, 0.309, 0.226, 0.157, 0.464, col);
    pole(u, 3.168, 0.225, 0.176, 0.021, brass);
  } else if (id === 5) {
    for (let k = 0; k < 7; k++)
      box(x, 0.256 + 0.505 * k, 0.37, 0.491, 0.499, 0.077, k % 2 ? 0x1d1821 : 0x201e26);
    for (let j = -2; j <= 2; j++) box(x + 0.087 * j, 1.83, 0.417, 0.021, 3.389, 0.027, j ? chrome : 0xe7b95c);
  } else if (id === 6) {
    box(x, 1.788, 0.331, 0.505, 3.606, 0.106, 0xd7b78b, 'tapestry');
    if (s === 1) {
      pole(4.281, 1.69, 0.251, 0.198, 3.377, 0xdabe92);
      for (let h of [0.132, 0.367, 3.008, 3.169, 3.315]) pole(4.281, h, 0.252, 0.257, 0.103, 0xe0c69f);
      solid(4.264, 1.65, 0.261, 0.452, 3.305, 0.455);
    }
  } else if (id === 7) {
    for (let k = -1; k <= 1; k++) {
      pole(x + k * 0.128, 1.817, 0.334, 0.039, 2.944, 0x604427);
      pole(x + k * 0.128, 2.847, 0.338, 0.051, 0.119, metals[id]);
      pole(x + k * 0.128, 0.483, 0.338, 0.052, 0.163, metals[id]);
    }
    rosette(x, 3.047, 0.373, gilt);
  }
}
function prism(id, x, w) {
  // A row of saw-tooth vault lights cast before the shop had electric light.
  const n = Math.max(1, Math.round(w / 0.141)),
    u = w / n;
  box(x, 2.903, 0.032, w, 0.66, 0.082, 0x4c473c);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < 4; j++) {
      const a = x - w * 0.5 + u * (i + 0.5);
      const b = 2.68 + j * 0.151;
      const tone = [0xd1d2b4, 0x8ea292, 0xdeb890, 0xaba0b2, 0xe5dcbe, 0x91ac9d, 0x8c777e, 0xe4d2aa][
        (i * 11 + j * 3 + Math.floor(a * 66)) & 7
      ];
      box(a, b, 0.089, u - 0.008, 0.144, 0.039, tone);
      box(a, b, 0.111, u * 0.541, 0.087, 0.021, tone, 'white', 0, 0, pi * 0.25);
      box(a, b - 0.063, 0.109, u - 0.009, 0.009, 0.012, 0xfde5b5);
    }
}
function bay(id, a, b, side) {
  const x = (a + b) * 0.5,
    w = b - a,
    c = finish[id],
    metal = metals[id];
  const base = [0.567, 0.462, 0.748, 0.741, 0.464, 0.68, 0.542, 0.669][id];
  const top = [2.684, 2.57, 2.47, 2.649, 2.779, 2.791, 2.944, 2.71][id];
  const lift = id === 3 && side === 1;
  const shoulder = id === 7 ? 0.328 : id === 6 ? 0.37 : 0;
  const jamb = side > 0 ? a : b;
  const outer = x + side * 0.5 * shoulder;
  wall(x, base * 0.5, 0, w, base, 0.225, c);
  solid(x, (base + 3.32) * 0.5, 0, w, 3.32 - base, 0.102);
  box(x, base, 0.033, w, 0.072, 0.328, metal);
  if (lift) {
    // The sash is lifted for slices. The order ledge turns in to meet it.
    box(x, base + 0.045, 0.046, w, 0.087, 0.568, chrome);
    box(x, 1.934, 0.021, w, 0.079, 0.166, c);
    box(x, 2.021, 0.052, w, 0.033, 0.163, metal);
  }
  const h = lift ? 1.931 : base;
  plane(outer, (h + 3.31) * 0.5, 0, w - shoulder, 3.31 - h, 0xffffff, 'white', 0, 0, 0, 'frontage');
  if (shoulder) {
    let px = jamb,
      pz = -shoulder;
    const steps = id === 7 ? 8 : 1;
    for (let i = 1; i <= steps; i++) {
      const u = (i / steps) * pi * 0.5;
      const X = jamb + side * shoulder * (1 - Math.cos(u)),
        Z = shoulder * (Math.sin(u) - 1);
      const angle = -Math.atan2((Z - pz) * side, (X - px) * side);
      plane(
        (px + X) / 2,
        (base + 3.31) * 0.5,
        (pz + Z) * 0.5,
        Math.hypot(X - px, Z - pz) + 0.002,
        3.31 - base,
        0xffffff,
        'white',
        angle,
        0,
        0,
        'frontage',
      );
      for (const y of [base, top, 3.238]) line(px, y, pz, X, y, Z, 0.023, metal);
      px = X;
      pz = Z;
    }
    box(jamb + (side * shoulder) / 2, base * 0.5, -shoulder * 0.5, shoulder, base, shoulder, metal);
  }
  const cuts = id === 3 || id === 7 ? [0, 1] : id === 0 || id === 4 ? [0, 1 / 3, 2 / 3, 1] : [0, 0.5, 1];
  for (const f of cuts) {
    const u = outer + (w - shoulder) * (f - 0.5);
    box(u, (base + 3.31) * 0.5, 0, id === 7 ? 0.036 : 0.083, 3.31 - base, 0.154, c);
    box(u, (base + 3.313) * 0.5, 0.087, 0.024, 3.31 - base, 0.026, metal);
    if (id === 4 || id === 6) box(u, top, 0.116, 0.113, 0.092, 0.056, metal);
  }
  for (const y of [top, 3.224]) box(outer, y, 0.026, w - shoulder, 0.098, 0.149, c);
  if (id === 1) prism(id, x, w);
  if (id === 4) for (let i = -4; i <= 4; i++) box(x + (i * w) / 9, 3.018, 0.038, 0.023, 0.397, 0.077, c);
  if (id === 5) for (let j = -1; j <= 1; j++) box(x, 2.997 + j * 0.079, 0.092, w, 0.011, 0.022, metal);
  if (id === 7) {
    for (let i = -4; i <= 4; i++) {
      box(x + (i * w) / 9, 2.967, 0.076, 0.023, 0.47, 0.053, metal);
      box(x + (i * w) / 9, 2.967, 0.096, 0.138, 0.138, 0.027, metal, 'white', 0, 0, pi * 0.25);
    }
  }
  for (let s of [-1, 1]) box(x, base * (0.5 + s * 0.339), 0.136, w, 0.026, 0.054, metal);
  if (id === 3) {
    const count = Math.round(w / 0.172);
    for (let i = 0; i < count; i++)
      for (let j = 0; j < 4; j++)
        box(
          a + ((i + 0.5) * w) / count,
          0.099 + 0.17 * j,
          0.15,
          w / count - 0.006,
          0.161,
          0.029,
          j === 3 ? frost : red,
        );
  } else if (id === 5) {
    for (let k = 0; k < 6; k++)
      box(x + ((k - 2.5) * w) / 6, base * 0.5, 0.13, w / 6 - 0.009, base - 0.17, 0.087, 0x2f292e);
  } else if (id === 1) {
    for (let i = 0; i < 9; i++)
      box(
        a + ((i + 0.5) * w) / 9,
        base * 0.5,
        0.139,
        w / 9 - 0.009,
        0.329,
        0.038,
        i % 5 ? 0x4c7a66 : 0x526f66,
      );
  } else {
    for (let i = 0; i < 3; i++) {
      const u = a + ((i + 0.5) * w) / 3;
      box(u, base * 0.5, 0.123, w / 3 - 0.059, base - 0.173, 0.048, metal);
      box(u, base * 0.5, 0.146, w / 3 - 0.103, base - 0.217, 0.038, c);
      if (id === 0) rosette(u, 0.286, 0.179, metal);
    }
  }
}

function entrance(id, x) {
  const c = finish[id],
    metal = metals[id];
  const setBack = [0.23, 0.061, 0, 0.03, 0.246, 0.134, 0.37, 0.328][id];
  const width = 0.875;
  const y = [2.361, 2.41, 2.4, 2.516, 2.341, 2.572, 2.627, 2.464][id];
  for (let k of [-1, 1]) {
    const u = x + width * k;
    wall(u, 1.653, -setBack / 2, 0.137, 3.328, setBack + 0.218, c);
    box(u, 1.693, 0.11, 0.113, 3.311, 0.023, metal);
    if (setBack > 0.2) {
      box(u, 1.799, -setBack, 0.181, 2.956, 0.103, metal);
      for (const h of [0.219, 0.733, 2.061, 2.279])
        box(u, h, -setBack * 0.5, 0.172, 0.041, setBack + 0.15, c);
    }
  }
  // The owner has propped open the narrow glazed leaf against one jamb.
  if (id === 0 || id === 4 || id === 5 || id === 6 || id === 7) {
    const s = id === 0 || id === 4 ? 1 : -1;
    const a = pi * 0.5 * s;
    group(x + 0.749 * s, 0, -setBack + 0.423, a, () => {
      const h = y - 0.041;
      for (let i of [-1, 1]) box(i * 0.395, h / 2, 0, 0.096, h, 0.063, c);
      box(0, 0.287, 0, 0.811, 0.524, 0.062, c);
      box(0, h - 0.057, 0, 0.811, 0.103, 0.063, c);
      box(0, 0.918, 0, 0.813, 0.112, 0.073, c);
      box(0, 0.139, -0.036, 0.755, 0.206, 0.018, metal);
      box(0, 0.139, 0.036, 0.755, 0.206, 0.018, metal);
      for (let k of [-1, 1]) {
        line(-0.311 * s, 0.84, k * 0.041, -0.311 * s, 0.84, k * 0.108, 0.016, metal);
        line(-0.311 * s, 0.84, k * 0.108, -0.311 * s, 1.112, k * 0.108, 0.016, metal);
        line(-0.311 * s, 1.112, k * 0.041, -0.311 * s, 1.112, k * 0.108, 0.016, metal);
      }
      solid(0, h / 2, 0, 0.897, h, 0.133);
      plane(0, (h + 0.451) * 0.5, 0, 0.736, h - 0.612, 0xffffff, 'white', 0, 0, 0, 'vitrine');
    });
  }
  wall(x, (y + 3.352) / 2, -setBack, 1.672, 3.352 - y, 0.219, c);
  box(x, y + 0.044, 0.055 - setBack / 2, 1.839, 0.084, setBack + 0.235, metal);
  if (id === 1) prism(id, x, 1.554);
  const a = id === 5 ? 2.873 : id === 6 ? 2.956 : y + 0.195;
  box(x, a, 0.114, 1.133, 0.287, 0.061, c);
  for (let i of [-1, 1]) box(x, a + i * 0.136, 0.151, 1.14, 0.009, 0.017, metal);
  letters(
    'street' + id,
    '' + (44 + id),
    x,
    a,
    0.154,
    0.614,
    0.204,
    '#ecd8b0',
    id === 5 ? 'Arial' : 'Georgia',
    'sign',
    600,
    0.15,
  );
  if (setBack > 0.164)
    for (let s of [-1, 1]) {
      box(x + s * 0.818, 2.908, -setBack * 0.5, 0.132, 0.807, setBack + 0.196, c);
      box(x + s * 0.483, a, 0.031, 0.045, 0.066, 0.218, metal);
    }
  box(x, (3.271 + y) * 0.5, 0.014, 1.793, 3.271 - y, 0.109, c);
}
function valance(x, y, z, w, h, c, lined = true) {
  const n = Math.ceil(w / 0.221);
  for (let i = 0; i < n; i++) {
    const u = x + w * ((i + 0.5) / n - 0.5);
    const color = lined && i % 2 ? frost : c;
    box(u, y, z, w / n + 0.001, h, 0.027, color);
    add('pole', u, y - h / 2, z, (0.996 * w) / n, 0.027, 0.135, color, 'white', pi * 0.5);
    box(u, y - 0.029 - h / 4, z + 0.016, w / n, 0.01, 0.012, lined ? c : cream);
  }
}
// The stamped owl has two independent circuits. A slightly sticky relay
// on the right eye misses the start of each blink.
function owl(x, y, z) {
  const mint = 0x78dcbf;
  add('pole', x, y, z, 1.379, 0.197, 1.379, 0x171521, 'white', pi * 0.5);
  for (let s of [-1, 1]) {
    group(x, y, z, s < 0 ? pi : 0, () => {
      ring(0, 0, 0.112, 0.632, 0.017, gilt);
      ring(0, 0, 0.121, 0.575, 0.019, 0xe1933a);
      for (let n of [-1, 1]) {
        const u = n * 0.231;
        ring(u, 0.062, 0.154, 0.202, 0.026, mint);
        add('pole', u, 0.062, 0.152, 0.339, 0.036, 0.339, 0x342035, 'white', pi * 0.5);
        animateParts(
          u,
          0.062,
          0.19,
          (m, t) => {
            const q = (t + (n < 0 ? 0.037 : 0)) % 5.293;
            m.makeScale(1, Math.min(1, Math.abs(q - 0.194) * 8 + 0.031), 1);
          },
          () => {
            ball(u, 0.062, 0.189, 0.169, 0.181, 0.033, 0xffb633, 'white', 'glow');
            ball(u + 0.019, 0.058, 0.207, 0.069, 0.116, 0.015, 0x241916);
          },
        );
        line(u - n * 0.17, 0.208, 0.168, n * 0.367, 0.423, 0.168, 0.023, 0xe8a641);
        line(n * 0.367, 0.423, 0.168, n * 0.337, 0.237, 0.168, 0.023, 0xe8a641);
        line(n * 0.374, -0.1, 0.165, 0, -0.378, 0.165, 0.015, mint);
        line(n * 0.07, -0.074, 0.159, 0, -0.175, 0.159, 0.023, 0xfcaa3f);
        for (let j = 0; j < 3; j++)
          line(
            n * (0.271 - j * 0.055),
            -0.178 - 0.047 * j,
            0.167,
            n * (0.222 - j * 0.051),
            -0.261 - 0.048 * j,
            0.167,
            0.011,
            0xf5bb65,
          );
      }
    });
  }
}
function blade(id, x, y, z, w, h) {
  for (let delta of [-1, 1]) {
    const v = y + delta * (h * 0.38);
    box(x, v, 0.284, 0.263, 0.235, 0.177, iron);
    line(x, v, 0.165, x, v, z + w * 0.392, 0.028, ebony);
    line(x, v + 0.154, 0.145, x, v, z - w * 0.357, 0.016, ebony);
  }
  group(x, y, z, pi / 2, () => {
    if (id === 5) {
      owl(0, 0, 0);
      return;
    }
    eased(
      0,
      0,
      0,
      w,
      h,
      0.142,
      id === 2 ? 0x265245 : id === 6 ? 0x14322f : ebony,
      0,
      0,
      0,
      'lit',
      'white',
      0.255,
    );
    const market = id === 2,
      metal = market ? 0xffd799 : gilt;
    for (let s of [-1, 1])
      group(0, 0, 0, s < 0 ? pi : 0, () => {
        for (let n of [-1, 1]) {
          box(
            n * (w * 0.5 - 0.058),
            0,
            0.083,
            0.024,
            h - 0.131,
            0.027,
            metal,
            'white',
            0,
            0,
            0,
            market ? 'glow' : 'lit',
          );
          box(
            0,
            n * (h * 0.5 - 0.058),
            0.081,
            w - 0.123,
            0.024,
            0.027,
            metal,
            'white',
            0,
            0,
            0,
            market ? 'glow' : 'lit',
          );
        }
        if (market) {
          for (const [i, l] of [...'MARKET'].entries()) {
            const Y = (2.5 - i) * 0.437;
            const sign = label('neon' + l, l, null, '#ffe2ae', 'Arial', 0.97);
            plane(0, Y, 0.098, 0.571, 0.53, 0xffffff, sign, 0, 0, 0, i === 2 ? 'relay' : 'neon');
            line(-0.229, Y, 0.077, -0.231, Y, 0.109, 0.011, iron);
          }
        } else if (id === 6) {
          for (let k = 0; k < 2; k++)
            for (let n of [-1, 1]) {
              box(n * 0.224, 0.214 + k * 0.061, 0.098, 0.442, 0.032, 0.021, brass, 'white', 0, 0, n * 0.19);
              box(n * 0.448, 0.268 + k * 0.05, 0.098, 0.042, 0.047, 0.027, brass);
            }
          plane(
            0,
            -0.164,
            0.081,
            w - 0.16,
            0.42,
            0xffffff,
            label('hanging', 'LENOX|B O O K S', null, '#f7dfaf', 'Georgia', 2.32),
            0,
            0,
            0,
            'sign',
          );
        } else {
          add('pole', 0, 0, 0.079, w * 0.844, 0.031, w * 0.844, ebony, 'white', pi * 0.5);
          for (const r of [0.44, 0.416, 0.362, 0.27]) ring(0, 0, 0.096, r, 0.005, 0x77736a);
          add('pole', 0, 0, 0.092, 0.482, 0.026, 0.482, 0xc54122, 'white', pi * 0.5);
          plane(
            0,
            0,
            0.111,
            0.36,
            0.331,
            0xffffff,
            label('sideB', 'B', null, cream, 'Georgia', 1),
            0,
            0,
            0,
            'sign',
          );
        }
      });
  });
}

function fascia(id) {
  const c = finish[id];
  // Each sign has an actual back, return and mount. The old shop mouldings
  // peep out behind the newer leaseholder's paint and sheet metal.
  const x = plans[id].street * -0.541;
  const w = plans[id].street ? 7.774 : 9.095;
  box(x, 3.632, 0.247, w, 0.731, 0.109, c);
  switch (id) {
    case 0: {
      for (const y of [3.241, 3.361, 3.838, 3.909]) box(x, y, 0.316, w + 0.036, 0.052, 0.134, c);
      for (let i = 0; i < 10; i++) {
        const X = x + (i / 9 - 0.5) * 7.229;
        box(X, 3.684, 0.348, 0.176, 0.094, 0.043, 0x455951);
        if (i === 0 || i === 9) rosette(X, 3.572, 0.369, gilt);
      }
      const blue = 0x284a7a;
      box(x, 3.49, 0.874, w - 0.08, 0.039, 1.398, blue, 'white', 0, 0.242);
      box(x, 3.075, 1.542, w - 0.054, 0.499, 0.041, blue);
      for (let s of [-1, 1]) {
        line(x + 3.79 * s, 3.371, 0.206, x + 3.79 * s, 3.038, 1.505, 0.019, iron);
        box(x, 3.075 + s * 0.231, 1.561, w - 0.054, 0.019, 0.013, 0x99aec4);
      }
      letters(
        'record',
        'SIDE B RECORDS',
        x,
        3.072,
        1.575,
        6.692,
        0.504,
        '#ffeccc',
        'Arial',
        'sign',
        900,
        0.12,
      );
      blade(id, 4.273, 3.966, 1.17, 1.227, 1.212);
      break;
    }
    case 1: {
      for (let h of [3.25, 3.842, 3.967]) box(x, h, 0.344, w + 0.084, 0.077, 0.219, c);
      box(x, 3.56, 0.311, w - 0.223, 0.483, 0.138, 0xefd5a0);
      letters(
        'toys',
        'TINY  TOWN',
        x - 0.628,
        3.561,
        0.391,
        4.662,
        0.506,
        '#9b3b2e',
        'Georgia',
        'sign',
        900,
        0.12,
      );
      letters(
        'smalltoys',
        'Toys',
        x + 2.461,
        3.571,
        0.394,
        1.291,
        0.513,
        '#196259',
        'Georgia',
        'sign',
        'italic 700',
      );
      for (let s of [-1, 1]) {
        ball(x + 3.432 * s, 3.562, 0.397, 0.173, 0.171, 0.046, copper);
        ring(x + 3.432 * s, 3.562, 0.404, 0.122, 0.022, gilt);
      }
      break;
    }
    case 2: {
      // Enamel pan sign was retrofitted to the older jamb. The sliding
      // grocer's shade remains further out to protect the fruit.
      blade(id, -4.208, 5.139, 1.194, 0.829, 2.918);
      for (let k = 0; k < 4; k++) box(0.623 + 1.464 * k, 0.424, 0.104, 1.034, 0.371, 0.025, milk);
      break;
    }
    case 3: {
      box(0, 3.568, 0.331, 8.853, 0.911, 0.117, 0xe6d6ad);
      for (let i = -24; i <= 24; i++) box(0.179 * i, 3.587, 0.392, 0.011, 0.842, 0.009, 0xb6ab84);
      for (let k = 0; k < 2; k++) {
        const d = k ? 0.416 : 0.402,
          t = k ? '#b02b1b' : '#6a3b2c';
        letters(
          'pizza' + k,
          'Luca’s',
          -2.593,
          3.567 + k * 0.021,
          d,
          2.961,
          0.804,
          t,
          'Georgia',
          'sign',
          'italic 700',
        );
        letters(
          'pizzer' + k,
          'P I Z Z A',
          1.808,
          3.589 + k * 0.022,
          d,
          4.625,
          0.757,
          t,
          'Arial',
          'sign',
          900,
          0.125,
        );
      }
      for (const s of [-1, 1]) box(0, 3.57 + s * 0.413, 0.413, 8.899, 0.046, 0.076, red);
      for (let i = -19; i <= 19; i++)
        box(i * 0.219, 2.997, 0.711, 0.2195, 0.057, 1.23, i % 2 ? frost : coral, 'white', 0, 0.221);
      valance(0, 2.735, 1.304, 8.541, 0.235, red);
      for (const x of [-4.04, -0.739, 1.251, 4.065]) line(x, 2.562, 0.021, x, 2.819, 1.288, 0.021, iron);
      letters(
        'pizzagold',
        'L U C A ’ S    •    E S T.  1 9 6 7',
        -2.536,
        1.831,
        0.055,
        2.913,
        0.257,
        '#fdd184',
      );
      box(3.578, 2.208, 0.137, 1.625, 0.406, 0.086, 0x2f231f);
      letters('slice', 'P I Z Z A', 3.578, 2.208, 0.185, 1.443, 0.308, '#ff5731', 'Arial', 'neon');
      break;
    }
    case 4: {
      for (const y of [3.251, 3.898, 3.987]) box(0, y, 0.327, 9.113, 0.059, 0.23, 0x19352d);
      for (let k = 0; k < 28; k++) box((k - 13.5) * 0.311, 3.836, 0.361, 0.124, 0.109, 0.114, 0x3e4c39);
      letters(
        'coffee',
        'Village Coffee Co.',
        0,
        3.573,
        0.356,
        6.413,
        0.564,
        '#efdfac',
        'Georgia',
        'sign',
        'italic 700',
        0.053,
      );
      for (let s of [-1, 1]) {
        const u = s < 0 ? -2.495 : 2.704;
        const w = s < 0 ? 3.839 : 3.381;
        const canopy = 0x7f3123;
        for (let i = 0; i < 9; i++) {
          let a = i * 0.116;
          box(
            u,
            2.364 + 0.854 * Math.cos(a),
            0.244 + 1.069 * Math.sin(a),
            w,
            0.051,
            0.135,
            i % 3 ? canopy : 0x893724,
            'white',
            0,
            0.995 * a,
          );
        }
        valance(u, 2.682, 1.116, w, 0.256, canopy, false);
        for (let j of [-1, 1])
          line(u + j * (w / 2 - 0.024), 2.621, 0.049, u + j * (w / 2 - 0.024), 2.705, 1.072, 0.024, gilt);
        for (let k = -4; k <= 4; k++) {
          const x = u + k * w * 0.114,
            h = 2.41 + 0.016 * k * k;
          line(x, 2.728, 1.014, x, h, 1.014, 0.007, ebony);
          ball(x, h, 1.014, 0.076, 0.127, 0.076, 0xffca75, 'white', 'glow');
          glow(x, h, 1.021, 0.351);
        }
      }

      break;
    }
    case 5: {
      for (let j = 0; j < 3; j++)
        for (let s of [-1, 1])
          box(x, 3.578 + s * (0.274 + 0.046 * j), 0.356, w, 0.019, 0.045, j === 1 ? gilt : chrome);
      letters(
        'owl',
        'T H E   N I G H T   O W L',
        x + 0.26,
        3.574,
        0.328,
        w - 1.315,
        0.539,
        '#fcb75d',
        'Arial',
        'neon',
        400,
        0.09,
      );
      blade(id, -3.964, 3.676, 1.247, 1.383, 1.4);
      for (let s of [-1, 1]) box(0.08 + 1.123 * s, 2.449, 0.221, 0.052, 1.838, 0.071, gilt);
      break;
    }
    case 6: {
      box(-4.003, 3.637, 0.344, 1.148, 0.687, 0.204, 0xe3bc8e);
      letters('perry', 'THE PERRY', -4.001, 3.612, 0.452, 0.986, 0.199, '#47392c');
      box(x, 3.56, 0.312, w, 0.622, 0.091, 0x13382c);
      letters('books', 'L E N O X   B O O K S', x, 3.563, 0.363, w - 0.743, 0.529, '#efd3a5');
      for (let s of [-1, 1]) box(x, 3.579 + 0.342 * s, 0.334, w, 0.091, 0.196, 0x846542);
      blade(id, 4.124, 3.513, 1.392, 1.363, 1.044);
      break;
    }
    case 7: {
      for (let j of [-1, 1]) {
        box(0, 3.627 + j * 0.302, 0.331, 9.074, 0.073, 0.131, gilt);
        box(0, 3.623 + j * 0.242, 0.329, 9.071, 0.013, 0.046, gilt);
        rosette(j * 4.157, 3.639, 0.346, gilt);
      }
      letters(
        'brass',
        'BRASS  &  BELL',
        0,
        3.612,
        0.323,
        4.622,
        0.535,
        '#f4cf84',
        'Georgia',
        'sign',
        400,
        0.148,
      );
      // The repairer changes this card twice a year.
      box(1.839, 1.377, 0.044, 0.866, 0.494, 0.019, gilt);
      plane(
        1.839,
        1.377,
        0.057,
        0.841,
        0.469,
        0xffffff,
        label(
          'dst',
          'CLOCKS GO BACK|SUNDAY   2 AM|We’ll set yours free',
          '#edd2a2',
          '#391e11',
          'Georgia',
          1.78,
        ),
        0,
        0,
        0,
        'sign',
      );
      for (const s of [-1, 1])
        line(1.839 + 0.309 * s, 1.61, 0.037, 1.839 + 0.312 * s, 2.697, 0.058, 0.004, gilt);
      break;
    }
  }
}
export function shopfront(id, door) {
  const c = finish[id];
  if (id !== 2) {
    const street = plans[id].street;
    bay(id, street < 0 ? -frontPost : -4.5, door - 0.875, -1);
    bay(id, door + 0.875, street > 0 ? frontPost : 4.5, 1);
    entrance(id, door);
    for (let s of [-1, 1]) pier(id, s);
    box(0, 3.597, -0.432, 9.317, 0.548, 0.065, c);
  }
  threshold(id, door);
  fascia(id);
}
