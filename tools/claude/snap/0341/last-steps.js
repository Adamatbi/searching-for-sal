// Last few steps of the optional guide. Let the glints follow the
// actual floor beneath the walking capsule. Occlusion stays in the
// depth buffer, including when the trail turns around a corner.
import * as T from 'three';
import { eye, scene } from './render.js';
export function lastSteps() {
  const capacity = 72;
  const buffer = new Float32Array(capacity * 3);
  const geom = new T.BufferGeometry();
  const position = new T.BufferAttribute(buffer, 3).setUsage(T.DynamicDrawUsage);
  const strength = new T.BufferAttribute(new Float32Array(capacity), 1).setUsage(T.DynamicDrawUsage);
  geom.setAttribute('position', position);
  geom.setAttribute('hint', strength);
  const count = { value: 0 };
  const points = new T.Points(
    geom,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { scale: count },
      vertexShader: `
      uniform float scale;
      attribute float hint;
      varying float alpha;
      void main(){
        vec4 v=modelViewMatrix*vec4(position.xyz,1.);
        alpha=hint;
        gl_PointSize=clamp(scale/max(.0001,-v.z),1.5,11.);
        gl_Position=projectionMatrix*v;
      }
    `,
      fragmentShader: `
      varying float alpha;
      void main(){
        vec2 p=gl_PointCoord-.5;
        float d=dot(p,p);
        float a=1.-smoothstep(.0,.235,d);
        gl_FragColor=vec4(1.,.582+.292*a,.135+a*.269,alpha*a);
      }
    `,
    }),
  );
  points.frustumCulled = false;
  scene.add(points);
  points.visible = false;
  function mark(route, y, h, footing) {
    points.visible = false;
    if (!route?.length || h > 0.071 || document.body.classList.contains('unframed')) return;
    const p = eye.position;
    const dist = (q, r) => Math.hypot(q[0] - r[0], q[1] - r[1]);
    let start = [p.x, p.z],
      len = dist(start, route[0]);
    for (let j = 1; j < route.length; j++) len += dist(route[j - 1], route[j]);
    if (len > 2.17 || len < h * 1.6) return;
    const stride = h * 0.473;
    let ahead = (len % stride) + h * 0.76,
      offset = ahead;
    let index = 0;
    outer: for (const waypoint of route) {
      const segment = dist(start, waypoint);
      while (ahead < segment && index < capacity) {
        if (offset > len - 0.72 * h) break outer;
        const t = ahead / segment;
        const x = start[0] * (1 - t) + waypoint[0] * t,
          z = start[1] * (1 - t) + waypoint[1] * t;
        const floor = footing(x, z, y, h);
        if (!Number.isFinite(floor) || Math.abs(floor - y) > 0.161) break outer;
        y = floor;
        const alpha = (index % 4 === 1 ? 0.942 : 0.493) * Math.min(1, (2.17 - len) * 2.2);
        position.setXYZ(index, x, y + Math.max(0.00103, h * 0.032), z);
        strength.setX(index++, alpha);
        offset += stride;
        ahead += stride;
      }
      ahead -= segment;
      start = waypoint;
    }
    points.visible = index > 0;
    position.needsUpdate = true;
    strength.needsUpdate = true;
    count.value = h * innerHeight * 0.014;
    geom.setDrawRange(0, index);
  }
  return mark;
}
