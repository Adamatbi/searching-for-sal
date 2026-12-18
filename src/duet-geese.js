// Late October, and the Canada geese are going south down the Hudson.
// Every so often a skein comes over the block, high enough that the
// street only knows it by looking up: a loose V, one arm longer than the
// other, the birds beating out of step with each other and the shape
// breathing as they shuffle along it. They are low enough to be birds and
// not specks, and they keep their own time, the street clock's.
//
// Built like the airliner: placed from an always-drawn empty mesh once per
// tick of the clock, so nothing in the rest of the world has to know.
import * as T from 'three';
import { scene, solarTime, sun } from './render.js';
import { variation } from './street-trees.js';

const { sin, cos, sqrt, min, max, floor, PI } = Math;
const tau = 2 * PI;
const centre = new T.Vector3(5.6, 0, 0);
const slot = 420,
  reach = 380,
  most = 21;

function skein(k) {
  const r = variation(55313 + k * 6151);
  r();
  if (k < 0 || (k > 0 && r() < 0.45)) return null;
  // South is +z on this block. They hold roughly to it, give or take.
  const heading = PI / 2 + (r() - 0.5) * 1.1,
    across = (r() - 0.5) * 140,
    height = 110 + r() * 80,
    speed = 15 + r() * 5;
  const dir = new T.Vector3(cos(heading), 0, sin(heading));
  const side = new T.Vector3(-dir.z, 0, dir.x);
  const half = sqrt(max(0, reach * reach - height * height - across * across));
  const start = centre.clone().addScaledVector(side, across).addScaledVector(dir, -half);
  start.y = height;
  // The arms of the V, one longer, and how far apart the birds keep.
  const n = 9 + floor(r() * 13);
  const lead = 0.3 + r() * 0.4;
  const left = max(2, floor((n - 1) * lead)),
    right = n - 1 - left;
  const birds = [];
  const spread = 0.5 + r() * 0.25,
    gap = 2.4 + r() * 1;
  birds.push({ back: 0, out: 0 });
  for (let s of [-1, 1])
    for (let i = 1; i <= (s < 0 ? left : right); i++)
      birds.push({ back: i * gap * cos(spread), out: s * i * gap * sin(spread) });
  for (const b of birds) {
    b.phase = r() * tau;
    b.beat = 2.6 + r() * 0.7;
    b.wander = r() * tau;
    b.lift = (r() - 0.5) * 1.2;
  }
  // A straggler, sometimes, catching up off the end of an arm.
  if (r() < 0.4 && birds.length < most) {
    const end = birds.at(-1);
    birds.push({ back: end.back + gap * 2.2, out: end.out * 1.15, phase: r() * tau, beat: 3.3, wander: r() * tau, lift: 0.8, late: true });
  }
  const at = k === 0 ? 95 : k * slot + r() * (slot - 60);
  return { at, start, dir, side, speed, length: 2 * half, birds };
}

// One goose, nose along +x, up +y, right wing along +z. The 'wing' value
// is how far out along the wing a vertex lies, so the shader can flap it.
function goose() {
  const pos = [],
    wing = [],
    tone = [];
  const tri = (a, b, c, w, k) => {
    for (const [p, ww] of [
      [a, w[0]],
      [b, w[1]],
      [c, w[2]],
    ]) {
      pos.push(...p);
      wing.push(ww);
      tone.push(k);
    }
  };
  // Body: a long diamond in section, pale beneath.
  const body = [
    [0.38, 0, 0],
    [-0.42, 0.02, 0],
  ];
  const ring = [
    [0, 0.1, 0],
    [0, 0, 0.13],
    [0, -0.09, 0],
    [0, 0, -0.13],
  ];
  for (let i = 0; i < 4; i++) {
    const a = ring[i],
      b = ring[(i + 1) % 4];
    const pale = a[1] < 0 || b[1] < 0 ? 0.55 : 0;
    tri(body[0], a, b, [0, 0, 0], pale);
    tri(body[1], b, a, [0, 0, 0], pale);
  }
  // Neck and head, black, stretched out ahead.
  tri([0.3, 0.03, -0.03], [0.3, 0.03, 0.03], [0.82, 0.06, 0], [0, 0, 0], 1);
  tri([0.3, 0.03, 0], [0.3, -0.03, 0], [0.82, 0.06, 0], [0, 0, 0], 1);
  tri([0.74, 0.04, -0.035], [0.74, 0.04, 0.035], [0.9, 0.05, 0], [0, 0, 0], 1);
  // Tail fan.
  tri([-0.38, 0.02, -0.07], [-0.38, 0.02, 0.07], [-0.55, 0.03, 0], [0, 0, 0], 0.2);
  // Wings: inner panel and the swept outer hand, both sides.
  for (const s of [-1, 1]) {
    const root = [
      [0.14, 0.03, s * 0.1],
      [-0.12, 0.03, s * 0.1],
    ];
    const elbow = [
      [0.12, 0.03, s * 0.45],
      [-0.16, 0.03, s * 0.45],
    ];
    const tip = [0.0, 0.02, s * 0.82];
    tri(root[0], elbow[0], root[1], [0.1, 0.45, 0.1], 0.1);
    tri(root[1], elbow[0], elbow[1], [0.1, 0.45, 0.45], 0.1);
    tri(elbow[0], tip, elbow[1], [0.45, 0.82, 0.45], 0.3);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('wing', new T.Float32BufferAttribute(wing, 1));
  g.setAttribute('tone', new T.Float32BufferAttribute(tone, 1));
  return g;
}

const material = new T.ShaderMaterial({
  side: T.DoubleSide,
  uniforms: { time: { value: 0 }, sun: { value: sun } },
  vertexShader: `attribute float wing;attribute float tone;attribute vec2 beat;
uniform float time;varying float K;varying float L;varying vec3 W;
void main(){
 vec3 p=position;
 // Downstroke is the slow, strong half; the hand lags the arm.
 float a=time*beat.x*6.2832+beat.y;
 float s=sin(a)+.25*sin(2.*a);
 float w=abs(wing);
 p.y+=s*.55*w-.06*w;
 p.x+=-.06*cos(a)*w*w;
 K=tone;L=.55+.45*cos(a);
 vec4 o=modelMatrix*instanceMatrix*vec4(p,1.);W=o.xyz;
 gl_Position=projectionMatrix*viewMatrix*o;}`,
  fragmentShader: `uniform vec3 sun;varying float K;varying float L;varying vec3 W;
void main(){
 // Brown-grey back, black neck, the pale breast catching the low sun.
 vec3 back=vec3(.27,.23,.2),neck=vec3(.05,.05,.06),breast=vec3(.78,.7,.62);
 vec3 c=K>.9?neck:K>.5?breast:back;
 c*=.55+.45*L;
 c+=vec3(1.,.75,.5)*.18*max(0.,sun.y+.2)*(K>.5&&K<.9?1.:.3);
 float d=length(W-cameraPosition);
 vec3 sky=vec3(.5,.62,.78);
 c=mix(sky,c,clamp(1.15-d/900.,.45,.92));
 gl_FragColor=vec4(c,1.);
}`,
});

export function geese() {
  const shape = goose();
  const flock = new T.InstancedMesh(shape, material, most);
  const beats = new T.InstancedBufferAttribute(new Float32Array(most * 2), 2);
  shape.setAttribute('beat', beats);
  flock.frustumCulled = false;
  flock.visible = false;
  flock.name = 'duet / geese';
  scene.add(flock);

  const driver = new T.Mesh(
    new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(new Float32Array(9), 3)),
    new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }),
  );
  driver.frustumCulled = false;
  driver.renderOrder = -1e9;
  driver.name = 'duet / geese schedule';
  scene.add(driver);

  const known = new Map();
  const skeinIn = (j) => {
    if (!known.has(j)) {
      if (known.size > 6) known.clear();
      known.set(j, skein(j));
    }
    return known.get(j);
  };
  const p = new T.Vector3(),
    m = new T.Matrix4(),
    s = new T.Matrix4(),
    up = new T.Vector3(0, 1, 0);
  // Birds are drawn a little larger than life, as the eye remembers them.
  const size = 1.9;
  s.makeScale(size, size, size);
  let stamp = NaN,
    shown = null;
  driver.onBeforeRender = function () {
    const t = solarTime.value;
    if (t === stamp) return;
    stamp = t;
    const k = floor(t / slot);
    let f = null;
    for (const j of [k, k - 1]) {
      const c = skeinIn(j);
      if (c && t >= c.at && t < c.at + (c.length + 40) / c.speed) f = c;
    }
    if (!f) {
      flock.visible = false;
      return;
    }
    flock.visible = true;
    material.uniforms.time.value = t;
    const dist = (t - f.at) * f.speed;
    const n = f.birds.length;
    flock.count = n;
    if (shown !== f) {
      shown = f;
      f.birds.forEach((b, i) => beats.setXY(i, b.beat, b.phase));
      beats.needsUpdate = true;
    }
    f.birds.forEach((b, i) => {
      // The V breathes: each bird drifts a little on its own slow swing,
      // and the straggler closes the gap.
      const w = sin(t * 0.21 + b.wander),
        back = b.back + 0.6 * w - (b.late ? min(4, (t - f.at) * 0.08) : 0),
        out = b.out * (1 + 0.05 * sin(t * 0.13 + b.wander * 2)),
        y = b.lift + 0.35 * sin(t * 0.37 + b.wander);
      p.copy(f.start).addScaledVector(f.dir, dist - back).addScaledVector(f.side, out);
      p.y += y;
      m.makeBasis(f.dir, up, f.side).setPosition(p).multiply(s);
      flock.setMatrixAt(i, m);
    });
    flock.instanceMatrix.needsUpdate = true;
  };
}
