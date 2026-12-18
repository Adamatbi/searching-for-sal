// Two working pictures: Asha's chart of tonight's sky over the block, and
// Vera's tide graph for the week at the Battery.
import { piece } from './registry.js';
import { hand } from '../handwriting.js';
import { paper, css, tau, sin, cos, PI, max, min, floor, sqrt, abs, atan2, hypot, rng } from './kit.js';

const rad = PI / 180;
// Thursday 29 October 2026, 7:30 p.m. EDT = 23:30 UTC, at 40°44′ N, 74°00′ W.
const when = Date.UTC(2026, 9, 29, 23, 30),
  lat = 40.73 * rad,
  lon = -74.0;
const days = (when - Date.UTC(2000, 0, 1, 12)) / 864e5;
// Local sidereal time, degrees.
const lst = (((280.46061837 + 360.98564736629 * days + lon) % 360) + 360) % 360;
// Altitude and azimuth (from north, through east) of RA (hours), Dec (deg).
function horizon(ra, dec) {
  const H = (lst - ra * 15) * rad,
    d = dec * rad;
  const alt = Math.asin(sin(lat) * sin(d) + cos(lat) * cos(d) * cos(H));
  const az = atan2(-cos(d) * sin(H), sin(d) * cos(lat) - cos(d) * cos(H) * sin(lat));
  return [alt, az];
}
// Saturn from mean elements (J2000, Standish), seen from the Earth.
function planet(el) {
  const T = days / 36525;
  const [a, e, I, L, w, N] = el.map(([v, rate]) => v + rate * T);
  const M = ((L - w) % 360) * rad;
  let E = M;
  for (let k = 0; k < 8; k++) E = M + (e * sin(E)) / 1;
  const xv = a * (cos(E) - e),
    yv = a * sqrt(1 - e * e) * sin(E);
  const v = atan2(yv, xv),
    r = hypot(xv, yv),
    wp = (w - N) * rad,
    n = N * rad,
    i = I * rad;
  return [
    r * (cos(n) * cos(v + wp) - sin(n) * sin(v + wp) * cos(i)),
    r * (sin(n) * cos(v + wp) + cos(n) * sin(v + wp) * cos(i)),
    r * sin(v + wp) * sin(i),
  ];
}
const earth = [
  [1.00000261, 0.00000562],
  [0.01671123, -0.00004392],
  [-0.00001531, -0.01294668],
  [100.46457166, 35999.37244981],
  [102.93768193, 0.32327364],
  [0, 0],
];
const saturn = [
  [9.53667594, -0.0012506],
  [0.05386179, -0.00050991],
  [2.48599187, 0.00193609],
  [49.95424423, 1222.49362201],
  [92.59887831, -0.41897216],
  [113.66242448, -0.28867794],
];
function radec([x, y, z]) {
  const ob = 23.4393 * rad;
  const Y = y * cos(ob) - z * sin(ob),
    Z = y * sin(ob) + z * cos(ob);
  return [((atan2(Y, x) / rad / 15 + 24) % 24), (atan2(Z, hypot(x, Y)) / rad)];
}
const [ex, ey, ez] = planet(earth),
  [sx, sy, sz] = planet(saturn);
const saturnAt = radec([sx - ex, sy - ey, sz - ez]);

// Bright stars: RA hours, Dec degrees, magnitude, name if a chart names it.
const stars = [
  [0.675, 56.54, 2.2], [0.153, 59.15, 2.3], [0.945, 60.72, 2.4], [1.43, 60.24, 2.7], [1.907, 63.67, 3.4],
  [11.062, 61.75, 1.8], [11.031, 56.38, 2.4], [11.897, 53.69, 2.4], [12.257, 57.03, 3.3], [12.9, 55.96, 1.8], [13.399, 54.93, 2.2], [13.792, 49.31, 1.9],
  [2.53, 89.26, 2.0, 'Polaris'], [14.845, 74.16, 2.1], [15.345, 71.83, 3.0],
  [20.69, 45.28, 1.25, 'Deneb'], [20.37, 40.26, 2.2], [20.77, 33.97, 2.5], [19.75, 45.13, 2.9], [19.512, 27.96, 3.1],
  [18.616, 38.78, 0.03, 'Vega'], [18.835, 33.36, 3.5], [18.982, 32.69, 3.3], [18.746, 37.6, 4.3],
  [19.846, 8.87, 0.77, 'Altair'], [19.771, 10.61, 2.7], [19.922, 6.41, 3.7],
  [23.079, 15.21, 2.5], [23.063, 28.08, 2.4], [0.22, 15.18, 2.8], [0.14, 29.09, 2.1], [21.736, 9.88, 2.4], [22.691, 10.83, 3.4],
  [1.162, 35.62, 2.05], [2.065, 42.33, 2.1], [0.656, 30.86, 3.3],
  [3.405, 49.86, 1.8], [3.136, 40.96, 2.1], [3.08, 53.51, 2.9], [3.715, 47.79, 3.0], [3.964, 40.01, 2.9],
  [5.278, 46.0, 0.08, 'Capella'], [5.992, 44.95, 1.9],
  [4.599, 16.51, 0.85, 'Aldebaran'], [3.791, 24.11, 2.9],
  [2.12, 23.46, 2.0], [1.911, 20.81, 2.6],
  [22.961, -29.62, 1.16, 'Fomalhaut'], [21.784, -16.13, 2.9], [20.35, -14.78, 3.1], [21.526, -5.57, 2.9], [22.096, -0.32, 2.95],
  [18.403, -34.38, 1.8], [18.921, -26.3, 2.0], [19.043, -29.88, 2.6], [18.35, -29.83, 2.7], [18.466, -25.42, 2.8], [18.761, -26.99, 3.2], [18.097, -30.42, 3.0], [19.116, -27.67, 3.3],
  [14.261, 19.18, -0.05, 'Arcturus'],
  [16.504, 21.49, 2.8], [16.688, 31.6, 2.8], [16.715, 38.92, 3.5], [17.251, 36.81, 3.2], [17.005, 30.93, 3.9], [17.582, 12.56, 2.1],
  [15.578, 26.71, 2.2], [17.943, 51.49, 2.2], [17.507, 52.3, 2.8], [14.073, 64.38, 3.65],
  [21.31, 62.59, 2.5], [23.656, 77.63, 3.2], [21.478, 70.56, 3.2],
  [0.726, -17.99, 2.0], [3.038, 4.09, 2.5],
];
// Figures, by index into the list above.
const figures = [
  [1, 0, 2, 3, 4], // Cassiopeia
  [5, 6, 7, 8, 5], [8, 9, 10, 11], // the Dipper
  [12, 13], [13, 14],
  [15, 16, 17], [18, 16, 19], // Cygnus
  [20, 23, 21, 22, 23], // Lyra
  [25, 24, 26], // Aquila
  [27, 28, 30, 29, 27], [27, 32, 31], // Pegasus
  [30, 35, 33, 34], // Andromeda
  [38, 36, 37], [36, 39, 40], // Perseus
  [41, 42], [43, 44],
  [45, 46],
  [48, 49], [50, 51],
  [52, 55, 53], [53, 54, 55], [54, 56, 57, 53], [55, 58], [55, 52, 59], // the Teapot
  [61, 62, 63, 64], [62, 65], [61, 66],
  [68, 69, 70], [71, 72, 73],
];
piece('stars', {
  family: 'math',
  w: 1000,
  h: 1200,
  px: 300000,
  paint(g, w, h, r) {
    g.fillStyle = '#e9e2cc';
    g.fillRect(0, 0, w, h);
    paper(g, w, h, '#ebe4cf', r, 0.6);
    const cx = w / 2,
      cy = h * 0.47,
      R = w * 0.43;
    const sky = g.createRadialGradient(cx, cy, 0, cx, cy, R);
    sky.addColorStop(0, '#16213a');
    sky.addColorStop(1, '#0d1526');
    g.fillStyle = sky;
    g.beginPath();
    g.arc(cx, cy, R, 0, tau);
    g.fill();
    // Stereographic from the zenith; north up, east to the left, as overhead.
    const at = (alt, az) => {
      const k = Math.tan((PI / 2 - alt) / 2) * R;
      return [cx - k * sin(az), cy - k * cos(az)];
    };
    g.strokeStyle = 'rgba(160, 175, 205, 0.25)';
    g.lineWidth = w * 0.0012;
    for (const a of [30, 60]) {
      const k = Math.tan(((90 - a) * rad) / 2) * R;
      g.beginPath();
      g.arc(cx, cy, k, 0, tau);
      g.stroke();
    }
    for (let a = 0; a < 360; a += 30) {
      const [x, y] = at(0, a * rad);
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(x, y);
      g.stroke();
    }
    // The ecliptic, sampled along its length.
    g.strokeStyle = 'rgba(220, 180, 90, 0.4)';
    g.setLineDash([w * 0.006, w * 0.006]);
    g.beginPath();
    let pen = false;
    for (let l = 0; l <= 360; l += 2) {
      const [ra, dec] = radec([cos(l * rad), sin(l * rad), 0]);
      const [alt, az] = horizon(ra, dec);
      if (alt < 0) {
        pen = false;
        continue;
      }
      const [x, y] = at(alt, az);
      g[pen ? 'lineTo' : 'moveTo'](x, y);
      pen = true;
    }
    g.stroke();
    g.setLineDash([]);
    const pos = stars.map(([ra, dec]) => horizon(ra, dec));
    g.strokeStyle = 'rgba(190, 205, 230, 0.55)';
    g.lineWidth = w * 0.0016;
    for (const f of figures) {
      g.beginPath();
      let down = false;
      for (const i of f) {
        const [alt, az] = pos[i];
        if (alt < -0.02) {
          down = false;
          continue;
        }
        const [x, y] = at(alt, az);
        g[down ? 'lineTo' : 'moveTo'](x, y);
        down = true;
      }
      g.stroke();
    }
    g.font = `italic ${w * 0.024}px Georgia, serif`;
    stars.forEach(([, , m, name], i) => {
      const [alt, az] = pos[i];
      if (alt < 0) return;
      const [x, y] = at(alt, az),
        s = w * 0.0042 * max(0.5, 3.4 - m);
      g.fillStyle = '#fff6dc';
      g.beginPath();
      g.arc(x, y, s, 0, tau);
      g.fill();
      if (name) {
        g.fillStyle = 'rgba(230, 225, 205, 0.8)';
        g.fillText(name, x + s * 1.6, y + s * 0.6);
      }
    });
    const [salt, saz] = horizon(...saturnAt);
    if (salt > 0) {
      const [x, y] = at(salt, saz);
      g.strokeStyle = '#f2c46c';
      g.fillStyle = '#f2c46c';
      g.lineWidth = w * 0.002;
      g.beginPath();
      g.arc(x, y, w * 0.008, 0, tau);
      g.fill();
      g.beginPath();
      g.ellipse(x, y, w * 0.016, w * 0.005, -0.4, 0, tau);
      g.stroke();
      g.fillText('Saturn', x + w * 0.02, y - w * 0.01);
    }
    // The horizon ring and the points of the compass.
    g.strokeStyle = '#1b2236';
    g.lineWidth = w * 0.006;
    g.beginPath();
    g.arc(cx, cy, R, 0, tau);
    g.stroke();
    g.fillStyle = '#2a2a2e';
    g.font = `bold ${w * 0.028}px Georgia, serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (const [t, a] of [['N', 0], ['E', 90], ['S', 180], ['W', 270]]) {
      const [x, y] = at(-0.13, a * rad);
      g.fillText(t, x, y);
    }
    g.textBaseline = 'alphabetic';
    g.font = `${w * 0.022}px Georgia, serif`;
    g.fillText('THURSDAY, OCTOBER 29, 2026  ·  7:30 P.M. E.D.T.', cx, h * 0.93);
    g.font = `italic ${w * 0.018}px Georgia, serif`;
    g.fillText('40° 44′ N  ·  74° 00′ W  ·  sidereal time ' + floor(lst / 15) + 'h ' + floor(((lst / 15) % 1) * 60) + 'm', cx, h * 0.96);
    // Asha's pencil: where to look from the roof, and what to bring.
    g.save();
    g.font = hand('asha', w * 0.026, 'pencil');
    g.fillStyle = 'rgba(70, 64, 58, 0.85)';
    g.textAlign = 'left';
    g.translate(w * 0.06, h * 0.055);
    g.rotate(-0.03);
    g.fillText('roof of 51, after 7:15 — Saturn over the tank', 0, 0);
    g.restore();
  },
});

// Vera's tide graph: Tuesday to Saturday at the Battery, plotted by hand
// from the tables. Heights in feet above mean lower low water.
const highs = [
  ['Tue', 3 + 10 / 60, 15 + 27 / 60],
  ['Wed', 4 + 1 / 60, 16 + 19 / 60],
  ['Thu', 4 + 52 / 60, 17 + 11 / 60],
  ['Fri', 5 + 44 / 60, 18 + 2 / 60],
  ['Sat', 6 + 37 / 60, 18 + 55 / 60],
];
piece('tide', {
  family: 'math',
  w: 1300,
  h: 900,
  px: 240000,
  paint(g, w, h, r) {
    paper(g, w, h, '#f3f1e6', r, 0.5);
    const x0 = w * 0.08,
      x1 = w * 0.96,
      y0 = h * 0.14,
      y1 = h * 0.82;
    // Engineer's graph paper: tenths in pale green, whole units darker.
    for (let k = 0; k <= 100; k++) {
      g.strokeStyle = k % 10 ? 'rgba(90, 160, 120, 0.25)' : 'rgba(60, 130, 95, 0.55)';
      g.lineWidth = k % 10 ? w * 0.0006 : w * 0.0012;
      const x = x0 + ((x1 - x0) * k) / 100;
      g.beginPath();
      g.moveTo(x, y0);
      g.lineTo(x, y1);
      g.stroke();
    }
    for (let k = 0; k <= 70; k++) {
      g.strokeStyle = k % 10 ? 'rgba(90, 160, 120, 0.25)' : 'rgba(60, 130, 95, 0.55)';
      g.lineWidth = k % 10 ? w * 0.0006 : w * 0.0012;
      const y = y0 + ((y1 - y0) * k) / 70;
      g.beginPath();
      g.moveTo(x0, y);
      g.lineTo(x1, y);
      g.stroke();
    }
    // Hours from Tuesday midnight, five days; height −1 to 6 ft.
    const X = (t) => x0 + ((x1 - x0) * t) / 120,
      Y = (f) => y1 - ((y1 - y0) * (f + 1)) / 7;
    const times = [];
    highs.forEach(([, a, b], d) => {
      times.push([d * 24 + a, 5.1 + 0.08 * (2 - abs(d - 2))]);
      times.push([d * 24 + b, 5.4 + 0.1 * (2 - abs(d - 2))]);
    });
    g.strokeStyle = 'rgba(28, 38, 88, 0.9)';
    g.lineWidth = w * 0.0024;
    g.lineCap = 'round';
    g.beginPath();
    let first = true;
    for (let t = 0; t <= 120; t += 0.25) {
      // Between neighbouring highs the water falls to a low and comes back.
      let k = 0;
      while (k < times.length - 1 && times[k + 1][0] < t) k++;
      const [ta, ha] = times[min(k, times.length - 1)],
        [tb, hb] = times[min(k + 1, times.length - 1)];
      let f;
      if (t < times[0][0]) f = ha - (ha + 0.1) * (1 - cos(((times[0][0] - t) / 12.4) * tau)) / 2;
      else if (tb === ta) f = ha - (ha + 0.1) * (1 - cos(((t - ta) / 12.4) * tau)) / 2;
      else {
        const s = (t - ta) / (tb - ta);
        f = ha * (1 - s) + hb * s - 5.5 * sin(s * PI) ** 2;
      }
      g[first ? 'moveTo' : 'lineTo'](X(t), Y(f));
      first = false;
    }
    g.stroke();
    // Her hand: the days, the highs, the low she has to remember.
    g.font = hand('vera', w * 0.026, 'pen');
    g.fillStyle = 'rgba(28, 38, 88, 0.92)';
    g.textAlign = 'center';
    highs.forEach(([day, a, b], d) => {
      g.fillText(day, X(d * 24 + 12), y1 + h * 0.06);
      for (const t of [a, b]) {
        const hh = floor(t),
          mm = Math.round((t - hh) * 60);
        const label = (hh % 12 || 12) + ':' + String(mm).padStart(2, '0');
        g.fillText(label, X(d * 24 + t), Y(5.9) - h * 0.012);
      }
    });
    g.textAlign = 'left';
    g.fillText('ft', x0 - w * 0.05, Y(6));
    for (let f = 0; f <= 6; f += 2) g.fillText(String(f), x0 - w * 0.04, Y(f) + h * 0.01);
    g.save();
    g.translate(X(48 + 8), Y(-0.75));
    g.rotate(-0.04);
    g.fillText('low 11:06 a.m. — springs, full moon Mon.', 0, 0);
    g.restore();
    g.font = hand('vera', w * 0.03, 'pen');
    g.fillText('THE BATTERY  Oct. 27 – 31', x0, h * 0.08);
    g.strokeStyle = 'rgba(160, 40, 30, 0.85)';
    g.lineWidth = w * 0.002;
    g.beginPath();
    g.ellipse(X(48 + 17.18), Y(5.5), w * 0.02, h * 0.035, 0, 0, tau);
    g.stroke();
  },
});
