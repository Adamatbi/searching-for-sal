import * as T from 'three';
import { box, add, pole, line, group, rand, pick, scene, pi, textures } from './render.js';

// Every tower is solid. Window spacing is evaluated in metres, independent
// of the size of the tower or the street's position relative to it.
export function skyline() {
  const palette = [0xc8a189, 0xa27568, 0xa0837a, 0xbda38b, 0x877f7b, 0x635c5d, 0xb68d6e];
  function tower(x, z, w, d, y, h, col, style = 'city') {
    box(x, y + h * 0.5, z, w, h, d, col, 'white', 0, 0, 0, style);
  }
  for (const dir of [-1, 1]) {
    // Receding cross streets, gaps at intersections, staggered roof lines.
    tower(5, dir * 115, 145, 222, -0.43, 0.29, 0x5a504a, 'ledge');
    for (let s of [-1, 1])
      for (let j = 0; j < 15; j++) {
        const x = 5.5 + s * (17.65 + rand(-0.5, 2.8)),
          z = dir * (dir < 0 ? 36 + j * 11.4 : 31 + j * 11.4),
          h = rand(9, 20);
        if (j % 5 === 1) continue;
        tower(x, z, 15, 10.8, 0, h, pick(palette));
        tower(x, z, 15.45, 11, h, 0.78, 0x574943, 'ledge');
        if (j < 5) {
          for (let dy = 3.42; dy < h - 0.4; dy += 3.17) {
            tower(x, z, 15.21, 11, dy, 0.127, 0x755b48, 'ledge');
          }
          tower(x, z, 15.5, 11.05, 3.26, 0.35, 0x413c3b, 'ledge');
          for (let u = -3; u <= 3; u++)
            tower(x + 2 * u, z - dir * 5.45, 1.64, 0.22, 0, 3.2, 0x29231f, 'ledge');
        }
        if (j % 4 === 0) {
          tower(x, z, 3.5, 4, h, 3, 0x534233, 'ledge');
          add('pole', x, h + 4.5, z, 3.6, 4, 3.6, 0x58463a, 'white', 0, 0, 0, 'ledge');
          add('cap', x, h + 7, z, 4, 1, 4, 0x473d39, 'white', 0, 0, 0, 'ledge');
        }
      }
    for (let j = 0; j < 5; j++)
      for (let i = -18; i <= 18; i++) {
        let x = i * 15.4 + rand(-4, 5),
          z = dir * rand(84 + j * 36, 110 + j * 36);
        if (j < 2 && Math.abs(x - 6) < 22) continue;
        let h = rand(11, 35 + 10 * j),
          w = rand(9, 18),
          d = rand(8, 17);
        if (Math.abs(x / z) < 0.14) h *= 0.42;
        let c = pick(palette);
        tower(x, z, w, d, 0, h, c);
        if (rand() < 0.6) tower(x, z, w * 0.71, d * 0.83, h, rand(2, 9), c);
        if (rand() < 0.36) tower(x, z, 0.27, 0.27, h, rand(8, 24), 0x312e2c, 'ledge');
      }
    // Two avenue lanes well beyond the walkable block. Keep the
    // sightline between the cars open all the way to the towers.
    for (let j = 0; j < 32; j++) {
      const z = dir * rand(32, 88),
        x = rand(1.6, 9.4),
        c = pick([0x302d2b, 0xe19327, 0x8c7474, 0x273947]);
      if (j > 17) continue;
      const X = (j % 2 ? 8.55 : 2.53) + 0.06 * (x - 5),
        Z = dir * (33 + Math.floor(j / 2) * 6.84 + 0.02 * z);
      tower(X, Z, 1.82, 4.18, 0.064, 0.64, c, 'ledge');
      tower(X, Z, 1.59, 2.39, 0.7, 0.548, 0x262733, 'ledge');
      tower(X, Z, 1.59, 2.39, 1.245, 0.084, c, 'ledge');
      for (let k of [-1, 1]) {
        tower(X + k * 0.712, Z - dir * 2.107, 0.247, 0.08, 0.45, 0.149, j % 2 ? 0xfe4128 : 0xffffcc, 'glow');
        for (let m of [-1, 1]) tower(X + k * 0.782, Z + m * 1.34, 0.32, 0.56, -0.12, 0.35, 0x251e1a, 'ledge');
      }
    }
    for (let s of [-1, 1]) {
      const x = 5.6 + s * 5.3,
        z = dir * (dir < 0 ? 26 : 20);
      tower(x, z, 0.145, 0.145, -0.1, 5.795, 0x332f2e, 'ledge');
      tower(x - 1.59 * s, z, 3.23, 0.115, 5.47, 0.071, 0x292829, 'ledge');
      line(x, 4.86, z, x - s * 1.11, 5.448, z, 0.058, 0x352e26);
      tower(x - s * 3, z, 0.389, 0.375, 4.39, 1.094, 0xd07c19, 'ledge');
      for (let j = 0; j < 3; j++)
        add(
          'pole',
          x - s * 3,
          4.606 + j * 0.312,
          z - dir * 0.225,
          0.238,
          0.144,
          0.238,
          j === 2 ? 0xff3311 : 0x25221c,
          'white',
          pi / 2,
          0,
          0,
          j === 2 ? 'glow' : 'ledge',
        );
    }
    for (let j = 0; j < 8; j++)
      box(2.27 + j * 0.968, -0.115, dir * (dir < 0 ? 23.1 : 17.4), 0.54, 0.007, 2.76, 0xe7dbc7);
  }
  // Setbacks, limestone piers and a tapering mooring mast.
  const X = -2.08,
    Z = -158;
  let base = 0;
  for (const [w, h] of [
    [20, 10],
    [16, 4],
    [12, 5],
    [10, 18],
    [8, 4],
    [6.5, 3],
    [4, 2],
    [2.35, 2],
  ]) {
    tower(X, Z, w, w * 0.84, base, h, 0x977864);
    for (let i = -4; i <= 4; i++)
      tower(X + i * w * 0.117, Z, w * 0.028, w * 0.88, base, h + 0.16, 0xe1bea2, 'ledge');
    tower(X, Z, w + 0.24, w * 0.9, base + h - 0.32, 0.32, 0xf3ceb0, 'ledge');
    base += h;
  }
  for (const [w, h] of [
    [1.6, 4],
    [0.72, 2.1],
    [0.31, 4.5],
    [0.14, 3],
  ]) {
    tower(X, Z, w, w, base, h, 0x654d42, 'ledge');
    base += h;
  }
  for (const [x, z, h] of [
    [-11, -139, 33],
    [28, -181, 42],
    [9, 125, 42],
    [-1, 199, 74],
  ]) {
    tower(x, z, 10, 11, 0, h, 0x998976);
    for (let j = 0; j < 8; j++) tower(x, z, 9 - j, 10 - j, h + j, 1, 0xd2a66d);
    tower(x, z, 0.36, 0.38, h + 8, 12, 0x826f6a, 'ledge');
  }
}

export function atmosphere() {
  const sky = new T.Mesh(
    new T.SphereGeometry(365, 42, 22),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { noiseTex: { value: textures.grain }, reflected: { value: false } },
      vertexShader: `varying vec3 D;
   void main(){D=position;vec4 p=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);gl_Position=p.xyww;}`,
      fragmentShader: `varying vec3 D;
  uniform sampler2D noiseTex;uniform bool reflected;
  void main(){
   vec3 d=normalize(D),s=normalize(vec3(.355,.358,-1.));
   if(reflected)d.y=-d.y;
   float h=max(d.y,.0),a=length(s-d);
   vec3 sky=mix(vec3(1.,.645,.385),vec3(.99,.815,.653),smoothstep(.0,.18,h));
   sky=mix(sky,vec3(.275,.515,.725),smoothstep(.12,.78,h));
   vec2 p=d.xz/max(.09,h);
   p.y*=1.94;
   float n=texture2D(noiseTex,p*.107).r*.56+texture2D(noiseTex,p*.233).r*.29+texture2D(noiseTex,p*.52).r*.15;
   sky=mix(sky,vec3(1.,.84,.735),smoothstep(.51,.76,n)*.76*smoothstep(.035,.33,h));
   sky+=vec3(1.,.6,.32)*(.034/(.027+a*a*3.)+.13*exp(-a*3.));
   sky+=vec3(1.)*(1.-smoothstep(.015,.017,a));
   gl_FragColor=vec4(sky,1.);
  }`,
    }),
  );
  sky.layers.enable(1);
  sky.onBeforeRender = (_r, _s, c) => (sky.material.uniforms.reflected.value = c.layers.mask === 2);
  sky.frustumCulled = false;
  sky.renderOrder = 999;
  scene.add(sky);
}
