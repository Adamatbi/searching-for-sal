// Invisible floors and walking inside meshes.
//   node tools/claude/cam.mjs build && node tools/claude/cam.mjs reload
//   node tools/claude/checks/floors.mjs [--step 0.25] [--sizes 1.75,0.07] [--only roofs]
// For every walkable grid point at each level, compares the footing the game
// walks on with the first visible surface straight below it (float), and
// looks for anything visible inside the body column (buried).
import { connect, gamePage, arg } from '../lib.mjs';

const step = +arg('step', 0.25);
const sizes = arg('sizes', '1.75,0.07').split(',').map(Number);
const only = arg('only', '');
const W = [-11.9, -4.05],
  E = [15.4, 23.25],
  Z = [-22.8, 16.8];
const regions = [
  ['street-west', [-3.95, 1.6], [-22.5, 16.5], 0],
  ['street-east', [9.7, 15.3], [-22.5, 16.5], 0],
  ['road', [1.7, 9.6], [-22.5, 16.5], -0.12],
  ...[0, 4.1, 7.25, 10.4].flatMap((y) => [
    [`west-${y}`, W, Z, y],
    [`east-${y}`, E, Z, y],
  ]),
  ['roofs-west', W, Z, 13.55],
  ['roofs-east', E, Z, 13.55],
  // Rear yards (yards.js: depth 11.06 to 18.0 behind each facade).
  ['yards-west', [-22.0, -15.1], Z, 0],
  ['yards-east', [26.45, 33.3], Z, 0],
].filter(([name]) => !only || name.startsWith(only));

const browser = await connect();
const page = await gamePage(browser, { width: 640, height: 360 });
const rows = [];
for (const h of sizes)
  for (const [name, [x0, x1], [z0, z1], y] of regions) {
    const r = await page.evaluate(
      ({ x0, x1, z0, z1, y, step, h }) => {
        const f = claude.floors(x0, x1, z0, z1, y, step, h);
        const worst = f.float.sort((a, b) => b.gap - a.gap).slice(0, 3);
        return { samples: f.samples, float: f.float.length, buried: f.buried.length, worst, buriedAt: f.buried.slice(0, 3) };
      },
      { x0, x1, z0, z1, y, step, h },
    );
    rows.push({ h, name, ...r });
    const w = r.worst.map((p) => `(${p.x},${p.z}) ${p.gap} m over ${p.color ?? p.geo}`).join('; ');
    console.log(`${String(h).padEnd(5)} ${name.padEnd(12)} samples ${String(r.samples).padStart(5)}  float ${String(r.float).padStart(4)}  buried ${String(r.buried).padStart(4)}  ${w}`);
  }
await browser.disconnect();
