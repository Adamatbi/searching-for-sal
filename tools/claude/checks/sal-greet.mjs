// Watch Sal notice the player, then tag him and watch the cap tip.
//   node tools/claude/checks/sal-greet.mjs [--d 2] [--i 12] [--scale 1.7] [--n 2] [--dir name]
import { connect, gamePage, arg, shotsDir } from '../lib.mjs';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const d = Number(arg('d', 2)),
  i = Number(arg('i', 12)),
  scale = Number(arg('scale', 1.7)),
  n = Number(arg('n', d));
const dir = path.join(shotsDir, arg('dir', 'sal-greet'));
mkdirSync(dir, { recursive: true });
const browser = await connect();
const page = await gamePage(browser, { reload: true, width: 1280, height: 720 });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = (name) => page.screenshot({ path: path.join(dir, name + '.jpg'), type: 'jpeg', quality: 84 });
let where = await page.evaluate((a) => claude.visit(a.d, a.i, a.scale, a.n), { d, i, scale, n });
const approach = Number(arg('approach', 0));
if (approach) {
  // Stand `approach` Sal-heights in front of him, on his own floor, aiming at his chest.
  where = await page.evaluate((k) => {
    const T = claude.fn.T;
    let sal = null;
    claude.fn.scene.traverse((o) => { if (o.name === 'Sal') sal = o; });
    const b = new T.Box3().setFromObject(sal);
    const c = b.getCenter(new T.Vector3()), h = b.max.y - b.min.y;
    const e = claude.fn.eye.position;
    let dx = e.x - c.x, dz = e.z - c.z;
    const m = Math.hypot(dx, dz) || 1;
    dx /= m; dz /= m;
    const x = c.x + dx * k * h, z = c.z + dz * k * h;
    const yaw = Math.atan2(dx, dz);
    const s = claude.walk(x, z, yaw, 0, claude.state().size, b.min.y);
    const eyeY = claude.fn.eye.position.y;
    const pitch = Math.atan2(c.y + 0.1 * h - eyeY, k * h);
    return { ...claude.walk(x, z, yaw, pitch, claude.state().size, b.min.y), salH: h, salC: c.toArray() };
  }, approach);
}
console.log('visit', JSON.stringify(where).slice(0, 200));
await page.evaluate(() => {
  claude.ui(true);
  claude.hold(false);
});
for (const [ms, name] of [
  [120, 'a-arrive'],
  [500, 'b-notice'],
  [700, 'c-salute'],
  [1600, 'd-after'],
]) {
  await sleep(ms);
  await shot(name);
}
await page.keyboard.press('KeyF');
for (const [ms, name] of [
  [250, 'e-tip'],
  [450, 'f-nod'],
  [500, 'g-laugh'],
]) {
  await sleep(ms);
  await shot(name);
}
const won = await page.evaluate(() => !!document.querySelector('dialog[open]'));
console.log('dialog open after F:', won);
await page.evaluate(() => claude.hold(true));
await browser.disconnect();
