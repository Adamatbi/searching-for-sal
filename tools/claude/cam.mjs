#!/usr/bin/env node
// Claude's camera for Searching for Sal.
//
//   node tools/claude/cam.mjs build                 rebuild review.html (src + probes)
//   node tools/claude/cam.mjs reload                rebuild and reload the game tab
//   node tools/claude/cam.mjs views views/street.json [--only a,b] [--dir run1] [--jpg 82]
//   node tools/claude/cam.mjs walk  x z yaw pitch [n] [level] [name]
//   node tools/claude/cam.mjs fly   x y z yaw pitch [n] [name]
//   node tools/claude/cam.mjs eval  "claude.info()"
//   node tools/claude/cam.mjs snap  [name]         picture of the view as it stands
//   node tools/claude/cam.mjs stop                  close the headless Chrome
//
// Yaw 0 looks toward -Z (north, toward Perry St), +yaw turns left (pi/2 looks west).
// n is the size index: 0 = 1.75 m, 1 = 34 cm, 2 = 7 cm, 3 = 8 mm.
import { connect, gamePage, shoot, readViews, arg, here, shotsDir, outDir } from './lib.mjs';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';

const [cmd, ...rest] = process.argv.slice(2).filter((a, i, all) => {
  // strip --flag value pairs from positional args
  if (a.startsWith('--')) return false;
  const prev = all[i - 1];
  return !(prev && prev.startsWith('--') && !['--reload'].includes(prev));
});
const W = Number(arg('w', 1600)),
  H = Number(arg('h', 900));
const jpg = arg('jpg') ? Number(arg('jpg')) : undefined;

function build() {
  execFileSync(process.execPath, [path.join(here, 'build-review.mjs')], { stdio: 'inherit' });
}

async function main() {
  if (cmd === 'build') return build();
  if (cmd === 'stop') {
    const pidFile = path.join(outDir, 'chrome.pid');
    if (existsSync(pidFile)) {
      try {
        process.kill(Number(readFileSync(pidFile, 'utf8')));
        console.log('stopped chrome');
      } catch (e) {
        console.log('chrome was not running');
      }
    }
    return;
  }
  const reload = cmd === 'reload' || !!arg('reload');
  if (reload || !existsSync(path.join(outDir, 'review.html'))) build();
  const browser = await connect();
  try {
    const page = await gamePage(browser, { reload, width: W, height: H });
    if (cmd === 'reload') {
      console.log(JSON.stringify(await page.evaluate(() => ({ gpu: claude.gpu(), info: claude.info(), errors: claude.errors() }))));
      return;
    }
    if (cmd === 'eval') {
      const expr = rest.join(' ');
      const value = await page.evaluate(async (e) => {
        const v = await (0, eval)(e);
        return v;
      }, expr);
      console.log(typeof value === 'string' ? value : JSON.stringify(value, null, 1));
      return;
    }
    if (cmd === 'walk' || cmd === 'fly') {
      const nums = rest.map(Number);
      const name = rest.find((r) => isNaN(Number(r))) || cmd + '-' + Date.now();
      const v =
        cmd === 'walk'
          ? { mode: 'walk', x: nums[0], z: nums[1], yaw: nums[2], pitch: nums[3], n: nums[4] || 0, level: nums[5] || 0 }
          : { mode: 'fly', x: nums[0], y: nums[1], z: nums[2], yaw: nums[3], pitch: nums[4], n: nums[5] || 0 };
      v.name = name;
      if (arg('t') !== undefined) v.t = Number(arg('t'));
      const dir = arg('dir') ? path.join(shotsDir, arg('dir')) : shotsDir;
      const { file, state } = await shoot(page, v, dir, { quality: jpg });
      console.log(path.relative(process.cwd(), file), JSON.stringify(state));
      return;
    }
    if (cmd === 'snap') {
      // The view as it stands, after a settle. For states set with eval.
      const name = rest[0] || 'snap-' + Date.now();
      const dir = arg('dir') ? path.join(shotsDir, arg('dir')) : shotsDir;
      await page.evaluate((ms) => claude.settle(ms), Number(arg('settle', 0)));
      const file = path.join(dir, name + (jpg ? '.jpg' : '.png'));
      (await import('node:fs')).mkdirSync(dir, { recursive: true });
      await page.screenshot({ path: file, type: jpg ? 'jpeg' : 'png', ...(jpg ? { quality: jpg } : {}) });
      console.log(path.relative(process.cwd(), file));
      return;
    }
    if (cmd === 'views') {
      const list = readViews(rest[0]);
      const only = arg('only') ? String(arg('only')).split(',') : null;
      const dir = arg('dir') ? path.join(shotsDir, arg('dir')) : path.join(shotsDir, path.basename(rest[0], '.json'));
      const report = [];
      for (const v of list) {
        if (only && !only.includes(v.name)) continue;
        const t0 = Date.now();
        const { file, state } = await shoot(page, v, dir, { quality: jpg });
        report.push({ name: v.name, file: path.relative(process.cwd(), file), ms: Date.now() - t0, ...state });
        console.log(v.name, '→', path.relative(process.cwd(), file), state.info.calls + ' calls', state.info.triangles + ' tris');
      }
      writeFileSync(path.join(dir, 'report.json'), JSON.stringify(report, null, 1));
      return;
    }
    console.log('unknown command', cmd);
  } finally {
    browser.disconnect();
  }
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
