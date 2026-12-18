// Pixel art, enlarged without smoothing so every pixel is a square of ink:
// the kind of thing a person in their thirties frames for a bedroom.
import { piece } from './registry.js';
import { print } from './sheet.js';
import { rng, noise, rgb, mix, clamp, floor, min, max, sin, cos, hypot, sheet, PI } from './kit.js';

const kept = new Map();
const keep = (key, make) => (kept.has(key) ? kept.get(key) : (kept.set(key, make()), kept.get(key)));
// Blow a W × H buffer of [r, g, b] up into the area, square pixels.
function blit(g, buf, W, H, x, y, w, h) {
  const s = sheet(W, H, 2),
    img = s.createImageData(W, H);
  for (let i = 0; i < W * H; i++) {
    const c = buf[i];
    img.data.set([c[0], c[1], c[2], 255], i * 4);
  }
  s.putImageData(img, 0, 0);
  g.save();
  g.imageSmoothingEnabled = false;
  g.drawImage(s.canvas, x, y, w, h);
  g.restore();
}
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const dither = (i, j) => bayer[(j % 4) * 4 + (i % 4)];

// 1. This very block, one corner of it, at 64 by 64 in isometric.
const block = () =>
  keep('isoblock', () => {
    const X = 16,
      Y = 22,
      Z = 16,
      vox = new Uint8Array(X * Y * Z);
    const set = (x, y, z, m) => x >= 0 && y >= 0 && z >= 0 && x < X && y < Y && z < Z && (vox[(y * Z + z) * X + x] = m);
    // 1 pavement, 2 road, 3 brick, 4 window dark, 5 window lit, 6 cornice,
    // 7 awning, 8 cab yellow, 9 tyre, 10 leaves, 11 lamp, 12 shop glass, 13 tank wood
    for (let x = 0; x < X; x++) for (let z = 0; z < Z; z++) set(x, 0, z, x > 10 ? 2 : 1);
    for (let x = 0; x < 8; x++)
      for (let z = 0; z < 11; z++)
        for (let y = 1; y < 17; y++) {
          const face = x === 7 || z === 10;
          let m = 3;
          if (face && y >= 1 && y <= 3) m = x === 7 && z % 4 === 1 ? 3 : 12;
          else if (face && y > 4 && y % 3 !== 1 && (x === 7 ? z % 3 !== 0 : x % 3 !== 0)) m = (x * 7 + y * 3 + z * 5) % 5 === 0 ? 5 : 4;
          if (y === 16) m = 6;
          set(x, y, z, m);
        }
    for (let z = 0; z < 11; z++) set(8, 4, z, 7);
    for (let x = 0; x < 8; x++) set(x, 4, 11, 7);
    // A water tank on the roof.
    for (let y = 17; y < 21; y++)
      for (let x = 2; x < 5; x++) for (let z = 3; z < 6; z++) if (y < 20 || (x === 3 && z === 4)) set(x, y, z, y === 17 ? 11 : 13);
    // The cab at the kerb.
    for (let x = 12; x < 14; x++) for (let z = 2; z < 7; z++) set(x, 1, z, 8);
    for (let x = 12; x < 14; x++) for (let z = 3; z < 6; z++) set(x, 2, z, z === 4 ? 4 : 8);
    for (const z of [2, 6]) for (const x of [12, 13]) set(x, 1, z, 9);
    // A street tree and a lamp.
    for (let y = 1; y < 6; y++) set(10, y, 13, 11);
    for (let y = 5; y < 10; y++) for (let x = 8; x < 13; x++) for (let z = 11; z < 16; z++) if (hypot(x - 10, (y - 7) * 1.2, z - 13) < 2.6) set(x, y, z, 10);
    for (let y = 1; y < 8; y++) set(10, y, 1, 11);
    set(10, 8, 1, 5);
    const pal = {
      1: '#b7b0a4', 2: '#4a4a52', 3: '#a5523a', 4: '#2b2f3c', 5: '#f6d06a', 6: '#d9c8a6', 7: '#2f6b4f',
      8: '#f2c230', 9: '#1d1d22', 10: '#4f8a3e', 11: '#3a3a3a', 12: '#7fa3b5', 13: '#8a6240',
    };
    const W = 64,
      H = 64,
      buf = new Array(W * H);
    const nz = rng('iso-sky');
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        // Dusk behind it, in two dithered bands.
        const t = j / H + (dither(i, j) - 0.5) * 0.14;
        buf[j * W + i] = rgb(t < 0.35 ? '#2e3463' : t < 0.6 ? '#7a4a78' : '#e7895a');
        // Ray along (1, 1, 1): march from in front of the scene backwards.
        const u = (i - 32) / 2,
          v = (j - 44) / 2;
        let x = v + u / 2 + 26,
          y = 26,
          z = v - u / 2 + 26;
        // Parametrised so that (x - z) and (x + z) / 2 - y stay constant.
        x = v + u / 2;
        z = v - u / 2;
        // start far toward the viewer
        let px = x + 30,
          py = 30,
          pz = z + 30;
        let last = -1,
          ox = floor(px),
          oy = floor(py),
          oz = floor(pz);
        for (let s = 0; s < 800; s++) {
          px -= 0.075;
          py -= 0.075;
          pz -= 0.075;
          const fx = floor(px),
            fy = floor(py),
            fz = floor(pz);
          if (fx !== ox) last = 0;
          if (fy !== oy) last = 1;
          if (fz !== oz) last = 2;
          ox = fx;
          oy = fy;
          oz = fz;
          if (fy < 0) break;
          if (fx < 0 || fz < 0 || fx >= X || fy >= Y || fz >= Z) continue;
          const m = vox[(fy * Z + fz) * X + fx];
          if (m) {
            const c = rgb(pal[m]),
              k = last === 1 ? 1.12 : last === 0 ? 0.86 : 0.68;
            buf[j * W + i] = c.map((q) => clamp(q * k, 0, 255));
            break;
          }
        }
      }
    return buf;
  });
piece('isoblock', {
  family: 'pixel',
  w: 900,
  h: 1100,
  px: 110000,
  by: 'Pell Gomez',
  edition: '1/1',
  title: 'Hudson & Perry',
  year: 2024,
  paint(g, w, h, r) {
    print(g, w, h, r, this, (x, y, iw, ih) => {
      g.fillStyle = '#111';
      g.fillRect(x, y, iw, ih);
      const s = min(iw, ih);
      blit(g, block(), 64, 64, x + (iw - s) / 2, y + (ih - s) / 2, s, s);
    }, { colour: '#f4f1ea', margin: 0.1 });
  },
});

// 2. A sprite sheet for a pigeon, on the magenta a game engine cuts away.
const pigeon = [
  // walk 1
  ['..........KK....', '.........KGGK...', '.........GGWKO..', '........GGGGK...', '..KKKKKGGGGK....', '.KLLLLLLGGGK....', 'KLLLLDLLLLLK....', 'KLLLLDDLLLK.....', '.KKLLLLLLK......', '...KKKKKK.......', '.....P..P.......', '....PP.PP.......'],
  // walk 2
  ['..........KK....', '.........KGGK...', '.........GGWKO..', '........GGGGK...', '..KKKKKGGGGK....', '.KLLLLLLGGGK....', 'KLLLLDLLLLLK....', 'KLLLLDDLLLK.....', '.KKLLLLLLK......', '...KKKKKK.......', '......PP........', '.....PPPP.......'],
  // peck
  ['................', '................', '................', '..KKKKK.........', '.KLLLLLKK.......', 'KLLLLDLLGGK.....', 'KLLLLDDLGGGK....', '.KKLLLLLLGGGK...', '...KKKKKKGGWK...', '.....P..P.KKO...', '.....P..P.......', '....PP.PP.......'],
  // flap
  ['...KK...........', '..KLLK....KK....', '..KLDLK..KGGK...', '...KLDLK.GGWKO..', '....KLDLKGGGK...', '..KKKKLLGGGK....', '.KLLLLLLLGGK....', 'KLLLLLLLLLK.....', '.KKLLLLLLK......', '...KKKKKK.......', '.....P..P.......', '................'],
];
const spritePal = { K: '#3a3d48', L: '#a9adb8', D: '#5d6270', G: '#4f8a7a', W: '#f6efe0', O: '#e3a65a', P: '#d98a8a' };
piece('sprites', {
  family: 'pixel',
  w: 1000,
  h: 760,
  px: 100000,
  paint(g, w, h, r) {
    const W = 80,
      H = 58,
      buf = new Array(W * H).fill(rgb('#ff00ff'));
    // Cell lines in the cyan a sheet is cut by.
    for (let i = 0; i < W; i++) for (const j of [1, 18, 35, 52]) buf[j * W + i] = rgb('#00e0e0');
    for (let j = 1; j <= 52; j++) for (const i of [1, 20, 39, 58, 77]) buf[j * W + i] = rgb('#00e0e0');
    pigeon.forEach((rows, f) =>
      rows.forEach((row, j) =>
        [...row].forEach((ch, i) => {
          if (spritePal[ch]) buf[(4 + j) * W + 3 + f * 19 + i] = rgb(spritePal[ch]);
        }),
      ),
    );
    // A coin turning, four frames, on the second row.
    for (let f = 0; f < 4; f++) {
      const rx = [6, 4.5, 1.5, 4.5][f];
      for (let j = 0; j < 13; j++)
        for (let i = -7; i <= 7; i++) {
          const d = (i / max(rx, 0.8)) ** 2 + ((j - 6) / 6) ** 2;
          if (d <= 1) buf[(21 + j) * W + 11 + f * 19 + i] = rgb(d > 0.55 ? '#b8811c' : i < -rx * 0.2 ? '#ffe27a' : '#f2c230');
        }
    }
    // Third row: the pigeon's shadow, a blank, and a frame left empty.
    for (let i = 4; i < 16; i++) buf[46 * W + i] = buf[47 * W + i + 1] = rgb('#55306a');
    const x = w * 0.06,
      y = w * 0.06;
    g.fillStyle = '#f4f1ea';
    g.fillRect(0, 0, w, h);
    blit(g, buf, W, H, x, y, w - 2 * x, (w - 2 * x) * (H / W));
  },
});

// 3. A one-bit portrait, dithered the way the first Macintosh did it.
const face = () =>
  keep('onebit', () => {
    const W = 96,
      H = 120,
      f = new Float32Array(W * H);
    const n = noise('hair');
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        const u = (i - 48) / 26,
          v = (j - 50) / 33;
        let L = 0.75 - j / H * 0.35 + (i / W) * 0.2; // the backdrop
        const head = u * u + v * v;
        if (j > 88) {
          // Shoulders in a dark sweater.
          const s = abs1((i - 48) / 46) + (j - 88) / -40;
          if (s < 1) L = 0.18 + 0.12 * (1 - (i / W)) + 0.06 * sin(j * 0.9 + i * 0.2);
        }
        if (j > 74 && j < 96 && Math.abs(i - 48) < 10) L = 0.6 - (j - 74) / 60;
        if (head < 1) {
          const z = Math.sqrt(1 - head);
          L = clamp(0.15 + 0.85 * (-u * 0.55 - v * 0.35 + z * 0.75));
          // Eyes, brows, the shadow of the nose, the mouth.
          for (const s of [-1, 1]) {
            if (((u - s * 0.36) / 0.16) ** 2 + ((v + 0.08) / 0.07) ** 2 < 1) L = 0.12;
            if (((u - s * 0.36) / 0.2) ** 2 + ((v + 0.24) / 0.035) ** 2 < 1) L = 0.2;
          }
          if (u > -0.02 && u < 0.14 && v > -0.02 && v < 0.3) L *= 0.55;
          if (((u - 0.02) / 0.22) ** 2 + ((v - 0.5) / 0.04) ** 2 < 1) L = 0.25;
        }
        // Hair over the top and down one side.
        const hv = (j - 40) / 36,
          hu = (i - 47) / 30;
        if (hu * hu + hv * hv < 1 && (v < -0.45 + 0.1 * sin(u * 9) || u < -0.82 || (u > 0.85 && v < 0.4))) L = 0.08 + 0.18 * n.fbm(i * 0.3, j * 0.08, 2);
        f[j * W + i] = L;
      }
    // Atkinson's error diffusion: three quarters of the error passed on.
    const out = new Uint8Array(W * H);
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        const k = j * W + i,
          o = f[k] > 0.5 ? 1 : 0,
          e = (f[k] - o) / 8;
        out[k] = o;
        for (const [di, dj] of [[1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [0, 2]]) {
          const a = i + di,
            b = j + dj;
          if (a >= 0 && a < W && b < H) f[b * W + a] += e;
        }
      }
    return out;
  });
const abs1 = (v) => (v < 0 ? -v : v);
piece('onebit', {
  family: 'pixel',
  w: 900,
  h: 1250,
  px: 140000,
  by: 'Pell Gomez',
  edition: '3/10',
  title: 'Jules, 9 p.m.',
  year: 2025,
  paint(g, w, h, r) {
    print(g, w, h, r, this, (x, y, iw, ih) => {
      const bits = face(),
        ink = rgb('#1a1a1a'),
        pale = rgb('#efeee6');
      const buf = Array.from(bits, (b) => (b ? pale : ink));
      const s = min(iw / 96, ih / 120);
      blit(g, buf, 96, 120, x + (iw - 96 * s) / 2, y + (ih - 120 * s) / 2, 96 * s, 120 * s);
    }, { colour: '#f5f3ec', margin: 0.1 });
  },
});

// 4. Four greens, 160 by 144: a valley as a handheld would have shown it.
piece('gameboy', {
  family: 'pixel',
  w: 1000,
  h: 1100,
  px: 110000,
  by: 'Pell Gomez',
  edition: '12/25',
  title: 'Overworld',
  year: 2021,
  paint(g, w, h, r) {
    print(g, w, h, r, this, (x, y, iw, ih) => {
      const buf = keep('gameboy', () => {
        const W = 160,
          H = 144,
          out = new Array(W * H),
          n = noise('valley'),
          pal = ['#0f380f', '#306230', '#8bac0f', '#9bbc0f'].map(rgb);
        for (let j = 0; j < H; j++)
          for (let i = 0; i < W; i++) {
            const d = dither(i, j);
            let level = 3 - (j / 60) * 1.2 + (d - 0.5) * 0.9; // sky
            if (hypot(i - 118, j - 30) < 13) level = 3.4;
            const far = 62 + 18 * n.fbm(i * 0.02, 1, 3) - 8;
            const mid = 86 + 14 * n.fbm(i * 0.035, 5, 3);
            const river = 112 + 6 * sin(i * 0.05);
            if (j > far) level = 1.6 + (d - 0.5) * 0.6;
            if (j > mid) level = 1 + (j - mid) / 40 + (d - 0.5) * 0.8;
            if (j > river && j < river + 5 + i / 60) level = 3 + (((i + j) % 4) === 0 ? -1 : 0);
            if (j > river + 5 + i / 60) level = 0.8 + (d - 0.5) * 0.7;
            // Pines along the near bank.
            for (const t of [12, 30, 41, 130, 146]) {
              const top = river + 10 - 20;
              if (j > top && j < river + 14 && abs1(i - t) < (j - top) * 0.35) level = 0;
            }
            out[j * W + i] = pal[clamp(Math.round(level), 0, 3)];
          }
        return out;
      });
      g.fillStyle = '#c5c9b0';
      g.fillRect(x, y, iw, ih);
      const s = min(iw / 160, ih / 144) * 0.94;
      blit(g, buf, 160, 144, x + (iw - 160 * s) / 2, y + (ih - 144 * s) / 2, 160 * s, 144 * s);
    }, { colour: '#f3f0e6', margin: 0.1 });
  },
});

// 5. The one-line program, run: 10 PRINT CHR$(205.5+RND(1)); : GOTO 10.
piece('tenprint', {
  family: 'pixel',
  w: 1000,
  h: 800,
  px: 110000,
  paint(g, w, h, r) {
    const buf = keep('tenprint', () => {
      const W = 352,
        H = 232,
        out = new Array(W * H).fill(rgb('#6c5eb5'));
      const bg = rgb('#352879'),
        fg = rgb('#6c5eb5');
      for (let j = 16; j < 216; j++) for (let i = 16; i < 336; i++) out[j * W + i] = bg;
      // Text: set in an 8-pixel face and cut to one bit.
      const s = sheet(320, 24, 2);
      s.fillStyle = '#fff';
      s.font = 'bold 8px monospace';
      s.textBaseline = 'top';
      s.fillText('10 PRINT CHR$(205.5+RND(1)); : GOTO 10', 0, 0);
      s.fillText('RUN', 0, 8);
      const t = s.getImageData(0, 0, 320, 24).data;
      for (let j = 0; j < 16; j++) for (let i = 0; i < 320; i++) if (t[(j * 320 + i) * 4 + 3] > 110) out[(16 + j) * W + 16 + i] = fg;
      const coin = rng('ten-print');
      for (let row = 2; row < 25; row++)
        for (let col = 0; col < 40; col++) {
          if (row === 24 && col > 22) break;
          const back = coin() < 0.5;
          for (let k = 0; k < 8; k++)
            for (let d = 0; d < 2; d++) {
              const i = 16 + col * 8 + (back ? k : 7 - k) + d - (d && (back ? k === 7 : k === 0) ? 1 : 0),
                j = 16 + row * 8 + k;
              out[j * W + clamp(i, 16 + col * 8, 23 + col * 8)] = fg;
            }
        }
      return out;
    });
    g.fillStyle = '#1b1b1d';
    g.fillRect(0, 0, w, h);
    blit(g, buf, 352, 232, w * 0.05, h * 0.06, w * 0.9, w * 0.9 * (232 / 352));
  },
});
