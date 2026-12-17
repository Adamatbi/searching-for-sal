#!/usr/bin/env node
// The catcher for field notes. Play the game from the address this prints
// and press B to file a note about the view in front of you: your words, a
// picture, where you stood and which way you faced. Each note lands in a
// folder as a .md page and a .jpg, ready for whoever is fixing things.
//
//   node tools/reports.mjs                 notes go to notes/reports
//   node tools/reports.mjs --dir some/dir  notes go where you say
//   node tools/reports.mjs --port 4748     if 4747 is taken
//   node tools/reports.mjs --file a.html   serve another build of the game
//
// It serves index.html afresh on every load, so a reload always shows the
// latest build. It listens on this machine only, and it takes a note only
// from the page it served: each run makes a new key, the page carries it,
// and no other site can read it.
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const option = (name, fallback) => {
  const i = process.argv.indexOf('--' + name);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
};
const port = +option('port', 4747);
const dir = path.resolve(root, option('dir', 'notes/reports'));
const shown = path.relative(root, dir).startsWith('..') ? dir : path.relative(root, dir);
const game = path.resolve(root, option('file', 'index.html'));
const token = randomBytes(18).toString('hex');
const hosts = new Set(['127.0.0.1:' + port, 'localhost:' + port]);
const limit = 16 << 20;
mkdirSync(dir, { recursive: true });

const stamp = () => new Date().toTimeString().slice(0, 8);
const built = () => Math.round(statSync(game).mtimeMs);
const same = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
function send(res, code, type, body) {
  res.writeHead(code, { 'content-type': type, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
  res.end(body);
}
const refuse = (res, code, why) => send(res, code, 'application/json', JSON.stringify({ ok: false, why }));

function save({ name, image, page }) {
  if (typeof name !== 'string' || typeof image !== 'string' || typeof page !== 'string') throw Error('A note needs a name, a page and a picture.');
  const safe = name.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90);
  if (!safe) throw Error('That note has no name.');
  const start = 'data:image/jpeg;base64,';
  if (!image.startsWith(start)) throw Error('The picture must be a JPEG.');
  const picture = Buffer.from(image.slice(start.length), 'base64');
  if (picture[0] !== 0xff || picture[1] !== 0xd8) throw Error('The picture is not a JPEG.');
  // Never write over an earlier note.
  let free = safe;
  for (let n = 2; existsSync(path.join(dir, free + '.md')) || existsSync(path.join(dir, free + '.jpg')); n++) free = safe + '-' + n;
  writeFileSync(path.join(dir, free + '.jpg'), picture, { flag: 'wx' });
  // The page names its picture, so follow the name it was given.
  writeFileSync(path.join(dir, free + '.md'), page.split(safe + '.jpg').join(free + '.jpg'), { flag: 'wx' });
  return free;
}

createServer((req, res) => {
  // A page on another site could aim a name at this machine. Answer only
  // to the two names this address really has.
  if (!hosts.has(req.headers.host)) return refuse(res, 403, 'Wrong address.');
  const where = new URL(req.url, 'http://' + req.headers.host).pathname;
  if (req.method === 'GET' && (where === '/' || where === '/index.html')) {
    let html;
    try {
      html = readFileSync(game, 'utf8');
    } catch {
      return send(res, 503, 'text/plain; charset=utf-8', 'The game is being rebuilt. Reload in a moment.');
    }
    const hand = '<script>window.salNotes=' + JSON.stringify({ token, folder: shown }) + '</script>';
    return send(res, 200, 'text/html; charset=utf-8', html.replace('<head>', () => '<head>' + hand));
  }
  // Browsers ask for an icon unprompted. The game has none.
  if (req.method === 'GET' && where === '/favicon.ico') return send(res, 204, 'image/x-icon', '');
  if (req.method === 'GET' && where === '/build') {
    try {
      return send(res, 200, 'application/json', JSON.stringify({ built: built() }));
    } catch {
      return refuse(res, 503, 'Rebuilding.');
    }
  }
  if (req.method === 'POST' && where === '/note') {
    const from = req.headers.origin;
    if (from && !hosts.has(from.replace(/^http:\/\//, ''))) return refuse(res, 403, 'Wrong page.');
    if (!/^application\/json\b/.test(req.headers['content-type'] || '')) return refuse(res, 415, 'Send JSON.');
    const parts = [];
    let size = 0;
    req.on('data', (part) => {
      size += part.length;
      if (size > limit) {
        refuse(res, 413, 'That note is too large.');
        req.destroy();
      } else parts.push(part);
    });
    req.on('end', () => {
      if (res.writableEnded) return;
      try {
        const note = JSON.parse(Buffer.concat(parts).toString('utf8'));
        if (typeof note.token !== 'string' || !same(note.token, token)) return refuse(res, 403, 'Reload the game: this page is from an earlier run of the catcher.');
        const name = save(note);
        const first = note.page.split('\n')[0].replace(/^# /, '');
        console.log(stamp() + '  ' + path.join(shown, name + '.md') + '  ' + first.slice(0, 90));
        send(res, 200, 'application/json', JSON.stringify({ ok: true, file: path.join(shown, name + '.md') }));
      } catch (err) {
        refuse(res, 400, err.message);
      }
    });
    return;
  }
  refuse(res, 404, 'Nothing here.');
})
  .on('error', (err) => {
    console.error(err.code === 'EADDRINUSE' ? 'Port ' + port + ' is taken. Is the catcher already running? Try --port ' + (port + 1) + '.' : err.message);
    process.exit(1);
  })
  .listen(port, '127.0.0.1', () => {
    console.log('Searching for Sal, with field notes.');
    console.log('  Play at   http://127.0.0.1:' + port + '/');
    console.log('  Notes to  ' + shown + '/');
    console.log('  B files a note about the view. Shift+B files the view alone.');
  });
