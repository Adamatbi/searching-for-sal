// Shared driver for Claude's review tools. Keeps one headless Chrome alive
// (remote debugging on port 9333) with the review build loaded, so camera
// scripts can connect, shoot and disconnect without rebuilding the world.
import puppeteer from 'puppeteer-core';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync, readFileSync, rmdirSync, rmSync, statSync } from 'node:fs';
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
let PORT = Number(process.env.CLAUDE_CDP_PORT || 9333);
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

// Browser slots. Off a Mac, several checkouts of this repository (git
// worktrees, one for each agent at work) can share one machine. A browser
// with the world loaded takes about 3 GB, so they share a fixed number of
// slots, each with its own debugging port. A checkout keeps its slot while
// one of its tools is running or ran in the last minute and a half. After that
// the slot, and the browser in it, is given to whoever is waiting. Set
// CLAUDE_CDP_PORT to go without slots.
const slotsDir = process.env.CLAUDE_BROWSER_SLOTS || '/tmp/claude-browsers';
const slotCount = Number(process.env.CLAUDE_BROWSERS || 4);
const idleFor = 100000;
const slotted = !mac && !process.env.CLAUDE_CDP_PORT;
const slotFile = (k) => path.join(slotsDir, k + '.json');
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
function readSlot(k) {
  try {
    return JSON.parse(readFileSync(slotFile(k), 'utf8'));
  } catch {
    return null;
  }
}
function running(pid) {
  if (!(pid > 1)) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}
// One checkout at a time reads and writes the slots. A lock left by a tool
// that died is taken after twenty seconds.
async function locked(work) {
  mkdirSync(slotsDir, { recursive: true });
  const lock = path.join(slotsDir, 'lock');
  for (;;) {
    try {
      mkdirSync(lock);
      break;
    } catch {
      try {
        if (Date.now() - statSync(lock).mtimeMs > 20000) rmdirSync(lock);
      } catch {}
      await pause(60 + Math.random() * 80);
    }
  }
  try {
    return work();
  } finally {
    try {
      rmdirSync(lock);
    } catch {}
  }
}
let slot = -1;
let beat = null;
const mine = () => {
  for (let k = 0; k < slotCount; k++) if (readSlot(k)?.owner === root) return k;
  return -1;
};
// A record marked keep is a slot reserved for its owner: it is never idle
// and outlives its browser. (The lead of a group of agents holds one so
// that merging and checking never wait.)
function touchSlot(more) {
  const s = slot >= 0 && readSlot(slot);
  if (s && s.owner === root)
    writeFileSync(slotFile(slot), JSON.stringify({ ...s, ...more, used: s.keep ? s.used : Date.now() }));
}
async function claimSlot() {
  if (!slotted) return;
  for (let round = 0; ; round++) {
    const got = await locked(() => {
      let free = -1,
        idle = -1,
        oldest = Infinity;
      for (let k = 0; k < slotCount; k++) {
        const s = readSlot(k);
        if (s?.owner === root) return { k };
        // A slot is free when nobody holds it, or its browser has gone
        // and its holder has not been back for a minute.
        if (!s || (!running(s.pid) && Date.now() - s.used > 60000)) free = free < 0 ? k : free;
        else if (Date.now() - s.used > idleFor && s.used < oldest) (idle = k), (oldest = s.used);
      }
      const k = free >= 0 ? free : idle;
      if (k < 0) return null;
      const evicted = readSlot(k)?.pid;
      writeFileSync(slotFile(k), JSON.stringify({ owner: root, pid: 0, used: Date.now() }));
      return { k, evicted };
    });
    if (got) {
      slot = got.k;
      PORT = 9333 + slot;
      if (running(got.evicted)) {
        try {
          process.kill(got.evicted);
        } catch {}
        for (let k = 0; k < 80 && (await alive()); k++) {
          if (k === 40)
            try {
              process.kill(got.evicted, 'SIGKILL');
            } catch {}
          await pause(150);
        }
      }
      touchSlot();
      // While this tool runs, its slot is in use.
      if (!beat) (beat = setInterval(touchSlot, 30000)), beat.unref();
      return;
    }
    if (round % 6 === 0) console.error('[claude] all', slotCount, 'browser slots are in use; waiting for one');
    if (round > 48) throw Error('All browser slots have been busy for eight minutes. Do other work and run this again.');
    await pause(10000);
  }
}

export async function startChrome({ width = 1600, height = 900 } = {}) {
  await claimSlot();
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
  touchSlot({ pid: child.pid });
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
// Wait for the world. A page that says it could not build, or that threw
// and then stopped moving, is given up at once: a broken build must not
// hold a browser for a quarter of an hour.
async function loaded(page) {
  let last = '',
    moved = Date.now();
  for (const end = Date.now() + patience; ; ) {
    const s = await page
      .evaluate(() => {
        const l = document.querySelector('#loading');
        return { ready: !!(window.claude && window.claude.ready() && !l), text: l ? l.textContent : '' };
      })
      .catch(() => null);
    if (s?.ready) return;
    if (s && /Could not build/.test(s.text)) throw Error('The page could not build the world. ' + s.text.slice(0, 500));
    if (s && s.text !== last) (last = s.text), (moved = Date.now());
    if (page.__fault && Date.now() - Math.max(moved, page.__fault.at) > 90000)
      throw Error('The page threw and stopped loading: ' + page.__fault.text);
    if (Date.now() > end) throw Error('Waited ' + Math.round(patience / 1000) + ' s for the page');
    await new Promise((r) => setTimeout(r, 500));
  }
}
// Stop the browser this checkout started and wait for its port to close.
// Its slot is given up too, unless keep is set (a reload starts a new
// browser in the same slot).
export async function stopChrome({ keep = false } = {}) {
  if (slotted) {
    slot = await locked(mine);
    if (slot < 0) return false;
    PORT = 9333 + slot;
  }
  const held = slotted ? readSlot(slot).pid : 0;
  const pidFile = path.join(outDir, 'chrome.pid');
  const pid = held || (existsSync(pidFile) ? Number(readFileSync(pidFile, 'utf8')) : 0);
  const release = () => {
    if (!slotted || keep) return;
    if (readSlot(slot)?.keep) touchSlot({ pid: 0 });
    else rmSync(slotFile(slot), { force: true });
    slot = -1;
  };
  if (!running(pid)) return release(), false;
  try {
    process.kill(pid);
  } catch {
    return release(), false;
  }
  for (let k = 0; k < 80 && (await alive()); k++) {
    if (k === 40)
      try {
        process.kill(pid, 'SIGKILL');
      } catch {}
    await pause(150);
  }
  release();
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
    await stopChrome({ keep: true });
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
    page.on('pageerror', (e) => {
      page.__fault ??= { at: Date.now(), text: String(e).slice(0, 600) };
      console.error('[pageerror]', String(e).slice(0, 600));
    });
  }
  if (fresh || reload) {
    const t0 = Date.now();
    page.__fault = null;
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: patience });
    await loaded(page);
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
