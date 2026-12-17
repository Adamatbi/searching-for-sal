// Stand and wander in many kinds of place with the sound on while street
// time runs fast, and report anything that throws or stops the picture.
// node tools/claude/checks/soak.mjs [--seconds 8] [--speed 30]
// (needs: node tools/claude/cam.mjs reload)
// The frame loop reports a failed part once through console.error
// ("Searching for Sal: a fault in sound (reported once)."); the review build records those.
import { connect, gamePage, arg } from '../lib.mjs';
const seconds = +arg('seconds', 8),
  speed = +arg('speed', 30);
// [name, x, z, level, size]
const places = [
  ['street, spawn', -0.474, 9.43, 0, 0],
  ['street, east sidewalk at 7 cm', 13.2, -2.0, 0, 2],
  ['road grate at 8 mm', 2.146, 6.3, -0.118, 3],
  ['44 Hudson, stair hall, floor 2', -13.0, 12.0, 4.1, 0],
  ['44 Hudson, stair hall, floor 4', -13.0, 12.0, 10.4, 0],
  ['44 Hudson roof', -12.2, 11.2, 13.55, 0],
  ['47 Hudson roof', 23.5, 3.4, 13.55, 0],
  ['50 Hudson roof', -12.2, -19.1, 13.55, 0],
  ['51 Hudson roof at 7 cm', 23.5, -19.2, 13.55, 2],
  ['closed platform', 6.0, -4.0, -5.52, 0],
  ['closed platform at 7 cm', 8.6, -9.2, -5.52, 2],
  ['shrine slate at 7 cm', 4.2, -3.46, -5.259, 2],
  ['signal recess at 7 cm', 9.92, 1.881, -6.533, 2],
  ['bakery cellar', 12.6, 9.4, -2.68, 0],
  ['bakery cellar at 8 mm', 12.7, 9.7, -2.68, 3],
];
const browser = await connect();
let page = await gamePage(browser, { reload: true, width: 1280, height: 720 });
let bad = 0;
try {
  for (const [name, x, z, level, n] of places) {
    const r = await page.evaluate(
      async (x, z, level, n, seconds, speed) => {
        const c = window.claude;
        c.ui(true);
        try {
          window.probe.at(x, z, 0.3, 0, n, level);
        } catch (e) {
          return { skipped: e.message };
        }
        c.hold(false);
        // Real key events: the first one switches the sound on, as in play.
        c.press('KeyW', 1);
        c.press('ArrowRight', 1);
        const t0 = c.time().clock;
        const end = await c.play(seconds, () => {
          const { clock } = c.time();
          c.time(clock + speed / 60);
          return false;
        });
        c.release('KeyW');
        c.release('ArrowRight');
        c.hold(true);
        return { ...end, street: +(c.time().clock - t0).toFixed(0), sound: document.querySelector('#audio').title };
      },
      x,
      z,
      level,
      n,
      seconds,
      speed,
    );
    if (r.skipped) {
      console.log(`${name}: skipped (${r.skipped})`);
      continue;
    }
    const ok = !r.dead && !r.errors.length;
    if (!ok) bad++;
    console.log(
      `${name}: ${ok ? 'ok' : 'FAIL'} | ${r.frames} frames, ${r.street} s of street time, feet ${r.feet}, "${r.place}", ${r.sound === 'Mute sound' ? 'sound on' : 'SOUND OFF'}` +
        (r.dead ? ' | FRAME LOOP DEAD' : '') +
        (r.errors.length ? `\n   ${r.errors.join('\n   ').slice(0, 900)}` : ''),
    );
    if (r.dead) page = await gamePage(browser, { reload: true, width: 1280, height: 720 });
  }
} finally {
  browser.disconnect();
}
console.log(bad ? `${bad} places threw or froze` : 'nothing threw and nothing froze');
process.exitCode = bad ? 1 : 0;
