// Walk-through objects anywhere in a small space, not just at hides.
//   node tools/claude/cam.mjs reload
//   node tools/claude/checks/area-ghosts.mjs --x0 -19.29 --x1 -18.58 --z0 15.29 --z1 15.98 [--y 0] [--step 0.03] [--h 0.07,0.008] [--top 12]
// Stands a visitor of each height h on a grid over the rectangle. The game's
// footing settles it from level y onto whatever floor is below (a pit, a ramp,
// a storey of a model). Then it casts 24 horizontal rays at 35% of body height,
// out to 6.5 h (at least 5 cm), with the same test as ghosts.mjs: a hit counts
// when the visitor fits 4 mm past the struck surface and that surface would
// run through the body. Like ghosts.mjs it leaves out plain planes and soft
// PETAL-mode foliage. Only meshes whose bounds reach the area are tested, one
// grid row per call, so a dense room doesn't time out.
// Prints, per height: grid points where a visitor stands, how many see at least
// one walk-through surface, and the objects hit most often (counted in rays),
// each with one sample (grid point -> struck point [x, y, z]).
import { connect, gamePage, arg } from '../lib.mjs';

const box = ['x0', 'x1', 'z0', 'z1'].map((k) => +arg(k, NaN));
if (box.some((v) => !Number.isFinite(v))) {
  console.error('need --x0 --x1 --z0 --z1');
  process.exit(1);
}
const y = +arg('y', 0);
const step = +arg('step', 0.03);
const heights = String(arg('h', '0.07,0.008')).split(',').map(Number);
const top = +arg('top', 12);
const browser = await connect();
const page = await gamePage(browser, { width: 640, height: 360 });

const [x0, x1, z0, z1] = box;
const pad = Math.max(...heights.map((h) => Math.max(0.05, h * 6.5))) + 0.01;
const ready = await page.evaluate(
  ({ x0, x1, z0, z1, pad, y }) => {
    const T = claude.fn.T;
    const restore = claude.showAll();
    try {
      // Rays are horizontal at 35% of body height, so only things near the
      // level matter: from a metre below (pits) to 30 cm above.
      const area = new T.Box3(new T.Vector3(x0 - pad, y - 1, z0 - pad), new T.Vector3(x1 + pad, y + 0.3, z1 + pad));
      const cand = [];
      const b = new T.Box3();
      const m = new T.Matrix4();
      let instances = 0;
      claude.fn.scene.traverseVisible((o) => {
        if (!o.isMesh) return;
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        if (o.isInstancedMesh) {
          // A block-wide instanced mesh would make every ray test thousands of
          // instances. Stand a plain proxy mesh in for each instance that
          // reaches the area instead (same geometry, material and transform).
          for (let i = 0; i < o.count; i++) {
            o.getMatrixAt(i, m);
            m.premultiply(o.matrixWorld);
            b.copy(o.geometry.boundingBox).applyMatrix4(m);
            if (!b.intersectsBox(area)) continue;
            const p = new T.Mesh(o.geometry, o.material);
            p.matrixAutoUpdate = false;
            p.matrixWorld.copy(m);
            p.userData.claudeSource = o;
            p.userData.claudeInstance = i;
            cand.push(p);
            instances++;
          }
        } else {
          b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
          if (b.intersectsBox(area)) cand.push(o);
        }
      });
      window.__areaCand = cand;
      return `${cand.length} (${instances} of them instances)`;
    } finally {
      if (restore) restore();
    }
  },
  { x0, x1, z0, z1, pad, y },
);

const totals = Object.fromEntries(heights.map((h) => [h, { stood: 0, bad: 0, objs: {} }]));
for (let x = x0; x <= x1 + 1e-9; x += step) {
  const row = await page.evaluate(
    ({ x, z0, z1, y, step, heights }) => {
      const T = claude.fn.T;
      const { footing, fits } = claude.fn;
      const objs = window.__areaCand;
      const ray = new T.Raycaster();
      const c = new T.Color();
      const restore = claude.showAll();
      const out = {};
      try {
        for (const h of heights) {
          ray.far = Math.max(0.05, h * 6.5);
          const r = (out[h] = { stood: 0, bad: 0, hits: [] });
          for (let z = z0; z <= z1 + 1e-9; z += step) {
            const y0 = footing(x, z, y, h);
            if (!Number.isFinite(y0) || !fits(x, z, h, y0)) continue;
            r.stood++;
            let any = false;
            for (let k = 0; k < 24; k++) {
              const a = (k / 24) * Math.PI * 2;
              const d = new T.Vector3(Math.sin(a), 0, Math.cos(a));
              ray.set(new T.Vector3(x, y0 + h * 0.35, z), d);
              const hit = ray.intersectObjects(objs, false)[0];
              if (!hit) continue;
              const geo = hit.object.geometry.type;
              const mode = hit.object.material && hit.object.material.defines ? Object.keys(hit.object.material.defines).join(',') : '';
              if (geo === 'PlaneGeometry' || mode.includes('PETAL')) continue;
              const px = hit.point.x + d.x * 0.004,
                pz = hit.point.z + d.z * 0.004;
              if (!fits(px, pz, h, y0)) continue;
              const foot = footing(px, pz, y0, h);
              if (!(hit.point.y > foot + 0.001 && hit.point.y < foot + h)) continue;
              // Report proxies under their instanced mesh, as ghosts.mjs does.
              const src = hit.object.userData.claudeSource ?? hit.object;
              const inst = hit.object.userData.claudeInstance ?? hit.instanceId;
              let color = '';
              if (src.isInstancedMesh && src.instanceColor && inst != null) {
                src.getColorAt(inst, c);
                color = '#' + c.getHexString();
              }
              any = true;
              r.hits.push([
                `${src.id}:${inst ?? ''} ${geo} ${color} ${mode}`,
                [+x.toFixed(3), +z.toFixed(3), [+px.toFixed(3), +hit.point.y.toFixed(3), +pz.toFixed(3)]],
              ]);
            }
            if (any) r.bad++;
          }
        }
      } finally {
        if (restore) restore();
      }
      return out;
    },
    { x, z0, z1, y, step, heights },
  );
  for (const h of heights) {
    const t = totals[h],
      r = row[h];
    t.stood += r.stood;
    t.bad += r.bad;
    for (const [k, sample] of r.hits) (t.objs[k] ??= { n: 0, sample }).n++;
  }
}
console.log(`${ready} meshes reach the area`);
for (const h of heights) {
  const v = totals[h];
  const list = Object.entries(v.objs).sort((a, b) => b[1].n - a[1].n);
  console.log(`h=${h}: visitor stands at ${v.stood} grid points, ${v.bad} see a walk-through surface; ${list.length} objects`);
  for (const [k, o] of list.slice(0, top)) console.log(`  ${String(o.n).padStart(4)}  ${k}  e.g. ${JSON.stringify(o.sample)}`);
}
await browser.disconnect();
