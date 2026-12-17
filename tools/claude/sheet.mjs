#!/usr/bin/env node
// Contact sheet: node tools/claude/sheet.mjs <dir-or-files...> --cols 3 --w 640 --out sheet.jpg
import sharp from 'sharp';
import { readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { arg } from './lib.mjs';

const inputs = process.argv.slice(2).filter((a, i, all) => !a.startsWith('--') && !(all[i - 1] || '').startsWith('--'));
let files = [];
for (const p of inputs) {
  if (statSync(p).isDirectory())
    files.push(
      ...readdirSync(p)
        .filter((f) => /\.(png|jpe?g)$/.test(f) && !f.startsWith('sheet'))
        .sort()
        .map((f) => path.join(p, f)),
    );
  else files.push(p);
}
const cols = Number(arg('cols', 3)),
  w = Number(arg('w', 640));
const per = Number(arg('per', 0));
const outArg = arg('out', path.join(path.dirname(files[0]), 'sheet.jpg'));
const all = files;
const chunks = per ? Array.from({ length: Math.ceil(all.length / per) }, (_, k) => all.slice(k * per, k * per + per)) : [all];
for (let ci = 0; ci < chunks.length; ci++) {
files = chunks[ci];
const out = chunks.length > 1 ? outArg.replace(/(\.jpe?g)?$/, '-' + (ci + 1) + '.jpg') : outArg.endsWith('.jpg') ? outArg : outArg + '.jpg';
const tiles = [];
let h = 0;
for (const f of files) {
  const img = sharp(f).resize({ width: w });
  const buf = await img.toBuffer();
  const meta = await sharp(buf).metadata();
  h = Math.max(h, meta.height);
  const label = Buffer.from(
    `<svg width="${w}" height="26"><rect width="100%" height="100%" fill="black" opacity="0.65"/><text x="8" y="18" font-family="Menlo" font-size="15" fill="white">${path
      .basename(f)
      .replace(/\.(png|jpe?g)$/, '')
      .replace(/&/g, '&amp;')}</text></svg>`,
  );
  tiles.push({ buf: await sharp(buf).composite([{ input: label, top: 0, left: 0 }]).toBuffer(), meta });
}
const rows = Math.ceil(tiles.length / cols);
const sheet = sharp({
  create: { width: cols * w, height: rows * h, channels: 3, background: '#111' },
}).composite(tiles.map((t, i) => ({ input: t.buf, left: (i % cols) * w, top: Math.floor(i / cols) * h })));
await sheet.jpeg({ quality: 82 }).toFile(out);
console.log(out, files.length, 'tiles');
}
