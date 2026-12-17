// Project a ray against the street canyon before sampling the capture.
// A screen above the hood and a low quarter panel see different windows.
export const outsideCar = `
#if defined(AUTO)||defined(ENAMEL)||defined(MIRROR)
 vec3 reflectedBlock(vec3 p,vec3 r,float lod){
    vec3 wall=mix(vec3(-3.89,-.121,-24.),vec3(15.22,19.,18.),step(vec3(0.),r));
    vec3 t=(wall-p)/mix(r,vec3(.0001),lessThan(abs(r),vec3(.0001)));
    vec3 origin=vec3(5.6,1.81,-.2);
    float stepTo=min(t.x,min(t.y,t.z));
    vec3 ray=p-origin+r*max(.001,stepTo);
    float trace=1.-smoothstep(.52,.973,abs(r.z));
    trace*=1.-smoothstep(.397,.882,r.y);
    vec3 view=mix(r,normalize(ray),trace);
    return captured?textureLod(streetscape,view,lod).rgb:vec3(.27,.34,.39);
 }
#endif
`;
export const autoGlass = `
 #if defined(AUTO)||defined(MIRROR)
   vec3 r=reflect(dir,n);
   float rim=pow(1.-clamp(abs(dot(dir,n)),0.,1.),4.);
   vec2 drip=vec2((P.x+P.z)*5.4,P.y*.183);
   float stain=texture2D(grain,drip).r;
   float grit=smoothstep(.647,.86,pore.g*.58+stain*.42);
   float edge=1.-smoothstep(.004,.078,min(.5-abs(U.x-.5),.5-abs(U.y-.5)));
   vec3 view=reflectedBlock(P,r,.23+.45*rim+.6*grit);
   float light=pow(max(0.,dot(sun,r)),357.);
   #ifdef MIRROR
     gl_FragColor=vec4(view*.923+vec3(.054)+.028*grit,1.);
   #else
     // Slight blue-green cast from two layers of laminated safety glass.
     float dust=.063*grit+.045*edge+.052*smoothstep(.61,.835,stain);
     float opacity=.46+.362*rim+.51*dust;
     vec3 colour=mix(vec3(.016,.043,.054),view*vec3(.844,.954,1.),.476+.475*rim);
     colour=mix(colour,vec3(.671,.65,.52),dust);
     colour+=vec3(1.,.782,.46)*light*.728;
     if(!gl_FrontFacing){
       opacity=.594;
       colour=vec3(.041,.055,.064);
     }
     gl_FragColor=vec4(colour,pass==0?opacity:.817);
   #endif
   return;
 #endif
`;
export const enamel = `
 #ifdef ENAMEL
   vec3 r=reflect(dir,n);
   float rim=pow(1.-abs(dot(dir,n)),3.7);
   float thickness=1.-smoothstep(.094,.372,P.y);
   float mud=clamp(.143-P.y+.261*thickness+.117*detail+.112*fine+.143*(g.r-.5),0.,1.);
   float speckle=smoothstep(.604,.731,pore.r*.422+.3*detail+.578*g.g);
   float salt=thickness*(.27+.67*speckle);
   vec3 lacquer=reflectedBlock(P,r,.424+1.85*salt);
   col=albedo*(irradiance*.921+.039)*mix(.369,1.,ao);
   col+=vec3(1.,.83,.59)*pow(max(0.,dot(r,sun)),171.)*shade;
   col=mix(col,lacquer*vec3(1.,.987,.938),(.167+.54*rim)*(1.-.661*salt));
   col+=vec3(.083,.086,.09)*rim;
   col=mix(col,vec3(.334,.286,.234)*irradiance,clamp(.656*mud+salt*.54,0.,.832));
   col*=1.+.037*detail+.036*fine+.139*speckle*salt;
 #endif
`;

// A meniscus breaks up the spectral bands. The apparent thickness
// varies with both eye angle and the wave from the falling oil.
export const slick = `
 #if defined(ENGINEOIL)||defined(GEAROIL)
  #ifdef ENGINEOIL
    float age=mod(time,5.8)-.124;
  #else
    float age=mod(time,4.73)-.124;
  #endif
  vec2 v=(U-.5)*2.;
  vec2 uv=mat2(.84,.54,-.54,.84)*v;
  vec3 sampleOil=texture2D(grain,uv*.157).rgb;
  vec2 warp=.079*sin(uv.yx*6.132+uv*3.53)+.026*cos(11.64*uv.xy+.213);
  float d=length((uv+warp)*vec2(1.,1.41)+vec2(.093,.023))+.047*(sampleOil.g-.5)+.015*fine;
  float bubble=length(uv+vec2(.53,.38))+.063*detail;
  d=min(d,.641+bubble);
  if(d>.875)discard;
  float ringAge=length(v)-age*1.56;
  float envelope=(1.-smoothstep(.0,.358,abs(ringAge)))*(1.-smoothstep(.16,.84,age))*step(0.,age);
  float wave=envelope*cos(58.*ringAge);
  float film=2.3+.944*d+.038*sampleOil.r+.063*wave+.005*fine;
  vec3 normal=normalize(vec3((.016*sampleOil.x-.008)+wave*.093*v.x,1.,(.019*sampleOil.b-.009)+wave*.093*v.y));
  float facing=max(0.,-dot(dir,normal));
  vec3 tint=.5+.5*cos((film+.146*facing)*sqrt(.58+.42*facing*facing)*vec3(14.1,17.8,20.3));
  vec3 reflected=reflect(dir,normal);
  vec3 colOil=vec3(.052,.042,.039)+tint*vec3(.384,.302,.436)*(.59+.368*sampleOil.b);
  float sky=smoothstep(.666,.928,abs(reflected.x));
  colOil+=vec3(.16,.22,.25)*sky+.224*max(.0,wave);
  colOil*=.68+.32*smoothstep(.04,.32,length(v));
  gl_FragColor=vec4(colOil,(1.-smoothstep(.48,.867,d))*.87);
  return;
 #endif
`;
