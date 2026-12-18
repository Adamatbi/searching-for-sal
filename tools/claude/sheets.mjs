#!/usr/bin/env node
// Read the painted sheets of the game without building the world.
//
// Every sign, note, label and newspaper is a 2D canvas painted by a function
// in src/. This tool bundles src/ with a stand-in for render.js
// (sheets-stub.js) that runs those paint functions at the size the game
// gives them and only records the geometry. It needs no browser slot, no
// WebGL, and takes a few seconds.
//
//   node tools/claude/sheets.mjs --list [regexp]        name, size, smallest print, where it hangs
//   node tools/claude/sheets.mjs name [name…]           write PNGs to tools/claude/shots/tmp/sheets/
//   node tools/claude/sheets.mjs --match regexp         write every sheet whose name matches
//   node tools/claude/sheets.mjs --json out.json        the whole table, for comparing two trees
//   node tools/claude/sheets.mjs --src other/checkout   read another tree (to compare rand() counts)
//   node tools/claude/sheets.mjs --compare a.json b.json   what changed between two tables
//
// "print" is the smallest lettering on the sheet in texels to a character.
// Under about 7 it cannot be read however close the visitor stands.
// "rand" is the number of rand() calls the paint makes. A paint that is
// rewritten must make the same number, or every random thing built after
// it moves (see ENGINE.md, rule 3).
import { build } from 'esbuild';
import puppeteer from 'puppeteer-core';
import { readFileSync as read, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { fontFaces } from '../fonts.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf('--' + name);
  if (i < 0) return fallback;
  const v = args[i + 1];
  args.splice(i, v === undefined || v.startsWith('--') ? 1 : 2);
  return v === undefined || v.startsWith('--') ? true : v;
};
if (args[0] === '--compare') {
  const [a, b] = [args[1], args[2]].map((f) => JSON.parse(read(f, 'utf8')));
  let same = true;
  for (const [k, [name, seed]] of a.stages.entries())
    if (b.stages[k]?.[1] !== seed) (same = false), console.log('seed differs after', name, seed, '→', b.stages[k]?.[1]);
  for (const name of new Set([...Object.keys(a.list), ...Object.keys(b.list)])) {
    const x = a.list[name],
      y = b.list[name];
    if (!x) console.log('new sheet', name, y.px.join('×'), y.ink ? 'ink' : 'colour', 'rand', y.rand);
    else if (!y) console.log('gone', name);
    else {
      if (x.rand !== y.rand) (same = false), console.log('rand differs', name, x.rand, '→', y.rand);
      if (x.px.join() !== y.px.join() || x.ink !== y.ink)
        console.log('size', name, x.px.join('×'), x.ink ? 'ink' : 'colour', '→', y.px.join('×'), y.ink ? 'ink' : 'colour');
    }
  }
  const cost = (t) => Object.values(t.list).reduce((s, v) => s + (v.px[0] * v.px[1] * (v.ink ? 1 : 4) * 4) / 3, 0);
  console.log('texture bytes at full size:', Math.round(cost(a) / 1e4) / 100, 'MB →', Math.round(cost(b) / 1e4) / 100, 'MB');
  console.log(same ? 'The generator ends where it did.' : 'THE GENERATOR MOVED.');
  process.exit(same ? 0 : 1);
}
const root = path.resolve(flag('src', path.resolve(here, '../..')));
const outDir = path.join(here, 'out');
mkdirSync(outDir, { recursive: true });
const list = flag('list');
const match = flag('match');
const json = flag('json');
const zoom = Number(flag('zoom', 1));
const dir = path.resolve(flag('out', path.join(here, 'shots/tmp/sheets')));
const src = path.join(root, 'src');
// Which sheets the page keeps at full size: the ones to be written out.
const keep = list || (json && !args.length && !match) ? '^$' : match || '^(' + args.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')$';

// The stand-in gets the game's own preload, so the generator starts each
// stage where the game's does.
const real = read(path.join(src, 'render.js'), 'utf8');
const preload = real.slice(real.indexOf('export async function preload()'), real.indexOf('const batches = new Map()'));
if (!preload.startsWith('export async function preload')) throw Error('render.js: preload() not found');
const stub = path.join(outDir, 'sheets-render.js');
// The stand-in writes with the tree's own pen, as render.js does.
const handwriting = path.join(src, 'handwriting.js');
writeFileSync(
  stub,
  read(path.join(here, 'sheets-stub.js'), 'utf8')
    .replace('/*PRELOAD*/', preload)
    .replace("'../../src/handwriting.js'", () => (existsSync(handwriting) && read(handwriting, 'utf8').includes('export function pen') ? JSON.stringify(handwriting) : "'data:text/javascript,export const pen=(c)=>c'")),
);

const archive = {};
for (const file of readdirSync(path.join(root, 'docs/people')).filter((f) => f.endsWith('.md') && f !== 'ruth.md')) {
  const record = read(path.join(root, 'docs/people', file), 'utf8').match(/<!-- keepsake (\[.*\]) -->/);
  if (record) archive[file.slice(0, -3)] = JSON.parse(record[1]);
}
const entry = `
import { preload, sheets, seedNow, textures } from './render.js';
import { block } from './block.js';
import { shops } from './shops.js';
import { street } from './street.js';
import { litter } from './life.js';
import { pigeons } from './pigeons.js';
import { furnishSidewalk } from './characters.js';
import { underways } from './underways.js';
import { stationWorks } from './station.js';
const stages = [['preload', preload], ['block', () => block(async () => {})], ['shops', shops], ['street', street],
  ['litter', litter], ['pigeons', pigeons], ['furnishSidewalk', furnishSidewalk], ['underways', underways], ['stationWorks', stationWorks]];
(async () => {
  await Promise.all([...document.fonts].map((f) => f.load().catch(() => 0)));
  for (const [name, work] of stages) {
    try { await work(); } catch (e) { sheets.errors.push(name + ': ' + (e && e.stack ? e.stack.split('\\n').slice(0, 4).join(' / ') : e)); }
    sheets.stages.push([name, seedNow()]);
  }
  sheets.done = true;
})();
window.__sheetURL = (name, zoom = 1) => {
  const t = textures[name];
  if (!t || !t.image || !t.image.width) return null;
  const img = t.image, c = document.createElement('canvas');
  c.width = Math.round(img.width * zoom); c.height = Math.round(img.height * zoom);
  const x = c.getContext('2d');
  x.imageSmoothingEnabled = zoom < 1;
  x.drawImage(img, 0, 0, c.width, c.height);
  const inks = sheets.list[name] && sheets.list[name].inks;
  if (inks) {
    const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
    const d = x.getImageData(0, 0, c.width, c.height), p = d.data, print = hex(inks[1]);
    for (let i = 0; i < p.length; i += 4) {
      const k = p[i] / 255, px = (i >> 2) % c.width, py = Math.floor((i >> 2) / c.width);
      const paper = inks[0] ? hex(inks[0]) : ((px >> 4) + (py >> 4)) % 2 ? [150, 150, 150] : [120, 120, 120];
      // A film with no paper of its own keeps its coverage as alpha, so it
      // can be laid over the sheet beneath (set CHECKER=1 for the old board).
      const bare = !inks[0] && !window.__checker;
      for (let j = 0; j < 3; j++) p[i + j] = bare ? print[j] : paper[j] + (print[j] - paper[j]) * k;
      p[i + 3] = bare ? Math.round(k * 255) : 255;
    }
    x.putImageData(d, 0, 0);
  }
  return c.toDataURL('image/png');
};
`;
const bundle = await build({
  stdin: { contents: entry, resolveDir: src },
  define: { RESIDENTS: JSON.stringify(archive), BUILD: '"sheets"' },
  bundle: true,
  write: false,
  minify: false,
  target: 'es2022',
  legalComments: 'none',
  logLevel: 'error',
  nodePaths: [path.join(root, 'node_modules'), path.join(here, '../../node_modules')],
  plugins: [
    {
      name: 'stand-in',
      setup(b) {
        b.onResolve({ filter: /render\.js$/ }, (a) =>
          path.resolve(a.resolveDir, a.path) === path.join(src, 'render.js') ? { path: stub } : null,
        );
      },
    },
  ],
});
const excluded = ['sky.webp', 'citizens.webp', 'flowers.webp', 'leaves.webp', 'market.webp'];
const images = {};
for (const name of readdirSync(path.join(root, 'art')).filter((x) => x.endsWith('.webp') && !excluded.includes(x)))
  images[name.split('.')[0]] = 'data:image/webp;base64,' + read(path.join(root, 'art', name)).toString('base64');
const html = read(path.join(src, 'page.html'), 'utf8')
  .replace('/*styles*/', () => fontFaces())
  .replace(
    '/*game*/',
    () =>
      `window.__errors=[];window.addEventListener('error',e=>window.__errors.push(String(e.message||e)));` +
      `window.addEventListener('unhandledrejection',e=>window.__errors.push('rejection: '+String(e.reason&&e.reason.stack||e.reason)));` +
      `window.__keep=${JSON.stringify(keep)};window.art=${JSON.stringify(images)};\n${bundle.outputFiles[0].text}`,
  );
const page0 = path.join(outDir, 'sheets.html');
writeFileSync(page0, html);

const chrome =
  process.env.CLAUDE_CHROME ||
  ['/opt/pw-browsers/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((f) =>
    existsSync(f),
  );
const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--allow-file-access-from-files'],
});
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error('[pageerror]', String(e).slice(0, 500)));
  await page.goto('file://' + page0, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction('window.__sheets && window.__sheets.done', { timeout: 240000, polling: 250 });
  const table = await page.evaluate(() => ({ ...window.__sheets, pageErrors: window.__errors }));
  for (const e of [...table.errors, ...table.pageErrors]) console.error('[sheets]', e);
  if (json) writeFileSync(json, JSON.stringify({ list: table.list, stages: table.stages, places: table.places }));
  const names = match
    ? Object.keys(table.list).filter((n) => new RegExp(match).test(n))
    : list
      ? Object.keys(table.list).filter((n) => list === true || new RegExp(list).test(n))
      : args;
  const row = (n) => {
    const s = table.list[n];
    if (!s) return n + ': no such sheet';
    const where = (table.places[n] || [])
      .slice(0, 3)
      .map((p) => `${p.room || 'street'} @${p.at.join(',')} ${(p.size[0] * 100).toFixed(1)}×${(p.size[1] * 100).toFixed(1)}cm ${p.mode}`)
      .join(' | ');
    const more = (table.places[n] || []).length > 3 ? ` (+${table.places[n].length - 3})` : '';
    return `${n}  ${s.w}×${s.h} → ${s.px.join('×')} ${s.ink ? 'ink' : 'colour'}  print ${s.print}  rand ${s.rand}${s.failed ? '  FAILED ' + s.failed : ''}  ${where}${more}`;
  };
  if (list) for (const n of names) console.log(row(n));
  else {
    mkdirSync(dir, { recursive: true });
    for (const n of names) {
      const url = await page.evaluate((n, z) => window.__sheetURL(n, z), n, zoom);
      if (!url) {
        console.log(n + ': no such sheet');
        continue;
      }
      const file = path.join(dir, n.replace(/[^\w.-]/g, '_') + '.png');
      writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
      console.log(row(n) + '\n  → ' + path.relative(process.cwd(), file));
    }
  }
  console.log('stages:', table.stages.map(([n, s]) => n + ' ' + s).join(', '));
} finally {
  await browser.close();
}
