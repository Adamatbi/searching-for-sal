import { grates } from './survey.js';
import { hatchX, crossing } from './conduit.js';
// Mask only the actual penetrations in the asphalt and vaulted ceiling.
// The eye, rung and street openings all share the same surveyed centers.
const slots = grates
  .map(([x, z]) => 'all(lessThan(abs(P.xz-vec2(' + x + ',' + z + ')),vec2(.231,.313)))')
  .join('||');
export const roadOpenings = `
#if defined(GROUND)||defined(STRIPING)
 if(P.y<-.11&&(${slots}))discard;
 if(P.y<-.28&&abs(P.z+3.46)<.022&&(abs(P.x-3.324)<.014||abs(P.x-1.62)<.011||abs(P.x-9.68)<.011))discard;
#endif
`;
export const passageFragment = `
uniform sampler2D diffuseTex,grain;
uniform vec4 ink[2];
uniform float tiling, time,exposure;
uniform bool baking;
varying vec3 P,N,C;
varying vec2 U;
const float pi=3.14159265;
float saturate(float v){return clamp(v,0.,1.);}
float smoothPeak(float x, float width){return exp(-x*x/(width*width));}
vec3 glint(vec3 r,vec3 l,vec3 tint,float amount){
 float cosine=clamp(dot(r,normalize(l)),0.,1.);
 return tint*(.24*pow(cosine,11.)+.81*pow(cosine,73.))*amount;
}
float lambert(vec3 n,vec3 L){return .137+.863*max(.0,dot(n,normalize(L)));}
void main(){
 if(baking)discard;
 #if defined(SIGN)||defined(EDITION)
  if(!gl_FrontFacing)discard;
 #endif
 #ifdef VAULT
  if(P.y>-2.94&&(${slots}||all(lessThan(abs(P.xz-vec2(${hatchX},${crossing})),vec2(.013)))))discard;
 #endif
 vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
 vec3 d=P-cameraPosition;
 float dist=length(d);
 vec3 dir=d/max(.00001,dist);
 vec3 a=abs(n);
 vec2 xy=a.y>.73?P.xz:(a.x>a.z?vec2(-P.z,P.y):P.xy);
 vec4 tex=texture2D(diffuseTex,tiling>0.?xy*tiling:U);
 #ifdef INK
  tex=ink[0].a<.5?vec4(ink[1].rgb,tex.r):mix(ink[0],ink[1],tex.r);
 #endif
 vec3 base=tex.rgb*C;
 #ifdef EDITION
  float number=floor(C.b*255.+.5);
  vec2 sheet=vec2(mod(number,10.),9.-floor(number*.1));
  tex=texture2D(diffuseTex,(sheet+.013+.974*U)*.1);
  base=tex.rgb;
 #endif
 if(tex.a<.46)discard;
 float phase=mod(time+15.,60.);
 float nose=(phase-9.)*18.-2.5;
 float coach=nose-P.z;
 float gap=mod(coach,18.31);
 float pulse=smoothstep(5.5,8.5,phase)*(1.-smoothstep(13.9,16.5,phase));
 float passing=smoothstep(-2.2,.4,coach)*(1.-smoothstep(90.,93.,coach));
 float panes=passing*(.21+.79*smoothstep(.37,.72,cos(gap*3.09+.093*P.x)));
 vec3 head=vec3(10.46,-4.33,nose)-P;
 float sweep=(1.-smoothstep(-.4,1.5,coach))*smoothstep(-19.,.15,coach)*(.28+.772*smoothstep(-.4,.72,head.z*-.4));
 vec3 noise=texture2D(grain,xy*.364).rgb;
 vec3 speck=texture2D(grain,xy*4.1).rgb-.5;
 vec3 pore=texture2D(grain,xy*27.4).rgb-.5;
 float h=P.y+5.52;
 float sky=step(-2.8,P.y);
 float foot=1.-smoothstep(.002,.33,h);
 float streak=texture2D(grain,vec2(xy.x*2.143,P.y*.138)).g;
 float distanceWall=min(abs(P.x-4.441),abs(P.x-4.88));
 float alcove=1.-smoothstep(.96,1.19,abs(P.z+3.46));
 float wall=max(.0,1.-smoothstep(.0,.36,distanceWall));
 float slip=1.-smoothstep(.0,.25,min(abs(P.x-2.531),abs(P.x-3.131)));
 float ambientOcclusion=(1.-.24*wall*foot)*(1.-.17*foot*(1.-max(.0,n.y)));
 float sheen=.083;
 #if defined(GLAZED)
   sheen=1.0;
   float fineRim=smoothstep(.31,.324,h);
   base+=vec3(.319,.162,.087)*fineRim;
 #elif defined(SILK)
   vec2 threads=xy*6578.;
   float clarity=1.-smoothstep(.21,.71,max(fwidth(threads.x),fwidth(threads.y)));
   vec2 weave=cos(threads*6.283185);
   float over=sign(cos(pi*threads.x)*cos(pi*threads.y));
   float ridge=mix(weave.x,weave.y,.5+.5*over);
   base*=.927+clarity*(.247*ridge+.139*pore.b)+.082*speck.g;
   base=mix(base,vec3(.116,.109,.137),.413*step(.59,min(weave.x,weave.y))*clarity);
   sheen=.201+.11*ridge*clarity;
 #elif defined(METAL)
   base*=.936+.127*noise.g+.153*pore.b;
   sheen=.76;
 #elif defined(SIGN)||defined(EDITION)||defined(LABEL)
   base*=.953+.083*noise.r+.056*speck.r;
   sheen=.038;
 #elif defined(TILE)
   // A fine, slightly crazed glaze, with a rolled edge on each tile.
   vec2 q=xy*vec2(6.56168,13.12336);
   q.x+=.5*mod(floor(q.y),2.);
   vec2 border=.5-abs(fract(q)-.5);
   float edge=min(border.x*2.,border.y);
   float worn=texture2D(grain,floor(q)*.0171).r;
   float grout=(1.-smoothstep(.009,.024+min(fwidth(edge),.086)*.31,edge))*(1.-smoothstep(.059,.46,fwidth(q.y)));
   float crack=1.-smoothstep(.003,.032,abs(speck.g+.16*pore.r+.27));
   base=mix(base*(.816+.224*worn-.216*streak*foot),vec3(.34,.31,.282),grout);
   base*=1.-.23*crack*(1.-smoothstep(.012,.143,dist))*(.51-pore.b);
   sheen=.37*(1.-grout);
   n=normalize(n+vec3(1.-a.x,1.-a.y,1.-a.z)*.114*(1.-smoothstep(.017,.049,edge))*sign(.5-fract(q.y))+.021*speck);
 #elif defined(STREAM)
   float x=P.x-2.831;
   vec2 wind=vec2(x,P.z+time*.174);
   vec3 flow=texture2D(grain,wind*vec2(.763,.433)+speck.xz*.008).rgb-.5;
   float drop=length(P.xz-vec2(2.687,6.092));
   float wave=cos(drop*77.-time*6.56)*smoothPeak(drop-mod(.353*time,1.224),.18);
   n=normalize(vec3(flow.r*.262+wave*.094,1.,flow.g*(.232+.31*pulse)+.074*sin(51.*x+time*14.)*pulse));
   base=vec3(.107,.186,.219);
   sheen=.941;
 #else
   float chipped=smoothstep(.394,.733,noise.g*.47+.32*streak+.34*speck.b);
   float height=dot(tex.rgb,vec3(.204,.698,.098))*.0041+speck.b*.00024+pore.g*.000071;
   vec3 sx=dFdx(P),sy=dFdy(P),r1=cross(sy,n),r2=cross(n,sx);
   float area=dot(sx,r1);
   vec3 grad=r1*dFdx(height)+r2*dFdy(height);
   n=normalize(n-clamp(grad*(sign(area)/max(abs(area),1.e-10)),vec3(-.48),vec3(.48)));
   base*=.86+.19*noise.r+.173*speck.g+.186*pore.b;
   if(P.x<4.866 && alcove<.5){
     base=mix(base,vec3(.21,.254,.154),chipped*foot*.823);
     base*=1.-.179*streak;
   }
   sheen=.081+.285*slip+.144*chipped;
 #endif
 vec3 reflected=reflect(dir,n);
 float rim=pow(1.-saturate(-dot(dir,n)),3.);
 vec3 light=vec3(.133,.166,.208)*(.83+.42*max(.0,n.y));
 vec3 spec=vec3(.0);
 // The grating creates a soft, 3-D rake of light under each opening.
 vec3 source[3]=vec3[3](${grates.map(([x, z]) => 'vec3(' + x + ',-.12,' + z + ')').join(',')});
 float shafts=0.;
 for(int i=0;i<3;i++){
   vec3 L=source[i]-P;
   vec2 Q=L.xz+vec2(.048,-.082)*L.y;
   float width=.218+.099*max(0.,L.y);
   float beam=exp(-dot(Q,Q)/(width*width));
   float bars=.62+.38*smoothstep(-.71,.24,cos(Q.y*84.));
   float indirect=1./(1.+dot(Q,Q));
   vec3 tone=i==0?vec3(.514,.69,.962):vec3(.965,.74,.448);
   light+=tone*(.309*indirect+.64*beam*bars)*lambert(n,L);
   spec+=glint(reflected,L,tone,indirect);
   shafts+=beam*bars;
 }
 // Caged work lights mark the three archways. Lime and salt deposits
 // around each leave a cool fringe outside the sodium pool.
 float lampZ=P.z< -5.056?-10.374:(P.z<3.08?.262:5.89);
 vec3 lamp=vec3(P.x<4.61?4.038:5.251,-3.052,lampZ)-P;
 lamp.z+=sign(lamp.z)*-1.488;
 float stable=lampZ< -5.?1.-.489*step(.921,sin(time*29.4))*smoothPeak(mod(time,7.69)-5.121,.21):1.;
 float attenuation=stable/(.83+dot(lamp,lamp));
 light+=vec3(1.,.617,.279)*(.12+lambert(n,lamp))*attenuation*1.36;
 spec+=glint(reflected,lamp,vec3(1.,.651,.386),attenuation*2.);
 float pitch=mod(P.z+2.028,5.122)-2.561;
 vec3 globe=vec3(7.525-P.x,-3.153-P.y,-pitch);
 vec3 cool=vec3(.517,.837,.848);
 float visible=smoothstep(4.43,5.17,P.x);
 light+=visible*cool*lambert(n,globe)*2.24/(1.96+dot(globe,globe));
 spec+=glint(reflected,globe,cool,1.2*visible/(1.62+dot(globe,globe)));
 // The amber bulb fixed under the lip lights the rail brand in raking light.
 if(P.x>9.818&&P.y< -6.13){
    vec3 boxLamp=vec3(9.866,-6.419,1.907)-P;
    light+=vec3(.96,.554,.225)*(.18+lambert(n,boxLamp))*.12/(.045+dot(boxLamp,boxLamp));
    light+=vec3(.237,.22,.179)*smoothPeak(P.z-1.828,.83);
 }
 // Seven wicks on two levels of the slate. Local small lights cast a
 // much warmer, rapidly attenuated illumination than the work lamps.
 for(int j=0;j<7;j++){
   float fj=float(j),side=mod(fj,2.);
   vec3 fire=vec3(4.237+.132*side,-5.179+.041*sin(fj*5.),-4.136+fj*.217)-P;
   float jitter=.983+.133*sin(time*13.44+fj)+.057*sin(fj+time*29.);
   float w=jitter/(.0168+dot(fire,fire));
   vec3 tint=vec3(1.,.456,.116);
   if(P.x<4.74) {
     light+=tint*w*.022*(.18+lambert(n,fire));
     spec+=glint(reflected,fire,tint,w*.068);
     #ifdef GLAZED
       spec+=vec3(1.82,1.21,.598)*pow(max(.0,dot(normalize(fire),reflected)),239.);
       light+=tint*(.091+.133*max(.0,-dot(n,normalize(fire))))*w*.054;
     #endif
   }
 }
 // Headlamps lead a band of moving fluorescent rectangles over the
 // glazed back wall and spill into the culvert through the vents.
 float gateway=min(abs(P.z+.094),min(abs(P.z+10.374),abs(P.z-5.89)));
 float rail=P.x<4.52?(.092+.523*(1.-smoothstep(.82,1.49,gateway))):1.;
 vec3 spill=vec3(.748,.885,1.)*(.178*passing+.409*panes)+vec3(1.,.854,.627)*sweep;
 light+=rail*spill*(.183+.817*max(.0,n.x+n.y*.415));
 spec+=glint(reflected,head,vec3(1.,.91,.76),sweep*rail*2.602);
 #ifdef STREAM
   float contour=cos(reflected.z*31.+P.z*4.59);
   spec+=vec3(.117,.217,.266)*(.64+.31*contour)*rim;
   spec+=vec3(1.,.427,.132)*smoothPeak(P.z+3.46+.75*reflected.z,.462)*(.245+.21*contour);
   spec+=spill*(.081+.163*contour);
 #endif
 #ifdef TRAIN
   // High-output fluorescent strip lighting inside each car, exterior
   // rolling pickup from lamps along the edge of the concourse.
   float car=1.-smoothstep(1.322,1.45,abs(P.x-11.427));
   vec3 cab=vec3(.658,.702,.716)+vec3(.397,.347,.237)*(.62+.398*n.y);
   light=mix(vec3(.325,.356,.41)*(.872+.212*sin(P.z*1.229))+.171*light,cab,car);
   spec+=vec3(.276,.294,.31)*pow(abs(reflected.y),7.);
 #endif
 #ifdef GLASS
    gl_FragColor=vec4(vec3(.438,.67,.733)+spec*.194,.064+rim*.29+min(.19,length(spec)*.18));return;
 #endif
 #ifdef HAZE
    float soft=pow(max(0.,1.-abs(2.*U.x-1.)),1.04)*(1.-smoothstep(.53,1.,1.-U.y));
    gl_FragColor=vec4(C,soft*(.043+.031*pore.r)*(.52+.55*shafts));return;
 #endif
 #ifdef FLAME
    float wick=sin(time*9.43+P.z*85.);
    gl_FragColor=vec4(mix(vec3(1.42,.46,.042),vec3(1.52,1.246,.74),.55+.39*wick),1.);return;
 #endif
 vec3 colour=base*light*ambientOcclusion+sheen*spec+vec3(.041,.043,.047)*rim*sheen;
 #ifdef GLOW
    colour=base*(1.06+.12*sin(time*6.283));
 #endif
 #ifdef SIGN
    colour+=base*.088;
 #endif
 float fog=1.-exp(-.033*max(.0,dist-2.46));
 colour=mix(colour,vec3(.031,.044,.064)+spill*.039,fog);
 colour*=min(1.86,exposure);
 colour=colour/(1.+.26*colour);
 gl_FragColor=vec4(colour,1.);
}
`;
