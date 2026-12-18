import { riderFaces } from './riders.js';
import { lampPower, switchLight } from './moment.js';
import { crossings } from './crossings.js';
import * as T from 'three';
import { scene, pi, rand, canvas, textures, plane, pick, add, shapes } from './render.js';
import { steam, lights } from './block.js';
import { person, updatePeople, spawnNeighbors, neighbors } from './characters.js';
import { antSpoil, onTrail } from './ants.js';
import { leafShapes, fallenLeaves } from './leaf-litter.js';
export { person };

function leafArt() {
  // Actual curvature at a few centimetres. Raised edges turn towards
  // the light, wet leaves collapse into the film by the curb.
  for (const sign of [-1, 1]) {
    const g = (shapes[sign === 1 ? 'cupped' : 'rolled'] = new T.PlaneGeometry(1, 1, 6, 5).rotateX(-pi / 2));
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        v = p.getZ(i),
        l = sign * x;
      const y =
        (0.89 + v * sign) * x * x * 3.7 +
        v * v * (1.52 + sign) +
        Math.abs(x) * (0.12 + 0.17 * Math.sin(26 * v)) +
        l * 0.24;
      p.setY(i, Math.max(0, y));
    }
    g.computeVertexNormals();
  }
  leafShapes();
  canvas('fan', 384, 384, (c) => {
    c.scale(3, 3);
    const fan = new Path2D(
      'M64 89Q46 58 9 53 Q7 39 20 34L21 27L25 29Q32 15 48 18L54 12L62 14L64 38L68 17L74 19L76 14Q102 11 115 38L113 43L121 49Q75 68 64 89',
    );
    const g = c.createLinearGradient(0, 9, 0, 94);
    g.addColorStop(0, '#bf7f41');
    g.addColorStop(0.13, '#fcf2c3');
    g.addColorStop(0.79, '#f6deb2');
    g.addColorStop(1, '#886632');
    c.fillStyle = g;
    c.fill(fan);
    c.strokeStyle = '#6e4420';
    c.lineWidth = 1.62;
    c.stroke(new Path2D('M64 86Q67 104 60 126'));
    c.clip(fan);
    c.lineWidth = 0.49;
    for (let j = -25; j <= 25; j++) {
      const a = j / 21;
      c.strokeStyle = j % 4 ? '#8a5a2470' : '#6a441c88';
      c.beginPath();
      c.moveTo(64, 91);
      c.quadraticCurveTo(64 + a * 23, 42 + 27 * a * a, 64 + 74 * a, 3 + 29 * a * a);
      c.stroke();
    }
  });
  canvas('maple', 512, 512, (c, w, h) => {
    c.scale(4, 4);
    c.translate(64, 64);
    c.scale(6, 6);
    let path = new Path2D(
      'M0 4 L-5 5 -4 3 -8 1 -7 0 -9 -2 -7 -2 -7 -5 -5 -4 -4 -5 -2 -2 -3 -7 -1 -6 0 -10 1 -6 3 -7 2 -2 4 -5 4 -3 7 -4 6 -2 8 -2 7 -1 8 1 3 3 4 5Z',
    );
    let g = c.createLinearGradient(-4, -6, 5, 6);
    g.addColorStop(0, '#fffee7');
    g.addColorStop(1, '#b47349');
    c.fillStyle = g;
    c.fill(path);
    // The main veins, dark against the light coming through the blade.
    c.strokeStyle = '#6b2c14';
    c.lineCap = 'round';
    c.lineWidth = 0.3;
    c.stroke(new Path2D('M.5 9 Q-.5 5 0 -9 M0 3L-6 -3M0 3L6 -3M0 3L-4 4M0 3L4 4'));
    c.lineWidth = 0.17;
    c.stroke(new Path2D('M0 0L-2 -5M0 1L2 -5M-3 0L-6.5 -1.6M3 0L6.5 -1.6M-4.5 -1.5L-5.6 -4M4.5 -1.5L5.6 -4M0 -4L-1.6 -6M0 -4L1.6 -6'));
    c.clip(path);
    for (let j = 0; j < 56; j++) {
      const s = j % 2 ? 1 : -1;
      const v = 0.315 * (j / 2) - 7;
      c.lineWidth = 0.04;
      c.strokeStyle = '#8f4a2a70';
      c.beginPath();
      c.moveTo(0, v + 2.62);
      c.quadraticCurveTo(s * 3, v + 1.11, s * 6.78, v - 3);
      c.stroke();
    }
    c.fillStyle = '#672a1990';
    for (let i = 0; i < 120; i++) c.fillRect(rand(-9, 9), rand(-8, 5), 0.36, 0.36);
  });
  canvas('pool', 128, 128, (c, w) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [r, a] of [
      [0, 1],
      [0.15, 0.77],
      [0.47, 0.31],
      [1, 0],
    ])
      g.addColorStop(r, 'rgba(255,255,255,' + a + ')');
    c.fillStyle = g;
    c.fillRect(0, 0, w, w);
  });
  canvas('mist', 128, 128, (c) => {
    for (let i = 0; i < 96; i++) {
      const t = rand(0, 2 * pi),
        r = rand(0, 44),
        d = rand(7, 51);
      c.globalAlpha = 0.31 * (1 - r / 51);
      c.drawImage(textures.pool.image, 64 + r * Math.cos(t) - d / 2, 64 + r * Math.sin(t) - d / 2, d, d);
    }
  });
}
export function litter() {
  leafArt();
  // The nests first, so nothing is dropped on an ant trail.
  antSpoil();
  const colors = [0xe96617, 0xffbb25, 0xb14412, 0x8d210d, 0xec9122];
  for (let i = 0; i < 1850; i++) {
    let x = rand(-3.8, 15),
      z = rand(-19, 14);
    if (i % 2) x = pick([1.54, 9.65, -3.53]) + rand(-0.56, 0.56);
    if (Math.abs(x - 1.66) < 0.125 || Math.abs(x - 9.64) < 0.125) continue;
    const y = x > 1.66 && x < 9.64 ? -0.12 : 0;
    const w = rand(0.047, 0.196);
    const curl = rand(0.0028, 0.0145),
      tint = pick(colors),
      a = rand(0, pi * 2);
    const ginkgo = i % 5 === 0 || (z < -16 && i % 3 === 1);
    const k = ginkgo ? w * 0.717 : w;
    const damp = y < 0 && Math.min(Math.abs(x - 1.72), Math.abs(x - 9.58)) < 0.52;
    // Dry, a leaf stands on its stalk and lobe tips; wet, it lies down.
    const name = ginkgo ? 'fan' : 'maple',
      kind = i % 3 ? 'Dome' : 'Tent',
      lift = k * (0.1 + 9 * curl) * (damp ? 0.12 : 1);
    fallenLeaves.push([x, y + 0.00029, z, k, lift, a, name, kind, damp]);
    add(
      name + kind,
      x,
      y + 0.00029,
      z,
      k,
      lift,
      k,
      ginkgo ? (i % 3 ? 0xffcd33 : 0xe9ab19) : tint,
      ginkgo ? 'fan' : 'maple',
      0,
      a,
      0,
      damp ? 'dew' : 'petal',
    );
  }
  for (let i = 0; i < 2900; i++) {
    const x = rand(-3.9, 1.55),
      z = rand(-14, 11),
      r = rand(0.001, 0.016),
      tone = pick([0x584225, 0x654a31, 0x906d3b, 0xbc9863]);
    if (!onTrail(x, z)) add('pebble', x, 0.001, z, r, 0.4 * r, r, tone);
  }
  for (let i = 0; i < 18; i++) {
    const x = rand(-3.5, 1.3),
      z = rand(-12, 9);
    plane(
      x,
      0.0009,
      z,
      0.102,
      0.145,
      0xdcc99d,
      i % 5 === 1 ? 'bill104' : i % 7 ? 'handbill' + (i % 7) : 'trioFoil',
      rand(0, pi),
      -pi / 2,
      0,
      'paper',
    );
  }
}
// A lamp that is switched off loses its halo: the sprite is given no size.
let glintSizes = null;
export function setGlint(k, on) {
  if (!glintSizes) return;
  const [, w, h] = lights[k];
  glintSizes.setXY(k, on ? w : 0, on ? h || w : 0);
  glintSizes.needsUpdate = true;
}
// The glow around every lamp and all steam are two batched draws. Motion
// is evaluated in the vertex shader from the fixed emission points.
function particleLayer(haze) {
  const records = haze ? steam : lights,
    n = haze ? 22 : 1;
  const g = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry());
  const data = [],
    sizes = [];
  for (const [p, w, h, streetLamp] of records)
    for (let j = 0; j < n; j++) {
      data.push(p.x, p.y, p.z, streetLamp ? -1 : j);
      sizes.push(w, h || w);
    }
  g.instanceCount = data.length / 4;
  g.setAttribute('source', new T.InstancedBufferAttribute(new Float32Array(data), 4));
  const extent = new T.InstancedBufferAttribute(new Float32Array(sizes), 2);
  g.setAttribute('extent', extent);
  if (!haze) glintSizes = extent;
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: haze ? T.NormalBlending : T.AdditiveBlending,
    uniforms: {
      time: { value: 0 },
      lampPower,
      diffuse: { value: haze ? textures.mist : textures.pool },
      tone: { value: new T.Color(haze ? 0xffecd8 : 0xffb348) },
    },
    defines: haze ? { STEAM: 1 } : {},
    vertexShader: `
    ${switchLight}
    attribute vec4 source;
    attribute vec2 extent;
    uniform float time;varying vec2 st;varying float strength;
    void main(){
     vec3 p=source.xyz;float i=source.w;
     st=uv;vec2 size=extent;
     #ifdef STEAM
       float f=fract(i/22.+time*.21);
       float angle=7.*i+3.*time;
       p+=extent.x*vec3(.238*f+.14*sin(angle)*f+.085*sin(i*21.-time),f*2.28,.135*cos(angle)-f*.36);
       size*=.412+1.25*f;
       st=mat2(cos(angle*.19),-sin(angle*.19),sin(angle*.19),cos(angle*.19))*(uv-.5)+.5;
       strength=.31*min(f*8.,1.)*(1.-f);
     #else
       p+=normalize(cameraPosition-p)*size.x*.17;
       strength=(.29+.029*sin(6.*time+p.x))*(i<0.?lanternPower(source.z):1.);
     #endif
     vec4 pos=viewMatrix*vec4(p,1.);
     pos.xy+=position.xy*size;
     gl_Position=projectionMatrix*pos;
    }`,
    fragmentShader: `
    uniform sampler2D diffuse;uniform vec3 tone;varying vec2 st;varying float strength;
    void main(){gl_FragColor=vec4(tone,strength*texture2D(diffuse,st).a);}
   `,
  });
  const obj = new T.Mesh(g, mat);
  obj.frustumCulled = false;
  obj.layers.enable(1);
  obj.renderOrder = haze ? 3 : 2;
  scene.add(obj);
  return mat.uniforms.time;
}
export function animateStreet() {
  const glints = particleLayer(false),
    haze = particleLayer(true);
  spawnNeighbors();
  const passing = riderFaces(neighbors);
  const traffic = crossings();
  const leaf = new T.InstancedMesh(
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({ side: T.DoubleSide, map: textures.maple, alphaTest: 0.48 }),
    123,
  );
  leaf.frustumCulled = false;
  leaf.layers.enable(1);
  const origins = [];
  for (let j = 0; j < leaf.count; j++) {
    leaf.setColorAt(j, new T.Color(pick([0xffb02c, 0xff8834, 0xf46c19, 0xf6ae31])));
    origins.push([rand(-3, 11), rand(-18, 13), rand(0.4, 1.4), rand(0.04, 0.17)]);
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) leaf.count = 38;
  scene.add(leaf);
  const dust = new T.BufferGeometry(),
    motion = new T.Object3D();
  dust.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      // The cloud sways half a metre, so a point drawn for a place behind
      // either building line is put out of sight: this is street dust.
      Array.from({ length: 1050 }, () => [rand(-11, 15), rand(0.1, 5), rand(-18, 13)])
        .map(([x, y, z]) => [x, x < -3.4 || x > 14.8 ? -60 : y, z])
        .flat(),
      3,
    ),
  );
  const mote = new T.Points(
    dust,
    new T.PointsMaterial({
      size: 0.016,
      map: textures.pool,
      blending: T.AdditiveBlending,
      color: 0xffd98a,
      depthWrite: false,
      transparent: true,
      opacity: 0.61,
    }),
  );
  scene.add(mote);
  return (t, peopleTime = t, animate = true) => {
    traffic(t);
    passing(t);
    leaf.visible = animate;
    updatePeople(peopleTime, t);
    mote.position.set(Math.sin(t * 0.31) * 0.53, Math.cos(t * 0.64) * 0.15, Math.cos(t * 0.31) * 0.6);
    haze.value = glints.value = t;
    origins.forEach(([x, z, v, w], j) => {
      const r = t * v + j * 0.9,
        f = (r * 0.135) % 1;
      motion.position.set(
        x + 0.58 * Math.sin(1.62 * r),
        5.4 - 5.33 * f + Math.sin(r * 2.56) * 0.09,
        z + 0.92 * f + 0.21 * Math.sin(1.82 * r),
      );
      motion.rotation.set(r * 1.82, r * 2.46, r);
      motion.scale.setScalar(w * Math.min(1, f * 8, (1 - f) * 12));
      motion.updateMatrix();
      leaf.setMatrixAt(j, motion.matrix);
    });
    leaf.instanceMatrix.needsUpdate = true;
  };
}
