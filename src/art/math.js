// Prints made from an idea in mathematics, by three people who keep
// turning up on the block's walls:
//   Agnes Whitlow  etches and draws in ink: attractors, pendulums, seeds, an island.
//   Teodor Brill   draws with a pen plotter: hatching, curves, fields, tiles.
//   Mariko Senn    prints in colour from blocks and screens: glass, skin, sets.
// Every printer of theirs is Varick Street Press (the blind stamp VS).
// Fields that take real work are worked out once and kept: a picture is
// painted again whenever somebody walks up to it.
import { piece } from './registry.js';
import { print } from './sheet.js';
import { rng, noise, css, mix, rgb, tone, lerp, clamp, smooth, tau, sin, cos, sqrt, abs, min, max, floor, hypot, atan2, PI, sheet } from './kit.js';

const AW = 'Agnes Whitlow',
  TB = 'Teodor Brill',
  MS = 'Mariko Senn';
const kept = new Map();
const keep = (key, make) => (kept.has(key) ? kept.get(key) : (kept.set(key, make()), kept.get(key)));
// The size of one canvas texel in design units, under the present transform.
const texel = (g) => 1 / hypot(g.getTransform().a, g.getTransform().b);

// Paint a field of colours given per texel into the area [x, y, w, h].
function raster(g, x, y, w, h, colourAt) {
  const m = g.getTransform(),
    W = max(1, Math.round(w * m.a)),
    H = max(1, Math.round(h * m.d));
  const s = sheet(W, H, 2),
    img = s.createImageData(W, H),
    d = img.data;
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      const c = colourAt(i / W, j / H),
        k = (j * W + i) * 4;
      d[k] = c[0];
      d[k + 1] = c[1];
      d[k + 2] = c[2];
      d[k + 3] = 255;
    }
  s.putImageData(img, 0, 0);
  g.drawImage(s.canvas, x, y, w, h);
}
// Bilinear sample of a W × H Float32Array at u, v in 0…1.
function sample(f, W, H, u, v) {
  const x = clamp(u * (W - 1), 0, W - 1.001),
    y = clamp(v * (H - 1), 0, H - 1.001),
    i = floor(x),
    j = floor(y),
    a = x - i,
    b = y - j,
    k = j * W + i;
  return lerp(lerp(f[k], f[k + 1], a), lerp(f[k + W], f[k + W + 1], a), b);
}

// 1. The Lorenz system, ink on cream: sixty thousand steps of one pen.
piece('lorenz', {
  family: 'math',
  w: 1000,
  h: 1300,
  px: 240000,
  by: AW,
  title: 'Weather',
  edition: '11/40',
  year: 2019,
  paint(g, w, h, r) {
    print(g, w, h, r, this, (x, y, iw, ih) => {
      const pts = keep('lorenz', () => {
        const out = new Float32Array(2 * 52000);
        let X = 0.1,
          Y = 0,
          Z = 0;
        const dt = 0.0042;
        for (let i = 0; i < 52000 + 400; i++) {
          const dx = 10 * (Y - X),
            dy = X * (28 - Z) - Y,
            dz = X * Y - (8 / 3) * Z;
          X += dx * dt;
          Y += dy * dt;
          Z += dz * dt;
          if (i >= 400) {
            out[2 * (i - 400)] = X;
            out[2 * (i - 400) + 1] = Z;
          }
        }
        return out;
      });
      const cx = x + iw / 2,
        cy = y + ih * 0.5,
        k = iw / 46;
      g.lineJoin = 'round';
      g.lineWidth = max(texel(g) * 0.9, w * 0.0011);
      // Darker where the pen went slowly over itself: draw in runs.
      for (let s = 0; s < 52000; s += 4000) {
        g.strokeStyle = css(mix('#1b1a24', '#4a3a2c', (s / 52000) ** 2), 0.72);
        g.beginPath();
        for (let i = s; i < min(52000, s + 4001); i++) {
          const px = cx + pts[2 * i] * k,
            py = cy + (25 - pts[2 * i + 1]) * k * 0.98;
          if (i === s) g.moveTo(px, py);
          else g.lineTo(px, py);
        }
        g.stroke();
      }
    }, { mark: true, colour: '#f1e6cc', press: 'VS', margin: 0.1 });
  },
});

// 2. A harmonograph: two pendulums and a pen, left to run down.
piece('harmonograph', {
  family: 'math',
  w: 1000,
  h: 1000,
  px: 200000,
  by: AW,
  title: 'Three to two',
  edition: '4/25',
  year: 2021,
  paint(g, w, h, r) {
    print(g, w, h, r, this, (x, y, iw, ih) => {
      const cx = x + iw / 2,
        cy = y + ih / 2,
        R = iw * 0.23;
      const f = [3.001, 2, 3, 2.004],
        p = [0, PI / 2, PI / 4, 0],
        d = [0.0022, 0.0017, 0.0019, 0.0021];
      g.lineWidth = max(texel(g) * 0.8, w * 0.001);
      g.strokeStyle = 'rgba(31, 46, 92, 0.75)';
      g.beginPath();
      for (let i = 0; i < 30000; i++) {
        const t = i * 0.05;
        const X = sin(f[0] * t + p[0]) * Math.exp(-d[0] * t) + sin(f[1] * t + p[1]) * Math.exp(-d[1] * t),
          Y = sin(f[2] * t + p[2]) * Math.exp(-d[2] * t) + sin(f[3] * t + p[3]) * Math.exp(-d[3] * t);
        if (i) g.lineTo(cx + X * R, cy + Y * R);
        else g.moveTo(cx + X * R, cy + Y * R);
      }
      g.stroke();
    }, { colour: '#f4efe2', margin: 0.11, press: 'VS' });
  },
});

// 3. Phyllotaxis: a sunflower head, seed by seed on the golden angle.
piece('sunflower', {
  family: 'math',
  w: 1000,
  h: 1250,
  px: 150000,
  by: AW,
  title: 'Helianthus, 137.5°',
  edition: 'A/P',
  year: 2023,
  paint(g, w, h, r) {
    print(g, w, h, r, this, (x, y, iw, ih) => {
      const cx = x + iw / 2,
        cy = y + ih * 0.47,
        R = iw * 0.43;
      // Ray petals first, behind the disc.
      for (let i = 0; i < 34; i++) {
        const a = i * 2.39996 + r() * 0.05,
          len = R * r.range(1.02, 1.12);
        g.save();
        g.translate(cx, cy);
        g.rotate(a);
        g.fillStyle = css(mix('#d79a1e', '#f0c13c', r()), 0.92);
        g.beginPath();
        g.ellipse(R * 0.62 + len * 0.22, 0, len * 0.3, R * 0.075, 0, 0, tau);
        g.fill();
        g.strokeStyle = 'rgba(90, 55, 10, 0.35)';
        g.lineWidth = w * 0.0012;
        g.beginPath();
        g.moveTo(R * 0.66, 0);
        g.lineTo(R * 0.66 + len * 0.5, 0);
        g.stroke();
        g.restore();
      }
      g.fillStyle = '#2d1c10';
      g.beginPath();
      g.arc(cx, cy, R * 0.68, 0, tau);
      g.fill();
      const n = 1500,
        c = (R * 0.66) / sqrt(n);
      for (let i = n; i > 0; i--) {
        const a = i * 2.399963,
          d = c * sqrt(i),
          s = c * (0.5 + 0.18 * (i / n));
        g.save();
        g.translate(cx + d * cos(a), cy + d * sin(a));
        g.rotate(a);
        g.fillStyle = css(mix(mix('#9a6a2c', '#3a2512', (i / n) ** 0.7), '#c8a040', i < 140 ? 0.55 : 0));
        g.beginPath();
        g.ellipse(0, 0, s * 1.08, s * 0.74, 0, 0, tau);
        g.fill();
        g.fillStyle = 'rgba(255, 228, 160, 0.3)';
        g.beginPath();
        g.ellipse(-s * 0.2, -s * 0.15, s * 0.4, s * 0.22, 0, 0, tau);
        g.fill();
        g.restore();
      }
    }, { colour: '#efe6cf', margin: 0.09, mark: true, press: 'VS' });
  },
});

// 4. An island that was never surveyed, by contour and layer tint.
const islandField = () =>
  keep('island', () => {
    const W = 230,
      H = 290,
      f = new Float32Array(W * H),
      n = noise('island');
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        const u = i / W - 0.5,
          v = j / H - 0.52,
          d = hypot(u * 1.25, v * 0.95);
        f[j * W + i] = n.fbm(u * 3.6 + 4, v * 3.6 + 1, 6, 0.55) * 1.6 - d * 1.9 - 0.05 + 0.25 * Math.exp(-((u + 0.1) ** 2 + (v + 0.08) ** 2) * 30);
      }
    return { f, W, H };
  });
function contours(g, f, W, H, level, x, y, iw, ih) {
  // Marching squares; each crossing as one short segment.
  const sx = iw / (W - 1),
    sy = ih / (H - 1);
  g.beginPath();
  for (let j = 0; j < H - 1; j++)
    for (let i = 0; i < W - 1; i++) {
      const a = f[j * W + i] - level,
        b = f[j * W + i + 1] - level,
        c = f[(j + 1) * W + i + 1] - level,
        d = f[(j + 1) * W + i] - level;
      const pts = [];
      if (a > 0 !== b > 0) pts.push([i + a / (a - b), j]);
      if (b > 0 !== c > 0) pts.push([i + 1, j + b / (b - c)]);
      if (c > 0 !== d > 0) pts.push([i + 1 - c / (c - d), j + 1]);
      if (d > 0 !== a > 0) pts.push([i, j + 1 - d / (d - a)]);
      for (let k = 0; k + 1 < pts.length; k += 2) {
        g.moveTo(x + pts[k][0] * sx, y + pts[k][1] * sy);
        g.lineTo(x + pts[k + 1][0] * sx, y + pts[k + 1][1] * sy);
      }
    }
  g.stroke();
}
piece('island', {
  family: 'math',
  w: 1000,
  h: 1250,
  px: 150000,
  by: AW,
  title: 'Landfall',
  edition: '2/12',
  year: 2018,
  paint(g, w, h, r) {
    print(g, w, h, r, this, (x, y, iw, ih) => {
      const { f, W, H } = islandField();
      const tints = ['#b9d2d6', '#cfe0dc', '#d6e2c2', '#e3e2b8', '#e9d5a8', '#dfbd8f', '#c99b72', '#b0805f', '#9c7058'];
      raster(g, x, y, iw, ih, (u, v) => {
        const e = sample(f, W, H, u, v);
        if (e < 0) return mix('#9ec2cf', '#c8dde0', clamp(1 + e * 4));
        const t = rgb(tints[min(8, 1 + floor(e / 0.085))]);
        // Hill shading from the north-west, as a relief map lays it on.
        const sh = (sample(f, W, H, u - 0.004, v - 0.004) - sample(f, W, H, u + 0.004, v + 0.004)) * 7;
        return t.map((q) => clamp(q * (1 + sh), 0, 255));
      });
      g.strokeStyle = 'rgba(120, 72, 40, 0.75)';
      g.lineWidth = w * 0.0011;
      for (let l = 0.085; l < 1.2; l += 0.085) contours(g, f, W, H, l, x, y, iw, ih);
      g.strokeStyle = 'rgba(40, 70, 90, 0.7)';
      g.lineWidth = w * 0.0016;
      contours(g, f, W, H, 0, x, y, iw, ih);
      g.strokeStyle = 'rgba(60, 100, 120, 0.35)';
      g.lineWidth = w * 0.001;
      g.setLineDash([w * 0.006, w * 0.004]);
      contours(g, f, W, H, -0.06, x, y, iw, ih);
      g.setLineDash([]);
      // Graticule and soundings, as a chart carries them.
      g.strokeStyle = 'rgba(60, 60, 70, 0.35)';
      g.lineWidth = w * 0.0008;
      for (let k = 1; k < 5; k++) {
        g.beginPath();
        g.moveTo(x + (iw * k) / 5, y);
        g.lineTo(x + (iw * k) / 5, y + ih);
        g.moveTo(x, y + (ih * k) / 6);
        g.lineTo(x + iw, y + (ih * k) / 6);
        g.stroke();
      }
      g.fillStyle = 'rgba(40, 60, 80, 0.75)';
      g.font = `italic ${w * 0.014}px Georgia, serif`;
      const s = rng('soundings');
      for (let k = 0; k < 60; k++) {
        const u = s(),
          v = s();
        const e = sample(f, W, H, u, v);
        if (e > -0.04) continue;
        g.fillText(String(floor(-e * 90) + 2), x + u * iw, y + v * ih);
      }
      // Scale bar.
      g.fillStyle = '#2a2a2a';
      for (let k = 0; k < 4; k++) if (k % 2 === 0) g.fillRect(x + iw * 0.06 + k * iw * 0.05, y + ih * 0.95, iw * 0.05, ih * 0.006);
      g.strokeStyle = '#2a2a2a';
      g.strokeRect(x + iw * 0.06, y + ih * 0.95, iw * 0.2, ih * 0.006);
    }, { colour: '#f3ecdc', margin: 0.08, press: 'VS' });
  },
});

// 5. Truchet tiles: a quarter-circle in each square, turned by a coin.
piece('truchet', {
  family: 'math',
  w: 1000,
  h: 1250,
  px: 240000,
  by: TB,
  title: 'Coin toss',
  edition: '18/50',
  year: 2022,
  paint(g, w, h, r) {
    print(g, w, h, r, this, (x, y, iw, ih) => {
      const n = 12,
        s = iw / n,
        rows = Math.ceil(ih / s);
      const coin = rng('truchet-coin');
      g.fillStyle = '#efe4c8';
      g.fillRect(x, y, iw, ih);
      g.lineWidth = s * 0.34;
      g.lineCap = 'butt';
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < n; i++) {
          const flip = coin() < 0.5,
            X = x + i * s,
            Y = y + j * s;
          g.strokeStyle = (i + j) % 2 ? '#24365e' : '#2c4272';
          g.beginPath();
          if (flip) {
            g.arc(X, Y, s / 2, 0, PI / 2);
            g.moveTo(X + s, Y + s / 2);
            g.arc(X + s, Y + s, s / 2, -PI / 2, PI, true);
          } else {
            g.arc(X + s, Y, s / 2, PI / 2, PI);
            g.moveTo(X + s / 2, Y + s);
            g.arc(X, Y + s, s / 2, 0, -PI / 2, true);
          }
          g.stroke();
        }
    }, { colour: '#f4ecd8', margin: 0.09, press: 'VS' });
  },
});

// 6. A flow field in two inks: lines that follow a wind made of noise.
piece('flowfield', {
  family: 'math',
  w: 1000,
  h: 1300,
  px: 240000,
  by: TB,
  title: 'Slack water',
  edition: '6/30',
  year: 2024,
  paint(g, w, h, r) {
    print(g, w, h, r, this, (x, y, iw, ih) => {
      const n = noise('flow'),
        s = rng('flow-seeds');
      g.lineCap = 'round';
      g.lineWidth = w * 0.0016;
      for (let k = 0; k < 1700; k++) {
        let px = s() * iw,
          py = s() * ih;
        const side = n.fbm(px / iw * 1.3 + 9, py / ih * 1.3, 2) > 0.5;
        g.strokeStyle = side ? 'rgba(200, 62, 36, 0.8)' : 'rgba(30, 52, 110, 0.8)';
        g.beginPath();
        g.moveTo(x + px, y + py);
        for (let i = 0; i < 40; i++) {
          const a = n.fbm(px / iw * 2.2, py / ih * 2.2, 3) * tau * 2.2;
          px += cos(a) * iw * 0.006;
          py += sin(a) * iw * 0.006;
          if (px < 0 || py < 0 || px > iw || py > ih) break;
          g.lineTo(x + px, y + py);
        }
        g.stroke();
      }
    }, { colour: '#f6f1e6', margin: 0.1, press: 'VS' });
  },
});

// 7. Voronoi cells leaded like a church window, glass in five colours.
piece('voronoi', {
  family: 'math',
  w: 1000,
  h: 1400,
  px: 150000,
  by: MS,
  title: 'Nearest',
  edition: '9/20',
  year: 2020,
  paint(g, w, h, r) {
    print(g, w, h, r, this, (x, y, iw, ih) => {
      const cells = keep('voronoi', () => {
        const s = rng('voronoi-seeds'),
          pts = [];
        for (let i = 0; i < 70; i++) pts.push([s(), s() * 1.4]);
        return pts.map((p) => {
          let poly = [
            [0, 0],
            [1, 0],
            [1, 1.4],
            [0, 1.4],
          ];
          for (const q of pts) {
            if (q === p) continue;
            const mx = (p[0] + q[0]) / 2,
              my = (p[1] + q[1]) / 2,
              nx = q[0] - p[0],
              ny = q[1] - p[1];
            const side = (v) => (v[0] - mx) * nx + (v[1] - my) * ny;
            const out = [];
            for (let i = 0; i < poly.length; i++) {
              const a = poly[i],
                b = poly[(i + 1) % poly.length],
                sa = side(a),
                sb = side(b);
              if (sa <= 0) out.push(a);
              if (sa <= 0 !== sb <= 0) {
                const t = sa / (sa - sb);
                out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
              }
            }
            poly = out;
          }
          return { p, poly, c: s() };
        });
      });
      const k = iw,
        glass = ['#8f1d22', '#1f3f8a', '#d49a22', '#2e6b4a', '#6b2a6e', '#b9c6c2', '#c85a1e'];
      for (const { p, poly, c } of cells) {
        const cx = x + p[0] * k,
          cy = y + (p[1] / 1.4) * ih;
        const base = glass[floor(c * glass.length)];
        const grad = g.createRadialGradient(cx - k * 0.02, cy - k * 0.03, 0, cx, cy, k * 0.16);
        grad.addColorStop(0, css(mix(base, '#fff6d8', 0.45)));
        grad.addColorStop(1, css(tone(base, 0.75)));
        g.fillStyle = grad;
        g.beginPath();
        poly.forEach((v, i) => g[i ? 'lineTo' : 'moveTo'](x + v[0] * k, y + (v[1] / 1.4) * ih));
        g.closePath();
        g.fill();
        // Seeds and streaks in the glass.
        g.strokeStyle = css('#ffffff', 0.09);
        g.lineWidth = k * 0.002;
        for (let i = 0; i < 4; i++) {
          g.beginPath();
          g.moveTo(cx + r.range(-1, 1) * k * 0.05, cy + r.range(-1, 1) * k * 0.05);
          g.lineTo(cx + r.range(-1, 1) * k * 0.08, cy + r.range(-1, 1) * k * 0.08);
          g.stroke();
        }
      }
      g.lineJoin = 'round';
      for (const [lw, col] of [
        [0.013, '#1c1a18'],
        [0.004, 'rgba(150, 140, 120, 0.5)'],
      ]) {
        g.lineWidth = k * lw;
        g.strokeStyle = col;
        for (const { poly } of cells) {
          g.beginPath();
          poly.forEach((v, i) => g[i ? 'lineTo' : 'moveTo'](x + v[0] * k, y + (v[1] / 1.4) * ih));
          g.closePath();
          g.stroke();
        }
      }
    }, { colour: '#efe9dc', margin: 0.08, press: 'VS' });
  },
});

// 8. Gray–Scott reaction and diffusion, printed as a two-colour plate.
const reaction = () =>
  keep('reaction', () => {
    const W = 100,
      H = 128,
      N = W * H;
    let A = new Float32Array(N).fill(1),
      B = new Float32Array(N),
      A2 = new Float32Array(N),
      B2 = new Float32Array(N);
    const s = rng('rd');
    for (let k = 0; k < 26; k++) {
      const cx = floor(s() * W),
        cy = floor(s() * H);
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) B[((cy + j + H) % H) * W + ((cx + i + W) % W)] = 1;
    }
    const F = 0.037,
      K = 0.06;
    for (let it = 0; it < 2600; it++) {
      for (let j = 0; j < H; j++) {
        const up = ((j + H - 1) % H) * W,
          dn = ((j + 1) % H) * W,
          row = j * W;
        for (let i = 0; i < W; i++) {
          const l = (i + W - 1) % W,
            rr = (i + 1) % W,
            k = row + i;
          const a = A[k],
            b = B[k];
          const la = A[row + l] + A[row + rr] + A[up + i] + A[dn + i] - 4 * a;
          const lb = B[row + l] + B[row + rr] + B[up + i] + B[dn + i] - 4 * b;
          const abb = a * b * b;
          A2[k] = a + (0.2 * la - abb + F * (1 - a));
          B2[k] = b + (0.1 * lb + abb - (K + F) * b);
        }
      }
      [A, A2] = [A2, A];
      [B, B2] = [B2, B];
    }
    return { f: B, W, H };
  });
piece('reaction', {
  family: 'math',
  w: 1000,
  h: 1280,
  px: 200000,
  by: MS,
  title: 'Coral, second state',
  edition: '3/15',
  year: 2022,
  paint(g, w, h, r) {
    print(g, w, h, r, this, (x, y, iw, ih) => {
      const { f, W, H } = reaction();
      const ink = rgb('#1d4c4a'),
        ground = rgb('#e7dcc0'),
        mid = rgb('#cf7f52');
      raster(g, x, y, iw, ih, (u, v) => {
        const b = sample(f, W, H, u, v);
        const t = smooth(0.17, 0.24, b),
          e = smooth(0.1, 0.14, b) - t;
        return mix(mix(ground, mid, clamp(e * 1.4)), ink, t);
      });
    }, { colour: '#f1e9d8', margin: 0.09, press: 'VS' });
  },
});

// 9. The seahorse valley of the Mandelbrot set, in sepia and slate.
const mandel = () =>
  keep('mandel', () => {
    const W = 260,
      H = 340,
      f = new Float32Array(W * H),
      cx = -0.7453,
      cy = 0.1127,
      span = 0.0062;
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        const c0 = cx + (i / W - 0.5) * span,
          c1 = cy + (j / H - 0.5) * span * (H / W);
        let a = 0,
          b = 0,
          n = 0;
        for (; n < 420 && a * a + b * b < 64; n++) {
          const t = a * a - b * b + c0;
          b = 2 * a * b + c1;
          a = t;
        }
        f[j * W + i] = n >= 420 ? -1 : n + 1 - Math.log2(Math.log2(a * a + b * b) / 2);
      }
    return { f, W, H };
  });
piece('mandelbrot', {
  family: 'math',
  w: 1000,
  h: 1300,
  px: 240000,
  by: MS,
  title: 'Seahorse valley',
  edition: '21/60',
  year: 2017,
  paint(g, w, h, r) {
    print(g, w, h, r, this, (x, y, iw, ih) => {
      const { f, W, H } = mandel();
      const stops = ['#f3e6c8', '#c9a46a', '#6e4a2e', '#2e2b33', '#4f6274', '#d8d0bc'];
      raster(g, x, y, iw, ih, (u, v) => {
        const i = clamp(floor(u * W), 0, W - 1),
          j = clamp(floor(v * H), 0, H - 1);
        const n = f[j * W + i];
        if (n < 0) return rgb('#1e1b1e');
        const t = (Math.log(n + 1) * 0.9) % 1,
          s = t * (stops.length - 1),
          k = floor(s);
        return mix(stops[k], stops[min(stops.length - 1, k + 1)], s - k);
      });
    }, { colour: '#f2ebda', margin: 0.09, mark: true, press: 'VS' });
  },
});

// 10. Moiré: two sets of rings, one a little to the side of the other.
piece('moire', {
  family: 'math',
  w: 1000,
  h: 1000,
  px: 220000,
  by: MS,
  title: 'Interference',
  edition: '30/30',
  year: 2016,
  paint(g, w, h, r) {
    print(g, w, h, r, this, (x, y, iw, ih) => {
      g.fillStyle = '#f5f0e4';
      g.fillRect(x, y, iw, ih);
      g.lineWidth = iw * 0.0055;
      for (const [cx, cy, col] of [
        [0.44, 0.47, 'rgba(22, 22, 26, 0.9)'],
        [0.57, 0.53, 'rgba(178, 40, 34, 0.85)'],
      ]) {
        g.strokeStyle = col;
        for (let k = 1; k < 75; k++) {
          g.beginPath();
          g.arc(x + cx * iw, y + cy * ih, k * iw * 0.0135, 0, tau);
          g.stroke();
        }
      }
    }, { colour: '#f5f0e4', margin: 0.1, press: 'VS' });
  },
});

// 11. A Hilbert curve laid out as the streets of a city: an atlas plate.
piece('hilbert', {
  family: 'math',
  w: 1000,
  h: 1200,
  px: 240000,
  by: TB,
  title: 'Plate 64',
  edition: '7/40',
  year: 2020,
  paint(g, w, h, r) {
    print(g, w, h, r, this, (x, y, iw, ih) => {
      const N = 32;
      const d2xy = (d) => {
        let rx,
          ry,
          t = d,
          X = 0,
          Y = 0;
        for (let s = 1; s < N; s *= 2) {
          rx = 1 & (t / 2);
          ry = 1 & (t ^ rx);
          if (ry === 0) {
            if (rx === 1) {
              X = s - 1 - X;
              Y = s - 1 - Y;
            }
            [X, Y] = [Y, X];
          }
          X += s * rx;
          Y += s * ry;
          t = floor(t / 4);
        }
        return [X, Y];
      };
      const side = min(iw, ih * 0.9),
        ox = x + (iw - side) / 2,
        oy = y + ih * 0.03,
        c = side / N;
      // Blocks are the ground; streets are the curve.
      g.fillStyle = '#e9d2a8';
      g.fillRect(x, y, iw, ih);
      const parks = rng('parks');
      for (let k = 0; k < 9; k++) {
        g.fillStyle = '#b9c99a';
        g.fillRect(ox + floor(parks() * N) * c, oy + floor(parks() * N) * c, c * (1 + floor(parks() * 2)), c);
      }
      // A river across the lower third.
      g.strokeStyle = '#a8c5d3';
      g.lineWidth = c * 1.1;
      g.beginPath();
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        g.lineTo(ox + u * side, oy + side * (0.7 + 0.08 * sin(u * 5.3) + 0.04 * sin(u * 13)));
      }
      g.stroke();
      g.lineJoin = 'miter';
      for (const [lw, col] of [
        [0.5, '#7a6656'],
        [0.38, '#fbf6ea'],
      ]) {
        g.lineWidth = c * lw;
        g.strokeStyle = col;
        g.beginPath();
        for (let d = 0; d < N * N; d++) {
          const [X, Y] = d2xy(d);
          g[d ? 'lineTo' : 'moveTo'](ox + (X + 0.5) * c, oy + (Y + 0.5) * c);
        }
        g.stroke();
      }
      // The avenue, the one road that does not obey.
      g.strokeStyle = '#e3a33c';
      g.lineWidth = c * 0.55;
      g.beginPath();
      g.moveTo(ox, oy + side * 0.08);
      g.lineTo(ox + side, oy + side * 0.92);
      g.stroke();
      // Atlas grid letters round the edge.
      g.fillStyle = '#3d3a36';
      g.font = `${c * 0.9}px Georgia, serif`;
      g.textAlign = 'center';
      for (let k = 0; k < 8; k++) {
        g.fillText('ABCDEFGH'[k], ox + (k + 0.5) * (side / 8), oy + side + c * 1.6);
        g.fillText(String(k + 1), x + iw - c * 0.5, oy + (k + 0.6) * (side / 8));
      }
      g.strokeStyle = '#3d3a36';
      g.lineWidth = c * 0.08;
      g.strokeRect(ox, oy, side, side);
    }, { colour: '#f3ead6', margin: 0.08, press: 'VS' });
  },
});

// 12. A sphere drawn by a plotter in hatching only: the light is spacing.
piece('sphere', {
  family: 'math',
  w: 1000,
  h: 1250,
  px: 240000,
  by: TB,
  title: 'Study for a ball',
  edition: '2/9',
  year: 2025,
  paint(g, w, h, r) {
    print(g, w, h, r, this, (x, y, iw, ih) => {
      const cx = x + iw * 0.5,
        cy = y + ih * 0.46,
        R = iw * 0.36,
        L = [-0.5, -0.6, 0.62];
      const ln = hypot(...L);
      g.lineWidth = w * 0.0014;
      g.strokeStyle = 'rgba(25, 25, 30, 0.85)';
      // Cast shadow on the table, in cross-hatch.
      g.save();
      g.beginPath();
      g.ellipse(cx + R * 0.45, cy + R * 0.98, R * 1.05, R * 0.22, 0, 0, tau);
      g.clip();
      for (let k = -R * 2; k < R * 2; k += w * 0.006) {
        g.beginPath();
        g.moveTo(cx + k - R, cy + R * 0.7);
        g.lineTo(cx + k + R * 0.4, cy + R * 1.3);
        g.stroke();
      }
      g.restore();
      // Lines of latitude bent over the ball, broken where it is lit.
      for (let a = -0.98; a <= 0.98; a += 0.0115) {
        g.beginPath();
        let down = false;
        for (let b = -PI / 2; b <= PI / 2; b += 0.02) {
          const nx = sin(b) * sqrt(1 - a * a),
            ny = a,
            nz = cos(b) * sqrt(1 - a * a);
          const lit = (nx * L[0] + ny * L[1] + nz * L[2]) / ln;
          const dark = 1 - clamp(lit * 0.5 + 0.5);
          const keepLine = dark > 0.3 + 0.7 * (((a + 1) * 43.3) % 1) ** 2 * 0.6;
          const px = cx + nx * R,
            py = cy + ny * R;
          if (keepLine) {
            if (!down) g.moveTo(px, py);
            else g.lineTo(px, py);
            down = true;
          } else down = false;
        }
        g.stroke();
      }
      g.beginPath();
      g.arc(cx, cy, R, 0, tau);
      g.stroke();
    }, { colour: '#f7f3ea', margin: 0.1, press: 'VS' });
  },
});
