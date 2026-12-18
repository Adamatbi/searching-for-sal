import { focused, opticsPass } from './lens.js';
import * as T from 'three';

// Use the camera depth buffer in metres. Reconstruct the normal from the
// nearer of two neighbours at silhouettes to avoid a halo on thin railings.
const vert = `
 varying vec2 v;
 void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}
`;
const sampling = `
 uniform sampler2D frame,depth;
 uniform vec2 planes,extent,pixel;
 uniform float reversed;
 varying vec2 v;
 // Metres from a stored depth. The camera's own picture keeps a reversed
 // floating-point depth where the browser allows it (1 at the near plane).
 float metres(float d){
   return reversed>.5?planes.x*planes.y/(d*(planes.y-planes.x)+planes.x):planes.x/(1.-d*(1.-planes.x/planes.y));
 }
 float zAt(vec2 uv){return metres(texture2D(depth,uv).x);}
 // The lighting pass is smaller than the depth texture. Reconstruct
 // each point at the centre of the texel whose depth we actually read.
 // Otherwise a grazing plane occludes itself at regular pixel intervals.
 vec3 texelAt(ivec2 p){
   ivec2 s=textureSize(depth,0);
   ivec2 i=clamp(p,ivec2(0),s-ivec2(1));
   float z=metres(texelFetch(depth,i,0).x);
   vec2 centre=(vec2(i)+.5)/vec2(s);
   return vec3((centre-.5)*extent,-1.)*z;
 }
 vec3 pos(vec2 uv){return texelAt(ivec2(uv*vec2(textureSize(depth,0))));}
 vec3 tangent(ivec2 c,ivec2 stepBy,vec3 p){
  vec3 a=texelAt(c+stepBy)-p,b=p-texelAt(c-stepBy);
  float da=dot(a,a),db=dot(b,b);
  if(da<1.e-24)return b;
  if(db<1.e-24)return a;
  return abs(a.z)<abs(b.z)?a:b;
 }
 // How sharply one surface turns through a pixel along one axis of the
 // screen: above zero where two faces meet in an outward edge, below where
 // they meet in a crease, zero on a flat face and at an outline (a step
 // longer than 'reach' squared is a jump to something behind).
 float turnAlong(ivec2 c,ivec2 stepBy,vec3 p,float reach){
  vec3 a=texelAt(c+stepBy)-p,b=p-texelAt(c-stepBy);
  float da=dot(a,a),db=dot(b,b);
  float longer=max(da,db),shorter=min(da,db);
  if(shorter<1.e-24||longer>16.*shorter||longer>reach)return 0.;
  float turn=length(cross(a,b))*inversesqrt(da*db);
  return sign(dot(a-b,p))*smoothstep(.5,.9,turn);
 }
 float random(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.00583715))));}
`;
// Evaluate contact shading and light scattering at reduced resolution.
// Sampling the same shadow map along each ray keeps shafts fixed in space.
const lighting =
  sampling +
  `
 uniform mat4 toLight;
 uniform sampler2D shade;
 uniform vec3 source;
 void main(){
  vec3 p=pos(v);
  float noise=random(gl_FragCoord.xy);
  float occ=0.;
  if(-p.z<26.){
    ivec2 anchor=ivec2(v*vec2(textureSize(depth,0)));
    vec3 n=normalize(cross(tangent(anchor,ivec2(1,0),p),tangent(anchor,ivec2(0,1),p)));
    float radius=clamp(-p.z*.116,.0008,.69);
    vec2 stepUV=radius/(-p.z*extent);
    float a=noise*6.2831853;
    vec2 disk=vec2(cos(a),sin(a));
    for(int i=0;i<15;i++){
      float r=(float(i)+1.)/15.;
      disk=mat2(-.737,.675,-.675,-.737)*disk;
      vec3 diff=pos(v+disk*stepUV*(.023+r*r))-p;
      float d=length(diff)+.00001;
      occ+=max(0.,dot(n,diff)/d-.067)*(1.-smoothstep(.0,radius,d));
    }
    occ=min(.68,occ*(.211+.065*(1.-smoothstep(2.4,4.8,-p.z))))*(1.-smoothstep(14.,26.,-p.z));
  }
  float inscatter=0.;
  vec3 ray=normalize(p);
  float toward=max(0.,dot(source,ray));
  if(toward>.39){
    float distanceTo=min(length(p),23.);
    vec3 start=(toLight*vec4(0.,0.,0.,1.)).xyz*.5+.5;
    vec3 stepDir=(toLight*vec4(ray*distanceTo/16.,0.)).xyz*.5;
    vec3 point=start+stepDir*noise;
    for(int j=0;j<16;j++){
      vec3 s=abs(point-.5);
      if(max(s.x,s.y)<.496)inscatter+=step(point.z,texture2D(shade,point.xy).r);
      point+=stepDir;
    }
    inscatter*=distanceTo*.00068*(.22*pow(toward,4.)+.78*pow(toward,16.));
  }
  vec3 bright=texture2D(frame,v).rgb;
  float bloom=smoothstep(.715,1.,dot(bright,vec3(.32,.56,.12)));
  gl_FragColor=vec4(occ,inscatter,bloom,1.);
 }
`;
const develop =
  sampling +
  focused +
  `
 uniform sampler2D light;
 uniform vec2 edges;
 void main(){
  vec3 base=developLens(texture2D(frame,v).rgb);
  vec3 lightSum=texture2D(light,v).rgb*2.;
  float halo=0.;
  vec2 axis=vec2(1.,0.);
  for(int i=0;i<10;i++){
    axis=mat2(-.737,.675,-.675,-.737)*axis;
    lightSum+=texture2D(light,v+axis*pixel*(1.15+float(i)*.166)).rgb;
    halo+=texture2D(light,v+axis*pixel*(3.+1.51*float(i))).b;
  }
  vec3 masks=lightSum/12.;
  vec3 warm=vec3(1.,.695,.377);
  vec3 col=base*(1.-masks.r*vec3(.88,.95,.989));
  // A box drawn with hard corners has no bevel to catch the light. A worn
  // edge is a little lighter than its faces, and a corner where dust
  // gathers a little darker. Far off, or out of focus, there is no edge
  // to see.
  ivec2 here=ivec2(gl_FragCoord.xy);
  vec3 p=texelAt(here);
  if(-p.z<22.&&lensBlur<.98){
    float reach=-p.z*extent.y*pixel.y*4.5;
    reach*=reach;
    float edge=clamp(turnAlong(here,ivec2(1,0),p,reach)+turnAlong(here,ivec2(0,1),p,reach),-1.,1.);
    edge*=(1.-smoothstep(9.,22.,-p.z))*(1.-lensBlur);
    col*=1.+edges.x*max(edge,0.)+edges.y*min(edge,0.);
  }
  col+=warm*(masks.g+.067*masks.b+halo*.01)*(1.-.49*col);
  // Curve the mid-tones and keep a hint of cool skylight in the shadows.
  col=clamp(col,0.,1.);
  col=mix(col,col*col*(3.-2.*col),vec3(.155,.147,.118));
  col+=vec3(.006,.017,.031)*(1.-col)*(1.-col);
  col+=.011*(random(gl_FragCoord.xy)-.5);
  gl_FragColor=vec4(col,1.);
 }
`;
// Where the far plane lies in clip space while the sky is drawn.
export const farZ = { value: 1 };
// 1 while the camera's own picture is drawn with reversed depth. Only then
// is there precision to let the thinner of two faces in one plane win.
export const skinFirst = { value: 0 };
export function cameraPass(renderer, eye, sun, shadow, sunMatrix) {
  // A visitor 8 mm tall has a near plane under a millimetre and a street
  // 300 m long in view: more than a 24-bit depth buffer can hold apart, and
  // far surfaces flickered through one another. The camera's own picture
  // is therefore drawn with depth reversed (1 near, 0 far) into 32-bit
  // floats, which spreads the precision evenly. Every other pass (sun and
  // lamp shadows, daylight, mirrors) keeps the usual depth, so the switch
  // is made here and undone before anything else is drawn.
  const reverse = renderer.extensions.has('EXT_clip_control'),
    depthState = renderer.state.buffers.depth;
  const image = new T.WebGLRenderTarget(1, 1, { samples: 2 });
  image.depthTexture = new T.DepthTexture(1, 1, reverse ? T.FloatType : T.UnsignedIntType);
  const light = new T.WebGLRenderTarget(1, 1, { depthBuffer: false });
  const quad = new T.PlaneGeometry(2, 2),
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const common = {
    planes: { value: new T.Vector2() },
    reversed: { value: reverse ? 1 : 0 },
    extent: { value: new T.Vector2() },
    pixel: { value: new T.Vector2() },
    toLight: { value: new T.Matrix4() },
    source: { value: new T.Vector3() },
    shade: { value: shadow.depthTexture },
    frame: { value: image.texture },
    depth: { value: image.depthTexture },
    light: { value: light.texture },
    // How much lighter an outward edge is drawn, and how much darker a crease.
    edges: { value: new T.Vector2(0.34, 0.4) },
  };
  function pass(fragmentShader) {
    const m = new T.Mesh(
      quad,
      new T.ShaderMaterial({
        vertexShader: vert,
        fragmentShader,
        uniforms: common,
        depthTest: false,
        depthWrite: false,
      }),
    );
    m.frustumCulled = false;
    return m;
  }
  const focus = opticsPass(renderer, pass, common, cam, sampling);
  const ambient = pass(lighting),
    final = pass(develop);
  return (scene, { x: w, y: h }) => {
    image.setSize(w, h);
    light.setSize(Math.ceil(w * 0.55), Math.ceil(h * 0.55));
    const range = 2 * Math.tan((eye.fov * Math.PI) / 360);
    common.planes.value.set(eye.near, eye.far);
    common.pixel.value.set(1 / w, 1 / h);
    common.extent.value.set(range * eye.aspect, range);
    common.toLight.value.multiplyMatrices(sunMatrix, eye.matrixWorld);
    common.source.value.copy(sun).transformDirection(eye.matrixWorldInverse);
    const turn = (on) => {
      depthState.setReversed(on);
      eye._reversedDepth = on;
      eye.updateProjectionMatrix();
      farZ.value = on ? 0 : 1;
      skinFirst.value = on ? 1 : 0;
    };
    renderer.setRenderTarget(image);
    if (reverse) turn(true);
    try {
      renderer.render(scene, eye);
    } finally {
      if (reverse) turn(false);
    }
    renderer.setRenderTarget(light);
    renderer.render(ambient, cam);
    focus(w, h, eye);
    renderer.setRenderTarget(null);
    renderer.render(final, cam);
  };
}
