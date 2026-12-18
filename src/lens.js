import * as T from 'three';

// Keep the focal plane in two one-pixel buffers. Encoding a logarithm in
// two channels covers the few millimetres between the camera and a letter
// as well as the far skyline without a blocking readPixels or a float FBO.
// 'zoom' is the magnification of a narrowed view (1 is the plain view) and
// 'reading' the point that view is looking at, or null.
export const lens = { height: 1.75, enabled: true, quality: 1, cut: true, zoom: 1, reading: null };
const reading = `
 uniform sampler2D previous;
 uniform float ease;
 uniform vec4 subject;
 void sortPair(inout float a, inout float b){
   float u=min(a,b);
   b=max(a,b);a=u;
 }
 void main(){
   vec2 dx=vec2(.007*extent.y/extent.x,0.);
   vec2 dy=vec2(0.,.007);
   vec2 p=vec2(.5);
   float a=zAt(p-dx),b=zAt(p+dx),c=zAt(p),d=zAt(p-dy),e=zAt(p+dy);
   sortPair(a,b);sortPair(d,e);sortPair(a,c);sortPair(b,c);
   sortPair(a,d);sortPair(c,d);sortPair(b,e);sortPair(b,c);sortPair(c,d);
   // Prefer the cabbie if the chest is near the aiming point and the
   // depth buffer confirms a clear line of sight, even if our centre tap
   // went between his arm and body or just over the rim of his hat.
   if(subject.w>0.){
     float z=zAt(subject.xy);
     if(abs(z-subject.z)<subject.w*.246 && c>subject.z-subject.w*.34)c=z;
   }
   float wanted=clamp((log2(max(.0006,c))+11.)/20.,0.,.999);
   vec2 old=texture2D(previous,p).rg;
   float last=dot(old,vec2(1.,1./255.));
   float f=mix(last,wanted,ease);
   float lo=fract(f*255.);
   gl_FragColor=vec4(f-lo/255.,lo,0.,1.);
 }
`;

export const optics = `
 uniform sampler2D measured;
 uniform vec3 aperture;
 float coc(float z){
   vec2 code=texture2D(measured,vec2(.5)).rg;
   float focus=exp2(dot(code,vec2(1.,1./255.))*20.-11.);
   // Signed radius in full-resolution pixels, positive behind focus.
   float diff=1.-focus/z;
   float gate=1.-.59*smoothstep(2.8,27.,focus/aperture.y);
   float q=diff/(1.+.57*max(0.,-diff));
   return aperture.x*gate*clamp(q,-1.34,1.);
 }
`;
const gather =
  optics +
  `
 void main(){
   float z=zAt(v);
   float signedRadius=coc(z);
   float r=abs(signedRadius);
   vec3 orig=texture2D(frame,v).rgb;
   if(r<.36){gl_FragColor=vec4(orig,0.);return;}
   // Golden-angle disk. Reject in-focus foreground samples at the
   // silhouette of a sharp object and preserve the energy of highlights.
   float a=random(gl_FragCoord.xy)*6.283185;
   vec2 axis=vec2(cos(a),sin(a));
   vec3 sum=orig*orig;
   float total=1.;
   float offset=random(gl_FragCoord.yx+vec2(383.16,73.3));
   for(int i=0;i<20;i++){
     axis=mat2(-.737369,.67549,-.67549,-.737369)*axis;
     float radius=r*sqrt((float(i)+.024+.952*fract(offset+.447*float(i)))/20.);
     vec2 at=v+axis*pixel*radius;
     float other=zAt(at);
     float nearer=smoothstep(.0,.22,(z-other)/max(z,.0001));
     float allowed=signedRadius>0.?1.-.986*nearer:1.;
     vec3 tone=texture2D(frame,at).rgb;
     float bright=dot(tone,vec3(.26,.61,.13));
     float w=allowed*(1.+2.82*smoothstep(.68,.994,bright));
     sum+=tone*tone*w;
     total+=w;
   }
   gl_FragColor=vec4(sqrt(sum/total),min(1.,r*.13));
 }
`;
// The disk above is turned by a different angle at every pixel, which
// leaves a fine stipple in the blur: stand still and it reads as grit on
// the lens, move a hair and it crawls. Any 3 by 3 block of pixels holds
// nine evenly spread angles, so the mean of a block is the disk resolved.
// The block shrinks with the blur and sharp neighbours carry no weight,
// so nothing in focus leaks into what is not.
const settle = `
 uniform sampler2D defocused;
 void main(){
   vec4 c=texture2D(defocused,v);
   vec2 reach=pixel*2.*clamp(c.a*2.,0.,1.);
   vec4 sum=vec4(0.);
   float total=0.;
   for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
     vec4 s=texture2D(defocused,v+vec2(float(x),float(y))*reach);
     float w=.002+s.a;
     sum+=s*w;
     total+=w;
   }
   gl_FragColor=sum/total;
 }
`;
export const focused =
  optics +
  `
 uniform sampler2D defocused;
 // How far out of focus this pixel is drawn, 0 to 1.
 float lensBlur=0.;
 vec3 developLens(vec3 color){
   if(aperture.x==0.)return color;
   float r=abs(coc(zAt(v)));
   vec4 blur=texture2D(defocused,v);
   float strength=smoothstep(.38,1.9,r/max(.64,aperture.z));
   lensBlur=strength;
   return mix(color,blur.rgb,strength);
 }
`;
export function opticsPass(renderer, pass, common, camera, sampling) {
  const history = [0, 1].map(
    () =>
      new T.WebGLRenderTarget(1, 1, {
        depthBuffer: false,
        minFilter: T.NearestFilter,
        magFilter: T.NearestFilter,
      }),
  );
  const blur = new T.WebGLRenderTarget(1, 1, { depthBuffer: false }),
    settled = new T.WebGLRenderTarget(1, 1, { depthBuffer: false });
  Object.assign(common, {
    ease: { value: 1 },
    subject: { value: new T.Vector4() },
    previous: { value: null },
    measured: { value: null },
    aperture: { value: new T.Vector3() },
    defocused: { value: null },
  });
  const sample = pass(sampling + reading),
    bokeh = pass(sampling + gather),
    resolve = pass(sampling + settle);
  let index = 0,
    last = 0;
  const centre = new T.Vector3();
  return (w, h, eye) => {
    const { height, enabled, quality } = lens;
    const active = enabled && quality > 0.8 && height < 0.69;
    const now = performance.now() * 0.001;
    if (!active) {
      common.aperture.value.set(0, height, 1);
      common.measured.value = common.defocused.value = null;
      last = 0;
      return;
    }
    const subject = common.subject.value;
    subject.w = 0;
    const sal = lens.subject;
    if (sal?.visible) {
      const height = sal.scale.y;
      centre.copy(sal.position);
      centre.y += height * 0.21;
      centre.applyMatrix4(eye.matrixWorldInverse);
      const z = -centre.z;
      if (z > height * 0.164 && z < 9.7 * height + 0.307) {
        centre.applyMatrix4(eye.projectionMatrix);
        if (Math.hypot(centre.x * eye.aspect, centre.y) < 0.286)
          subject.set(centre.x * 0.5 + 0.5, centre.y * 0.5 + 0.5, z, height);
      }
    }
    const strength =
      height > 0.34
        ? (1.93 * (0.69 - height)) / 0.35
        : height > 0.07
          ? 1.93 + (5.47 * (0.34 - height)) / 0.27
          : 7.4 + (5.14 * (0.07 - height)) / 0.062;
    const scale = Math.min(h / 760, 1.6);
    common.aperture.value.set(strength * scale, height, scale);
    common.ease.value = last && !lens.cut ? 1 - Math.exp(-Math.min(2, now - last) / 0.203) : 1;
    common.previous.value = last ? history[index].texture : common.frame.value;
    index ^= 1;
    renderer.setRenderTarget(history[index]);
    renderer.render(sample, camera);
    common.measured.value = history[index].texture;
    blur.setSize(Math.ceil(w / 2), Math.ceil(h / 2));
    settled.setSize(Math.ceil(w / 2), Math.ceil(h / 2));
    renderer.setRenderTarget(blur);
    renderer.render(bokeh, camera);
    common.defocused.value = blur.texture;
    renderer.setRenderTarget(settled);
    renderer.render(resolve, camera);
    common.defocused.value = settled.texture;
    last = now;
    lens.cut = false;
  };
}
