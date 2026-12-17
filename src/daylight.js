import { roomSun } from './weather.js';
import * as T from 'three';

// Project the two rows of buildings onto their own glass. This is an
// off-axis orthographic shadow camera. Each texel is a sight line through
// the actual geometry, including the awnings, sashes and interior furniture.
// The opposite side receives a softer, reflected lobe from the avenue.
const width = 2304,
  height = 800;
// The row whose glass faces the sun takes its beam. The row with its back
// to the sun takes a broad return from the lit fronts across the street.
export const sunward = roomSun[0] > 0 ? 0 : 1;
const side = sunward ? 1 : -1,
  slope = [
    [0.18, 0.16],
    [0.18, 0.16],
  ];
slope[sunward] = [(side * roomSun[2]) / roomSun[0], (-side * roomSun[1]) / roomSun[0]];
// GLSL for "this point is in the row that takes the beam".
export const beamRow = sunward ? 'P.x>0.' : 'P.x<0.';
export function windowLight(renderer, scene) {
  const target = new T.WebGLRenderTarget(width, 2 * height, { format: T.RedFormat });
  const texture = (target.depthTexture = new T.DepthTexture(width, 2 * height, T.UnsignedShortType));
  const camera = new T.OrthographicCamera();
  const maps = [];
  for (let i = 0; i < 2; i++) {
    const x = i ? 15.35 : -4,
      s = i ? 1 : -1,
      [dz, dy] = slope[i];
    // d = s*(xWorld-x). The glass intercept is (z-dz*d, y+dy*d).
    maps.push(
      new T.Matrix4().set(
        (-dz * s) / 20,
        0,
        1 / 20,
        (3 + dz * s * x) / 20,
        (dy * s) / 7,
        1 / 7,
        0,
        -1 - (dy * s * x) / 7,
        s / 6,
        0,
        0,
        (-s * x - 3.6) / 6,
        0,
        0,
        0,
        1,
      ),
    );
  }
  return {
    sampler: { value: null },
    bake() {
      this.sampler.value = null;
      // A THREE.Color background forces a full depth clear even with
      // autoClear off, wiping out the first row of buildings.
      const clear = renderer.autoClear,
        sky = scene.background;
      scene.background = null;
      renderer.autoClear = false;
      renderer.setRenderTarget(target);
      renderer.clear();
      for (let i = 0; i < 2; i++) {
        camera.projectionMatrix.copy(maps[i]);
        camera.projectionMatrixInverse.copy(maps[i]).invert();
        target.viewport.set(0, i * height, width, height);
        renderer.setRenderTarget(target);
        renderer.render(scene, camera);
      }
      target.viewport.set(0, 0, width, 2 * height);
      renderer.setRenderTarget(null);
      renderer.autoClear = clear;
      scene.background = sky;
      this.sampler.value = texture;
    },
  };
}
export const prism = `
uniform highp sampler2D daylight;
vec2 slope(vec3 p){
 return p.x<0.?vec2(${slope[0]}):vec2(${slope[1]});
}
vec3 projectWindow(vec3 p){
 float d=max(-4.-p.x,p.x-15.35);
 vec2 intercept=p.zy+d*slope(p)*vec2(-1.,1.);
 return vec3((intercept+vec2(23.,step(0.,p.x)*14.))/vec2(40.,28.),(d+2.4)/12.);
}
`;
export const sunlightThroughGlass =
  prism +
  `
float openPane(vec3 p,vec3 normal,float incidence,float depth){
  if(depth<.01||depth>7.94||p.y>13.48||p.y<-.002 ||incidence<.001)return 0.;
  vec3 uvw=projectWindow(p+normal*(.012+.013*(1.-incidence)));
  vec2 edge=vec2(uvw.x,2.*uvw.y-step(0.,p.x));
  if(min(edge.x,edge.y)<.002||max(edge.x,edge.y)>.998)return 0.;
  float r=(p.x<0.)==${sunward ? 'false' : 'true'}?1.21+.43*depth:6.+4.2*depth;
  float t=6.2831853*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583715))));
  vec2 disk=vec2(cos(t),sin(t));
  float a=0.;
  for(int i=0;i<9;i++){
    vec2 d=disk*(sqrt(float(i)+.38)*r*.333)/vec2(${width}.,${2 * height}.);
    a+=step(uvw.z-.0013,texture(daylight,uvw.xy+d).r);
    disk=mat2(-.737,.675,-.675,-.737)*disk;
  }
  return a/9.;
}
`;

// Lint is visible in the shafts, not across the dark parts of a room.
// Re-use a single moving cloud, snapping it to the player's address.
export function windowMotes(scene, sampler) {
  const geom = new T.BufferGeometry(),
    count = 412,
    pos = new Float32Array(3 * count);
  const fract = (x) => x - Math.floor(x);
  for (let i = 0; i < pos.length; i++) pos[i] = fract(12783.517 * Math.sin((i + 48.1) * 8.56));
  geom.setAttribute('position', new T.BufferAttribute(pos, 3));
  const clock = { value: 0 };
  const dust = new T.Points(
    geom,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { daylight: sampler, clock },
      vertexShader:
        prism +
        `
uniform float clock;
varying float energy;
void main(){
 float t=clock*(.26+position.y*.21)+123.4*position.x;
 vec3 p=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;
 p.x+=sign(p.x)*(.39+4.22*position.x+.19*sin(t*.64));
 p.z+=8.7*(position.z-.5)+.25*cos(t*.83);
 p.y+=.093+2.64*position.y+.119*sin(t);
 vec3 ray=projectWindow(p);
 float light=step(ray.z,texture(daylight,ray.xy).r);
 vec4 v=viewMatrix*vec4(p,1.);
 energy=light*(.12+.09*cos(t*1.55))*(1.-smoothstep(4.,7.9,-v.z));
 gl_PointSize=clamp(1.0+2.2/max(.14,-v.z),1.,4.);
 gl_Position=projectionMatrix*v;
}
`,
      fragmentShader: `
 varying float energy;
 void main(){
   vec2 q=gl_PointCoord-.5;
   gl_FragColor=vec4(1.,.853,.594,energy*(1.-smoothstep(.01,.241,dot(q,q))));
 }
`,
    }),
  );
  dust.visible = false;
  dust.frustumCulled = false;
  scene.add(dust);
  return (p, y, z, t) => {
    const d = Math.max(-4 - p.x, p.x - 15.35);
    dust.visible = d > -0.42 && d < 7.92 && p.y > 0 && p.y < 13.41;
    clock.value = t;
    dust.position.set(p.x < 0 ? -4 : 15.35, y, z);
  };
}

// Small glints occupy a moving window on a world-space field, so camera
// motion gives them parallax without sending a cloud after the player.
export function closeAir(scene, sampler, common) {
  const h = { value: 0.07 };
  const points = new T.BufferGeometry(),
    seeds = [];
  for (let i = 0; i < 322; i++) {
    const v = Math.sin(962.7 * (i + 1)) * 1299.937;
    seeds.push(i * 0.754878, i * 0.56984, v - Math.floor(v));
  }
  points.setAttribute('position', new T.Float32BufferAttribute(seeds, 3));
  const air = new T.Points(
    points,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: {
        h,
        daylight: sampler,
        shadowMapTex: common.shadowMapTex,
        sunMatrix: common.sunMatrix,
        time: common.time,
      },
      vertexShader:
        prism +
        `
      uniform float h,time;
      uniform highp sampler2D shadowMapTex;
      uniform mat4 sunMatrix;
      varying float power;
      void main(){
        vec3 s=fract(position);
        float t=time*(.28+.229*s.z)+56.444*s.y;
        float D=h*54.;
        vec3 drift=vec3(.076*cos(t),.06*sin(t)-time*.006,.079*cos(t*.76+position.z));
        vec3 delta=(fract(s+drift-cameraPosition/D)-.5)*D;
        vec3 p=cameraPosition+delta;
        float depth=max(-4.-p.x,p.x-15.35);
        vec3 q=(sunMatrix*vec4(p,1.)).xyz*.5+.5;
        float visible=step(q.z-.00021,texture2D(shadowMapTex,q.xy).r);
        if(depth>.01&&p.y<13.51){
          vec3 ray=projectWindow(p);
          visible=step(ray.z,texture2D(daylight,ray.xy).r)*step(depth,7.91)*step(0.,p.y);
        }
        float d=length(delta)/h;
        power=visible*(.18+.187*s.x+.081*sin(t*3.6))*smoothstep(.51,3.1,d)*(1.-smoothstep(13.,26.,d));
        vec4 view=viewMatrix*vec4(p,1.);
        gl_PointSize=clamp(1.+(16.+22.*s.y)/max(d,.02),1.,6.);
        gl_Position=projectionMatrix*view;
      }
    `,
      fragmentShader: `
      varying float power;
      void main(){
        vec2 p=gl_PointCoord-.5;
        gl_FragColor=vec4(1.,.871,.657,power*(1.-smoothstep(.003,.224,dot(p,p))));
      }`,
    }),
  );
  air.frustumCulled = false;
  air.visible = false;
  scene.add(air);
  return (height) => {
    air.visible = height < 0.137;
    h.value = height;
  };
}
