// Esc-menu check: node tools/claude/checks/esc-menu.mjs (needs: node tools/claude/cam.mjs reload)
import { connect, gamePage } from '../lib.mjs';
const browser = await connect();
const page = await gamePage(browser, { width: 1280, height: 720 });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await page.evaluate(() => { claude.ui(true); claude.hold(false); });
await sleep(300);
await page.keyboard.press('Escape');
await sleep(500);
const a = await page.evaluate(() => document.querySelector('#panel').open);
// Same key, but with the default action prevented before the game's listener runs.
await page.evaluate(() => { if (document.querySelector('#panel').open) document.querySelector('#panel').close(); claude.hold(false);
  window.addEventListener('keydown', (e) => { if (e.code === 'Escape') e.preventDefault(); }, { capture: true }); });
await sleep(300);
await page.keyboard.press('Escape');
await sleep(500);
const b = await page.evaluate(() => document.querySelector('#panel').open);
console.log('Esc opens menu as shipped:', a, '| with preventDefault on Esc:', b);
await page.evaluate(() => { const d = document.querySelector('#panel'); if (d.open) d.close(); claude.hold(true); });
await browser.disconnect();
