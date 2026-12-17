#!/usr/bin/env node
// Random places a visitor can stand, at random sizes, facing random ways.
// Hart's line 85: "take screenshots from random places at random scales".
//
//   node tools/claude/random-views.mjs --n 24 --seed 7 [--where street|shops|flats|roofs|all] [--out views/random-7.json]
//   node tools/claude/cam.mjs views views/random-7.json --dir tmp/random-7 --jpg 82
//   node tools/claude/sheet.mjs tools/claude/shots/tmp/random-7 --cols 4 --w 480
//
// A place counts when a full-size visitor can walk to it from the street
// (the same flood the game's own check uses, on a coarser grid). A small
// visitor is then put within a step of such a place, wherever it fits,
// which includes under and behind furniture.
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { connect, gamePage, arg, here } from './lib.mjs';

const n = Number(arg('n', 24));
const seed = Number(arg('seed', 1));
const where = arg('where', 'all');
const out = arg('out', path.join(here, 'views', `random-${seed}.json`));
const browser = await connect();
try {
  const page = await gamePage(browser, { width: Number(arg('w', 480)), height: Number(arg('h', 270)) });
  const views = await page.evaluate(
    (n, seed, where) => {
      const { fits, elevation, heights, floorIndex, floors } = {
        fits: claude.peek('fits'),
        elevation: claude.peek('elevation'),
        heights: claude.peek('heights'),
        floorIndex: claude.peek('floorIndex'),
        floors: claude.peek('floors'),
      };
      let s = (seed * 2654435761) >>> 0 || 1;
      const r = () => ((s ^= s << 13), (s ^= s >>> 17), (s ^= s << 5), (s >>> 0) / 4294967296);
      // Flood from the game's start, as tests/probe.js check() does.
      const step = 0.2,
        w = Math.ceil(59 / step),
        l = Math.ceil(43 / step),
        layer = w * l;
      const index = (x, z, y = 0) => Math.round((x + 24) / step) + w * Math.round((z + 24) / step) + floorIndex(y) * layer;
      const status = new Uint8Array(layer * floors.length),
        ys = new Float32Array(layer * floors.length),
        q = new Int32Array(layer * floors.length);
      const start = index(-0.474, 9.43);
      q[0] = start;
      status[start] = 2;
      let end = 1;
      const cells = [];
      for (let head = 0; head < end; head++) {
        const i = q[head] % layer,
          base = ys[q[head]];
        cells.push([(i % w) * step - 24, base, Math.floor(i / w) * step - 24]);
        for (const j of [i + 1, i - 1, i - w, i + w]) {
          const x = (j % w) * step - 24,
            z = Math.floor(j / w) * step - 24;
          const y = elevation(x, z, base),
            k = j + floorIndex(y) * layer;
          if (status[k] || Math.abs(y - base) > 0.201) continue;
          status[k] = fits(x, z, 1.75, base) ? 2 : 1;
          if (status[k] === 2) (ys[k] = y), (q[end++] = k);
        }
      }
      const kind = ([x, y]) => (y > 13 ? 'roofs' : y > 3 ? 'flats' : x > -4 && x < 15.35 ? 'street' : 'shops');
      const pool = where === 'all' ? cells : cells.filter((c) => kind(c) === where);
      // Even out the four kinds of place, or the street would take most.
      const by = { street: [], shops: [], flats: [], roofs: [] };
      for (const c of pool) by[kind(c)].push(c);
      const kinds = Object.keys(by).filter((k) => by[k].length);
      const views = [];
      for (let tries = 0; views.length < n && tries < n * 60; tries++) {
        const list = by[kinds[Math.floor(r() * kinds.length)]];
        const [cx, cy, cz] = list[Math.floor(r() * list.length)];
        const size = [0, 0, 1, 2, 3][Math.floor(r() * 5)];
        const h = heights[size];
        const reach = size ? 0.6 : 0.08;
        const x = cx + (r() - 0.5) * 2 * reach,
          z = cz + (r() - 0.5) * 2 * reach;
        const y = elevation(x, z, cy);
        if (Math.abs(y - cy) > 0.4 || !fits(x, z, h, y)) continue;
        views.push({
          name: `${String(views.length).padStart(2, '0')}-${kind([cx, cy])}-${['175cm', '34cm', '7cm', '8mm'][size]}`,
          mode: 'walk',
          x: +x.toFixed(3),
          z: +z.toFixed(3),
          yaw: +(r() * Math.PI * 2).toFixed(2),
          pitch: +((r() + r() + r() - 1.5) * 0.45).toFixed(2),
          n: size,
          level: +y.toFixed(3),
        });
      }
      return { views, reachable: cells.length };
    },
    n,
    seed,
    where,
  );
  writeFileSync(out, JSON.stringify(views.views, null, 1));
  console.log(out, views.views.length, 'views from', views.reachable, 'reachable cells');
} finally {
  browser.disconnect();
}
