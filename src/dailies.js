// The day's papers at the newsstand: a city tabloid, a Spanish-language
// daily and a broadsheet, Thursday 29 October 2026. One ink on newsprint,
// so each page is a lettering sheet: coverage over the paper's tint.
import { lettering, rand } from './render.js';
import { set, flow, rule } from './newsprint.js';

const INK = '#fff',
  OFF = '#000';
const half = (a) => `rgba(255,255,255,${a})`;
const serif = (px, w = '') => `${w} ${px}px Georgia`.trim();
const sans = (px, w = 'bold') => `${w} ${px}px Arial`;

// A photograph in one ink: tones are coverage. Drawn from shapes, so it
// uses no randomness.
function photo(c, x, y, w, h, kind) {
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  c.fillStyle = half(0.28);
  c.fillRect(x, y, w, h);
  if (kind === 'bqe') {
    // Three decks of the cantilever, the bottom one jammed.
    for (let d = 0; d < 3; d++) {
      const top = y + 22 + d * 38;
      c.fillStyle = half(0.82);
      c.fillRect(x, top, w, 7);
      c.fillStyle = half(0.55);
      for (let p = 0; p < 7; p++) c.fillRect(x + 6 + p * 52, top + 7, 6, 31);
      c.fillStyle = half(0.9);
      for (let k = 0; k < (d === 2 ? 22 : 9 - d * 3); k++) {
        const cx = x + ((k * 47 + d * 29) % (w + 20)) - 10;
        c.fillRect(cx, top - 9, 21, 9);
        c.fillStyle = half(0.15);
        c.fillRect(cx + 4, top - 8, 9, 3);
        c.fillStyle = half(0.9);
      }
    }
    c.fillStyle = half(0.66);
    c.fillRect(x, y + h - 18, w, 18);
  } else if (kind === 'tunnel') {
    // A bored tunnel face, two men with lamps.
    c.fillStyle = half(0.82);
    c.fillRect(x, y, w, h);
    const g = c.createRadialGradient(x + w * 0.5, y + h * 0.45, 4, x + w * 0.5, y + h * 0.5, h * 0.5);
    g.addColorStop(0, half(0.02));
    g.addColorStop(0.7, half(0.3));
    g.addColorStop(1, half(0.62));
    c.fillStyle = g;
    c.beginPath();
    c.arc(x + w * 0.5, y + h * 0.52, h * 0.46, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = half(0.95);
    for (const [px, s] of [
      [0.36, 1],
      [0.6, 0.86],
    ]) {
      const bx = x + w * px,
        by = y + h * 0.88;
      c.fillRect(bx - 7 * s, by - 46 * s, 14 * s, 46 * s);
      c.beginPath();
      c.arc(bx, by - 52 * s, 7 * s, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = OFF;
    c.fillRect(x + w * 0.36 - 2, y + h * 0.88 - 61, 4, 3);
    c.fillRect(x + w * 0.6 - 2, y + h * 0.88 - 53, 4, 3);
  } else {
    // A street of dark windows and a lineman in a bucket.
    c.fillStyle = half(0.55);
    for (let b = 0; b < 5; b++) c.fillRect(x + b * 72, y + 12 + (b % 2) * 16, 66, h);
    c.fillStyle = half(0.95);
    for (let b = 0; b < 5; b++)
      for (let r = 0; r < 5; r++) for (let q = 0; q < 4; q++) c.fillRect(x + 8 + b * 72 + q * 14, y + 24 + (b % 2) * 16 + r * 22, 8, 12);
    c.fillStyle = half(0.85);
    c.fillRect(x + w * 0.62, y + 8, 5, h);
    c.fillRect(x + w * 0.62 - 30, y + 18, 66, 3);
    c.fillRect(x + w * 0.48, y + 40, 26, 22);
    c.fillRect(x + w * 0.48 + 8, y + 26, 10, 14);
  }
  c.restore();
}

const papers = [
  {
    name: 'COURIER',
    paper: '#efe3c6',
    ink: '#1e1c1c',
    paint(c, w, h) {
      set(c, 'THURSDAY, OCTOBER 29, 2026', 14, 15, 180, 12, sans(10));
      set(c, 'LATE CITY FINAL   •   $2.00', 190, 15, 180, 12, sans(10), INK, { align: 'right' });
      // Ears either side of the nameplate.
      rule(c, 14, 21, w - 28, 2);
      set(c, 'WEATHER  Clear tonight, low 48. Friday rain by noon, high 57.  P. 2', 14, 36, 78, 11, sans(9, ''));
      set(c, 'RANGERS 4, FLYERS 2  Kreider twice in the third.  BACK PAGE', 292, 36, 78, 11, sans(9, ''));
      c.fillStyle = INK;
      c.fillRect(98, 25, 188, 58);
      set(c, 'COURIER', 98, 70, 188, 0, sans(48), OFF, { align: 'center' });
      set(c, 'NEW YORK’S HOMETOWN PAPER SINCE 1919', 98, 94, 188, 0, sans(8.5), INK, { align: 'center' });
      rule(c, 14, 100, w - 28, 3);
      set(c, '3 MORE YEARS', 14, 152, w - 28, 0, sans(56), INK, { align: 'center' });
      set(c, 'OF THIS', 14, 200, w - 28, 0, sans(46), INK, { align: 'center' });
      set(
        c,
        'State says BQE cantilever work won’t be done until 2029',
        14,
        222,
        w - 28,
        15,
        serif(14, 'italic bold'),
        INK,
        { align: 'center' },
      );
      photo(c, 14, 232, w - 28, 140, 'bqe');
      set(
        c,
        'Eastbound under Brooklyn Heights, 8:10 a.m. Wednesday.   RITA TAMAYO',
        14,
        385,
        w - 28,
        12,
        serif(10.5, 'italic'),
      );
      rule(c, 14, 393, w - 28, 1);
      set(c, 'By DONNA KESSLER', 14, 408, 112, 12, sans(10));
      flow(
        c,
        [
          'Drivers who have spent two summers squeezed into one lane under Brooklyn Heights were told yesterday to expect three more.',
          'The state Transportation Dept. said rusted rebar found in the middle deck in August adds 26 months to the job. Night closures on the Queens-bound side start Nov. 9.',
          '“They told us 2027 at the last meeting,” said Ana Fiore, who runs a florist on Hicks St. “I bought a bicycle.”',
          'Continued on Page 4',
        ],
        [
          [14, 422, 562],
          [134, 408, 562],
        ],
        112,
        12.6,
        serif(11.5),
        INK,
      );
      rule(c, 254, 400, 1, 162);
      set(c, 'NEWARK TALKS FAIL', 262, 413, 108, 0, sans(12));
      flow(
        c,
        [
          'Sanitation drivers walked out at 2 a.m. Pickups, nine days behind, won’t resume before Monday. Page 7',
          ['INSIDE', sans(10), 13, INK, 2],
          'Horoscopes 38  •  Puzzles 39  •  Racing 58  •  Classified 44  •  TV 41',
        ],
        [[262, 430, 490]],
        108,
        12.2,
        serif(11),
        INK,
      );
      c.strokeStyle = INK;
      c.lineWidth = 1.5;
      c.strokeRect(262, 496, 108, 70);
      set(c, 'STORM WINDOWS', 262, 512, 108, 0, sans(11), INK, { align: 'center' });
      set(c, 'Jacoby & Sons, Astoria. Installed before Thanksgiving. (718) 555-0133', 266, 526, 100, 10, sans(8.5, ''), INK, {
        align: 'center',
      });
    },
  },
  {
    name: 'LA VOZ',
    paper: '#ece2cc',
    ink: '#1d2230',
    paint(c, w, h) {
      set(c, 'La Voz', 14, 66, w - 28, 0, serif(60, 'bold italic'), INK, { align: 'center' });
      set(c, 'DE NUEVA YORK', 14, 84, w - 28, 0, sans(12), INK, { align: 'center' });
      rule(c, 14, 92, w - 28, 2);
      set(c, 'JUEVES 29 DE OCTUBRE DE 2026      •      AÑO 41, N.º 290      •      $1.00', 14, 104, w - 28, 0, sans(9), INK, {
        align: 'center',
      });
      rule(c, 14, 110, w - 28, 1);
      set(c, 'CLIMA  Despejado esta noche, mín. 9 °C (48 °F). Viernes: lluvia, máx. 14 °C.', 14, 24, 96, 11, sans(9, ''));
      set(c, 'BÉISBOL INVERNAL  Gigantes 5, Leones 3. Pág. 30', 280, 24, 90, 11, sans(9, ''));
      set(c, 'PONCE, NUEVE DÍAS', 14, 152, w - 28, 0, serif(40, 'bold'), INK, { align: 'center' });
      set(c, 'SIN LUZ', 14, 192, w - 28, 0, serif(40, 'bold'), INK, { align: 'center' });
      set(
        c,
        'Familias del Bronx y de Washington Heights mandan plantas eléctricas por avión',
        30,
        212,
        w - 60,
        14,
        serif(13, 'italic'),
        INK,
        { align: 'center' },
      );
      photo(c, 14, 236, 230, 140, 'street');
      set(c, 'Calle Isabel, Ponce, el martes.   M. QUIÑONES', 14, 389, 230, 12, serif(10.5, 'italic'));
      flow(
        c,
        [
          ['Por CARMEN ROSADO', sans(10), 13, INK, 1],
          'PONCE — El incendio de la subestación de Santa Isabel dejó sin servicio a 41,000 clientes el 20 de octubre. LUMA promete restablecerlo el sábado.',
          'En la calle 181, la agencia Pimentel Express despachó ayer 63 cajas con plantas y linternas. “Mi prima tiene insulina en la nevera”, dijo Nilda Ortiz, de la Avenida St. Nicholas.',
          'Sigue en la página 3',
          ['DISTRITO 6', sans(11), 14, INK, 2],
          'Llegaron 1,200 alumnos nuevos desde septiembre. Las escuelas de Washington Heights piden 40 maestros bilingües.',
          ['BREVES', sans(10), 13, INK, 2],
          'Feria de empleo en Hostos, sábado 10 a. m.  •  Misa de difuntos, Guadalupe, calle 14, lunes 7 p. m.',
        ],
        [
          [252, 238, 404],
          [14, 412, 566],
          [146, 412, 566],
        ],
        112,
        12.6,
        serif(11.5),
        INK,
      );
      rule(c, 138, 404, 1, 158);
      rule(c, 262, 404, 1, 158);
      c.strokeStyle = INK;
      c.lineWidth = 1.5;
      c.strokeRect(270, 412, 100, 150);
      set(c, 'ENVÍOS', 270, 436, 100, 0, sans(18), INK, { align: 'center' });
      set(c, 'A PUERTO RICO Y REPÚBLICA DOMINICANA', 276, 452, 88, 11, sans(9), INK, { align: 'center' });
      set(c, 'Cajas desde $65  •  Plantas eléctricas, consúltenos', 276, 490, 88, 11, serif(10), INK, { align: 'center' });
      set(c, 'PIMENTEL EXPRESS  Calle 181 y St. Nicholas  (212) 555-0186', 276, 525, 88, 11, sans(8.5), INK, { align: 'center' });
    },
  },
  {
    name: 'LEDGER',
    paper: '#efe6d2',
    ink: '#201f22',
    paint(c, w, h) {
      set(c, 'The New York Ledger', 14, 58, w - 28, 0, 'bold 37px "Times New Roman", Georgia', INK, { align: 'center' });
      set(c, '“All the city, every day”', 14, 18, 100, 11, serif(9, 'italic'));
      set(c, 'LATE EDITION', 270, 18, 100, 0, sans(10), INK, { align: 'right' });
      rule(c, 14, 68, w - 28, 1);
      set(c, 'VOL. CLXXV . . . No. 60,418      THURSDAY, OCTOBER 29, 2026      $3.50', 14, 80, w - 28, 0, sans(8.5), INK, {
        align: 'center',
      });
      rule(c, 14, 85, w - 28, 2);
      set(c, 'Weather: Clear tonight, low 48. Rain by midday tomorrow, high 57. Sunset 5:53 p.m. High water at the Battery 7:41 p.m.', 14, 99, w - 28, 11, serif(9.5, 'italic'));
      rule(c, 14, 116, w - 28, 1);
      // Lead story across two columns, photo above.
      set(c, 'Sandhogs Hole Through on', 14, 140, 236, 0, 'bold 21px "Times New Roman", Georgia');
      set(c, 'Last Leg of Water Tunnel 3', 14, 163, 236, 0, 'bold 21px "Times New Roman", Georgia');
      set(c, 'Fifty-six years after the first shaft, Brooklyn and Queens are joined 600 feet down', 14, 182, 236, 14, serif(12.5, 'italic'));
      photo(c, 14, 206, 236, 118, 'tunnel');
      set(c, 'Local 147 men at the breakthrough, Tuesday.   POOL', 14, 336, 236, 12, serif(10, 'italic'));
      flow(
        c,
        [
          ['By SAMUEL OYELARAN', sans(9.5), 12, INK, 1],
          'A tunnel-boring machine broke through a wall of Fordham gneiss under Red Hook at 11:40 a.m. Tuesday, connecting the last section of City Water Tunnel No. 3, begun in 1970.',
          'When the leg is lined and pressure-tested, in 2028 by the city’s estimate, the Department of Environmental Protection can for the first time shut Tunnel No. 1, which has carried Manhattan’s water since 1917, and inspect it.',
          'Twenty-four men have died building the tunnel. Their names are on a plaque at the Hillview shaft.',
          'Continued on Page A22',
        ],
        [
          [14, 352, 562],
          [134, 352, 562],
        ],
        112,
        12.4,
        serif(11.3),
        INK,
      );
      rule(c, 129, 346, 1, 216);
      rule(c, 256, 122, 1, 440);
      flow(
        c,
        [
          ['Newark Strike Goes to a Ninth Day', 'bold 14px "Times New Roman", Georgia', 15, INK, 3],
          'NEWARK — Talks between the city and its sanitation drivers broke off early Thursday over overtime rules. Page A19.',
          ['Fewer Tankers, Same Oil', 'bold 14px "Times New Roman", Georgia', 15, INK, 3],
          'Shipping through the Kill Van Kull fell 9 percent in the third quarter; Bayonne terminals report full tanks. Business, B1.',
          ['INSIDE', sans(9.5), 12, INK, 1],
          'Obituaries B11  •  Crossword C8  •  Arts C1  •  Weather A24',
          ['Correction', sans(9.5), 12, INK, 1],
          'A chart Wednesday reversed the bus speeds for the M14 and the M15. The M14 is faster.',
        ],
        [[262, 136, 462]],
        108,
        12.2,
        serif(11),
        INK,
      );
      c.strokeStyle = INK;
      c.lineWidth = 1.5;
      c.strokeRect(262, 470, 108, 96);
      set(c, 'PRATT BROS.', 262, 490, 108, 0, 'bold 16px "Times New Roman", Georgia', INK, { align: 'center' });
      set(c, 'MOVERS  •  STORAGE', 262, 504, 108, 0, sans(9), INK, { align: 'center' });
      set(c, 'Pianos, libraries and clocks, by men who have done it before.', 268, 520, 96, 11, serif(9.5, 'italic'), INK, {
        align: 'center',
      });
      set(c, 'Since 1911   •   (212) 555-0172', 262, 556, 108, 0, sans(8.5), INK, { align: 'center' });
    },
  },
];

// The rand() calls the old pages made, kept so everything built after
// them stays where it was: a skyline on two of them, ruled bars on all
// three, and newsprint grain.
export function dailies() {
  papers.forEach((p, i) =>
    lettering('edition' + i, 384, 576, p.paper, p.ink, (c, w, h) => {
      c.fillStyle = c.strokeStyle = INK;
      p.paint(c, w, h);
      for (let k = 0; k < (i === 1 ? 60 : 338); k++) rand();
      for (let k = 0; k < 7400; k++) {
        c.fillStyle = k % 2 ? 'rgba(0,0,0,.26)' : 'rgba(255,255,255,.18)';
        c.fillRect(rand(0, w), rand(0, h), rand(0.7, 2.2), rand(0.5, 3.2));
      }
    }),
  );
}
