// Shared driver for Claude's review tools. Keeps one headless Chrome alive
// (remote debugging on port 9333) with the review build loaded, so camera
// scripts can connect, shoot and disconnect without rebuilding the world.
import puppeteer from 'puppeteer-core';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

export const here = path.dirname(fileURLToPath(import.meta.url));
export const root = path.resolve(here, '../..');
export const outDir = path.join(here, 'out');
export const shotsDir = path.join(here, 'shots');
mkdirSync(outDir, { recursive: true });
mkdirSync(shotsDir, { recursive: true });

// The browser to drive. Set CLAUDE_CHROME to a Chrome or Chromium binary on
// a machine that keeps it elsewhere, for example one fetched with
// `npx puppeteer browsers install chrome`.
const CHROME =
  process.env.CLAUDE_CHROME ||
  [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    // A Claude cloud session keeps its Chromium here.
    '/opt/pw-browsers/chromium',
  ].find((file) => existsSync(file));
const mac = process.platform === 'darwin';
// A cloud session has no GPU. Of the software renderers its Chromium offers,
// Mesa's lavapipe builds the world fastest (about 50 s once its shaders are
// cached, against 80 s) and draws a 960 by 540 frame in about 3 s, the same
// as the others. Set CLAUDE_WEBGL_RENDERER to choose another.
if (!mac && existsSync('/opt/lavapipe/use-lavapipe.sh'))
  process.env.CHROMIUM_WEBGL_RENDERER = process.env.CLAUDE_WEBGL_RENDERER || 'lavapipe-patched';
// How long to wait for the world to be built. Seconds on a Mac, minutes here.
export const patience = mac ? 180000 : 900000;
const PORT = Number(process.env.CLAUDE_CDP_PORT || 9333);
// The browser's own profile: caches and local history, never project
// content. It is ignored by git (see .gitignore) and rebuilt on demand.
const PROFILE = process.env.CLAUDE_CHROME_PROFILE || path.join(here, '.chrome-profile');
export const reviewURL = (file = path.join(outDir, 'review.html')) => pathToFileURL(file).href;

async function alive() {
  try {
    const r = await fetch(`http://127.0.0.1:${PORT}/json/version`);
    return r.ok;
  } catch {
    return false;
  }
}

export async function startChrome({ width = 1600, height = 900 } = {}) {
  if (await alive()) return;
  const args = [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${PROFILE}`,
    `--window-size=${width},${height}`,
    // Metal on a Mac. Elsewhere there is usually no GPU, and the software
    // renderer draws the same picture many times more slowly.
    mac ? '--use-angle=metal' : '--use-angle=swiftshader',
    ...(mac ? [] : ['--no-sandbox', '--disable-dev-shm-usage']),
    '--enable-gpu',
    '--ignore-gpu-blocklist',
    '--enable-unsafe-swiftshader',
    '--autoplay-policy=no-user-gesture-required',
    '--mute-audio',
    '--allow-file-access-from-files',
    '--enable-precise-memory-info',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows',
    'about:blank',
  ];
  if (!CHROME) throw Error('No Chrome found. Install one and set CLAUDE_CHROME to its path.');
  const child = spawn(CHROME, args, { detached: true, stdio: 'ignore' });
  child.unref();
  writeFileSync(path.join(outDir, 'chrome.pid'), String(child.pid));
  for (let k = 0; k < 100; k++) {
    if (await alive()) return;
    await new Promise((r) => setTimeout(r, 150));
  }
  throw Error('Chrome did not open its debugging port');
}

export async function connect() {
  await startChrome();
  const browser = await puppeteer.connect({
    browserURL: `http://127.0.0.1:${PORT}`,
    defaultViewport: null,
    // One call into the page can take minutes on a software renderer.
    protocolTimeout: mac ? 180000 : 1800000,
  });
  return browser;
}
// Wait until a test run in the page is true, asking from this side every
// half second. Puppeteer's own waitForFunction polls from inside the page,
// and under a software renderer, where the page is busy drawing, it was
// seen to answer seven minutes late.
export async function until(page, test, timeout = patience) {
  for (const end = Date.now() + timeout; ; ) {
    if (await page.evaluate(test).catch(() => false)) return;
    if (Date.now() > end) throw Error('Waited ' + Math.round(timeout / 1000) + ' s for the page');
    await new Promise((r) => setTimeout(r, 500));
  }
}
// Stop the browser this tool started and wait for its port to close.
export async function stopChrome() {
  const pidFile = path.join(outDir, 'chrome.pid');
  if (!existsSync(pidFile)) return false;
  const pid = Number(readFileSync(pidFile, 'utf8'));
  try {
    process.kill(pid);
  } catch {
    return false;
  }
  for (let k = 0; k < 80 && (await alive()); k++) {
    if (k === 40)
      try {
        process.kill(pid, 'SIGKILL');
      } catch {}
    await new Promise((r) => setTimeout(r, 150));
  }
  return true;
}

// Find (or open) the game tab. reload=true navigates fresh (after a rebuild).
export async function gamePage(browser, { reload = false, width = 1600, height = 900, file } = {}) {
  const url = reviewURL(file);
  let page = (await browser.pages()).find((p) => p.url().startsWith('file://') && p.url().includes('review'));
  // Off a Mac a reload starts a new browser on the same profile, which
  // keeps the compiled shaders. The old world is then never torn down
  // beside the new one on a renderer with one thread to do both. The
  // caller keeps its handle, which is pointed at the new browser.
  if (page && reload && !mac) {
    await browser.disconnect().catch(() => {});
    await stopChrome();
    const next = await connect();
    for (const method of ['disconnect', 'pages', 'newPage', 'close']) browser[method] = (...a) => next[method](...a);
    page = null;
  } else if (page && reload) {
    page.close({ runBeforeUnload: false }).catch(() => {});
    page = null;
  }
  const fresh = !page;
  if (!page) page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  if (!page.__claudeHooked) {
    page.__claudeHooked = true;
    page.on('console', (m) => {
      if (['error', 'warn'].includes(m.type())) console.error('[page ' + m.type() + ']', m.text().slice(0, 400));
    });
    page.on('pageerror', (e) => console.error('[pageerror]', String(e).slice(0, 600)));
  }
  if (fresh || reload) {
    const t0 = Date.now();
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: patience });
    await until(page, () => !!(window.claude && window.claude.ready() && !document.querySelector('#loading')));
    console.error('[claude] world built in', ((Date.now() - t0) / 1000).toFixed(1), 's');
    await page.evaluate(() => {
      window.claude.hold(true);
      window.claude.ui(false);
    });
  } else {
    const w = await page.evaluate(() => innerWidth);
    if (w !== width) await page.setViewport({ width, height, deviceScaleFactor: 1 });
  }
  return page;
}

// views: { name, mode: 'walk'|'fly', x, y, z, yaw, pitch, n, level, t, settle, step }
export async function shoot(page, view, dir = shotsDir, { quality } = {}) {
  const v = { mode: 'walk', n: 0, level: 0, pitch: 0, settle: 900, ...view };
  const state = await page.evaluate(async (v) => {
    const c = window.claude;
    c.hold(true);
    c.ui(!!v.ui);
    if (v.t !== undefined) c.time(v.t);
    const s =
      v.mode === 'visit'
        ? c.visit(v.d, v.i, v.scale ?? 1, v.n ?? v.d)
        : v.mode === 'fly'
          ? c.fly(v.x, v.y, v.z, v.yaw, v.pitch, v.n)
          : c.walk(v.x, v.z, v.yaw, v.pitch, v.n, v.level);
    if (v.turn || v.tilt !== undefined) c.turn(v.turn || 0, v.tilt);
    if (v.step) await c.step(v.step);
    await c.settle(v.settle);
    return { ...s, info: c.info(), errors: c.errors().slice(-5) };
  }, v);
  mkdirSync(dir, { recursive: true });
  const ext = quality ? 'jpg' : 'png';
  const file = path.join(dir, v.name + '.' + ext);
  await page.screenshot({ path: file, type: quality ? 'jpeg' : 'png', ...(quality ? { quality } : {}) });
  return { file, state };
}

export function readViews(file) {
  const p = path.isAbsolute(file)
    ? file
    : existsSync(path.resolve(file))
      ? path.resolve(file)
      : path.join(here, file);
  return JSON.parse(readFileSync(p, 'utf8'));
}

export function arg(name, fallback) {
  const i = process.argv.indexOf('--' + name);
  if (i < 0) return fallback;
  const next = process.argv[i + 1];
  return next === undefined || next.startsWith('--') ? true : next;
}
