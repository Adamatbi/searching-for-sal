#!/usr/bin/env node
// Usability playtest with real keyboard input on the live game loop.
//   node tools/claude/playtest.mjs [--dir name]
// Writes screenshots and playtest.json to tools/claude/shots/<dir>/.
import { connect, gamePage, arg, shotsDir } from './lib.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';

const dir = path.join(shotsDir, arg('dir', 'playtest'));
mkdirSync(dir, { recursive: true });
const browser = await connect();
const page = await gamePage(browser, { reload: true, width: 1280, height: 720 });
const log = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const state = () =>
  page.evaluate(() => {
    const s = claude.state();
    const note = document.querySelector('#note');
    const guide = document.querySelector('#guide');
    return {
      ...s,
      note: note && !note.hidden ? note.textContent : null,
      guide: guide && !guide.hidden ? guide.textContent.trim().slice(0, 200) : null,
      timer: document.querySelector('#timer span')?.textContent,
      ratio: document.querySelector('#ratio')?.textContent,
    };
  });
async function shot(name) {
  await page.screenshot({ path: path.join(dir, name + '.jpg'), type: 'jpeg', quality: 80 });
}
async function hold(code, ms) {
  await page.keyboard.down(code);
  await sleep(ms);
  await page.keyboard.up(code);
  await sleep(120);
}
async function press(code) {
  await page.keyboard.press(code);
  await sleep(250);
}
async function step(name, fn) {
  const before = await state();
  const t0 = Date.now();
  let extra;
  try {
    extra = await fn();
  } catch (e) {
    extra = { error: String(e) };
  }
  const after = await state();
  const moved = Math.hypot(after.xyz[0] - before.xyz[0], after.xyz[2] - before.xyz[2]);
  const row = { name, ms: Date.now() - t0, moved: +moved.toFixed(3), dy: +(after.xyz[1] - before.xyz[1]).toFixed(3), dyaw: +(after.yaw - before.yaw).toFixed(3), before, after, extra };
  log.push(row);
  console.log(name.padEnd(28), 'moved', row.moved, 'dy', row.dy, 'dyaw', row.dyaw, after.note ? '| note: ' + after.note : '', extra ? JSON.stringify(extra).slice(0, 160) : '');
  return row;
}

// Live loop, HUD visible, a fresh easy round.
await page.evaluate(() => {
  claude.ui(true);
  claude.hold(false);
});
await sleep(1500);
await shot('00-first-frame-hud');
await step('fps at start view', async () =>
  page.evaluate(
    () =>
      new Promise((r) => {
        let n = 0;
        const t0 = performance.now();
        const tick = () => {
          n++;
          if (performance.now() - t0 < 3000) requestAnimationFrame(tick);
          else r({ fps: +((n * 1000) / (performance.now() - t0)).toFixed(1) });
        };
        requestAnimationFrame(tick);
      }),
  ),
);
await step('W 2s (walk north)', () => hold('KeyW', 2000));
await step('Shift+W 1s (run)', async () => {
  await page.keyboard.down('ShiftLeft');
  await hold('KeyW', 1000);
  await page.keyboard.up('ShiftLeft');
});
await step('ArrowLeft 1s (turn)', () => hold('ArrowLeft', 1000));
await step('H hint', async () => {
  await press('KeyH');
  await sleep(600);
  await shot('01-hint');
});
await step('H hint again', async () => {
  await press('KeyH');
  await sleep(600);
  await shot('02-hint-2');
});
await step('Q shrink to 34 cm', async () => {
  await press('KeyQ');
  await sleep(700);
  await shot('03-shrunk-34');
});
await step('W 2s at 34 cm', () => hold('KeyW', 2000));
await step('Q shrink to 7 cm', async () => {
  await press('KeyQ');
  await sleep(700);
});
await step('W 2s at 7 cm', () => hold('KeyW', 2000));
await step('Q shrink to 8 mm', async () => {
  await press('KeyQ');
  await sleep(700);
  await shot('04-8mm');
});
await step('W 3s at 8 mm', () => hold('KeyW', 3000));
await step('E E E grow back', async () => {
  for (let k = 0; k < 3; k++) await press('KeyE');
  await sleep(800);
});
await step('R reset', async () => {
  await press('KeyR');
  await sleep(500);
});
// Walk into Side B Records through its door from the sidewalk: teleport to
// the doorstep facing west, then hold W.
await step('teleport to Side B door', () => page.evaluate(() => claude.walk(-3.2, 12.0, Math.PI / 2, 0, 0, 0)));
await shot('05-sideb-door');
await step('W 3s into Side B', () => hold('KeyW', 3000));
await shot('06-inside-sideb');
// Tag test: go next to Sal on an easy round and press F.
await step('visit easy hide 0', () => page.evaluate(() => claude.visit(0, 0, 1.5, 0)));
await page.evaluate(() => claude.hold(false));
await sleep(400);
await step('F tag', async () => {
  await press('KeyF');
  await sleep(1800);
  await shot('07-after-tag');
  return page.evaluate(() => ({ dialog: document.querySelector('dialog[open]')?.textContent.trim().slice(0, 160) || null }));
});
await step('Escape menu', async () => {
  await press('Escape');
  await sleep(500);
  await shot('08-menu');
  return page.evaluate(() => ({ dialog: document.querySelector('dialog[open]')?.textContent.trim().slice(0, 200) || null }));
});
writeFileSync(path.join(dir, 'playtest.json'), JSON.stringify(log, null, 1));
await page.evaluate(() => claude.hold(true));
await browser.disconnect();
