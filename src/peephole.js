// Things an eye is put to. A door viewer: every flat door has one at the
// height of an eye. From the room it gives the hall in a circle, bent the
// way a wide lens bends it. From the hall it works backwards, as a real one
// does: the room, tiny. And scope(), for anything else that is looked
// through or into: a telescope, a loupe, a keyhole, a kaleidoscope, a
// viewer with pictures in it.
import * as T from 'three';
import { eye, point, renderer, textures } from './render.js';
import { touchBox } from './touch.js';
import { worked } from './works.js';

// The lens takes in 140 degrees. The picture is drawn flat at that width
// and bent afterwards, so its middle is a little soft, as a cheap
// viewer's is.
const span = (70 * Math.PI) / 180,
  brass = [0.21, 0.15, 0.07];
export const peep = { on: null, since: 0 };
const from = new T.Vector3();
const kinds = { lens: 0, fisheye: 0, kaleidoscope: 1, keyhole: 2, slide: 3 };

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
      pitch: 0,
      span,
      kind: 0,
      fill: back ? 0.15 : 0.94,
      near: 0.012,
      rim: brass,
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

// Anything else an eye is put to. Stood in the current group's frame.
//   scope(x, y, z, {
//     title: ['Look through the telescope', 'Step back'],
//     kind: 'lens',          // a round picture; or 'fisheye', 'keyhole',
//                            // 'kaleidoscope', 'slide' (pictures, no world)
//     at: [x, y, z],         // where the eye goes (default: x, y, z)
//     toward: [x, y, z],     // a point it looks at, in the group's frame
//     world: [x, y, z],      // or a point in world metres (a telescope
//                            // aimed at a window across the street)
//     fov: 8,                // degrees across the whole circle
//     swing: 0.1,            // radians the hand may steer it either way
//     slides: ['name', …],   // for 'slide': textures by name; F goes on
//                            // to the next, walking off steps back
//     mirrors: 6,            // for 'kaleidoscope'; the hand turns the tube
//     box: [w, h, d],        // the place to aim at, about x, y, z
//     reach: 1.4, near: 0.02, fill: 0.9, rim: [r, g, b], sound: 'key',
//     id: 'telescope',       // told to worked.listen('scope', { id, kind })
//     ready: () => true,     // whether it can be used just now
//     fine: 0.25,            // set in a larger thing that also answers: it
//                            // is found first, by this many metres
//     hiddenBy: [x, y, z, r] // a ball (a door knob) that hides it from an
//                            // eye whose aim passes through the ball
//   })
export function scope(x, y, z, o = {}) {
  const at = point(...(o.at ?? [x, y, z])),
    to = o.world ? new T.Vector3(...o.world) : point(...(o.toward ?? [x, y, z - 1])),
    dir = to.sub(at).normalize(),
    kind = o.kind ?? 'lens',
    slides = o.slides ?? [],
    [w, h, d] = o.box ?? [0.1, 0.1, 0.1],
    titles = o.title ?? ['Look through', 'Step back'];
  const view = {
    at,
    yaw: Math.atan2(-dir.x, -dir.z),
    pitch: Math.asin(Math.max(-1, Math.min(1, dir.y))),
    span: (((o.fov ?? (kind === 'fisheye' ? 140 : kind === 'keyhole' ? 46 : 8)) / 2) * Math.PI) / 180,
    kind: kinds[kind] ?? 0,
    fill: o.fill ?? 0.9,
    near: o.near ?? 0.02,
    rim: o.rim ?? (kind === 'keyhole' ? [0, 0, 0] : brass),
    swing: o.swing ?? (kind === 'lens' ? 0.08 : 0),
    mirrors: o.mirrors ?? 6,
    slides,
    slide: 0,
    dx: 0,
    dy: 0,
    turn: 0,
  };
  const more = kind === 'slide' && slides.length > 1;
  const target = touchBox(
    new T.Box3().setFromPoints([
      point(x - w / 2, y - h / 2, z - d / 2),
      point(x + w / 2, y + h / 2, z + d / 2),
    ]),
    o.reach ?? 1.4,
    () => (peep.on === view ? (more ? 'Next picture' : titles[1]) : titles[0]),
    (audio) => {
      if (peep.on === view && more) {
        view.slide = (view.slide + 1) % slides.length;
        audio.hand(o.sound ?? 'key', true);
        return;
      }
      peep.on = peep.on === view ? null : view;
      peep.since = performance.now();
      from.copy(eye.position);
      audio.hand(o.sound ?? 'key', !!peep.on);
      if (peep.on) worked.listen?.('scope', { id: o.id ?? titles[0], kind });
    },
  );
  if (o.fine) target.fine = o.fine;
  const ball = o.hiddenBy && point(o.hiddenBy[0], o.hiddenBy[1], o.hiddenBy[2]);
  const hidden = () => {
    if (!ball) return false;
    const along = eye.getWorldDirection(aim).dot(gap.copy(ball).sub(eye.position));
    return along > 0 && gap.lengthSq() - along * along < o.hiddenBy[3] ** 2;
  };
  target.available = () => peep.on === view || (!peep.on && (o.ready?.() ?? true) && !hidden());
  return view;
}
const aim = new T.Vector3(),
  gap = new T.Vector3();
// The hand on the mouse steers a glass a little way, and turns a
// kaleidoscope.
peep.turn = (dx, dy) => {
  const view = peep.on;
  if (!view) return;
  if (view.kind === 1) view.turn += dx * 2.4;
  if (!view.swing) return;
  const slow = Math.min(1, view.span / 0.6);
  view.dx = Math.max(-view.swing, Math.min(view.swing, view.dx - dx * slow));
  view.dy = Math.max(-view.swing, Math.min(view.swing, view.dy - dy * slow));
};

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
      kind: { value: 0 },
      turn: { value: 0 },
      mirrors: { value: 6 },
      rim: { value: new T.Vector3(...brass) },
      slide: { value: null },
      wide: { value: 1 },
      paper: { value: new T.Vector4(0, 0, 0, 0) },
      print: { value: new T.Vector4(0, 0, 0, 0) },
      decode: { value: 0 },
    },
    vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
uniform sampler2D frame,slide;uniform vec2 size;uniform float tanV,span,reach,open,back,kind,turn,mirrors,wide,decode;
uniform vec3 rim;uniform vec4 paper,print;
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
 vec2 dir=p/max(d,1e-5);
 if(kind>2.5){
  // A picture held in the instrument: no room comes through.
  if(r<1.){
   vec2 uv=p/R*vec2(1./wide,1.)*.5+.5;
   vec4 t=texture2D(slide,uv);
   vec3 c=print.a>0.?mix(paper.rgb,print.rgb,t.r):t.rgb;
   if(decode>.5)c=pow(c,vec3(1./2.2));
   float inside=step(abs(uv.x-.5),.5)*step(abs(uv.y-.5),.5);
   col=c*inside*mix(1.,.5,r*r*r)*(1.-smoothstep(.93,1.,r));
  }
 }else if(kind>1.5){
  // A keyhole: the round and the slot under it, and no glass at all.
  // An eye pressed to it: the hole is large and its edge out of focus.
  vec2 k=p/R*.62;
  float t=clamp((.3-k.y)/1.08,0.,1.);
  float hole=min(length(k-vec2(0.,.3))-.34,max(abs(k.x)-mix(.13,.27,t),max(k.y-.3,-.78-k.y)));
  float mask=1.-smoothstep(-.035,.01,hole);
  if(mask>0.)col=seen(landed(dir,r,aspect))*mask*mix(1.,.7,r*r);
 }else if(kind>.5){
  // Mirrors in a tube fold the picture into a wheel of wedges.
  if(r<1.){
   float seg=3.14159265/mirrors;
   float a=mod(atan(p.y,p.x)+turn,2.*seg);
   a=abs(a-seg);
   vec2 q=r*vec2(cos(a),sin(a));
   vec3 c=texture2D(frame,(q*.78-vec2(.33,.08))*vec2(1./aspect,1.)*.5+.5).rgb;
   c=mix(vec3(dot(c,vec3(.299,.587,.114))),c,1.55);
   col=c*mix(1.,.6,r*r)*(1.-smoothstep(.94,1.,r));
  }
 }else if(r<1.){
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
 // A thread of the barrel's own metal round the picture.
 col+=rim*smoothstep(.955,.985,r)*(1.-smoothstep(.985,1.03,r))*.22;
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
  const tanV = Math.tan(view.span) / Math.min(1, eye.aspect);
  eye.position.copy(view.at);
  eye.rotation.set(view.pitch + (view.dy ?? 0), view.yaw + (view.dx ?? 0), 0, 'YXZ');
  eye.fov = (Math.atan(tanV) * 360) / Math.PI;
  eye.near = view.near;
  eye.updateProjectionMatrix();
  u.tanV.value = tanV;
  u.span.value = view.span;
  u.back.value = view.back ? 1 : 0;
  u.reach.value = view.fill;
  u.kind.value = view.kind;
  u.turn.value = (view.turn ?? 0) + (view.kind === 1 ? performance.now() * 0.00006 : 0);
  u.mirrors.value = view.mirrors ?? 6;
  u.rim.value.set(...view.rim);
  if (view.kind === 3) {
    const t = textures[view.slides[view.slide]],
      ink = t?.userData?.ink;
    u.slide.value = t ?? null;
    u.wide.value = t?.image ? t.image.width / t.image.height : 1;
    if (ink) u.paper.value.copy(ink[0]), u.print.value.copy(ink[1]);
    else u.print.value.set(0, 0, 0, 0);
    u.decode.value = t && !ink && t.colorSpace === T.SRGBColorSpace ? 1 : 0;
  }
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
