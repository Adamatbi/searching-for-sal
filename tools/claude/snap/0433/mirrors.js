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
  function view(axis, value, buffer, inside = false) {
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
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.layers.set(inside ? 0 : 1);
    uniforms.pass.value = horizontal ? 1 : 2;
    renderer.setRenderTarget(buffer);
    renderer.render(scene, camera);
    return true;
  }
  function refresh(frustum) {
    const { x, y } = eye.position;
    uniforms.silverImage.value = null;
    uniforms.silverCenter.value.set(0, -200, 0);
    uniforms.wetImage.value = uniforms.westImage.value = uniforms.eastImage.value = null;
    const available = uniforms.reflectionsOn.value.set(0, 0, 0);
    if (y > -0.015 && x >= -11.5 && x <= 22.85) {
      for (const [i, w] of windows.entries()) {
        const inside = i === 0 ? x < w.x : x > w.x;
        if (!w.panes.some((p) => frustum.intersectsBox(p))) continue;
        if (view('x', w.x, w.texture, inside)) available.setComponent(i, 1);
      }
      if (y < roof && frustum.intersectsBox(street)) {
        const inBed = Math.abs(x - 1.06) < 0.65 || Math.abs(x - 10.6) < 0.598;
        const height = y > 0.51 ? -0.04 : inBed ? 0.0192 : x > 1.66 && x < 9.64 ? -0.12 : 0;
        if (y > height + 0.003 && view('y', height, pools)) available.z = 1;
      }
    }
    if (y <= -0.015 && y > -0.118 && x > 1.66 && x < 9.64 && view('y', -0.12, pools)) available.z = 1;
    if (y > roof + 0.002 && roofs.some((b) => frustum.intersectsBox(b)) && view('y', roof, pools))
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
