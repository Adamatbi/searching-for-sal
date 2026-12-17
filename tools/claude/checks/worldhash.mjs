// Loads the review build in a tab of its own and hashes every vertex and
// instance in the scene, to prove that a change left the world where it was.
//   node tools/claude/cam.mjs build && node tools/claude/checks/worldhash.mjs ""
// Run it before and after a change. The same hash means every still object
// in the scene is where it was. "drawn" and "MB" give the texture memory.
import { connect, reviewURL } from '../lib.mjs';
const browser = await connect();
for (const q of process.argv.slice(2)) {
  const page = await browser.newPage();
  await page.setViewport({ width: 800, height: 450, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
  await page.goto(reviewURL() + q, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => window.claude && window.claude.ready() && !document.querySelector('#loading'), { timeout: 180000, polling: 500 });
  await new Promise((r) => setTimeout(r, 1500));
  // Hash each array twice, two seconds apart, and keep those that stood still.
  const sample = () => page.evaluate(() => {
    const list = [], done = new Set();
    window.claude.fn.scene.traverse((o) => {
      if (!o.geometry) return;
      for (const a of Object.values(o.geometry.attributes)) {
        const arr = a.array || (a.data && a.data.array);
        if (!(arr instanceof Float32Array) || done.has(arr)) continue;
        done.add(arr);
        const u = new Uint32Array(arr.buffer, arr.byteOffset, arr.byteLength >> 2);
        let h = 2166136261 >>> 0;
        for (let i = 0; i < u.length; i++) { h ^= u[i]; h = Math.imul(h, 16777619) >>> 0; }
        list.push([u.length, h]);
      }
    });
    return list;
  });
  const first = await sample();
  await new Promise((r) => setTimeout(r, 2000));
  const second = await sample();
  let hash = 2166136261 >>> 0, still = 0, moving = 0, floats = 0;
  first.forEach(([n, h], i) => {
    if (second[i] && second[i][1] === h) { hash ^= h; hash = Math.imul(hash, 16777619) >>> 0; hash ^= n; hash = Math.imul(hash, 16777619) >>> 0; still++; floats += n; } else moving++;
  });
  const tex = await page.evaluate(() => {
    let n = 0, bytes = 0, ink = 0, inkBytes = 0;
    const seen = new Set();
    window.claude.fn.scene.traverse((o) => {
      const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
      for (const m of mats) for (const u of Object.values(m.uniforms || {})) {
        const t = u && u.value;
        if (t && t.isTexture && !seen.has(t.uuid)) { seen.add(t.uuid); const s = t.userData.size; if (s) { const b = s[0] * s[1] * (t.format === 1028 ? 1 : 4) * 1.333; n++; bytes += b; if (t.format === 1028) { ink++; inkBytes += b; } } }
      }
    });
    return { drawn: n, MB: +(bytes / 1048576).toFixed(1), lettering: ink, letteringMB: +(inkBytes / 1048576).toFixed(1) };
  });
  const out = { hash: hash.toString(16), still, moving, floats, ...tex };
  console.log((q || '(as built)').padEnd(12), JSON.stringify(out), errors.length ? 'ERRORS ' + errors.join(' | ') : '');
  await page.close();
}
browser.disconnect();
