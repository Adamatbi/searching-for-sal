import * as T from 'three';
import { textures } from './render.js';

// Each puff keeps its emission point when the hand moves away. Both the
// ash trail and the exhale share a single draw and the street mist texture.
export function cigaretteSmoke(body) {
  const count = 54,
    g = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry());
  g.instanceCount = count;
  const origin = new T.InstancedBufferAttribute(new Float32Array(count * 4), 4);
  g.setAttribute('origin', origin);
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { mist: { value: textures.mist }, clock: { value: 0 } },
    vertexShader: `
    uniform float clock;
    attribute vec4 origin;
    varying vec2 st; varying float density;
    void main(){
      float i=float(gl_InstanceID);
      bool breath=i>=32.;
      float f=clamp((clock-origin.w)/(breath?1.73:2.04),0.,1.);
      vec3 p=origin.xyz;
      float angle=clock*1.84-11.*f;
      p+=vec3((33.*sin(angle)+97.)*f, (breath?274.:449.)*f, (24.*cos(angle)-53.)*f);
      if(breath) p+=vec3(-125.,-31.,367.)*(1.-exp(-6.*f));
      vec4 mv=modelViewMatrix*vec4(p,1.);
      float size=breath?87.+301.*f:28.+141.*f;
      mv.xy+=position.xy*size*length(modelMatrix[0].xyz);
      gl_Position=projectionMatrix*mv;
      float a=i*2.65+f*3.;
      st=mat2(cos(a),sin(a),-sin(a),cos(a))*(uv-.5)+.5;
      density=(breath?.25:.46)*(1.-f)*(1.-f)*step(.5,origin.y);
    }`,
    fragmentShader: `
    varying vec2 st; varying float density;
    uniform sampler2D mist;
    void main(){gl_FragColor=vec4(.82,.85,.9,density*texture2D(mist,st).a);}`,
  });
  const smoke = new T.Mesh(g, m);
  smoke.frustumCulled = false;
  smoke.renderOrder = 3;
  body.add(smoke);
  let last = -1;
  return (t, tip, mouth, breath) => {
    const tick = Math.floor(t * 16);
    m.uniforms.clock.value = t;
    if (tick === last) return;
    if (tick < last) origin.array.fill(0);
    last = tick;
    origin.setXYZW(tick % 32, tip.x, tip.y, tip.z, t);
    if (breath) origin.setXYZW(32 + (tick % 22), mouth.x, mouth.y, mouth.z + 21, t);
    origin.needsUpdate = true;
  };
}
