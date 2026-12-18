// The West Side bulletin continues in city time while you're away. Only
// repaint the tube when someone can see it, at the cadence of a field camera.
import {
  group,
  plane,
  canvas,
  image,
  box,
  add,
  ball,
  line,
  pole,
  ring,
  wall,
  textures,
  pi,
} from '../render.js';
import { eased } from '../edges.js';
import { timeOfDay } from '../time.js';
import { variation } from '../street-trees.js';
import { ellipse, framed, paperOnWall } from '../printshop.js';
import { pencil, jot, cup } from './post.js';
const wood = 0x714127,
  burl = 0x9b5a37,
  metal = 0xbcb7a6,
  dark = 0x27262b;
const copy = [
  ['NEW YORK  /  THE WEST SIDE', 'WATER MAIN REPAIRS AT PERRY', 'Hudson Street detour through Friday'],
  ['CULTURE  /  ON LOCATION', 'NIGHT FARE FILMS DOWNTOWN', 'A real New York cab in the final shot'],
  ['THE VILLAGE  /  PRECINCT 6', 'GOLD WATCH STILL MISSING', 'Family hopes for return of 1922 heirloom'],
  ['THE WEST SIDE  /  LOCAL', 'METER RUNNING, DRIVER MISSING?', 'Neighbors on the lookout for cabbie Sal'],
];
const ticker =
  '     HUDSON ST   •   Crews repair water main at Perry    /    6TH PRECINCT   •   Engraved gold repeater last seen October 14 at Brass & Bell    /    TRANSIT   •   No plans to reopen old Perry St platform    /    ON LOCATION   •   Night Fare wraps tonight    /    WEATHER   •   58° and clear after showers   ·   Good conditions for viewing Saturn    /    COMMUNITY   •   Piano and cello at 48 Hudson, Saturday at six    /    ';
let tube,
  frame = -1;
const box2 = (x, y, w, h, c) => {
  tube.fillStyle = c;
  tube.fillRect(x, y, w, h);
};
function text(t, x, y, h, w, c = '#fff7ec', font = 'Arial') {
  tube.font = 'bold ' + h + 'px ' + font;
  tube.fillStyle = c;
  tube.fillText(t, x, y, w);
}
function card(j, t) {
  const c = tube;
  c.save();
  c.beginPath();
  c.rect(321, 58, 282, 178);
  c.clip();
  box2(321, 58, 282, 178, '#153558');
  c.translate(321, 58);
  if (!j) {
    c.translate(132, 99);
    c.rotate(-0.26);
    for (let i = -4; i < 4; i++) {
      box2(78 * i - 29, -210, 65, 421, '#375e78');
      box2(-250, i * 57 - 12, 500, 8, '#143350');
    }
    box2(-43, -207, 13, 440, '#f9cb50');
    box2(-220, -15, 439, 10, '#f8d269');
    ellipse(c, -36, -10, 19 + Math.sin(t * 4) * 7, 19 + Math.sin(t * 4) * 7, '#e848447b');
    ellipse(c, -36, -10, 9, 9, '#f74931');
    text('PERRY ST', 4, -21, 17, 95);
    c.rotate(-pi / 2);
    text('HUDSON ST', -83, -47, 15, 101);
  } else if (j === 1) {
    const w = image.neighbours?.width * 0.25;
    if (w) c.drawImage(image.neighbours, 0, w, w, w, 0, -43, 282, 282);
    box2(0, 0, 282, 178, '#1c305886');
    c.translate(55, 45);
    c.rotate(-0.1);
    box2(0, 0, 165, 111, '#242129');
    for (let j = 0; j < 2; j++) {
      c.save();
      c.translate(0, 9 - j * 18);
      c.rotate(j * (-0.08 - 0.081 * Math.sin(t * 4)));
      box2(0, -10, 165, 17, '#19181d');
      c.transform(1, 0, 0.69, 1, 0, 0);
      for (let k = 0; k < 6; k++) box2(10 + k * 26, -9, 12, 15, '#fff6d7');
      c.restore();
    }
    text('NIGHT FARE', 12, 52, 24, 142);
    box2(12, 61, 142, 2, '#ffeccb');
    text('37B   /   TAKE 6', 12, 91, 18, 138);
  } else if (j === 2) {
    for (let k = 0; k < 11; k++) box2(k * 32, 0, 15, 178, '#ffffff08');
    ellipse(c, 141, 32, 15, 18, '#e5ca84');
    ellipse(c, 141, 32, 10, 13, '#132946');
    ellipse(c, 141, 102, 63, 63, '#ebb86a');
    ellipse(c, 141, 102, 56, 56, '#6b4428');
    ellipse(c, 141, 102, 54, 54, '#f8e9ca');
    c.save();
    c.translate(141, 102);
    for (let k = 0; k < 60; k++) {
      box2(-1, -50, k % 5 ? 1 : 3, k % 5 ? 4 : 10, '#362c36');
      c.rotate(pi / 30);
    }
    c.rotate(-1.08);
    box2(-2, -33, 4, 37, '#2a2924');
    c.rotate(2.02);
    box2(-1, -46, 3, 49, '#151218');
    c.restore();
  } else {
    box2(0, 0, 282, 178, '#ece1ca');
    if (image.sal) c.drawImage(image.sal, 57, 0, 220, 202, 32, -9, 214, 194);
    box2(174, 140, 108, 37, '#ffcf3c');
    text('8G47', 185, 170, 34, 81, '#20232a');
  }
  c.restore();
}
// Studio camera. The host leans in, checks the script and looks back up
// as the producer changes the graphic. Mouth and eyelids follow separately.
function anchor(t, u) {
  const c = tube,
    skin = '#ac6043',
    warm = '#ce8359';
  const down = Math.max(0, 1 - Math.pow((u - 6.99) / 1.011, 2));
  c.save();
  c.translate(155 + 4 * Math.sin(t * 0.96), 163 + down * 7);
  const path = (d, col) => {
    c.fillStyle = col;
    c.fill(new Path2D(d));
  };
  path('M-134 135 L-118 48 Q-113 25 -38 14 L37 14 Q110 24 116 53 L132 135 Z', '#151a36');
  path('M-39 18 L38 18 L15 121 L-8 115 Z', '#e6dea8');
  path('M-99 28 L-38 11 L-3 123 L-75 65 L-56 52 Z M96 28 L38 11 L9 123 L64 62 L51 52 Z', '#283865');
  box2(-22, -14, 47, 41, skin);
  c.save();
  c.rotate(-0.056 + 0.054 * down + 0.032 * Math.sin(t * 2));
  ellipse(c, -3, -66, 63, 73, '#201723');
  ellipse(c, 2, -51, 47, 66, skin);
  ellipse(c, 11, -53, 39, 61, warm);
  ellipse(c, 17, -68, 24, 35, '#ffc69343');
  for (let d of [-1, 1]) {
    ellipse(c, d * 48, -48, 6, 13, skin);
    ellipse(c, d * 48, -34, 4, 6, '#ffe6a2');
    let x = d * 19 + 4,
      y = -57 + down * 4;
    ellipse(c, x, y - 8, 14, 2.7, '#3a2424', d * 0.12);
    c.strokeStyle = '#4b3337';
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(x, y + 1, 16, 12, 0, 0, pi * 2);
    c.stroke();
    if (t % 3.64 > 0.13) {
      ellipse(c, x, y, 8, 4, '#f0dfc7');
      ellipse(c, x + 2, y + down * 3, 4, 4, '#351a17');
      ellipse(c, x + 1, y - 2, 1.4, 1.4, 'white');
    } else ellipse(c, x, y, 8, 1, '#342523');
  }
  path('M-47 -48 L-50 -103 L34 -118 Q13 -96 -28 -87 Z', '#241b24');
  path('M2 -61 L11 -38 L0 -36 Z', '#834235');
  let talk = down > 0.1 ? 0 : Math.abs(Math.sin(t * 13) * Math.sin(t * 8.5));
  ellipse(c, 5, -18, 15, 3 + talk * 7, '#822c35');
  if (talk > 0.4) ellipse(c, 5, -19, 11, talk * 4, '#f6ddd2');
  c.restore();
  c.rotate(0.081 * Math.sin(3 * t));
  box2(-51, 96 - 21 * down, 119, 62, '#c6c7bf');
  ellipse(c, -51, 119 - 11 * down, 25, 11, skin);
  ellipse(c, 73, 119, 26, 12, warm);
  c.restore();
}
function transmission(t) {
  const c = tube,
    u = t % 8,
    story = Math.floor(t / 8) % copy.length;
  const [district, title, sub] = copy[story];
  const bg = c.createLinearGradient(0, 0, 0, 350);
  bg.addColorStop(0, '#253567');
  bg.addColorStop(0.54, '#db8454');
  bg.addColorStop(0.79, '#4d5085');
  bg.addColorStop(1, '#0c2545');
  box2(0, 0, 640, 480, bg);
  const r = variation(669);
  for (let x = -32; x < 655; x += 23) {
    let y = r(93, 221);
    box2(x, y, 24, 292, '#253666');
    for (let k = 0; k < 8; k++) box2(x + 4, y + r(6, 62), 13, 2, '#fcdda7a2');
  }
  for (let x of [21, 264, 617]) box2(x, 0, 9, 320, '#322537');
  box2(312, 49, 299, 196, '#93bedf');
  card(story, t);
  anchor(t, u);
  box2(0, 283, 640, 32, '#753731');
  box2(0, 283, 640, 5, '#d6bbb1');
  box2(0, 0, 640, 39, '#142957');
  text('HUDSON   /   EVENING NEWS', 21, 29, 25, 483);
  const hh = Math.floor((t + timeOfDay) / 3600) % 12 || 12,
    mm = Math.floor((t + timeOfDay) / 60) % 60;
  text(hh + ':' + String(mm).padStart(2, '0') + '  PM', 491, 29, 23, 131);
  box2(0, 294, 375, 39, '#a42829');
  text(district, 22, 321, 21, 319);
  box2(0, 333, 640, 102, '#f3f3e6');
  box2(0, 435, 640, 45, '#a8252d');
  text(title, 20 + Math.max(0, 1 - u * 4) * -373, 377, 42, 511, '#0d2148');
  text(sub, 20, 414, 24, 496, '#173453');
  box2(547, 326, 74, 92, '#143a88');
  text('1', 563, 402, 87, 51);
  c.font = 'bold 22px Arial';
  const span = c.measureText(ticker).width;
  for (let x = -(t * 76) % span; x < 640; x += span) text(ticker, x, 465, 22, span + 1);
  if (u < 0.231) box2(u * 3140, 0, 83, 480, '#f7e8d7ba');
  for (let i = 0; i < 480; i += 3) box2(0, i, 640, 0.83, '#1c214534');
  textures.hudson1.needsUpdate = true;
}
export function bulletin(t, p) {
  const next = Math.floor(t * 18);
  if (tube && frame !== next && Math.abs(p.y - 11.53) < 2.214 && (p.x - 17) ** 2 + (p.z - 11.34) ** 2 < 164) {
    frame = next;
    transmission(next / 18);
  }
}
export function tv() {
  canvas(
    'hudson1',
    640,
    480,
    (c) => {
      tube = c;
    },
    false,
    307200,
    true,
  );
  transmission(0.5);
  group(-0.924, 0, -1.741, pi / 2, () => {
    // Low rosewood cabinet with a short pile of actual tapes.
    wall(0, 0.366, 0, 1.433, 0.475, 0.486, wood, 'wood');
    wall(0, 0.619, 0, 1.481, 0.049, 0.543, burl, 'wood');
    for (let s of [-1, 1]) {
      for (let b of [-1, 1]) pole(0.626 * s, 0.081, b * 0.195, 0.029, 0.161, wood);
      for (let i = 0; i < 10; i++)
        box((0.074 + 0.059 * i) * s, 0.36, 0.247, 0.033, 0.421, 0.014, burl, 'wood');
      box(0.052 * s, 0.36, 0.264, 0.022, 0.147, 0.03, metal);
    }
    const y = 0.956;
    eased(0, y, -0.011, 0.832, 0.59, 0.456, wood, 0, 0, 0, 'lit', 'wood');
    eased(0, y, 0.208, 0.816, 0.577, 0.033, metal);
    eased(0, y, 0.226, 0.793, 0.559, 0.013, dark);
    eased(-0.085, y, 0.239, 0.603, 0.501, 0.042, 0x414144);
    plane(-0.085, y, 0.261, 0.564, 0.423, 0xffffff, 'hudson1', 0, 0, 0, 'display');
    for (let j of [0, 1]) {
      const x = 0.306,
        h = 1.152 - j * 0.149;
      line(x, h, 0.235, x, h, 0.251, 0.071, metal);
      line(x, h, 0.251, x, h, 0.28, 0.059, dark);
      box(x, h, 0.282, 0.013, 0.107, 0.014, metal, 'white', 0, 0, 0.45 - j * 1.16);
      for (let k = 0; k < 14; k++)
        box(
          x + Math.sin(k * 0.449) * 0.064,
          h + Math.cos(k * 0.449) * 0.064,
          0.252,
          0.003,
          0.008,
          0.002,
          dark,
          'white',
          0,
          0,
          -k * 0.449,
        );
    }
    for (let k = 0; k < 16; k++) box(0.306, 0.718 + 0.011 * k, 0.235, 0.136, 0.004, 0.005, metal);
    ball(0.271, 0.922, 0.236, 0.012, 0.012, 0.009, 0xff571f, 'white', 'glow');
    paperOnWall('park-tuner', 'NORTH STAR', 0.304, 0.687, 0.235, 0.122, 0.024, '#272832', '#ecce9b', 'Arial');
    for (let s of [-1, 1]) {
      const h = 1.841 + s * 0.123;
      line(0, 1.278, -0.104, s * 0.493, h, -0.175, 0.005, metal);
      ball(s * 0.493, h, -0.175, 0.015, 0.016, 0.015, dark);
    }
    ball(0, 1.244, -0.104, 0.141, 0.091, 0.11, dark);
    for (let i = 0; i < 4; i++) {
      const x = -0.57 + 0.008 * i,
        y = 0.665 + i * 0.044;
      box(x, y, 0.017, 0.215, 0.043, 0.142, dark, 'white', i * 0.048);
      paperOnWall(
        'vhs' + i,
        ['PARKS   •   1991', 'TAP CLASS', 'WEDDING', 'FIRST STEPS'][i],
        x,
        y,
        0.09,
        0.178,
        0.027,
        '#f2dfbf',
        '#272b39',
        'Courier',
        i * 0.048,
      );
    }
    framed(12, 0.57, 0.775, 0.022, 0.261, -0.25);
  });
}
export function parkTea() {
  group(2.177, 0.47, -3.536, pi, () => {
    eased(0.25, 0.012, 0, 0.571, 0.018, 0.375, 0x682823);
    for (let s of [-1, 1]) {
      box(0.25, 0.029, s * 0.18, 0.562, 0.02, 0.008, 0x251c19);
      box(0.25 + s * 0.277, 0.029, 0, 0.008, 0.02, 0.36, 0x251c19);
    }
    for (let i = 0; i < 6; i++) {
      const x = 0.083 + (i % 3) * 0.165,
        z = i > 2 ? 0.081 : -0.08;
      if (i === 5) {
        ring(x, 0.0216, z, 0.046, 0.0015, 0xc79661, pi / 2);
        continue;
      }
      pole(x, 0.025, z, 0.071, 0.009, 0xf3d9b3, 'white', 'porcelain');
      ring(x, 0.03, z, 0.068, 0.0017, 0xd5b258, pi / 2, 0, 'metal');
      group(x, 0.03, z, -0.32 + i * 0.14, () => cup(0, 0, 0, 0xf5eacf), 0.79);
      ring(x, 0.109, z, 0.036, 0.00135, 0xd9af58, pi / 2, 0, 'metal');
    }
    jot(
      'sujeonggwa',
      -0.223,
      0.001,
      0.02,
      0.225,
      0.115,
      'card',
      '수정과 — for eight|ginger, 100 g, thin, in its own pot|cinnamon sticks, 50 g, 20 min.|~1~ 3/4 cup brown sugar|8 dried persimmons, soaked overnight|3 pine nuts in each cup',
      { who: 'park', pen: 'blue' },
    );
    pencil(-0.106, 0.003, 0.028, -1.26);
    add('cap', -0.566, 0.099, -0.051, 0.233, 0.196, 0.233, 0xc5d3c7, 'white', 0, 0, 0, 'porcelain');
    pole(-0.566, 0.211, -0.051, 0.068, 0.029, wood);
    ball(-0.566, 0.236, -0.051, 0.04, 0.024, 0.04, dark);
    line(-0.488, 0.068, -0.051, -0.389, 0.191, -0.051, 0.04, 0xc9dfca, 'twig');
    ring(-0.661, 0.113, -0.05, 0.065, 0.013, wood);
  });
}
