// Claude's review hooks. Concatenated after src/main.js and tests/probe.js by
// tools/claude/build-review.mjs, so it shares main.js module scope. It is never
// part of the release build. Everything is defensive: if Codex renames a
// variable, the hook reports the problem instead of breaking the page.
import * as ClaudeT from 'three';
import { stairsPath as claudeStairsPath, entryPaths as claudeEntryPaths } from './route.js';

{
  const tryGet = (fn, fallback = null) => {
    try {
      return fn();
    } catch (e) {
      return fallback;
    }
  };
  const style = document.createElement('style');
  style.textContent =
    'body.claude-clean header,body.claude-clean footer,body.claude-clean #note,' +
    'body.claude-clean #aim,body.claude-clean #guide,body.claude-clean #stick,' +
    'body.claude-clean .shade{display:none!important}';
  document.head.append(style);

  const frameOnce = () => new Promise((r) => requestAnimationFrame(r));
  const redraw = () => {
    try {
      updateDetails(feet);
    } catch (e) {}
    try {
      updateStreet(clock, characterTime, streetMotion);
    } catch (e) {}
    draw(clock);
  };

  // Functions from main.js scope, reachable from page.evaluate as claude.fn.*
  const fn = {};
  for (const [k, get] of Object.entries({
    storeInfo: () => storeInfo,
    address: () => address,
    elevation: () => elevation,
    world: () => world,
    floors: () => floors,
    floorIndex: () => floorIndex,
    apartmentName: () => apartmentName,
    footing: () => footing,
    fits: () => fits,
    route: () => route,
    tag: () => tag,
    newRound: () => newRound,
    audio: () => audio,
    sal: () => sal,
    spot: () => spot,
    T: () => ClaudeT,
    scene: () => scene,
    eye: () => eye,
    renderer: () => renderer,
  }))
    Object.defineProperty(fn, k, { get: () => tryGet(get), enumerable: true });

  window.claude = {
    version: 4,
    fn,
    // Anything in main.js scope, by name: claude.peek('buildTimes').
    peek: (expression) => eval(expression),
    errors: () => window.__claudeErrors || [],
    ready: () => tryGet(() => ready, false),
    // Freeze the game loop so only our draws reach the canvas.
    hold(on = true) {
      paused = on;
      return paused;
    },
    ui(show) {
      document.body.classList.toggle('claude-clean', !show);
    },
    time(t) {
      if (t !== undefined) {
        clock = t;
        characterTime = t;
      }
      return { clock, characterTime };
    },
    // Advance simulated street time while holding the camera still.
    async step(seconds, fps = 30) {
      const n = Math.max(1, Math.round(seconds * fps));
      for (let k = 0; k < n; k++) {
        clock += 1 / fps;
        characterTime += 1 / fps;
        redraw();
        if (k % 4 === 0) await frameOnce();
      }
      return clock;
    },
    // Walk-mode placement: real footing and collision (uses Codex's probe).
    walk(x, z, a, b, n = 0, level = 0) {
      window.probe.at(x, z, a, b, n, level);
      return this.state();
    },
    // Fly-mode placement: any eye position. n picks the near-plane scale.
    // Goes through probe.at (aerial) so near plane, focus and details match
    // what Codex's own checks see at 8 mm.
    fly(x, y, z, a, b, n = 0) {
      const h = heights[n];
      window.probe.at(x, z, a, b, n, y - h * 0.923, true);
      return this.state();
    },
    // Stand near hiding spot i of difficulty d at the size that difficulty
    // needs, on a free spot found the same way probe.check does, and look at
    // Sal. scale = 1 puts you as close as the checks do; >1 backs off.
    visit(d, i, scale = 1, n = d) {
      const s = hides[d][i];
      newRound(d, s);
      paused = true;
      const [, x, z] = s;
      // Sal's group origin is not always at the feet; use the floor itself.
      const from = elevation(x, z, s.floor ?? 0);
      const h = heights[n];
      for (let k = 0; k < 120; k++) {
        const a = k * 2.39996,
          r = h * (1.5 + k * 0.045) * scale,
          px = x + r * Math.cos(a),
          pz = z + r * Math.sin(a);
        if (!fits(px, pz, h, from)) continue;
        const ey = footing(px, pz, from, h) + 0.923 * h;
        const target = sal.position.clone();
        target.y += sizes[d] * 0.55;
        const dx = target.x - px,
          dz = target.z - pz,
          dy = target.y - ey;
        // Through probe.at so near plane, focus and details are Codex's own.
        window.probe.at(px, pz, Math.atan2(-dx, -dz), Math.atan2(dy, Math.hypot(dx, dz)), n, from);
        paused = true;
        redraw();
        return { name: s[0], ok: true, k, ...this.state() };
      }
      return { name: s[0], ok: false };
    },
    // Walk-through audit: cast horizontal rays at knee height from (x, z) on
    // floor y. Where a ray hits drawn geometry within maxD, test whether a
    // visitor of height h could stand 'into' millimetres beyond the surface.
    // If fits() says yes, the thing is drawn but not solid at this scale.
    ghosts(x, y, z, h = 0.07, dirs = 24, maxD = 0.5, into = 0.004) {
      const restore = this.showAll();
      try {
        return this._ghosts(x, y, z, h, dirs, maxD, into);
      } finally {
        if (restore) restore();
      }
    },
    _ghosts(x, y, z, h, dirs, maxD, into) {
      const ray = new ClaudeT.Raycaster();
      ray.far = maxD;
      // Nested meshes too (groups), like _floors.
      const objs = [];
      scene.traverseVisible((o) => {
        if (o.isMesh) objs.push(o);
      });
      const out = [];
      const c = new ClaudeT.Color();
      const y0 = footing(x, z, y, h);
      if (!Number.isFinite(y0)) return out;
      for (let k = 0; k < dirs; k++) {
        const a = (k / dirs) * Math.PI * 2;
        const d = new ClaudeT.Vector3(Math.sin(a), 0, Math.cos(a));
        ray.set(new ClaudeT.Vector3(x, y0 + h * 0.35, z), d);
        const hit = ray.intersectObjects(objs, false)[0];
        if (!hit) continue;
        const px = hit.point.x + d.x * into,
          pz = hit.point.z + d.z * into;
        if (!fits(px, pz, h, y0)) continue;
        // Inside means the struck surface would pass through the visitor's body.
        const foot = footing(px, pz, y0, h);
        if (!(hit.point.y > foot + 0.001 && hit.point.y < foot + h)) continue;
        let color = null;
        if (hit.object.isInstancedMesh && hit.object.instanceColor && hit.instanceId != null) {
          hit.object.getColorAt(hit.instanceId, c);
          color = '#' + c.getHexString();
        }
        out.push({
          id: hit.object.id + ':' + (hit.instanceId ?? ''),
          a: +a.toFixed(2),
          d: +hit.distance.toFixed(3),
          p: [+px.toFixed(3), +hit.point.y.toFixed(3), +pz.toFixed(3)],
          foot: +foot.toFixed(3),
          geo: hit.object.geometry.type,
          color,
          mode: hit.object.material && hit.object.material.defines ? Object.keys(hit.object.material.defines).join(',') : '',
        });
      }
      return out;
    },
    // Floors that don't match what you see. On a grid at one level, compare
    // the footing the game walks on with the first visible surface below it.
    // float: the visible surface is lower than the feet (walking on air).
    // buried: something visible is inside the body (head in a mesh).
    // Section culling (render.js) hides rooms the current camera can't see.
    // A check that casts rays must see every room: show all, restore after.
    showAll() {
      try {
        const saved = [];
        for (const s of __SECTIONS__)
          for (const m of s.meshes) {
            saved.push([m, m.visible]);
            m.visible = true;
          }
        return () => {
          for (const [m, v] of saved) m.visible = v;
        };
      } catch (e) {
        return null;
      }
    },
    floors(x0, x1, z0, z1, y, step = 0.25, h = 0.07) {
      const restore = this.showAll();
      try {
        return this._floors(x0, x1, z0, z1, y, step, h, !!restore);
      } finally {
        if (restore) restore();
      }
    },
    _floors(x0, x1, z0, z1, y, step, h, all) {
      // Every visible mesh, nested ones included (glass and fittings live in groups).
      const objs = [];
      scene.traverseVisible((o) => {
        if (o.isMesh) objs.push(o);
      });
      const down = new ClaudeT.Raycaster(),
        up = new ClaudeT.Raycaster();
      const out = { samples: 0, float: [], buried: [], allSections: all };
      const c = new ClaudeT.Color();
      const tag = (hit) => {
        let color = null;
        if (hit.object.isInstancedMesh && hit.object.instanceColor && hit.instanceId != null) {
          hit.object.getColorAt(hit.instanceId, c);
          color = '#' + c.getHexString();
        }
        return { geo: hit.object.geometry.type, color };
      };
      for (let x = x0; x <= x1 + 1e-9; x += step)
        for (let z = z0; z <= z1 + 1e-9; z += step) {
          if (!fits(x, z, h, y)) continue;
          const f = footing(x, z, y, h);
          if (!Number.isFinite(f) || Math.abs(f - y) > 0.2) continue;
          out.samples++;
          down.set(new ClaudeT.Vector3(x, f + 0.02, z), new ClaudeT.Vector3(0, -1, 0));
          down.far = 50;
          const hd = down.intersectObjects(objs, false)[0];
          const v = hd ? hd.point.y : -Infinity;
          const gap = f - v;
          if (gap > Math.max(0.02, 0.15 * h))
            out.float.push({ x: +x.toFixed(2), z: +z.toFixed(2), feet: +f.toFixed(3), seen: Number.isFinite(v) ? +v.toFixed(3) : null, gap: +gap.toFixed(3), ...(hd ? tag(hd) : {}) });
          up.set(new ClaudeT.Vector3(x, f + 0.002, z), new ClaudeT.Vector3(0, 1, 0));
          up.far = h;
          const hu = up.intersectObjects(objs, false)[0];
          if (hu) out.buried.push({ x: +x.toFixed(2), z: +z.toFixed(2), feet: +f.toFixed(3), roof: +hu.point.y.toFixed(3), ...tag(hu) });
        }
      return out;
    },
    // Turn the camera in place (relative yaw, absolute pitch if given).
    turn(dyaw = 0, newPitch) {
      yaw += dyaw;
      if (newPitch !== undefined && newPitch !== null) pitch = newPitch;
      eye.rotation.set(pitch, yaw, 0, 'YXZ');
      redraw();
      return this.state();
    },
    // Keep drawing (camera fixed) so exposure adaptation and temporal
    // effects converge in wall-clock time, then resolve.
    async settle(ms = 900) {
      const t0 = performance.now();
      while (performance.now() - t0 < ms) {
        redraw();
        await frameOnce();
      }
      redraw();
      await frameOnce();
      return true;
    },
    state() {
      return {
        xyz: eye.position.toArray().map((v) => +v.toFixed(3)),
        yaw: +yaw.toFixed(3),
        pitch: +pitch.toFixed(3),
        size,
        stature,
        feet: +feet.toFixed(3),
        here: tryGet(() => address(eye.position.x, eye.position.z)),
      };
    },
    info() {
      const i = renderer.info;
      return {
        calls: i.render.calls,
        triangles: i.render.triangles,
        geometries: i.memory.geometries,
        textures: i.memory.textures,
        programs: i.programs ? i.programs.length : null,
        children: scene.children.length,
        pixelRatio: renderer.getPixelRatio(),
        heapMB: performance.memory ? +(performance.memory.usedJSHeapSize / 1e6).toFixed(1) : null,
      };
    },
    // What one frame costs from where the eye stands: every draw call and
    // triangle of every pass, and the time with the pipeline flushed. With
    // `top`, also the costliest batches of the main pass.
    cost(frames = 3, top = 0) {
      const i = renderer.info,
        gl = renderer.getContext(),
        was = i.autoReset;
      redraw();
      gl.finish();
      i.autoReset = false;
      let ms = Infinity,
        calls = 0,
        triangles = 0;
      for (let k = 0; k < frames; k++) {
        i.reset();
        const began = performance.now();
        redraw();
        gl.finish();
        ms = Math.min(ms, performance.now() - began);
        calls = i.render.calls;
        triangles = i.render.triangles;
      }
      i.autoReset = was;
      const out = { ms: +ms.toFixed(1), calls, triangles };
      if (top) {
        const rows = [];
        scene.traverseVisible((o) => {
          if (!o.isMesh && !o.isLine && !o.isPoints) return;
          const g = o.geometry;
          const n = (g.index ? g.index.count : g.attributes.position.count) / 3;
          const count = o.isInstancedMesh ? o.count : 1;
          rows.push([Math.round(n * count), count, o.material.name || o.material.type, o.name || '']);
        });
        rows.sort((a, b) => b[0] - a[0]);
        out.drawn = rows.length;
        out.top = rows.slice(0, top);
      }
      return out;
    },
    gpu() {
      const gl = renderer.getContext();
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    },
    // All hiding spots the game knows about, with their difficulty.
    hides() {
      return tryGet(
        () =>
          hides.map((list, d) =>
            list.map((s) => ({ d, name: s[0], x: s[1], z: s[2], floor: s.floor ?? 0 })),
          ),
        [],
      );
    },
    // A census of what is in the scene: instanced batches by geometry and
    // material mode, named groups (people, vehicles), and totals.
    census() {
      const rows = [];
      let instances = 0,
        tris = 0;
      scene.traverse((o) => {
        if (!o.isMesh) return;
        const g = o.geometry;
        const count = o.isInstancedMesh ? o.count : 1;
        const t = g.index ? g.index.count / 3 : g.attributes.position.count / 3;
        instances += count;
        tris += t * count;
        rows.push({
          name: o.name || (o.parent && o.parent.name) || '',
          geo: g.type + (g.parameters ? '' : ''),
          verts: g.attributes.position.count,
          count,
          defines: o.material && o.material.defines ? Object.keys(o.material.defines).join(',') : '',
        });
      });
      const named = {};
      for (const c of scene.children) if (c.name) named[c.name] = (named[c.name] || 0) + 1;
      return { meshes: rows.length, instances, triangles: Math.round(tris), named, rows };
    },
    // Ray from the camera through normalized device coords (u,v) in [-1,1].
    pick(u = 0, v = 0) {
      const ray = new ClaudeT.Raycaster();
      ray.setFromCamera(new ClaudeT.Vector2(u, v), eye);
      const hits = ray.intersectObjects(scene.children, true).filter((h) => h.object.visible);
      return hits.slice(0, 4).map((h) => {
        const o = h.object;
        let color = null;
        if (o.isInstancedMesh && o.instanceColor && h.instanceId != null) {
          const c = new ClaudeT.Color();
          o.getColorAt(h.instanceId, c);
          color = '#' + c.getHexString();
        }
        return {
          d: +h.distance.toFixed(3),
          p: h.point.toArray().map((v) => +v.toFixed(3)),
          name: o.name || (o.parent && o.parent.name) || '',
          geo: o.geometry.type,
          instance: h.instanceId ?? null,
          color,
          mode: o.material && o.material.defines ? Object.keys(o.material.defines).join(',') : '',
        };
      });
    },
    // Pairs of box faces that lie in one plane, look the same way and
    // overlap: they fight for the same pixels and flicker as the eye
    // moves, whatever the depth buffer holds. Only boxes square to the
    // world are read. `least` is the smallest shared area in square
    // metres; `same` also lists pairs of one colour and one material.
    fights({ least = 0.0004, limit = 60, same = false, min = null, max = null } = {}) {
      const m = new ClaudeT.Matrix4(),
        c = new ClaudeT.Color();
      const faces = new Map();
      let boxes = 0,
        skipped = 0;
      scene.traverse((o) => {
        if (!o.isInstancedMesh || o.geometry.type !== 'BoxGeometry') return;
        const mode = o.material && o.material.defines ? Object.keys(o.material.defines).join(',') : '';
        if (o.material && (o.material.transparent || o.material.depthWrite === false)) return;
        for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, m);
          m.premultiply(o.matrixWorld);
          const e = m.elements;
          // Each column must lie along one world axis.
          const lo = [e[12], e[13], e[14]],
            hi = [e[12], e[13], e[14]];
          let square = true;
          for (let k = 0; k < 3 && square; k++) {
            const col = [e[k * 4], e[k * 4 + 1], e[k * 4 + 2]];
            const len = Math.hypot(...col);
            const main = col.findIndex((v) => Math.abs(Math.abs(v) - len) < len * 1e-6);
            if (main < 0 || len < 1e-7) square = false;
            else {
              lo[main] -= len / 2;
              hi[main] += len / 2;
            }
          }
          if (!square) {
            skipped++;
            continue;
          }
          if (min && (hi[0] < min[0] || hi[1] < min[1] || hi[2] < min[2])) continue;
          if (max && (lo[0] > max[0] || lo[1] > max[1] || lo[2] > max[2])) continue;
          boxes++;
          let color = 0;
          if (o.instanceColor) {
            o.getColorAt(i, c);
            color = c.getHex();
          }
          for (let axis = 0; axis < 3; axis++) {
            const u = (axis + 1) % 3,
              v = (axis + 2) % 3;
            for (const sign of [-1, 1]) {
              const at = sign < 0 ? lo[axis] : hi[axis];
              const key = axis + ':' + sign + ':' + Math.round(at * 20000);
              let list = faces.get(key);
              if (!list) faces.set(key, (list = []));
              list.push([lo[u], hi[u], lo[v], hi[v], at, color, o.material.uuid, mode, lo, hi]);
            }
          }
        }
      });
      const out = [];
      let pairs = 0;
      for (const [key, list] of faces) {
        if (list.length < 2) continue;
        list.sort((a, b) => a[0] - b[0]);
        for (let i = 0; i < list.length; i++) {
          const a = list[i];
          for (let j = i + 1; j < list.length && list[j][0] < a[1]; j++) {
            const b = list[j];
            if (Math.abs(a[4] - b[4]) > 3e-5) continue;
            const du = Math.min(a[1], b[1]) - Math.max(a[0], b[0]),
              dv = Math.min(a[3], b[3]) - Math.max(a[2], b[2]);
            if (du <= 1e-4 || dv <= 1e-4 || du * dv < least) continue;
            if (!same && a[5] === b[5] && a[6] === b[6]) continue;
            pairs++;
            const [axis, sign] = key.split(':').map(Number);
            const u = (axis + 1) % 3,
              v = (axis + 2) % 3;
            const centre = [0, 0, 0];
            centre[axis] = a[4];
            centre[u] = (Math.max(a[0], b[0]) + Math.min(a[1], b[1])) / 2;
            centre[v] = (Math.max(a[2], b[2]) + Math.min(a[3], b[3])) / 2;
            const tell = (f) =>
              f[8].map((q, k) => +q.toFixed(3) + '..' + +f[9][k].toFixed(3)).join(' ') + ' #' + f[5].toString(16).padStart(6, '0') + ' ' + f[7];
            out.push({
              face: 'xyz'[axis] + (sign < 0 ? '-' : '+'),
              at: centre.map((q) => +q.toFixed(3)),
              area: +(du * dv).toFixed(5),
              a: tell(a),
              b: tell(b),
            });
          }
        }
      }
      out.sort((p, q) => q.area - p.area);
      return { boxes, skipped, pairs, worst: out.slice(0, limit) };
    },
    // Instanced pieces whose centres fall inside an axis-aligned box.
    within(min, max, limit = 400) {
      const out = [];
      const m = new ClaudeT.Matrix4(),
        p = new ClaudeT.Vector3(),
        q = new ClaudeT.Quaternion(),
        s = new ClaudeT.Vector3(),
        c = new ClaudeT.Color();
      for (const o of scene.children) {
        if (!o.isInstancedMesh) continue;
        for (let i = 0; i < o.count && out.length < limit; i++) {
          o.getMatrixAt(i, m);
          m.decompose(p, q, s);
          if (p.x < min[0] || p.y < min[1] || p.z < min[2] || p.x > max[0] || p.y > max[1] || p.z > max[2])
            continue;
          if (o.instanceColor) o.getColorAt(i, c);
          out.push({
            geo: o.geometry.type,
            p: p.toArray().map((v) => +v.toFixed(3)),
            s: s.toArray().map((v) => +v.toFixed(3)),
            color: o.instanceColor ? '#' + c.getHexString() : null,
            mode: o.material && o.material.defines ? Object.keys(o.material.defines).join(',') : '',
          });
        }
      }
      return out;
    },
    // Canvas textures and their sizes (useful for spotting reuse/duplication).
    textures() {
      return tryGet(
        () =>
          Object.entries(textures).map(([k, t]) => ({
            k,
            w: t.image && t.image.width,
            h: t.image && t.image.height,
          })),
        [],
      );
    },
    // Read the pixels of a named canvas texture as a data URL (for reading
    // the lettering on signs, notes, book spines).
    textureURL(name, max = 1024) {
      const t = tryGet(() => textures[name]);
      if (!t || !t.image) return null;
      const img = t.image;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.width * scale));
      c.height = Math.max(1, Math.round(img.height * scale));
      try {
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        return c.toDataURL('image/png');
      } catch (e) {
        return null;
      }
    },
    // The game's own stair route from one level to the next, and its doors.
    stairsPath: (i, left, level) => claudeStairsPath({ i, left }, level),
    entryPaths: (i, left, level) => claudeEntryPaths({ i, left }, level),
    // Real play. The game's own frame loop runs unpaused, exactly as for a
    // player; this only holds W and steers toward waypoints [x, z, feet].
    // It reports a dead loop (the picture freezes), new errors, and where
    // the visitor stopped. keysDown lists extra keys to hold (ShiftLeft).
    async drive(points, { timeout = 40, reach = 0.22, keysDown = [], stuck = 3, sound = false } = {}) {
      const before = (window.__claudeErrors || []).length;
      // A player's first movement key switches the sound on (unlock in main.js).
      if (sound) unlock();
      const t0 = performance.now();
      const trail = [];
      let k = 0,
        sampled = 0,
        dead = false,
        blocked = false,
        frames = 0,
        worst = 0,
        seen = last,
        moved = t0,
        from = [eye.position.x, eye.position.z, feet];
      paused = false;
      playing = true;
      last = performance.now();
      try {
        while (k < points.length) {
          await frameOnce();
          const now = performance.now();
          if (now - t0 > timeout * 1000) break;
          // frame() writes `last` when it finishes; an exception leaves it stale.
          if (last !== seen) {
            frames++;
            worst = Math.max(worst, last - seen);
            seen = last;
          } else if (now - last > 1500) {
            dead = true;
            break;
          }
          const [tx, tz, ty] = points[k];
          const dx = tx - eye.position.x,
            dz = tz - eye.position.z;
          if (Math.hypot(dx, dz) < reach && (ty === undefined || Math.abs(feet - ty) < 0.4)) {
            k++;
            continue;
          }
          yaw = Math.atan2(-dx, -dz);
          eye.rotation.set(pitch, yaw, 0, 'YXZ');
          keys.add('KeyW');
          for (const key of keysDown) keys.add(key);
          if (now - sampled > 250) {
            sampled = now;
            trail.push([+eye.position.x.toFixed(2), +eye.position.z.toFixed(2), +feet.toFixed(2)]);
          }
          if (
            Math.hypot(eye.position.x - from[0], eye.position.z - from[1]) > 0.04 ||
            Math.abs(feet - from[2]) > 0.02
          ) {
            from = [eye.position.x, eye.position.z, feet];
            moved = now;
          } else if (now - moved > stuck * 1000) {
            blocked = true;
            break;
          }
        }
      } finally {
        keys.delete('KeyW');
        for (const key of keysDown) keys.delete(key);
      }
      return {
        reached: k,
        of: points.length,
        dead,
        blocked,
        seconds: +((performance.now() - t0) / 1000).toFixed(1),
        frames,
        worstFrameMs: Math.round(worst),
        hidden: document.hidden,
        sound: tryGet(() => document.querySelector('#audio').title, null),
        at: [+eye.position.x.toFixed(3), +eye.position.z.toFixed(3), +feet.toFixed(3)],
        next: points[k] || null,
        errors: (window.__claudeErrors || []).slice(before),
        trail: trail.slice(-8),
      };
    },
    // What the player is being offered right now.
    prompt() {
      const b = document.querySelector('#climb'),
        g = document.querySelector('#guide'),
        n = document.querySelector('#note');
      return {
        climb: b.hidden ? null : b.lastElementChild.textContent,
        guide: g.hidden ? null : g.textContent,
        note: n.hidden ? null : n.textContent,
        place: document.querySelector('h1').textContent,
        size: document.querySelector('#ratio').textContent,
        climbing: climb.active,
      };
    },
    // A real key press through the game's own handlers.
    press(code, hold = 0) {
      dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true }));
      if (!hold) dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true }));
      return this.prompt();
    },
    release(code) {
      dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true }));
    },
    // Let the game's own loop run for some wall-clock seconds.
    async play(seconds = 1, until) {
      const before = (window.__claudeErrors || []).length;
      const t0 = performance.now();
      paused = false;
      playing = true;
      last = performance.now();
      let seen = last,
        dead = false,
        frames = 0;
      while (performance.now() - t0 < seconds * 1000) {
        await frameOnce();
        if (last !== seen) {
          frames++;
          seen = last;
        } else if (performance.now() - last > 1500) {
          dead = true;
          break;
        }
        if (until && until()) break;
      }
      return {
        ...this.state(),
        ...this.prompt(),
        dead,
        frames,
        seconds: +((performance.now() - t0) / 1000).toFixed(2),
        errors: (window.__claudeErrors || []).slice(before),
      };
    },
    // Time a few frames at the current view (ms per draw, CPU side + GPU sync).
    async perf(n = 30) {
      const gl = renderer.getContext();
      const t0 = performance.now();
      for (let k = 0; k < n; k++) {
        redraw();
        gl.finish();
      }
      return +((performance.now() - t0) / n).toFixed(2);
    },
  };
}
