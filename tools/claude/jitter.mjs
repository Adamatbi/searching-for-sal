#!/usr/bin/env node
// Does the picture hold still when the eye moves by a hair?
//
//   node tools/claude/jitter.mjs views/jitter.json [--only a,b] [--dir tmp/jitter]
//        [--frames 5] [--step 1e-6] [--settle 250] [--w 960 --h 540] [--eval "js"]
//
// Each view is drawn `frames` times. Between frames the eye is moved `step`
// metres (a micrometre by default) along a fixed slanting direction, the
// direction of view unchanged. At that step nothing nearer than the near
// plane moves by a tenth of a pixel, so whatever differs between two frames
// is not parallax: it is arithmetic. With --step 0 the same view is drawn
// again and again, which measures what changes with no movement at all
// (dither, exposure, anything on a clock).
//
// For each view the tool writes the frames, a picture of the differences
// (eight times amplified) and a line of numbers:
//   jumped   pixels whose colour changed by more than 16 of 255, per frame
//   moved    the same above 6 of 255
//   mean     mean change of all pixels, of 255
// --eval runs JavaScript in the page first (to switch a feature off).
import { connect, gamePage, readViews, arg, shotsDir } from './lib.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const file = process.argv[2];
const W = Number(arg('w', 960)),
  H = Number(arg('h', 540));
const frames = Number(arg('frames', 5)),
  step = Number(arg('step', 1e-6)),
  settle = Number(arg('settle', 250));
const dir = path.join(shotsDir, String(arg('dir', 'tmp/jitter')));
const only = arg('only') ? String(arg('only')).split(',') : null;
mkdirSync(dir, { recursive: true });

async function compare(a, b, out) {
  const [p, q] = await Promise.all([a, b].map((f) => sharp(f).removeAlpha().raw().toBuffer({ resolveWithObject: true })));
  const { width, height } = p.info,
    n = width * height;
  const heat = Buffer.alloc(n * 3);
  let jumped = 0,
    moved = 0,
    total = 0;
  for (let i = 0; i < n; i++) {
    const k = i * 3;
    const d = Math.max(
      Math.abs(p.data[k] - q.data[k]),
      Math.abs(p.data[k + 1] - q.data[k + 1]),
      Math.abs(p.data[k + 2] - q.data[k + 2]),
    );
    total += d;
    if (d > 6) moved++;
    if (d > 16) jumped++;
    const v = Math.min(255, d * 8);
    heat[k] = v;
    heat[k + 1] = d > 16 ? 60 : v;
    heat[k + 2] = d > 16 ? 60 : v;
  }
  if (out) await sharp(heat, { raw: { width, height, channels: 3 } }).png().toFile(out);
  return { jumped, moved, mean: total / n, n };
}

const browser = await connect();
const report = [];
try {
  const page = await gamePage(browser, { width: W, height: H });
  if (arg('eval')) console.log('eval:', JSON.stringify(await page.evaluate((e) => (0, eval)(e), String(arg('eval')))));
  for (const view of readViews(file)) {
    if (only && !only.includes(view.name)) continue;
    const v = { mode: 'walk', n: 0, level: 0, pitch: 0, ...view };
    // Stand there once, by the game's own footing, and note where the eye is.
    const base = await page.evaluate(async (v) => {
      const c = window.claude;
      c.hold(true);
      c.ui(false);
      if (v.t !== undefined) c.time(v.t);
      const s = v.mode === 'fly' ? c.fly(v.x, v.y, v.z, v.yaw, v.pitch, v.n) : c.walk(v.x, v.z, v.yaw, v.pitch, v.n, v.level);
      await c.settle(2500);
      return s;
    }, v);
    const [x, y, z] = base.xyz;
    // A slanting direction, so that no axis is spared.
    const lateral = [Math.cos(v.yaw), 0, -Math.sin(v.yaw)];
    const move = [0.74 * lateral[0], 0.38, 0.74 * lateral[2]];
    const files = [];
    for (let k = 0; k < frames; k++) {
      const at = [x + move[0] * k * step, y + move[1] * k * step, z + move[2] * k * step];
      await page.evaluate(
        async (at, v, settle) => {
          const c = window.claude;
          c.fly(at[0], at[1], at[2], v.yaw, v.pitch, v.n);
          await c.settle(settle);
        },
        at,
        v,
        settle,
      );
      const f = path.join(dir, `${v.name}-${k}.png`);
      await page.screenshot({ path: f, type: 'png' });
      files.push(f);
    }
    const rows = [];
    for (let k = 1; k < files.length; k++)
      rows.push(await compare(files[k - 1], files[k], path.join(dir, `${v.name}-diff-${k}.png`)));
    const mean = (key) => rows.reduce((s, r) => s + r[key], 0) / rows.length;
    const line = {
      name: v.name,
      size: v.n,
      eye: base.xyz,
      here: base.here,
      jumped: Math.round(mean('jumped')),
      moved: Math.round(mean('moved')),
      mean: +mean('mean').toFixed(3),
      percent: +((100 * mean('jumped')) / rows[0].n).toFixed(2),
      worst: Math.max(...rows.map((r) => r.jumped)),
    };
    report.push(line);
    console.log(
      `${v.name.padEnd(22)} n=${v.n}  jumped ${String(line.jumped).padStart(7)} (${line.percent}%)  moved ${String(line.moved).padStart(7)}  mean ${line.mean}  worst ${line.worst}`,
    );
  }
  const errors = await page.evaluate(() => window.claude.errors());
  if (errors.length) console.log('errors:', errors.slice(-5));
  writeFileSync(path.join(dir, 'report.json'), JSON.stringify({ step, frames, width: W, height: H, report }, null, 1));
} finally {
  browser.disconnect();
}
