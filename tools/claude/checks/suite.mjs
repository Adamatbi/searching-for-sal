// Runs the project's own ?check suite on the test build and prints its verdict.
//   node build.mjs --test && node tools/claude/checks/suite.mjs
import path from 'node:path';
import { connect, root, until, patience, stopChrome } from '../lib.mjs';
import { pathToFileURL } from 'node:url';
// Off a Mac the check has the browser to itself: a second world beside the
// review build would take the machine's memory.
if (process.platform !== 'darwin') await stopChrome({ keep: true });
const browser = await connect();
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console.error: ' + m.text().slice(0, 300)); });
await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
const t0 = Date.now();
try {
  await page.goto(pathToFileURL(process.argv[2] || path.join(root, '.local/test.html')).href + '?check', { waitUntil: 'domcontentloaded', timeout: patience });
  await page.bringToFront();
  await until(page, () => [...document.querySelectorAll('body > pre')].some((p) => p.style.position === 'fixed'), 3 * patience);
  const text = await page.evaluate(() => [...document.querySelectorAll('body > pre')].find((p) => p.style.position === 'fixed').textContent);
  console.log(`?check finished in ${((Date.now() - t0) / 1000).toFixed(0)} s:\n` + text.slice(0, 6000));
  console.log(errors.length ? 'ERRORS:\n  ' + errors.slice(0, 12).join('\n  ') : 'no page errors, no console errors');
} catch (e) {
  console.log('check did not finish:', e.message, '\n', errors.slice(0, 12).join('\n  '));
} finally {
  await page.close();
  browser.disconnect();
}
