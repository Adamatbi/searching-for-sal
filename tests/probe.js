// Appended only by "node build.mjs --test". Tests use the real geometry,
// collision checks, camera transform and tag ray rather than a mocked room.
window.probe = {
  state() {
    return { xyz: eye.position.toArray(), size, stature, yaw, pitch, won, spot: spot[0], guide };
  },
  at(x, z, a, b, n = 0) {
    size = n;
    stature = heights[n];
    yaw = a;
    pitch = b;
    eye.position.set(x, floor(x) + stature * 0.923, z);
    look(0, 0);
    syncSize();
    move(0.01);
    updateStreet(clock);
    draw(clock);
  },
  spawn(d, i) {
    newRound(d, hides[d][i]);
  },
  check() {
    const report = [];
    for (const [d, spots] of hides.entries()) {
      const h = heights[d],
        step = [0.15, 0.084, 0.038][d],
        w = Math.ceil(28 / step),
        l = Math.ceil(32 / step);
      const index = (x, z) => Math.round((x + 12) / step) + w * Math.round((z + 17.5) / step);
      const start = index(0.32, 9.29),
        status = new Uint8Array(w * l),
        q = [start];
      status[start] = 2;
      for (let a = 0; a < q.length; a++) {
        const i = q[a];
        for (const k of [i + 1, i - 1, i - w, i + w]) {
          if (status[k]) continue;
          const x = (k % w) * step - 12,
            z = Math.floor(k / w) * step - 17.5;
          status[k] = fits(x, z, h) ? 2 : 1;
          if (status[k] === 2) q.push(k);
        }
      }
      for (const s of spots) {
        const [, x, z] = s;
        let ok = false;
        for (let i = 0; i < 48 && !ok; i++) {
          const a = i * 2.39996,
            r = h * (1.24 + i * 0.035),
            px = x + r * Math.cos(a),
            pz = z + r * Math.sin(a);
          if (status[index(px, pz)] !== 2 || !fits(px, pz, h)) continue;
          newRound(d, s);
          size = d;
          stature = h;
          eye.position.set(px, floor(px) + 0.923 * h, pz);
          eye.lookAt(sal.position);
          updateStreet(clock);
          ok = tag();
        }
        report.push({ name: s[0], reachable: ok, free: fits(x, z, h) });
      }
    }
    newRound(0);
    return report;
  },
};
if (location.search === '?check') gameReady.then(() => {
  const summary = window.probe.check();
  const failures = summary.filter((s) => !s.reachable || !s.free);
  console.table(summary);
  const out = document.createElement('pre');
  out.style.cssText =
    'position:fixed;inset:20% 15%;z-index:10;background:#171717;padding:20px;overflow:auto;white-space:pre-wrap';
  out.textContent = failures.length
    ? JSON.stringify(failures, null, 2)
    : summary.length + ' hiding spots passed collision, reachability and tag checks.';
  document.body.append(out);
});
