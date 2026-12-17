import * as T from 'three';
import {add,box,solid,group,pi,canvas,shapes,ring,line} from './render.js';
import {eased} from './edges.js';
const {sin,cos}=Math;
const tau=2*pi;
const black=0x171614,nickel=0xada99e;
const spun=(key,points,n=48)=>{
 const g=shapes[key]=new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),n);
 return g;
};

// Each spoke section has two flats and a pair of bevels. Inset the boss
// so the casting curves away from the lens before it catches the rim.
function castSpokes(style){
 const count=[11,6,5,8,7][style];
 const widths=[.024,.021,.031,.018,.015];
 const split=style===1||style===4;
 const pos=[],uv=[],idx=[];
 for(let j=0;j<count;j++)for(const fork of split?[-1,1]:[1]){
   const base=tau*j/count;
   const w=widths[style];
   let row=0;
   for(const [r,y,q] of [[.061,.061,1.05],[.083,.078,1.15],[.112,.098,.864],[.176,.111,.779],[.197,.109,1.054],[.203,.092,1.167]]){
     const angle=base+ (split?fork*(r-.034)*1.13:style===2?(r-.071)*.522:.016);
     let previous=-1;
     for(const [p,depth] of [[-1,-.017],[-.84,-.004],[-.61,0],[.63,.001],[.90,-.003],[1,-.019],[.72,-.033],[-.72,-.033],[-1,-.017]]){
       const k=pos.length/3;
       pos.push(r*sin(angle)+p*w*q*cos(angle),y+depth,r*cos(angle)-p*w*q*sin(angle));
       uv.push(.5+.5*p,(r-.06)*7);
       if(row&&previous!==-1)idx.push(k-10,k-9,k,k,k-1,k-10);
       previous=k;
     }
     row++;
   }
 }
 const geo=shapes['forged'+style]=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setIndex(idx);geo.computeVertexNormals();
}
export function foundry(){
 const tyre=[[.215,.099],[.221,.109],[.224,.115],[.228,.116],[.234,.115],
             [.251,.121],[.272,.124],[.292,.118],[.306,.11],[.318,.104],[.329,.094],[.336,.079]];
 const profile=tyre.slice();
 for(const z of [.052,.014,-.024,-.059])
   profile.push([.337,z+.006],[.337,z+.003],[.329,z+.002],[.329,z-.002],[.337,z-.004]);
 profile.push(...tyre.slice().reverse().map(([r,y])=>[r,-y]));
 const g=spun('tyre',profile,52);
 const u=g.attributes.uv;
 for(let j=0;j<u.count;j++){
   const k=j%profile.length;
   const v=k<tyre.length? .005+.374*(profile[k][0]-.215)/.121:k>=profile.length-tyre.length?.992:.672-.273*profile[k][1]/.077;
   u.setY(j,v);
 }
 spun('bead',[[.213,-.103],[.221,-.098],[.22,.089],[.226,.099],[.225,.107],[.222,.112],[.212,.112],[.211,.106],[.203,.106],[.202,.083],[.19,.074],[.189,.033],[.205,.024],[.207,-.096],[.213,-.103]]);
 spun('boss',[[.077,.011],[.085,.037],[.081,.066],[.073,.081],[.042,.086],[.037,.093],[.026,.093],[0,.096]],32);
 for(let i=0;i<5;i++)castSpokes(i);
 canvas('moulded',2048,328,(c,w,h)=>{
    c.fillStyle='#212021';c.fillRect(0,0,w,h);
    for(let i=0;i<w;i+=32) {
      for(const s of [-1,1]){
        c.beginPath();
        c.moveTo(i,114);
        c.lineTo(i+19*s,113+59*s);
        c.lineTo(i+13*s,113+88*s);
        c.lineTo(i+14*s,113+111*s);
        c.lineWidth=5;c.strokeStyle='#100f0e';c.stroke();
        c.beginPath();c.moveTo(i+5,114);c.lineTo(i+24*s,113+60*s);
        c.lineWidth=1.6;c.strokeStyle='#514d47';c.stroke();
      }
    }
    c.fillStyle='#252526';c.fillRect(0,216,w,112);
    function impress(text,x,y,size){
      c.font='bold '+size+'px Arial';c.textAlign='center';
      for(const [d,ink] of [[2,'#100f0e'],[-1,'#757069'],[0,'#3b3938']]){
        c.fillStyle=ink;c.fillText(text,x+d*.242,y+d);
      }
    }
    for(const y of [221,232,301,307,312]){
      c.fillStyle='#141413';c.fillRect(0,y,w,3);
      c.fillStyle='#454241';c.fillRect(0,y,w,1);
    }
    for(let j=0;j<512;j++){
      c.fillStyle=j%4?'#403f3c':'#4f4b42';
      c.fillRect(4*j,223,1,8);
    }
    impress('HUDSON',229,285,45);
    impress('225 / 55  R17',762,278,35);
    impress('98 V     •     M + S',760,297,13);
    impress('ALL SEASON',1252,283,38);
    impress('STEEL BELTED RADIAL',1753,268,22);
    impress('DOT   HF7   0825    TUBELESS',1753,292,19);
    for(let x=448;x<w;x+=482)impress('▶',x,272,18);
 },false,468000);
}
function disc(x,d,w,colour,s,mode='alloy',shape='hub'){
 add(shape,0,0,x*s,d,w,d,colour,'white',pi/2,0,0,mode);
}
// Work on a local XY wheel face. The tread and tyre lettering turn
// with the rim but the brake caliper is attached to the stationary axle.
export function wheel(s,z,type,i){
 const x=s*.836,theta=(i*2.398+z*3.017+s*.153)%tau;
 const style=i===0?0:i===1?1:i===2?2:(i*3+type)%5;
 const silver=[0xb7b3ac,0xbab4ad,0xc4c0b5,0x908f8b,0x999b9d][style];
 group(x,.336,z,s*pi/2,()=>{
    const spin=(name,c,map,mode,turn=theta)=>add(name,0,0,0,1,1,1,c,map,pi/2,0,turn,mode);
    // Axle in this frame points toward the viewer (+Z).
    spin('tyre',0xffffff,'moulded','sidewall');
    spin('bead',silver,'white','alloy');
    spin('boss',nickel,'white','alloy');
    spin('forged'+style,silver,'white','alloy');
    disc(-.068,.376,.015,0x26221f,1,'lit');
    disc(-.029,.327,.024,0x77716b,1);
    disc(-.014,.185,.061,0x594638,1,'lit');
    for(const r of [.112,.141,.154])ring(0,0,-.015,r,.0016,0x4e463d);
    eased(.126*s,.023,.004,.061,.141,.073,type===2?0x962f23:0x423e3b,0,0,-s*.192);
    box(.133*s,.021,.044,.023,.106,.009,0xaaa39a,'white',0,0,-s*.192);
    disc(.097,.066,.008,0x2a2a29,1);
    disc(.103,.046,.006,nickel,1);
    disc(.105,.036,.006,black,1);
    for(let j=0;j<5;j++){
       const a=tau*j/5+theta;
       const X=.056*cos(a),Y=.056*sin(a);
       add('pole',X,Y,.087,.031,.008,.031,0x2b2721,'white',pi/2);
       add('nut',X,Y,.097,.017,.017,.017,0xd2c9b7,'white',pi/2,0,a,'alloy');
       add('nut',X,Y,.106,.011,.001,.011,0x5c524b,'white',pi/2,0,a,'alloy');
    }
    // Schrader stem, balance weight and a few millimetres of curb rash.
    const a=theta+pi/[11,6,5,8,7][style];
    line(.19*cos(a),.19*sin(a),.085,.186*cos(a),.186*sin(a),.129,.0058,black,'pole');
    add('nut',.186*cos(a),.186*sin(a),.132,.013,.014,.013,0x383635,'white',pi/2);
    box(-.208*cos(a),-.208*sin(a),.112,.016,.036,.009,0x716d68,'white',0,0,a);
    if(s>0||i%2)for(let k=0;k<5;k++){
      const t=theta+k*.091;
      box(.218*cos(t),.218*sin(t),.113,.0038+.003*sin(k*1.7),.014+.006*cos(k),.002,0x78736c,'white',0,0,t+.072*cos(2*k));
    }
 });
 solid(s*.836,.336,z,.249,.672,.674);
}
