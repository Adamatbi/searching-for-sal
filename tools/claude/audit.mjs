#!/usr/bin/env node
// Random-point detail audit: what does a visitor see at a random free spot
// at a given size? Samples are seeded so runs are repeatable across builds.
//
//   node tools/claude/audit.mjs [--n 3] [--count 24] [--seed 7] [--region street|shops|up|roofs|yards|all] [--dir name]
//
// Writes jpgs plus audit.json (positions, what the centre ray hits) into
// tools/claude/shots/<dir>/ and a contact sheet.
import { connect, gamePage, shoot, arg, shotsDir } from './lib.mjs';
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const n = Number(arg('n', 3)),
  count = Number(arg('count', 24)),
  seed = Number(arg('seed', 7)),
  region = arg('region', 'all'),
  dir = path.join(shotsDir, arg('dir', `audit-${['175', '34', '7', '8mm'][n]}-${region}-s${seed}`));

let s = seed >>> 0 || 1;
const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const pick = (a) => a[Math.floor(rnd() * a.length)];

// Walkable regions in street metres. y is the floor the sample stands on.
const regions = {
  street: [
    { x: [-3.9, 1.6], z: [-22.5, 16.5], y: 0 }, // west sidewalk
    { x: [9.7, 15.3], z: [-22.5, 16.5], y: 0 }, // east sidewalk
    { x: [1.7, 9.6], z: [-22.5, 16.5], y: -0.12 }, // roadway
  ],
  shops: [
    { x: [-11.9, -4.1], z: [-22.8, 16.8], y: 0 },
    { x: [15.4, 23.2], z: [-22.8, 16.8], y: 0 },
  ],
  up: [4.1, 7.25, 10.4].flatMap((y) => [
    { x: [-11.9, -4.1], z: [-22.8, 16.8], y },
    { x: [15.4, 23.2], z: [-22.8, 16.8], y },
  ]),
};
// Flat roofs only: the footing filter drops 48's pitched roof and 49's mansard.
regions.roofs = [
  { x: [-11.9, -4.1], z: [-22.8, 16.8], y: 13.55 },
  { x: [15.4, 23.2], z: [-22.8, 16.8], y: 13.55 },
];
// Rear yards (yards.js: depth 11.06 to 18.0 behind each facade).
regions.yards = [
  { x: [-22.0, -15.1], z: [-22.8, 16.8], y: 0 },
  { x: [26.45, 33.3], z: [-22.8, 16.8], y: 0 },
];
regions.all = [...regions.street, ...regions.street, ...regions.shops, ...regions.up];

const browser = await connect();
const page = await gamePage(browser, { width: 1280, height: 720 });
const h = [1.75, 0.34, 0.07, 0.008][n];
const out = [];
let tries = 0;
while (out.length < count && tries < count * 60) {
  tries++;
  const r = pick(regions[region]);
  const x = r.x[0] + rnd() * (r.x[1] - r.x[0]),
    z = r.z[0] + rnd() * (r.z[1] - r.z[0]),
    yaw = rnd() * Math.PI * 2 - Math.PI,
    pitch = n >= 2 ? -0.12 - rnd() * 0.2 : -0.05;
  const ok = await page.evaluate(
    ({ x, z, h, y }) => {
      const f = claude.fn;
      try {
        if (!f.fits(x, z, h, y)) return false;
        const feet = f.footing(x, z, y, h);
        return Number.isFinite(feet) && Math.abs(feet - y) < 0.2;
      } catch (e) {
        return false;
      }
    },
    { x, z, h, y: r.y },
  );
  if (!ok) continue;
  const name = 'p' + String(out.length).padStart(2, '0');
  const { state } = await shoot(page, { name, x, z, yaw, pitch, n, level: r.y, settle: 500 }, dir, { quality: 82 });
  const hits = await page.evaluate(() => claude.pick(0, 0).slice(0, 2));
  const where = await page.evaluate(
    ({ x, z }) => {
      try {
        const a = claude.fn.address(x, z);
        return a;
      } catch (e) {
        return null;
      }
    },
    { x, z },
  );
  out.push({ name, x: +x.toFixed(3), z: +z.toFixed(3), y: r.y, yaw: +yaw.toFixed(3), pitch: +pitch.toFixed(3), n, where, hits, feet: state.feet });
  process.stdout.write(name + ' ');
}
writeFileSync(path.join(dir, 'audit.json'), JSON.stringify(out, null, 1));
console.log('\n' + out.length + ' samples in ' + tries + ' tries → ' + dir);
execFileSync(process.execPath, [path.join(path.dirname(new URL(import.meta.url).pathname), 'sheet.mjs'), dir, '--cols', '4', '--w', '480', '--per', '12', '--out', path.join(dir, 'sheet')], { stdio: 'inherit' });
await browser.disconnect();
