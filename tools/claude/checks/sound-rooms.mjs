// Sounds made in a room stay in that room: node tools/claude/checks/sound-rooms.mjs
// (needs: node tools/claude/cam.mjs reload)
// Presses a real key so the sound engine runs, stands the visitor in and
// around the Night Owl and Luca's, and reads what the engine says reaches
// the listener (audio.heard(): name, room, level, tone ceiling in Hz).
import { connect, gamePage } from '../lib.mjs';
const browser = await connect();
const page = await gamePage(browser, { reload: true, width: 1280, height: 720 });
const places = [
  // name, x, z, floor, sound, test(level, ceiling)
  ['inside the Night Owl', 19.2, -8.6, 0, 'trio', (g, lp) => g > 0.15 && lp > 10000],
  ['next door south (47), by the party wall', 19.5, -2.6, 0, 'trio', (g, lp) => g < 0.03 && lp <= 350],
  ['next door north (51), by the party wall', 19.5, -13.5, 0, 'trio', (g, lp) => g < 0.03 && lp <= 350],
  ['two doors away (45)', 19.5, 8.5, 0, 'trio', (g) => g < 0.01],
  ['on the pavement outside the Night Owl', 12.5, -9.5, 0, 'trio', (g, lp) => g > 0.02 && g < 0.2 && lp < 2500],
  ['the flat above the Night Owl', 19.5, -9.5, 4.1, 'trio', (g, lp) => g < 0.03 && lp <= 700],
  // The oven is a recording, and the review build carries none. It is
  // checked on the real build by notes.mjs ("by Luca's oven the fire is heard").
];
let bad = 0;
try {
  for (const [name, x, z, level, key, test] of places) {
    const r = await page.evaluate(
      async (x, z, level, key) => {
        const c = window.claude;
        c.ui(true);
        c.walk(x, z, 0, 0, 0, level);
        c.hold(false);
        // A real key event: the first W A S D, Q E F H or arrow key switches the sound on, as in play.
        c.press('ArrowRight', 1);
        await c.play(1.2, () => false);
        c.release('ArrowRight');
        const heard = c.fn.audio.heard();
        c.hold(true);
        const s = c.state();
        return { heard, on: document.querySelector('#audio').title, at: [s.x, s.z, s.feet ?? s.y] };
      },
      x, z, level, key,
    );
    const v = r.heard.find((h) => h[0] === key && (key !== 'trio' || h[1] === 'club')) || [key, '', 0, 0];
    const ok = r.on === 'Mute sound' && test(v[2], v[3]);
    if (!ok) bad++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${key} ${v[2]} under ${v[3]} Hz | all: ${r.heard.map((h) => h[0] + '/' + h[1] + ' ' + h[2]).join(', ') || 'nothing'}${r.on === 'Mute sound' ? '' : ' | SOUND IS OFF'}`);
  }
  const errors = await page.evaluate(() => window.__claudeErrors || []);
  if (errors.length) { bad++; console.log('errors: ' + errors.join(' | ').slice(0, 500)); }
} finally {
  browser.disconnect();
}
console.log(bad ? `FAIL ${bad}` : `PASS ${places.length} of ${places.length}`);
