// The problem Manny is holding and the board by his feet use the same
// position. The missing b1 knight is a cap from his game on the pier.
import {
  pi,
  add,
  group,
  plane,
  animateParts,
  box,
  pole,
  ring,
  ball,
  line,
  lettering,
  canvas,
  point,
  solid,
  solids,
  eye,
} from './render.js';
import { eased } from './edges.js';
import { ledge } from './perches.js';
import { profiledSurface } from './contact.js';
import { steam } from './block.js';
import { touch } from './touch.js';
import { mannyCalm } from './duet-manny.js';
const cream = 0xffdfac,
  black = 0x312625,
  sage = 0x355348,
  brass = 0xb28b48;
const { cos, sin } = Math;
const file = 0.044,
  surface = 0.0052;
function token() {
  const ochre = 0xd5a338;
  pole(0, 0.004, 0, 0.014, 0.008, ochre, 'white', 'alloy');
  for (let j = 0; j < 21; j++) {
    const a = (j * 2 * pi) / 21;
    box(
      0.0146 * sin(a),
      0.0034,
      0.0146 * cos(a),
      0.003,
      0.0067,
      0.0018,
      brass,
      'white',
      a,
      -0.322,
      0,
      'alloy',
    );
  }
  canvas('ginger', 177, 177, (c, w, h) => {
    c.fillStyle = '#284832';
    c.beginPath();
    c.arc(88, 88, 88, 0, pi * 2);
    c.fill();
    c.fillStyle = '#edc45d';
    c.textAlign = 'center';
    c.font = 'bold 45px Georgia';
    c.fillText('♘', 88, 57);
    c.font = 'italic bold 42px Georgia';
    c.fillText('Ginger', 88, 101, 161);
    c.font = 'bold 25px Georgia';
    c.fillText('A L E', 88, 140);
  });
  plane(0, 0.0081, 0, 0.0276, 0.0276, 0xffffff, 'ginger', -0.29, -pi / 2, 0, 'sign');
}
export function chessman(kind, c) {
  pole(0, 0.003, 0, 0.015, 0.006, c);
  add('cap', 0, 0.008, 0, 0.029, 0.007, 0.029, c);
  const h = kind === 'pawn' ? 0.023 : kind === 'rook' ? 0.032 : 0.042;
  add('cap', 0, h / 2 + 0.003, 0, 0.0196, h - 0.006, 0.0196, c);
  pole(0, h, 0, 0.011, 0.004, c);
  ring(0, h - 0.002, 0, 0.011, 0.0013, c, pi / 2);
  if (kind === 'pawn') ball(0, h + 0.009, 0, 0.019, 0.019, 0.019, c);
  else if (kind === 'rook') {
    pole(0, h + 0.005, 0, 0.0138, 0.009, c);
    for (let j = 0; j < 6; j++) {
      const a = (pi * j) / 3;
      box(0.011 * sin(a), h + 0.012, 0.011 * cos(a), 0.006, 0.006, 0.0054, c, 'white', a);
    }
  } else {
    ball(0, h + 0.011, 0, 0.023, 0.025, 0.023, c);
    ring(0, h + 0.016, 0, 0.011, 0.001, c, pi / 2);
    box(0, h + 0.027, 0, 0.003, 0.014, 0.004, c);
    box(0, h + 0.027, 0, 0.013, 0.004, 0.004, c);
  }
}
function board() {
  // A travelling set opens flat on two canvas hinges.
  const d = 0.392;
  ledge(point(0, 0, 0), point(1, 0, 0), d, d, surface);
  profiledSurface(() => {
    for (let s of [-1, 1]) {
      box(0, 0.0024, s * 0.0984, d, 0.0048, 0.1955, 0x7d4a29);
      box(s * 0.143, 0.0031, 0, 0.039, 0.004, 0.009, brass);
    }
    lettering('pierGrid', 664, 664, '#d7b688', '#362824', (c) => {
      c.fillStyle = '#fff';
      c.fillRect(0, 0, 664, 664);
      c.fillStyle = '#111';
      c.fillRect(26, 26, 612, 612);
      c.lineWidth = 3;
      c.strokeStyle = 'white';
      c.strokeRect(19, 19, 626, 626);
      c.textAlign = 'center';
      c.font = 'bold 14px Arial';
      for (let j = 0; j < 8; j++) {
        const y = 69.5 + 75 * j;
        c.fillStyle = '#000';
        c.fillText('ABCDEFGH'[j], y, 661);
        c.fillText(String(8 - j), 9, y + 6);
        c.fillStyle = '#c9c9c9';
        for (let i = 0; i < 8; i++) if ((i + j) % 2) c.fillRect(32 + i * 75, 32 + j * 75, 75, 75);
      }
      c.fillStyle = '#242424';
      c.fillRect(10, 329, 644, 5);
    });
    plane(0, surface, 0, d - 0.002, d - 0.002, 0xffffff, 'pierGrid', 0, -pi / 2, 0, 'label');
  });
  let moving = false,
    mate = false,
    pick = false,
    start = 0;
  const sq = (i) => file * (i - 3.5);
  for (const [i, j, k] of [
    [6, 0, 'king'],
    [5, 1, 'pawn'],
    [6, 1, 'pawn'],
    [7, 1, 'pawn'],
    [6, 7, 'king'],
    [1, 7, 'knight'],
  ]) {
    group(sq(i), surface, sq(j), 0, () => {
      if (k === 'knight') token();
      else chessman(k, j === 7 ? cream : black);
    });
  }
  // Offer one press to choose a white piece, a second to name the square.
  const u = sq(4),
    v = sq(6),
    dist = 6 * file;
  solid(u, surface + 0.023, v, 0.027, 0.046, 0.027);
  const collider = solids.at(-1),
    rest = collider.clone();
  const goal = rest.clone().translate(point(0, 0, -dist).sub(point(0, 0, 0)));
  const ready = () => !moving && !mate;
  touch(
    sq(1),
    surface + 0.006,
    sq(7),
    0.024,
    2.37,
    'Move knight',
    (a, tell) => {
      pick = false;
      mannyCalm();
      tell('“Knight goes in an L, genius,” Manny snarls without looking up. “Can’t get there in one.”', 3450);
    },
    ready,
  );
  touch(
    sq(6),
    surface + 0.043,
    sq(7),
    0.029,
    2.37,
    'Move king',
    (a, tell) => {
      pick = false;
      mannyCalm();
      tell('“Your king’s fine. FINE. Look for a line to mine,” Manny mutters.', 2800);
    },
    ready,
  );
  touch(
    u,
    surface + 0.026,
    v,
    0.034,
    2.37,
    'Move rook',
    (a, tell) => {
      pick = !pick;
      mannyCalm();
      tell(pick ? 'Pick a square for the rook.' : 'Rook back on e2.', 2600);
    },
    ready,
  );
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 8; j++) {
      if ((i !== 4 && j !== 6) || (i === 4 && j === 6)) continue;
      const target = 'abcdefgh'[i] + (8 - j);
      touch(
        sq(i),
        surface + 0.003,
        sq(j),
        0.023,
        2.37,
        'Rook to ' + target,
        (a, tell) => {
          if (target !== 'e8') {
            mannyCalm();
            tell('“' + target + '? Then I get another move,” Manny mutters. “Stupid.”', 2150);
            return;
          }
          if (eye.position.y < 0.112 && Math.abs(eye.position.x - goal.getCenter(point(0, 0, 0)).x) < 0.026) {
            tell('Step out of the rook’s way.', 1950);
            return;
          }
          moving = true;
          start = performance.now();
          pick = false;
          mannyCalm();
          tell('“Mate.” Manny stops rocking. “Took Sal two tries. We played down on Pier 46… before.”', 5750);
        },
        () => pick,
      );
    }
  animateParts(
    u,
    surface,
    v,
    (m) => {
      const f = mate ? 1 : moving ? Math.min(1, (performance.now() - start) / 531) : 0;
      const k = f * f * (3 - 2 * f),
        y = 0.015 * sin(pi * k) + (pick ? 0.006 : 0);
      m.makeTranslation(0, y, -dist * k);
      collider.min.lerpVectors(rest.min, goal.min, k).y += y;
      collider.max.lerpVectors(rest.max, goal.max, k).y += y;
      if (f === 1) {
        moving = false;
        mate = true;
      }
    },
    () => group(u, surface, v, 0, () => chessman('rook', cream)),
    6,
  );
  touch(
    u,
    surface + 0.026,
    sq(0),
    0.039,
    2.37,
    'Reset puzzle',
    () => {
      mate = pick = moving = false;
    },
    () => mate,
  );
}
function coffee() {
  const white = 0xf9efd4;
  add('cap', 0, 0.059, 0, 0.082, 0.116, 0.082, white, 'white', pi);
  add('cap', 0, 0.055, 0, 0.078, 0.063, 0.078, sage, 'white', pi);
  ring(0, 0.115, 0, 0.041, 0.0025, white, pi / 2);
  pole(0, 0.114, 0, 0.0395, 0.001, 0x442214);
  ring(0, 0.115, 0, 0.036, 0.0008, 0xbf7933, pi / 2);
  lettering('houseCup', 208, 192, '#efe3bd', '#20332a', (c) => {
    c.font = 'bold 58px Georgia';
    c.fillText('Village', 10, 67, 187);
    c.fillText('Coffee', 10, 125, 188);
    c.font = 'italic 31px Georgia';
    c.fillText('on the house', 11, 166, 185);
  });
  plane(0, 0.055, 0.0366, 0.051, 0.048, 0xffffff, 'houseCup', 0, -0.195, 0, 'label');
  steam.push([point(0, 0.115, 0), 0.077]);
  solid(0, 0.058, 0, 0.062, 0.115, 0.062);
}
export function pierMatch() {
  group(0.573, 0, 0.554, 0, board);
  group(0.288, 0, 0.679, -0.182, coffee);
  group(-0.52, 0, 0.36, -0.28, () => {
    eased(0, 0.013, 0, 0.163, 0.026, 0.219, 0x203248);
    box(0.002, 0.013, 0, 0.158, 0.022, 0.217, 0xf2e1bf);
    lettering('openings', 256, 336, '#303339', '#d9ba70', (c) => {
      c.font = 'bold 51px Georgia';
      c.fillText('Winning', 20, 83, 216);
      c.fillText('Endings', 20, 139, 216);
      c.fillRect(20, 160, 216, 2);
      c.font = '156px Georgia';
      c.fillText('♕', 45, 303);
    });
    plane(0, 0.0262, 0, 0.157, 0.213, 0xffffff, 'openings', 0, -pi / 2, 0, 'label');
    lettering('flatshare', 361, 282, '#fff4c9', '#303854', (c) => {
      c.font = 'bold 39px Arial';
      c.fillText('ROOM TO LET', 16, 67, 309);
      c.font = '31px Arial';
      c.fillText('Charles St.  •  Call 5–7', 13, 121, 332);
      c.fillText('212 555 0141', 17, 171);
    });
    plane(0.104, 0.016, -0.017, 0.152, 0.112, 0xffffff, 'flatshare', -pi / 2, -pi / 2, 0, 'label');
    line(0.132, 0.016, -0.077, 0.132, 0.017, 0.016, 0.0008, 0xad8d58);
  });
}
