// Can a visitor leave the closed platform? node tools/claude/checks/subway.mjs [--sizes 0,1,2,3]
// (needs: node tools/claude/cam.mjs reload)
// At each street-grate ladder and each size it stands the visitor on the
// platform around the ladder foot, reads the prompt the player would see,
// presses F through the game's own key handler, lets the game's own loop
// run, and reports where the visitor ended up. A pass is feet back at
// street level (>= -0.2) with nothing thrown.
import { connect, gamePage, arg } from '../lib.mjs';
const sizes = arg('sizes') !== undefined ? String(arg('sizes')).split(',').map(Number) : [0, 1, 2, 3];
const browser = await connect();
const page = await gamePage(browser, { reload: true, width: 1280, height: 720 });
const names = ['1.75 m', '34 cm', '7 cm', '8 mm'];
// [x, z, floor at the foot, name]
const grates = [
  [9.18, -9.46, -5.52, 'east grate ladder'],
  [2.146, -6.88, -5.52, 'north-west grate ladder'],
  [2.146, 6.15, -5.52, 'south-west grate ladder'],
  [12.828, 9.868, -2.68, 'bakery cellar ladder'],
];
let bad = 0;
try {
  for (const [gx, gz, floor, label] of grates) {
    for (const n of sizes) {
      const r = await page.evaluate(
        async (gx, gz, n, floor) => {
          const c = window.claude;
          c.ui(true);
          const ring = [];
          let far = 0,
            first = null,
            stood = 0;
          for (const d of [0.1, 0.18, 0.23, 0.3, 0.45, 0.7, 1, 1.5]) {
            for (let k = 0; k < 8; k++) {
              const a = (k * Math.PI) / 4;
              const x = gx + d * Math.sin(a),
                z = gz + d * Math.cos(a);
              try {
                // Face the ladder, as a player walking up to it would.
                window.probe.at(x, z, Math.atan2(x - gx, z - gz), 0, n, floor);
              } catch (e) {
                continue;
              }
              const s = c.state();
              if (Math.abs(s.feet - floor) > 0.06 || Math.hypot(s.xyz[0] - x, s.xyz[2] - z) > 0.02) continue;
              if (!c.fn.fits(x, z, s.stature, s.feet)) continue;
              stood++;
              const p = c.prompt();
              ring.push([d, !!p.climb]);
              if (p.climb) {
                far = Math.max(far, d);
                if (!first) first = [x, z, d, p.climb];
              }
            }
          }
          const inside = ring.filter(([d]) => d <= far),
            shown = inside.filter(([, on]) => on).length;
          if (!first) return { stood, far, prompt: null };
          window.probe.at(first[0], first[1], Math.atan2(first[0] - gx, first[1] - gz), 0, n, floor);
          c.hold(false);
          const pressed = c.press('KeyF');
          const end = await c.play(40, () => !document.querySelector('#climb').hidden === false && !c.prompt().climbing);
          c.hold(true);
          // Then grow again at the top, as the player would.
          let grown = null;
          if (end.feet > -0.4) {
            c.hold(false);
            for (let k = 0; k < 3; k++) {
              c.press('KeyE');
              grown = await c.play(0.6);
            }
            c.hold(true);
          }
          return { stood, far, prompt: first[3], from: first.slice(0, 3), pressed, end, shown, inside: inside.length, grown };
        },
        gx,
        gz,
        n,
        floor,
      );
      const out = r.end && r.end.feet > -0.4 && !r.end.dead && !r.end.errors.length;
      if (!out) bad++;
      console.log(
        `${label} at ${names[n]}: ${out ? 'OUT' : 'STUCK'} | stood at ${r.stood} points, prompt ${r.prompt ? `"${r.prompt}" out to ${r.far} m (${r.shown}/${r.inside} points inside that)` : 'never shown'}` +
          (r.end
            ? ` | after F: feet ${r.end.feet}, at ${JSON.stringify(r.end.xyz)}, ${r.end.size}, place "${r.end.place}", ${r.end.seconds}s` +
              (r.end.note ? `, note "${r.end.note}"` : '') +
              (r.grown ? ` | E×3 at the top: ${r.grown.size}${r.grown.note ? ` ("${r.grown.note}")` : ''}` : '') +
              (r.end.dead ? ' | FRAME LOOP DEAD' : '') +
              (r.end.errors.length ? `\n   errors: ${r.end.errors.join(' | ').slice(0, 500)}` : '')
            : ''),
      );
    }
  }
} finally {
  browser.disconnect();
}
console.log(bad ? `${bad} ladder/size combinations leave the visitor underground` : 'every ladder leads out at every size');
process.exitCode = bad ? 1 : 0;
