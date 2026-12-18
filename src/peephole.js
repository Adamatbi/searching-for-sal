// A door viewer. Every flat door has one at the height of an eye. From the
// room it gives the hall in a circle, bent the way a wide lens bends it.
// From the hall it works backwards, as a real one does: the room, tiny.
import * as T from 'three';
import { eye, point, renderer } from './render.js';
import { touchBox } from './touch.js';
import { worked } from './works.js';

// The lens takes in 140 degrees. The picture is drawn flat at that width
// and bent afterwards, so its middle is a little soft, as a cheap
// viewer's is.
const span = (70 * Math.PI) / 180;
export const peep = { on: null, since: 0 };
const from = new T.Vector3();

// Stood in the frame of a door built shut across its opening, the room on
// the +z side. 'leaf' is the door as works.js returns it.
export function viewer(y, leaf) {
  const origin = point(0, y, 0),
    inward = point(0, y, 1).sub(origin).normalize();
  const shut = () => leaf.state.s === 0 && leaf.state.goal === 0;
  for (const back of [false, true]) {
    const side = back ? -1 : 1;
    const view = {
      // The eye goes to the far glass and looks on the way it was looking.
      at: origin.clone().addScaledVector(inward, -side * 0.058),
      yaw: Math.atan2(side * inward.x, side * inward.z),
      back,
    };
    // The place to aim at stands out past the door knob, so that the eye
    // finds the viewer before it finds the door it is set in.
    const target = touchBox(
      new T.Box3().setFromPoints([point(-0.06, y - 0.06, side * 0.03), point(0.06, y + 0.06, side * 0.16)]),
      1.3,
      () => (peep.on === view ? 'Step back' : 'Look through the peephole'),
      (audio) => {
        peep.on = peep.on === view ? null : view;
        peep.since = performance.now();
        from.copy(eye.position);
        audio.hand('key', !!peep.on);
        if (peep.on) worked.listen?.('peephole', view);
      },
    );
    target.available = () => peep.on === view || (!peep.on && shut());
  }
}

const quad = new T.Mesh(
  new T.PlaneGeometry(2, 2),
  new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      frame: { value: null },
      size: { value: new T.Vector2(1, 1) },
      tanV: { value: 1 },
      span: { value: span },
      reach: { value: 0.94 },
      open: { value: 1 },
      back: { value: 0 },
    },
    vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
uniform sampler2D frame;uniform vec2 size;uniform float tanV,span,reach,open,back;
varying vec2 v;
// Where a ray leaving the lens at 'r' of the way to its rim lands in the
// flat picture.
vec2 landed(vec2 dir,float r,float aspect){
 return dir*(tan(min(r,1.)*span)/tanV)*vec2(1./aspect,1.)*.5+.5;
}
vec3 seen(vec2 uv){
 vec3 c=texture2D(frame,uv).rgb;
 if(back<.5)return c;
 // The wrong way through, the whole room lands on a few pixels.
 vec2 px=5./size;
 c+=texture2D(frame,uv+px*vec2(1.,.4)).rgb+texture2D(frame,uv+px*vec2(-.4,1.)).rgb
   +texture2D(frame,uv+px*vec2(-1.,-.4)).rgb+texture2D(frame,uv+px*vec2(.4,-1.)).rgb
   +texture2D(frame,uv+px*vec2(2.,-1.4)).rgb+texture2D(frame,uv+px*vec2(1.4,2.)).rgb
   +texture2D(frame,uv+px*vec2(-2.,1.4)).rgb+texture2D(frame,uv+px*vec2(-1.4,-2.)).rgb;
 return c/9.;
}
void main(){
 float aspect=size.x/size.y;
 vec2 p=(v*2.-1.)*vec2(aspect,1.);
 float R=reach*min(1.,aspect)*(.55+.45*open);
 float d=length(p),r=d/R;
 vec3 col=vec3(0.);
 if(r<1.){
  vec2 dir=p/max(d,1e-5);
  // Red, green and blue leave a cheap lens at slightly different angles.
  float fringe=.014*r*r;
  col=vec3(seen(landed(dir,r*(1.-fringe),aspect)).r,seen(landed(dir,r,aspect)).g,seen(landed(dir,r*(1.+fringe),aspect)).b);
  // Light falls off toward the rim, and the barrel shades the last of it.
  col*=mix(1.,.44,r*r*r)*(1.-smoothstep(.92,1.,r));
  // Two specks and a hairline on the glass, years old.
  float speck=smoothstep(.02,.004,distance(p,R*vec2(.31,.42)))+.7*smoothstep(.013,.003,distance(p,R*vec2(-.52,-.18)));
  float hair=smoothstep(.003,.0,abs(distance(p,R*vec2(1.5,-.9))-R*1.62))*step(p.y,.1*R);
  col*=1.-.3*speck-.12*hair;
  if(back>.5)col*=.9;
 }
 // A warm thread of the brass barrel round the picture.
 col+=vec3(.21,.15,.07)*smoothstep(.955,.985,r)*(1.-smoothstep(.985,1.03,r))*.22;
 gl_FragColor=vec4(col*open,1.);
}`,
  }),
);
quad.frustumCulled = false;
const flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1),
  size = new T.Vector2(),
  kept = { position: new T.Vector3(), quaternion: new T.Quaternion(), fov: 0, near: 0 };
let copy = null;

// Called before the frame is drawn while a viewer is in use. Puts the
// camera at the glass and returns what puts it back and bends the picture.
peep.aim = () => {
  const view = peep.on,
    u = quad.material.uniforms;
  // Whoever has walked off is no longer at the door.
  if (eye.position.distanceTo(from) > 0.2) return (peep.on = null);
  kept.position.copy(eye.position);
  kept.quaternion.copy(eye.quaternion);
  kept.fov = eye.fov;
  kept.near = eye.near;
  const tanV = Math.tan(span) / Math.min(1, eye.aspect);
  eye.position.copy(view.at);
  eye.rotation.set(0, view.yaw, 0, 'YXZ');
  eye.fov = (Math.atan(tanV) * 360) / Math.PI;
  eye.near = 0.012;
  eye.updateProjectionMatrix();
  u.tanV.value = tanV;
  u.back.value = view.back ? 1 : 0;
  u.reach.value = view.back ? 0.15 : 0.94;
  const t = Math.min(1, (performance.now() - peep.since) / 260);
  u.open.value = t * t * (3 - 2 * t);
  return () => {
    eye.position.copy(kept.position);
    eye.quaternion.copy(kept.quaternion);
    eye.fov = kept.fov;
    eye.near = kept.near;
    eye.updateProjectionMatrix();
    renderer.getDrawingBufferSize(size);
    if (!copy || copy.image.width !== size.x || copy.image.height !== size.y) {
      copy?.dispose();
      copy = new T.FramebufferTexture(size.x, size.y);
      copy.minFilter = copy.magFilter = T.LinearFilter;
    }
    renderer.setRenderTarget(null);
    renderer.copyFramebufferToTexture(copy);
    u.frame.value = copy;
    u.size.value.copy(size);
    renderer.render(quad, flat);
  };
};
