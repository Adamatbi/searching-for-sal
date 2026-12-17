#!/usr/bin/env node
// Gemini visual inspection & QA explorer for Searching for Sal.
// Strictly read-only on project files; writes only under tools/gemini/.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const WORK_DIR = path.join(__dirname, '.work');
const PROFILE_DIR = path.join(WORK_DIR, 'chrome-profile-' + process.pid);
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

function parseArgs(argv) {
  const opts = {
    source: path.join(ROOT, '.local/test.html'),
    outDir: path.join(__dirname, 'shots/default'),
    shotsFile: null,
    width: 1280,
    height: 760,
    check: false,
    release: false,
    settleMs: 900,
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--release') {
      opts.release = true;
      opts.source = path.join(ROOT, 'index.html');
    } else if (a === '--source') opts.source = path.resolve(argv[++i]);
    else if (a === '--out') opts.outDir = path.resolve(argv[++i]);
    else if (a === '--shots') opts.shotsFile = path.resolve(argv[++i]);
    else if (a === '--width') opts.width = Number(argv[++i]);
    else if (a === '--height') opts.height = Number(argv[++i]);
    else if (a === '--settle') opts.settleMs = Number(argv[++i]);
    else if (a === '--check') opts.check = true;
  }
  return opts;
}

class CDP {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
  }
  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(`${msg.error.code}: ${msg.error.message}`));
        else resolve(msg.result);
      } else if (msg.method && this.listeners.has(msg.method)) {
        for (const fn of this.listeners.get(msg.method)) fn(msg.params);
      }
    });
  }
  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(fn);
  }
  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expression, awaitPromise = true) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      throw new Error(
        res.exceptionDetails.exception?.description ||
          res.exceptionDetails.text ||
          JSON.stringify(res.exceptionDetails),
      );
    }
    return res.result?.value;
  }
  close() {
    try {
      this.ws?.close();
    } catch {}
  }
}

async function launchChrome(width, height) {
  fs.mkdirSync(PROFILE_DIR, { recursive: true });
  const args = [
    '--headless=new',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--use-gl=angle',
    '--use-angle=metal',
    '--enable-precise-memory-info',
    '--remote-debugging-port=0',
    `--window-size=${width},${height}`,
    `--user-data-dir=${PROFILE_DIR}`,
    'about:blank',
  ];
  const proc = spawn(CHROME, args, { stdio: ['ignore', 'pipe', 'pipe'] });
  const wsUrl = await new Promise((resolve, reject) => {
    let stderr = '';
    const timer = setTimeout(() => reject(new Error('Chrome launch timeout:\n' + stderr)), 20000);
    proc.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
      const m = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) {
        clearTimeout(timer);
        resolve(m[1]);
      }
    });
    proc.once('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Chrome exited early (${code}):\n${stderr}`));
    });
  });
  return { proc, wsUrl };
}

async function main() {
  const opts = parseArgs(process.argv);
  fs.mkdirSync(WORK_DIR, { recursive: true });
  fs.mkdirSync(opts.outDir, { recursive: true });

  // Copy target HTML safely (retry if Codex is mid-rebuild and file is incomplete).
  const snapPath = path.join(WORK_DIR, `snapshot-${process.pid}.html`);
  let srcStat;
  for (let attempt = 0; attempt < 10; attempt++) {
    const raw = fs.readFileSync(opts.source, 'utf8');
    if (raw.includes('</html>') && raw.length > 100000) {
      fs.writeFileSync(snapPath, raw);
      srcStat = fs.statSync(opts.source);
      break;
    }
    await new Promise((r) => setTimeout(r, 800));
  }
  if (!srcStat) {
    fs.copyFileSync(opts.source, snapPath);
    srcStat = fs.statSync(opts.source);
  }

  const { proc, wsUrl } = await launchChrome(opts.width, opts.height);
  const consoleErrors = [];
  const pageErrors = [];
  let cdp;

  try {
    const portMatch = wsUrl.match(/:(\d+)\//);
    const port = portMatch[1];
    const pages = await fetch(`http://127.0.0.1:${port}/json/list`).then((r) => r.json());
    const target = pages.find((p) => p.type === 'page') || pages[0];
    cdp = new CDP(target.webSocketDebuggerUrl);
    await cdp.connect();

    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Log.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: opts.width,
      height: opts.height,
      deviceScaleFactor: 1,
      mobile: false,
    });

    cdp.on('Runtime.exceptionThrown', (p) => {
      pageErrors.push(p.exceptionDetails?.exception?.description || p.exceptionDetails?.text || 'exception');
    });
    cdp.on('Runtime.consoleAPICalled', (p) => {
      if (p.type === 'error' || p.type === 'warning') {
        const text = (p.args || []).map((a) => a.value ?? a.description ?? '').join(' ');
        if (p.type === 'error') consoleErrors.push(text);
      }
    });

    const url = 'file://' + snapPath;
    await cdp.send('Page.navigate', { url });

    // Wait for gameReady (test build) or #view canvas rendered (release build)
    await cdp.eval(`
      (async () => {
        const deadline = Date.now() + 25000;
        while (Date.now() < deadline) {
          if (typeof gameReady !== 'undefined') {
            await gameReady;
            return 'ready-test';
          }
          const note = document.querySelector('#view');
          const mode = document.querySelector('#mode');
          if (note && mode && mode.textContent) {
            await new Promise(r => setTimeout(r, 1200));
            return 'ready-release';
          }
          await new Promise(r => setTimeout(r, 100));
        }
        throw new Error('Timed out waiting for game ready');
      })()
    `);

    const report = {
      source: path.relative(ROOT, opts.source),
      sourceMtime: srcStat.mtime.toISOString(),
      sourceBytes: srcStat.size,
      capturedAt: new Date().toISOString(),
      consoleErrors,
      pageErrors,
      stats: null,
      budget: null,
      fps: null,
      checks: null,
      shots: [],
    };

    // Measure basic stats & frame timing
    const hasProbe = await cdp.eval(`typeof window.probe !== 'undefined'`);
    if (hasProbe) {
      report.stats = await cdp.eval(`window.probe.stats()`);
      report.budget = await cdp.eval(`typeof window.budget === 'function' ? window.budget() : null`);
      report.track = await cdp.eval(`window.probe.track()`);
    }

    report.fps = await cdp.eval(`
      new Promise(resolve => {
        const times = [];
        let last = performance.now();
        function tick(now) {
          times.push(now - last);
          last = now;
          if (times.length < 24) requestAnimationFrame(tick);
          else {
            const trimmed = times.slice(4);
            const avg = trimmed.reduce((a, b) => a + b, 0) / trimmed.length;
            const max = Math.max(...trimmed);
            resolve({ avgFrameMs: +avg.toFixed(2), maxFrameMs: +max.toFixed(2), approxFps: +(1000 / avg).toFixed(1) });
          }
        }
        requestAnimationFrame(tick);
      })
    `);

    if (opts.shotsFile) {
      const shots = JSON.parse(fs.readFileSync(opts.shotsFile, 'utf8'));
      for (const s of shots) {
        if (!hasProbe && s.x !== undefined) {
          report.shots.push({ name: s.name, skipped: 'no probe in release build' });
          continue;
        }
        if (hasProbe && s.x !== undefined) {
          const hideHud = s.hideHud !== false;
          const settle = s.settleMs ?? opts.settleMs;
          await cdp.eval(`
            (async () => {
              document.body.classList.toggle('unframed', ${hideHud});
              if (${JSON.stringify(s.spawn || null)}) {
                window.probe.spawn(${s.spawn ? s.spawn[0] : 0}, ${s.spawn ? s.spawn[1] : 0});
              }
              window.probe.at(${s.x}, ${s.z}, ${s.yaw ?? 0}, ${s.pitch ?? 0}, ${s.size ?? 0}, ${s.floor ?? 0}${s.clock !== undefined ? `, true, ${s.clock}` : ''});
              const end = performance.now() + ${settle};
              while (performance.now() < end) {
                await new Promise(r => requestAnimationFrame(r));
              }
              window.probe.at(${s.x}, ${s.z}, ${s.yaw ?? 0}, ${s.pitch ?? 0}, ${s.size ?? 0}, ${s.floor ?? 0}${s.clock !== undefined ? `, true, ${s.clock}` : ''});
              await new Promise(r => requestAnimationFrame(r));
            })()
          `);
        } else {
          const hideHud = s.hideHud === true;
          await cdp.eval(`
            (async () => {
              document.body.classList.toggle('unframed', ${hideHud});
              await new Promise(r => setTimeout(r, 400));
            })()
          `);
        }
        const state = hasProbe ? await cdp.eval(`window.probe.state()`) : null;
        const h1 = await cdp.eval(`document.querySelector('h1')?.textContent || ''`);
        const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
        const outPath = path.join(opts.outDir, `${s.name}.png`);
        fs.writeFileSync(outPath, Buffer.from(shot.data, 'base64'));
        report.shots.push({
          name: s.name,
          file: path.relative(ROOT, outPath),
          locationLabel: h1,
          state,
        });
      }
    }

    if (opts.check && hasProbe) {
      report.checks = await cdp.eval(`
        (() => {
          const summary = window.probe.check();
          const hideFailures = summary.filter(s => !s.reachable || !s.free || !s.route);
          return {
            totalHides: summary.length,
            hideFailures,
            thresholds: window.probe.thresholds(),
            tubes: window.probe.tubes(),
            rooms: window.probe.rooms(),
            hallViews: window.probe.hallViews(),
            street: window.probe.street(),
          };
        })()
      `);
    }

    const reportPath = path.join(opts.outDir, 'report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
  } finally {
    cdp?.close();
    proc.kill('SIGTERM');
    await new Promise((r) => setTimeout(r, 300));
    try {
      fs.rmSync(snapPath, { force: true });
      fs.rmSync(PROFILE_DIR, { recursive: true, force: true });
    } catch {}
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
