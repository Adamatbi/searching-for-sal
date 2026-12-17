// One shader for a whole articulated figure. The two packed bytes select
// the finish and carry a portrait weight, an iris id or a lock of hair.
import { material, textures } from './render.js';

export const smile = { value: 0 };
export const glance = { value: 0 };
export function cloth(isSal) {
  const m = material('white');
  m.vertexColors = true;
  m.uniforms.portrait = { value: isSal ? textures.salFace : textures.faces };
  m.uniforms.personal = { value: textures.personal };
  m.uniforms.smile = isSal ? smile : { value: 0 };
  m.uniforms.glance = isSal ? glance : { value: 0 };
  if (isSal) m.defines.CABBIE = 1;
  m.vertexShader = `
  varying vec3 local,world,norm,pigment;
  varying vec2 coord,style;
  attribute vec2 kind;
  uniform float smile;
  void main(){
    pigment=color;coord=uv;style=kind;local=position;
    vec3 p=position;
    #ifdef CABBIE
      if(kind.x==2.||kind.x==6.||kind.x==7.){
        vec2 q=(vec2(abs(p.x),p.y)-vec2(31.,-62.))/vec2(24.,19.);
        float lift=smile*exp(-dot(q,q));
        p.y+=lift*6.71;
        p.x+=sign(p.x)*lift*2.63;
        vec2 a=(vec2(abs(p.x),p.y)-vec2(43.,-18.))/vec2(18.,19.);
        float cheeks=smile*exp(-dot(a,a));
        p.y+=cheeks*2.96;
        p.z+=cheeks*1.719;
      }
    #endif
    world=(modelMatrix*vec4(p,1.)).xyz;
    norm=mat3(modelMatrix)*normal;
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  }`;
  m.fragmentShader = `
  varying vec3 local,world,norm,pigment;
  varying vec2 coord,style;
  uniform float time,exposure,glance,smile;
  uniform sampler2D grain,portrait,personal,shadowMapTex;
  uniform highp sampler2D lamps;
  uniform vec3 sun;
  uniform mat4 sunMatrix;

  float disc(float radius,float r,float w){
    return 1.-smoothstep(radius-w,radius+w,r);
  }
  vec3 eye(inout float catchLight){
    float id=style.y;
    float beat=time/(3.69+.576*cos(id*2.34))+.2151*id+.178;
    float wink=abs(fract(beat+.042*sin(beat*4.))-.5);
    float blink=1.-smoothstep(.004,.033,wink);
    float lid=mix(1.009-smile*.138,.049,blink);
    float top=lid-coord.y;
    vec2 d=vec2((coord.x-.5)*28.136,local.y);
    vec2 st=vec2(sin(3.41*time+.41*id),sin(1.71*time+.17*id));
    float dart=smoothstep(.57,.87,sin(1.844*time+2.618*id));
    vec2 pupil=vec2(sign(local.x)*(.213*st.x+dart*1.476+glance)-.33, .463+.205*st.y-.739*dart);
    vec2 delta=d-pupil;
    float r=length(delta);
    float aa=clamp(fwidth(r)*.53,.147,1.12);
    float theta=atan(delta.y,delta.x);
    float threads=sin(26.*theta+.67*r)*sin(17.*theta+1.63*r);
    vec3 iris=pigment*(.912+.179*threads+.321*disc(4.3,r,.583));
    iris*=.58+.42*disc(5.,r,.52);
    float corner=smoothstep(7.,14.,abs(d.x));
    vec3 sclera=mix(vec3(.761,.713,.659),vec3(.534,.336,.251),corner);
    vec3 col=mix(sclera,iris,disc(5.91,r,aa));
    col=mix(col,vec3(.036,.024,.026),disc(2.492,r,aa));
    float penumbra=(.473+.519*smoothstep(-.071,.61,top))*(.961-.267*corner)*(.876+.126*smoothstep(.0,.17,coord.y));
    col*=penumbra;
    vec2 h=delta-vec2(1.43*sign(local.x),1.27);
    float spec=disc(.723,length(h),max(.247,aa));
    spec+=.426*disc(.34,length(h-vec2(-1.31*sign(local.x),.21)),max(.137,aa));
    spec+=.078*disc(.34,abs(d.y-1.77),.72)*disc(6.,r,.79);
    float tear=disc(.026,abs(coord.y-.053),.036)*disc(9.,r,2.);
    catchLight=(.672*spec+.146*tear)*smoothstep(.0,.08,top);
    vec3 shade=id>.5&&id<1.5?vec3(.483,.279,.184):
      id>5.5&&id<6.5?vec3(.679,.39,.261):vec3(.748,.49,.361);
    shade*=.829+.149*coord.y;
    col=mix(shade,col,smoothstep(-.061,-.022,top));
    col=mix(col,vec3(.11,.052,.037),disc(.028,abs(top),.03));
    return col;
  }
  vec3 complexion(float manny){
    vec4 face=texture2D(portrait,coord);
    float x=abs(local.x);
    if(manny>.5){
      vec3 other=texture2D(portrait,coord+vec2(.33333,.5)).rgb;
      face.rgb=mix(face.rgb,other,.44)*vec3(.847,.762,.683);
      float upper=1.-smoothstep(5.,9.,abs(local.y+54.+x*.14));
      float cheeks=smoothstep(-4.,4.,-local.y+max(0.,x-18.)*.86-75.);
      float beard=max(upper*(1.-smoothstep(26.,35.,x)),cheeks);
      vec2 strand=vec2(local.x*.014,local.y*.0021);
      float gray=texture2D(grain,strand).g;
      face.rgb=mix(face.rgb,vec3(.461,.4,.36)*(.732+.72*gray),beard*.87);
    }
    // Suppress the photographed highlights behind the working eyelids.
    vec2 d=vec2(x-31.51,local.y);
    float lid=disc(1.,length(d/vec2(13.977,5.63)),.293);
    lid*=smoothstep(41.,57.,local.z);
    face.rgb=mix(face.rgb,pigment*(.734-.221*exp(-pow(abs(d.y+2.),2.))),lid);
    float dimple=disc(1.,length((vec2(x,local.y)-vec2(35.,-58.))/vec2(2.7,4.7)),.9);
    face.rgb*=1.-.16*dimple*smile;
    return mix(pigment,face.rgb,face.a*style.y/255.);
  }
  vec3 plaid(vec2 point){
    vec2 q=vec2(point.x,local.y+4.*sin(.023*local.x)+1.9*sin(.078*local.z))*.0758;
    vec2 df=max(vec2(.007),fwidth(q));
    vec2 checks=smoothstep(-df,df,sin(q));
    checks=mix(checks,vec2(.5),smoothstep(.49,2.91,df));
    float lum=checks.x+checks.y;
    vec3 col=mix(vec3(.166,.224,.364),vec3(1.),lum*.507);
    vec2 seam=1.-smoothstep(.051-df,.051+df,abs(abs(sin(q))-.246));
    seam*=1.-smoothstep(.063,.5,df);
    vec2 line=1.-smoothstep(.037-df,.037+df,abs(cos(q)));
    line*=1.-smoothstep(.078,.54,df);
    col*=1.-.492*max(seam.x,seam.y);
    col+=vec3(.173,.128,.076)*max(line.x,line.y);
    return col;
  }
  vec3 roomLight(vec3 n,float depth){
    int floorId=int(clamp(1.+floor((world.y-4.065)/3.15),0.,3.));
    int row=2*int(clamp(floor((17.-world.z)/10.),0.,3.))+int(world.x>10.)+8*floorId;
    float key=0.;
    for(int j=0;j<8;j++){
      vec4 l=texelFetch(lamps,ivec2(j,row),0);
      if(l.w<.01)break;
      vec3 w=l.xyz-world;
      float d=dot(w,w);
      vec3 dir=w*inversesqrt(d+.001);
      key+=l.w*(.21+.79*max(dot(n,dir),0.))*(.23+.77*smoothstep(.13,.861,dir.y))/(.513+d);
    }
    float day=exp(-.41*max(depth,0.))*(.553+.39*max(0.,-n.x*sign(world.x))+.17*n.y);
    return vec3(.61,.68,.78)*day+vec3(1.,.742,.513)*min(1.14,key);
  }
  void main(){
    vec3 n=normalize(norm);
    vec3 v=normalize(cameraPosition-world);
    if(dot(n,v)<0.)n=-n;
    vec3 col=pigment;
    vec2 uv=vec2(local.x+.63*local.z, local.y+.16*local.z);
    vec3 thread=texture2D(grain,uv*.0028).rgb;
    vec3 tooth=texture2D(grain,uv*.0091).rgb-.5;
    float catchLight=0.;
    float nap=.084;
    int kind=int(floor(style.x+.5));
    bool skin=kind==2||kind==5||kind==8;
    bool hair=kind==4||kind==6;
    float fibre=0.;
    float fleece=0.;
    if(kind>=15&&kind<=20){
      float i=float(kind-15);
      vec2 cell=vec2(mod(i,3.),1.-floor(i/3.));
      col*=texture2D(personal,(cell+clamp(coord,.006,.994))/vec2(3.,2.)).rgb;
    }else if(kind==21){
      col*=1.+.45*(thread.g-.5)+.539*tooth.r;
      n=normalize(n+.291*tooth);
    }else if(kind==7)col=eye(catchLight);
    else if(skin){
      if(kind!=8)col=complexion(step(4.5,style.x));
      col*=1.+tooth.r*.139+tooth.g*.126;
      n=normalize(n+tooth*.086);
    }else if(hair){
      vec2 lock=coord;
      float seed=style.y;
      if(kind==6){
        lock.x+=.027*sin(seed+coord.y*8.)+.038*sin(seed*.61+coord.y*4.);
        vec2 p=lock*vec2(.491,.061)+seed*.1871;
        vec3 grain0=texture2D(grain,p).rgb;
        float freq=lock.x*39.71+.459*sin(seed*.323+coord.y*10.);
        float fine=sin(freq)*(1.-smoothstep(.23,4.38,fwidth(freq)));
        float strand=grain0.g+grain0.r*.72+.165*fine;
        float tip=smoothstep(.53,1.,lock.y);
        float edge=smoothstep(.48,.998,abs(coord.x*2.-1.));
        float feather=.247+.528*tip+.269*edge;
        if(strand<feather)discard;
        col*=.236+.925*strand;
        fibre=.45+.47*strand;
        n=normalize(n+.189*(grain0-.5));
      }else{
        vec2 p=uv*vec2(.01,.0016)+.032*sin(local.y*.049);
        fibre=texture2D(grain,p).g;
        col*=.711+.52*fibre;
      }
    }else if(kind==13||kind==14){
      float dust=1.-smoothstep(-79.,-50.,local.y);
      vec2 seam=vec2(local.z+.417*local.x,local.y);
      vec3 grain2=texture2D(grain,seam*.0034).rgb;
      float scuff=disc(.11,abs(grain2.g-.65),.01);
      n=normalize(n+.25*(grain2-.5)+.193*tooth);
      col*=1.+.093*(scuff-.49)+.187*(grain2.g-.531);
      col=mix(col,vec3(.491,.415,.331)*grain2,clamp(dust*(.673*grain2.r+.114),0.,1.));
    }else if(kind==3||kind==1||kind==10||kind==12){
      if(kind==1)col*=plaid(vec2(local.x+.42*local.z,local.y));
      vec2 weave=uv*vec2(5.2,6.3);
      vec2 seersucker=sin(weave)*(1.-smoothstep(.2,2.8,fwidth(weave)));
      col*=1.+.067*(seersucker.x+seersucker.y)+.183*(thread.b-.5);
      if(kind==12){
        float ridge=floor(uv.x*.132);
        float cross=uv.y+mix(-1.,1.,mod(ridge,2.))*uv.x;
        float band=3.318*cross;
        float draw=1.-smoothstep(.721,3.57,fwidth(uv)*3.318).x;
        float stripe=cos(uv.x*.828);
        float yarn=cos(band)*draw*.242+.074*stripe;
        col*=1.+yarn+.619*tooth.g;
        n=normalize(n+vec3(yarn*.48,tooth.b*.114,-.08*yarn));
      }
      if(kind==10){
        float angle=atan(local.x,local.z+16.);
        float rib=angle*149.+.22*sin(uv.y*2.39);
        float detail=1.-smoothstep(.42,3.33,fwidth(rib));
        col*=1.+.217*cos(rib)*detail;
        n=normalize(n+vec3(.151*sin(rib),0.,.077*cos(rib))*detail);
      }
      fleece=.023;
      n=normalize(n+.126*tooth);
      nap=.21;
    }
    col*=1.+(thread.r+thread.g-1.)*nap+tooth.g*.071;

    vec3 p=(sunMatrix*vec4(world,1.)).xyz*.5+.5;
    float sky=0.;
    for(int i=0;i<8;i++){
      float a=float(i)*2.39996;
      vec2 d=vec2(cos(a),sin(a))*sqrt(float(i)+.1)*.00043;
      sky+=step(p.z-.00079,texture2D(shadowMapTex,p.xy+d).r)*.125;
    }
    float depth=max(-world.x-4.,world.x-15.35);
    float inside=smoothstep(-.48,.958,depth)*(1.-smoothstep(13.39,13.61,world.y))*(1.-smoothstep(10.93,11.338,depth));
    sky*=1.-inside;
    float lit=dot(n,sun);
    vec3 amb=mix(vec3(.482,.398,.342),vec3(.912,.945,1.011),n.y*.5+.5);
    float key=max(dot(n,normalize(vec3(.32,.34,.74))),0.);
    float sheen=pow(1.-clamp(dot(n,v),0.,1.),3.);
    vec3 warm=vec3(1.,.739,.491);
    amb+=warm*(key*.169+sky*max(lit,0.)*.857);
    if(inside>.01){
      vec3 room=vec3(.389,.342,.312)+vec3(.051,.075,.107)*n.y+roomLight(n,depth);
      amb=mix(amb,room,inside);
    }
    if(world.y< -3.45){
       sky=.0;
       amb=vec3(.646,.618,.569)+vec3(.557,.563,.492)*max(0.,dot(n,normalize(vec3(-.756,.892,.225))));
       amb+=vec3(.184,.206,.238)*smoothstep(.04,.955,-n.x);
    }
    float halfDot=clamp(dot(n,normalize(sun+v)),0.,1.);
    float highlight=pow(halfDot,31.);
    if(skin||kind==7){
      float soft=.39*sky*(max(.0,(lit+.43)*.71)-max(lit,0.));
      amb+=vec3(.768,.335,.166)*(.091+soft+sheen*(.18+.327*sky));
      amb+=vec3(.033,.028,.017)*max(0.,-n.y);
      float softbox=pow(max(0.,dot(n,normalize(vec3(.4,.93,.1)+v))),24.);
      col*=amb;
      col+=vec3(.871,.836,.809)*(.065*(softbox+sheen)+.148*highlight*sky);
      col+=catchLight*vec3(1.,1.03,1.08);
    }else{
      col*=amb;
      if(hair){
        float silk=exp(-pow(abs(halfDot-.794)*7.,2.));
        col+=fibre*(warm*sky*silk*.185+vec3(.853,.892,1.)*.052*silk);
        col+=warm*sheen*(.055+sky*.311);
      }else if(kind==22){
 col+=vec3(.808,.827,.921)*(.18*sheen+.48*sky*highlight+.12*pow(max(n.y,0.),8.));
}else if(kind==13){
        col+=vec3(.862,.874,.931)*(.082*sheen+.18*sky*highlight+.054*pow(max(n.y,0.),8.));
      }else if(kind==11){
        vec3 reflectDir=reflect(-v,n);
        float horizon=smoothstep(-.04,.06,reflectDir.y);
        col*=.504+horizon*.643+sheen*.73;
        col+=vec3(.806,.851,.926)*(.212*horizon+sky*highlight);
      }else{
        col+=warm*(.163*sky+.031+fleece)*sheen;
        col+=sky*warm*highlight*.06;
      }
    }
    if(kind==17)col=mix(col,pigment*texture2D(personal,(vec2(2.,1.)+clamp(coord,.006,.994))/vec2(3.,2.)).rgb,.72);
    col*=mix(.797,1.,smoothstep(0.,.181,world.y));
    col*=mix(1.,min(exposure,1.326)*.916,inside);
    float peak=max(col.r,max(col.g,col.b));
    if(peak>.925)col*=mix(peak,.925+.075*(1.-exp(-10.*(peak-.925))),.82)/peak;
    col=mix(col,vec3(.912,.746,.561),1.-exp(-.006*max(0.,length(cameraPosition-world)-5.)));
    gl_FragColor=vec4(col,1.);
  }`;
  return m;
}
