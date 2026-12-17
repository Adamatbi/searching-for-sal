// Third hint and Esc round trip, with real key events.
//   node tools/claude/checks/hints3.mjs [--dir name]
import { connect, gamePage, arg, shotsDir } from '../lib.mjs';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const dir = path.join(shotsDir, arg('dir', 'hints3'));
mkdirSync(dir, { recursive: true });
const browser = await connect();
const page = await gamePage(browser, { reload: true, width: 1280, height: 720 });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const read = () =>
  page.evaluate(() => {
    const vis = (q) => {
      const e = document.querySelector(q);
      return e && !e.hidden && getComputedStyle(e).display !== 'none' ? e.textContent.trim().replace(/\s+/g, ' ').slice(0, 160) : null;
    };
    const s = claude.state();
    return { note: vis('#note'), guide: vis('#guide'), panel: document.querySelector('#panel')?.open, xyz: s.xyz, size: s.size };
  });
const shot = (n) => page.screenshot({ path: path.join(dir, n + '.jpg'), type: 'jpeg', quality: 82 });
const hold = async (key, ms) => {
  await page.keyboard.down(key);
  await sleep(ms);
  await page.keyboard.up(key);
};
await page.evaluate(() => {
  claude.ui(true);
  claude.hold(false);
});
await sleep(400);
for (let k = 1; k <= 3; k++) {
  await page.keyboard.press('KeyH');
  await sleep(700);
  console.log('H' + k, JSON.stringify(await read()));
  await shot('h' + k);
}
await hold('KeyW', 1500);
await sleep(200);
console.log('walk 1.5 s', JSON.stringify(await read()));
await shot('h3-walk');
await page.keyboard.press('KeyQ');
await sleep(900);
await page.keyboard.press('KeyQ');
await sleep(900);
console.log('7 cm', JSON.stringify(await read()));
await shot('h3-7cm');
await page.keyboard.press('Escape');
await sleep(500);
const opened = await read();
await page.keyboard.press('Escape');
await sleep(500);
const closed = await read();
const t0 = await page.evaluate(() => claude.state().xyz);
await hold('KeyW', 600);
const t1 = await page.evaluate(() => claude.state().xyz);
console.log('Esc 1 panel open:', opened.panel, '| Esc 2 panel open:', closed.panel, '| moves after resume:', JSON.stringify(t0) !== JSON.stringify(t1));
await page.evaluate(() => claude.hold(true));
await browser.disconnect();
