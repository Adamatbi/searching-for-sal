// Generates the small-scale tour views. node tools/claude/views/gen-tiny.mjs
import { writeFileSync } from 'node:fs';
import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname);
const pad = (n) => String(n).padStart(2, '0');
const hard = Array.from({ length: 50 }, (_, i) => ({ name: 'h' + pad(i), mode: 'visit', d: 2, i, scale: 1.7, n: 2 }));
const medium = Array.from({ length: 20 }, (_, i) => ({ name: 'm' + pad(i), mode: 'visit', d: 1, i, scale: 1.7, n: 1 }));
// 8 mm: the same street spots seen from a mouse's mouse, plus the tube line.
const mm = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25].map((i) => ({
  name: 'mm' + pad(i),
  mode: 'visit',
  d: 2,
  i,
  scale: 0.9,
  n: 3,
}));
// The disused pneumatic line. West stops at x = -4 - d, east at 15.35 + d.
const W = (d) => -4 - d,
  E = (d) => 15.35 + d;
const tube = [
  { name: 't01-slot-west-sideb', x: W(7.18), z: 8.16, yaw: Math.PI / 2, pitch: -0.25, n: 3, level: 0 },
  { name: 't02-chute-west-sideb', x: W(7.33), z: 8.16, yaw: Math.PI / 2, pitch: -0.35, n: 3, level: -0.06 },
  { name: 't03-chamber-west-sideb', x: W(7.5), z: 8.12, yaw: Math.PI / 2, pitch: 0, n: 3, level: -0.155 },
  { name: 't04-tube-north-from-sideb', x: W(7.547), z: 7.6, yaw: 0, pitch: 0, n: 3, level: -0.155 },
  { name: 't05-tube-south-to-sideb', x: W(7.547), z: 5.0, yaw: Math.PI, pitch: 0, n: 3, level: -0.155 },
  { name: 't06-tube-mid-market', x: W(7.547), z: 0.9, yaw: 0, pitch: 0, n: 3, level: -0.155 },
  { name: 't07-chamber-coffee', x: W(7.5), z: -10.05, yaw: -Math.PI / 2, pitch: 0, n: 3, level: -0.155 },
  { name: 't08-slot-east-toys', x: E(7.18), z: 14.66, yaw: -Math.PI / 2, pitch: -0.25, n: 3, level: 0 },
  { name: 't09-chamber-east-lucas', x: E(7.5), z: -1.6, yaw: -Math.PI / 2, pitch: 0, n: 3, level: -0.155 },
  { name: 't10-tube-east-bell', x: E(7.547), z: -14.5, yaw: 0, pitch: 0, n: 3, level: -0.155 },
];
writeFileSync(path.join(here, 'tiny-hard.json'), JSON.stringify(hard, null, 1));
writeFileSync(path.join(here, 'tiny-medium.json'), JSON.stringify(medium, null, 1));
writeFileSync(path.join(here, 'tiny-8mm.json'), JSON.stringify(mm, null, 1));
writeFileSync(path.join(here, 'tiny-tube.json'), JSON.stringify(tube, null, 1));
console.log('wrote', hard.length, medium.length, mm.length, tube.length);
