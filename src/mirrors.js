import { roof } from './geography.js';
import * as T from 'three';

// The storefronts and road use three shared reflecting planes. The normal of each
// shop window faces across the avenue, regardless of which door it's near.
// Clip at the physical glass, including when looking out from a shop.
// Small mirrors reuse one buffer. Select only the nearest visible one
// in the occupied room. They do not render again in the window pass.
const silver = [];
export function lookingGlass(center, normal, w, h, range = 6) {
  const axis = Math.abs(normal.x) > 0.5 ? 'x' : 'z';
  const half = new T.Vector3(axis === 'x' ? 0.003 : w / 2, h / 2, axis === 'z' ? 0.003 : w / 2);
  const box = new T.Box3(center.clone().sub(half), center.clone().add(half));
  silver.push({ box, center, axis, normal, range });
}
export function reflectedViews(renderer, eye, scene) {
  const camera = new T.PerspectiveCamera();
  const flip = new T.Matrix4();
  const mirror = new T.Matrix4();
  const plane = new T.Plane();
  const row = new T.Vector4();
  const far = new T.Vector4();
  const target = (w, h) =>
    new T.WebGLRenderTarget(w, h, {
      generateMipmaps: true,
      minFilter: T.LinearMipmapLinearFilter,
    });
  const pools = target(584, 336),
    silvered = target(604, 344);
  const windows = [-4, 15.35].map((x, i) => ({
    x,
    texture: target(716, 416),
    uniform: { value: null },
    panes: Array.from({ length: 4 }, (_, j) => {
      const z = 2 - j * 10 + 10;
      return new T.Box3(new T.Vector3(x - 0.002, 0.4, z - 4.55), new T.Vector3(x + 0.002, 12.96, z + 4.55));
    }),
  }));
  const street = new T.Box3(new T.Vector3(-4, -0.13, -24), new T.Vector3(15.35, 0, 18));
  const roofs = [-15, 15.35].map(
    (u) => new T.Box3(new T.Vector3(u, roof, -23), new T.Vector3(u + 11.016, roof + 0.016, 17)),
  );
  const uniforms = {
    eastImage: windows[1].uniform,
    westImage: windows[0].uniform,
    wetImage: { value: null },
    silverImage: { value: null },
    silverCenter: { value: new T.Vector3(0, -200, 0) },
    pass: { value: 0 },
    reflectionsOn: { value: new T.Vector3() },
  };
  // Save a render when a pane covers only the far edge of the screen.
  // Keep the projection registered with the full-sized result; crop the
  // frustum and viewport together. Pad for streaks, ripples and mip taps.
  const vp = new T.Matrix4(),
    v = new T.Vector4();
  function crop(bounds, horizontal, buffer) {
    const a = camera.projectionMatrix.elements;
    let l = 1,
      r = -1,
      b = 1,
      t = -1;
    vp.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse);
    for (const box of bounds) {
      const { min, max } = box;
      for (let i = 0; i < 8; i++) {
        v.set(i & 1 ? min.x : max.x, i & 2 ? min.y : max.y, i & 4 ? min.z : max.z, 1).applyMatrix4(vp);
        const x = ((horizontal ? 1 : -1) * v.x) / Math.max(0.0001, v.w),
          y = ((horizontal ? -1 : 1) * v.y) / Math.max(0.0001, v.w);
        l = Math.min(l, x);
        r = Math.max(r, x);
        b = Math.min(b, y);
        t = Math.max(t, y);
      }
    }
    const W = buffer.width,
      H = buffer.height,
      pad = horizontal ? 48 : 17;
    const x = Math.max(0, Math.floor((1 + l) * 0.5 * W) - pad),
      y = Math.max(0, Math.floor((1 + b) * 0.5 * H) - pad);
    const w = Math.min(W, Math.ceil((1 + r) * 0.5 * W) + pad) - x,
      h = Math.min(H, Math.ceil((1 + t) * 0.5 * H) + pad) - y;
    if (w <= 0 || h <= 0) return false;
    buffer.viewport.set(x, y, w, h);
    a[0] *= W / w;
    a[5] *= H / h;
    a[8] += (2 * x + w - W) / w;
    a[9] += (2 * y + h - H) / h;
    return true;
  }
  const previous = new T.Matrix4(),
    previousProj = new T.Matrix4();
  let moving = true,
    cycle = 0;
  const done = new WeakSet();
  renderer.domElement.addEventListener('webglcontextrestored', () => previous.identity());
  function view(axis, value, buffer, inside = false, bounds = null, slot = 0) {
    // Update every visible mirror on all camera changes. At rest stagger
    // the three exterior views while figures and leaves keep moving.
    if (bounds && !moving && done.has(buffer) && cycle !== slot) return true;
    const horizontal = axis === 'y';
    const direction = Math.sign(eye.position[axis] - value);
    if (Math.abs(eye.position[axis] - value) < 0.001) return false;
    // Reflect in world space and undo the handedness change in image
    // space. Geometry retains its actual normals, including animated rigs.
    flip.makeScale(horizontal ? 1 : -1, horizontal ? -1 : 1, 1);
    mirror.copy(flip);
    if (axis === 'z') mirror.makeScale(1, 1, -1);
    mirror.elements[horizontal ? 13 : axis === 'z' ? 14 : 12] = value * 2;
    camera.matrix.multiplyMatrices(mirror, eye.matrixWorld).multiply(flip);
    camera.matrix.decompose(camera.position, camera.quaternion, camera.scale);
    camera.updateMatrixWorld(true);
    camera.projectionMatrix.copy(eye.projectionMatrix);
    const p = camera.projectionMatrix.elements;
    plane.normal.set(0, 0, 0)[axis] = direction;
    plane.constant = -direction * value - 0.002;
    plane.applyMatrix4(camera.matrixWorldInverse);
    row.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    // The mirror replaces the near plane. The opposite clip-space
    // corner stays on the far plane under the new projection.
    far.set(Math.sign(row.x), Math.sign(row.y), 1, 1).applyMatrix4(eye.projectionMatrixInverse);
    const span = row.dot(far);
    if (span < 0.001) return false;
    row.multiplyScalar(2 / span);
    p[2] = row.x;
    p[6] = row.y;
    p[10] = row.z + 1;
    p[14] = row.w;
    if (bounds && !crop(bounds, horizontal, buffer)) return false;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.layers.set(inside ? 0 : 1);
    uniforms.pass.value = horizontal ? 1 : 2;
    renderer.setRenderTarget(buffer);
    renderer.render(scene, camera);
    done.add(buffer);
    return true;
  }
  function refresh(frustum) {
    moving = !previous.equals(eye.matrixWorld) || !previousProj.equals(eye.projectionMatrix);
    if (moving) {
      previous.copy(eye.matrixWorld);
      previousProj.copy(eye.projectionMatrix);
    }
    cycle = (cycle + 1) % 3;
    const { x, y } = eye.position;
    uniforms.silverImage.value = null;
    uniforms.silverCenter.value.set(0, -200, 0);
    uniforms.wetImage.value = uniforms.westImage.value = uniforms.eastImage.value = null;
    const available = uniforms.reflectionsOn.value.set(0, 0, 0);
    if (y > -0.015 && x >= -11.5 && x <= 22.85) {
      for (const [i, w] of windows.entries()) {
        const inside = i === 0 ? x < w.x : x > w.x;
        const visible = w.panes.filter((p) => frustum.intersectsBox(p));
        if (!visible.length) continue;
        if (view('x', w.x, w.texture, inside, visible, i)) available.setComponent(i, 1);
      }
      if (y < roof && frustum.intersectsBox(street)) {
        const inBed = Math.abs(x - 1.06) < 0.65 || Math.abs(x - 10.6) < 0.598;
        const height = y > 0.51 ? -0.04 : inBed ? 0.0192 : x > 1.66 && x < 9.64 ? -0.12 : 0;
        if (y > height + 0.003 && view('y', height, pools, false, [street], 2)) available.z = 1;
      }
    }
    if (y <= -0.015 && y > -0.118 && x > 1.66 && x < 9.64 && view('y', -0.12, pools, false, [street], 2))
      available.z = 1;
    if (
      y > roof + 0.002 &&
      roofs.some((b) => frustum.intersectsBox(b)) &&
      view('y', roof, pools, false, roofs, 2)
    )
      available.z = 2;
    let nearest,
      best = Infinity;
    for (let item of silver) {
      const { box, axis, center, normal, range } = item;
      if ((eye.position[axis] - center[axis]) * normal[axis] <= 0 || Math.abs(center.y - y) > 2.274) continue;
      let d = box.distanceToPoint(eye.position);
      if (d >= best || d > range || !frustum.intersectsBox(box)) continue;
      nearest = item;
      best = d;
    }
    if (nearest && view(nearest.axis, nearest.center[nearest.axis], silvered, true)) {
      uniforms.silverCenter.value.copy(nearest.center);
      uniforms.silverImage.value = silvered.texture;
    }
    renderer.setRenderTarget(null);
    uniforms.pass.value = 0;
    uniforms.wetImage.value = pools.texture;
    for (const w of windows) w.uniform.value = w.texture.texture;
  }
  return { uniforms, refresh };
}
