// Field notes, end to end, with real key presses in the minified build.
//   node tools/claude/checks/notes.mjs [--file .local/test.html]
// Starts its own catcher on a spare port with a scratch folder, files a
// note, a wordless view and a cancelled note, then tries to plant notes the
// ways another site might.
import { connect, root, arg } from '../lib.mjs';
import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, statSync } from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const file = arg('file', '.local/test.html');
const port = 4750 + Math.floor(Math.random() * 40);
const dir = mkdtempSync(path.join(os.tmpdir(), 'sal-notes-'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const check = (name, ok, detail = '') => {
  results.push(ok);
  console.log((ok ? 'ok    ' : 'FAIL  ') + name + (detail ? '  ' + detail : ''));
};
const catcher = spawn('node', ['tools/reports.mjs', '--port', port, '--dir', dir, '--file', file], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
let said = '';
catcher.stdout.on('data', (d) => (said += d));
catcher.stderr.on('data', (d) => (said += d));
await sleep(700);
const base = 'http://127.0.0.1:' + port;
const listing = () => readdirSync(dir).sort();
const post = (body, headers = {}) =>
  new Promise((done) => {
    const data = typeof body === 'string' ? body : JSON.stringify(body);
    const req = http.request({ host: '127.0.0.1', port, path: '/note', method: 'POST', headers: { 'content-type': 'application/json', 'content-length': Buffer.byteLength(data), ...headers } }, (res) => {
      let text = '';
      res.on('data', (d) => (text += d));
      res.on('end', () => done({ code: res.statusCode, text, cors: res.headers['access-control-allow-origin'] }));
    });
    req.on('error', (e) => done({ code: 0, text: e.message }));
    req.end(data);
  });
const dimensions = (f) => {
  const out = execFileSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', f]).toString();
  return [+out.match(/pixelWidth: (\d+)/)[1], +out.match(/pixelHeight: (\d+)/)[1]];
};

const browser = await connect();
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => m.type() === 'error' && errors.push('console.error: ' + m.text().slice(0, 300)));
page.on('response', (r) => r.status() >= 400 && errors.push(r.status() + ' ' + r.request().method() + ' ' + r.url()));
try {
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
  await page.goto(base + '/', { waitUntil: 'load' });
  await page.bringToFront();
  await page.waitForFunction(() => !document.querySelector('#loading') && window.probe, { timeout: 120000 });
  const token = await page.evaluate(() => window.salNotes.token);
  const state = () =>
    page.evaluate(() => ({
      hud: document.querySelector('#fieldhud')?.textContent,
      open: document.querySelector('#fieldnote')?.open,
      timer: document.querySelector('#timer span').textContent,
      note: document.querySelector('#note').hidden ? null : document.querySelector('#note').textContent,
      kind: document.querySelector('#fieldnote [aria-pressed=true]')?.dataset.kind,
      focus: document.activeElement?.tagName,
      to: document.querySelector('#fieldnote .to')?.textContent,
      img: document.querySelector('#fieldnote img')?.naturalWidth,
    }));
  // Stand at the toy shop window and start the clock with a real step.
  await page.evaluate(() => window.probe.at(13.2, -3.6, -1.2, 0.05, 0));
  await page.keyboard.down('KeyW');
  await sleep(1200);
  await page.keyboard.up('KeyW');
  await sleep(700);
  let s = await state();
  check('the HUD shows where you stand', /x \S+ {2}z \S+ {2}y \S+ · \d+° [NESW]+ · 1\.75 m · .+ · \d+ fps · built \d\d:\d\d/.test(s.hud || ''), JSON.stringify(s.hud));

  // 1. A note with words.
  const before = s.timer;
  await page.keyboard.press('KeyB');
  await sleep(500);
  s = await state();
  check('B opens the note with the cursor in the box', s.open && s.focus === 'TEXTAREA' && s.kind === 'issue' && s.img > 600, JSON.stringify({ open: s.open, focus: s.focus, kind: s.kind, img: s.img, to: s.to }));
  await sleep(2300);
  check('the game holds still while you write', (await state()).timer === before || (await state()).timer === s.timer, (await state()).timer + ' after 2.3 s, was ' + s.timer);
  await page.keyboard.type('The shelf boxes repeat: rocket, bunny, robot, sailor');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  s = await state();
  check('Tab changes the kind, typing b or f does not leak to the game', s.kind === 'idea' && s.open, s.kind);
  await page.keyboard.press('Enter');
  await sleep(1200);
  s = await state();
  let files = listing();
  check('Enter files it and says where', files.length === 2 && /^Filed in .+\.md$/.test(s.note || '') && !s.open, JSON.stringify(s.note) + ' ' + JSON.stringify(files));
  const md = files.find((f) => f.endsWith('.md')),
    jpg = files.find((f) => f.endsWith('.jpg'));
  const text = md ? readFileSync(path.join(dir, md), 'utf8') : '';
  check('the page has the words, the kind, the place and a retake line', /^# The shelf boxes repeat/.test(text) && text.includes('**Kind:** idea') && /\*\*Feet:\*\* x \S+, y \S+, z \S+/.test(text) && /\*\*Retake:\*\* `\{"name":"note-/.test(text) && text.includes('](' + jpg + ')') && /\*\*Looking at:\*\*/.test(text));
  console.log(text.split('\n').map((l) => '        | ' + l).join('\n'));
  if (jpg) {
    const [w, h] = dimensions(path.join(dir, jpg));
    const kb = Math.round(statSync(path.join(dir, jpg)).size / 1024);
    check('the picture is the view plus its caption strip', w === 1280 && h > 720 && kb > 60, w + ' × ' + h + ', ' + kb + ' KB');
  }
  await sleep(600);
  const t1 = (await state()).timer;
  await page.keyboard.down('KeyW');
  await sleep(2200);
  await page.keyboard.up('KeyW');
  check('the game runs again after filing', (await state()).timer !== t1, t1 + ' → ' + (await state()).timer);

  // 2. The view alone.
  await page.keyboard.down('ShiftLeft');
  await page.keyboard.press('KeyB');
  await page.keyboard.up('ShiftLeft');
  await sleep(1200);
  s = await state();
  files = listing();
  check('Shift+B files the view with no form', files.length === 4 && !s.open && files.some((f) => /-view\.md$/.test(f)), JSON.stringify(files));

  // 3. Changing your mind.
  await page.keyboard.press('KeyB');
  await sleep(400);
  await page.keyboard.type('never mind');
  await page.keyboard.press('Escape');
  await sleep(600);
  s = await state();
  const t2 = s.timer;
  await page.keyboard.down('KeyW');
  await sleep(2200);
  await page.keyboard.up('KeyW');
  const menu = await page.evaluate(() => document.querySelector('#panel').open);
  check('Esc drops the note, files nothing and does not open the menu', listing().length === 4 && !s.open && !menu && (await state()).timer !== t2, 'menu ' + menu + ', ' + t2 + ' → ' + (await state()).timer);

  // 4. A note over the pause menu returns to the menu.
  await page.keyboard.press('Escape');
  await sleep(500);
  await page.keyboard.press('KeyB');
  await sleep(500);
  const both = await page.evaluate(() => [document.querySelector('#panel').open, document.querySelector('#fieldnote').open]);
  await page.keyboard.press('Escape');
  await sleep(500);
  const after = await page.evaluate(() => [document.querySelector('#panel').open, document.querySelector('#fieldnote').open]);
  check('B over the pause menu opens the note and Esc returns to the menu', both[0] && both[1] && after[0] && !after[1], JSON.stringify({ both, after }));
  await page.keyboard.press('Escape');
  await sleep(400);

  // 5. Ways another site might try to plant a note.
  const tiny = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ==';
  const good = { token, name: 'planted', image: tiny, page: '# planted\n' };
  let r = await post({ ...good, token: 'x'.repeat(36) });
  check('a wrong key is refused', r.code === 403, r.code + ' ' + r.text);
  r = await post(good, { host: 'evil.example:' + port });
  check('a foreign Host name is refused (DNS rebinding)', r.code === 403, r.code + ' ' + r.text);
  r = await post(good, { origin: 'http://evil.example' });
  check('a foreign Origin is refused', r.code === 403 && !r.cors, r.code + ' ' + r.text);
  r = await post(JSON.stringify(good), { 'content-type': 'text/plain' });
  check('a form-style post is refused', r.code === 415, r.code + ' ' + r.text);
  r = await post({ ...good, image: 'data:text/html;base64,PGh0bWw+' });
  check('a picture that is not a JPEG is refused', r.code === 400, r.code + ' ' + r.text);
  r = await post({ ...good, name: '../../../escape/../x' });
  const inside = listing();
  check('a name with ../ stays in the folder', r.code === 200 && inside.includes('escape-x.md') && inside.length === 6, r.text + ' ' + JSON.stringify(inside.filter((f) => f.includes('escape'))));
  r = await post({ ...good, name: 'escape-x' });
  check('a second note of the same name does not overwrite', r.code === 200 && listing().includes('escape-x-2.md'), r.text);
  const other = await fetch(base + '/package.json');
  const up = await new Promise((done) => http.get({ host: '127.0.0.1', port, path: '/../package.json' }, (res) => done(res.statusCode)));
  check('nothing but the game is served', other.status === 404 && up === 404, other.status + ' ' + up);
  const preflight = await fetch(base + '/note', { method: 'OPTIONS', headers: { origin: 'http://evil.example', 'access-control-request-method': 'POST' } });
  check('no cross-origin permission is ever granted', !preflight.headers.get('access-control-allow-origin'), String(preflight.status));
  // 6. A note says what is heard there. The recordings ship only in the
  // real build, so this is also the check that a room's sound stays in it.
  const heardAt = async (x, z) => {
    await page.evaluate((x, z) => window.probe.at(x, z, 0, 0, 0), x, z);
    await page.keyboard.down('ArrowRight');
    await sleep(1800);
    await page.keyboard.up('ArrowRight');
    const had = listing();
    await page.keyboard.down('ShiftLeft');
    await page.keyboard.press('KeyB');
    await page.keyboard.up('ShiftLeft');
    await sleep(1300);
    const fresh = listing().find((f) => f.endsWith('.md') && !had.includes(f));
    const line = fresh ? readFileSync(path.join(dir, fresh), 'utf8').split('\n').find((l) => l.startsWith('- **Heard:**')) || '' : '';
    const level = (name) => +(line.match(new RegExp(name.replace(/[()]/g, '\\$&') + ' ([\\d.]+) under')) || [0, 0])[1];
    return { line, level };
  };
  let h = await heardAt(20.4, -0.2);
  check("by Luca's oven the fire is heard", h.level('oven (pizza)') > 0.1, h.line);
  h = await heardAt(19.5, -3.6);
  check('through the party wall the fire is a murmur and the trio is the room', h.level('oven (pizza)') < 0.03 && h.level('trio (club)') > 0.1, h.line);
  h = await heardAt(-0.5, 9.4);
  check('on the pavement the avenue is heard', h.level('avenue (road)') > 0.05, h.line);
  check('nothing on the console', errors.length === 0, errors.join(' | '));
} finally {
  await page.close();
  browser.disconnect();
  catcher.kill();
}
console.log('\ncatcher said:\n' + said.split('\n').map((l) => '    ' + l).join('\n'));
console.log(results.every(Boolean) ? 'PASS  ' + results.length + ' of ' + results.length : 'FAIL  ' + results.filter((x) => !x).length + ' of ' + results.length + ' failed');
console.log('scratch folder: ' + dir);
