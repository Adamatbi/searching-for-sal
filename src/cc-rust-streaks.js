// Rust running down the brick. Every fire escape landing on the block
// hangs on two diagonal braces bolted to the wall through iron plates, and
// every rain for a hundred years has washed a little of the plates down
// the face below them: a stain that starts dark and orange right under
// the plate and runs down in thin fingers, each its own length, fading
// out into the mortar. The ones under the top landings are the longest.
import { plane, group, canvas, pi } from './render.js';

const { floor } = Math;

function seeded(s) {
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// A few different stains, so no two plates look alike.
const kinds = 4;
function paint(k) {
  canvas('ccRust' + k, 64, 320, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const r = seeded(4099 + k * 613);
    // The wash right under the plate.
    const g = c.createLinearGradient(0, 0, 0, 60);
    g.addColorStop(0, 'rgba(112,50,20,1)');
    g.addColorStop(1, 'rgba(140,72,32,0.15)');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(8, 0);
    c.lineTo(56, 0);
    c.quadraticCurveTo(48, 40, 34, 64);
    c.quadraticCurveTo(18, 40, 8, 0);
    c.fill();
    // The fingers, each following its own wobble down the wall.
    const n = 4 + floor(r() * 4);
    for (let i = 0; i < n; i++) {
      let x = 12 + r() * 40;
      const len = 60 + Math.pow(r(), 0.7) * 255,
        wide = 6 + r() * 9,
        tone = 0.75 + r() * 0.25;
      for (let y = 0; y < len; y += 2) {
        const u = y / len,
          a = tone * Math.pow(1 - u, 0.6);
        x += (r() - 0.5) * 0.7;
        c.fillStyle = `rgba(${130 + floor(u * 30)},${62 + floor(u * 20)},${26 + floor(u * 10)},${a})`;
        c.fillRect(x - (wide * (1 - u * 0.6)) / 2, y, wide * (1 - u * 0.6), 2.2);
      }
      // A darker bead where a drip stopped.
      if (r() < 0.5) {
        c.fillStyle = `rgba(96,44,18,${tone * 0.35})`;
        c.beginPath();
        c.arc(x, len, wide * 0.6, 0, 2 * pi);
        c.fill();
      }
    }
  });
}
export function rustStreaks() {
  for (let k = 0; k < kinds; k++) paint(k);
  // The fire escapes, in each building's facade frame: the brick face is
  // at z 0.133 and the brace plates at x +-2.642, their bottoms 0.064 m
  // below the plate centre.
  const escapes = [
    [0, -4, 12, pi / 2],
    [3, 15.35, 2, -pi / 2],
    [5, 15.35, -8, -pi / 2],
    [7, 15.35, -18, -pi / 2],
  ];
  const floors = [0, 4.1, 7.25, 10.4];
  for (const [id, x, z, yaw] of escapes) {
    const r = seeded(77 + id * 31);
    group(x, 0, z, yaw, () => {
      for (const j of [2, 3])
        for (const s of [-1, 1]) {
          const top = floors[j] + 0.24 - 0.969 + 0.01 - 0.07,
            h = (j === 3 ? 0.8 : 0.55) + r() * 0.6,
            k = floor(r() * kinds);
          plane(s * 2.642 + (r() - 0.5) * 0.01, top - h / 2, 0.138, 0.2, h, 0xffffff, 'ccRust' + k, 0, 0, 0, 'powder');
        }
    });
  }
}
