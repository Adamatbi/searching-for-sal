// A through train, seen for six seconds each minute. All bodies, coats,
// parcels and interiors are instanced. The heads reuse the block's sculpted
// geometry and portrait shader, with their own proportions and gestures.
import * as T from 'three';
import {point,scene,eye,group,add,box,line,ball,pole,ring,shapes,pi,animateParts} from './render.js';
import {paperOnWall as label,print,editions,plate} from './printshop.js';
import {express} from './survey.js';
const {sin,cos}=Math;
const half=pi/2,gold=0xd8ab4c,silver=0xaaa9a8,ink=0x24232a,black=0x15161e,navy=0x1d3043,cream=0xf4e3c4,terra=0xa14a21;
const faces=[];
const skins=[0xdca681,0x995937,0xd2997b,0xbb8669,0xd69872,0xe3ae87,0xc88661,0xbd8560];
// Portrait, overcoat, lining, scale, motion and the item in their hands.
// Eight groups per car. The Kleins share a single two-seat window.
const profiles=[
 [0,0x735142,0xb79232,1,'read','Power Broker'],
 [1,0x363743,0x358178,.933,'rest','ID'],
 [3,0x7b442c,0x5e7049,1.013,'hang','Horn'],
 [5,0x762e3b,0xb07758,.886,'rest','Flowers'],
 [0,0x435a74,0x71849a,1.027,'stand','Plans'],
 [3,0xc1824f,0x25442e,.949,'read','Austerlitz'],
 [2,0xbd743e,0x614638,1.044,'rest','Thermos'],
 [5,0xf2ba19,0xbc202c,.704,'window','Rabbit'],
 [5,0x58213c,0x343340,.943,'read','Nocturnes'],
 [1,0x162025,0xc6c3a7,1.003,'stand','Courier'],
 [2,navy,0x71423d,.877,'read','Crossword'],
 [0,0x2f4866,0x242627,.981,'rest','Side B'],
 [3,0xb57128,0x809b7b,.932,'stand','Fern'],
 [1,0x333440,0x979798,1.02,'asleep','Towel'],
 [5,cream,0x142a3a,.982,'read','35 mm'],
 [7,0x273855,0xae4e3c,.984,'hang','Oggi'],
 [5,0x194831,0x814537,.913,'rest','Violin'],
 [1,0x772a3b,0xebe9d0,1.031,'stand','Headset'],
 [2,0xd3b491,0x817268,.919,'read','Here Is New York'],
 [0,0x39393c,0x413a36,1.014,'read','Brass & Bell'],
 [3,0xa3482e,0xe7b974,.953,'read','Night Fare'],
 [2,0xb38c60,0x74664d,.976,'asleep','Walter'],
 [0,0x556441,cream,1.014,'hang','Notes'],
 [5,0x2c3b66,0x66887d,.945,'rest','Pottery'],
 [1,black,0x772d32,1.053,'stand','Bass'],
 [5,0x465b76,0xaab7b9,.98,'read','The Lonely City'],
 [2,black,cream,.987,'read','Breviary'],
 [3,0xc6941a,0x38377b,.966,'rest','Swatches'],
 [7,0x6f523e,0xb24c34,1.046,'stand','Produce'],
 [5,0x1c344e,0xe5dcbc,.951,'read','Metamorphosis'],
 [0,0x29252b,0xbf2930,1.019,'read','Playbill'],
 [1,0x21323c,0x209b97,.953,'stand','Phone'],
 [7,0x142a3d,0x596877,1.006,'rest','Map'],
 [0,0x34323b,black,.91,'read','Cornice'],
 [2,0x494638,0x9b493b,1.02,'hang','Lunch Poems'],
 [5,0x656831,0x522531,.949,'read','The Mezzanine'],
 [1,0x263030,0x924129,1.04,'rest','Helmet'],
 [3,0x8a5e46,cream,.95,'rest','Barnaby'],
 [4,0x1c1e23,0x52443a,1.015,'stand','Twin Lens'],
 [2,0x332c29,0xe3ac32,.996,'window','Last Fare'],
 [5,0x29575c,gold,.919,'read','Age of Innocence']
];
const covers=['Power Broker','Austerlitz','Nocturnes','Crossword','Oggi','Here Is New York','Night Fare','Notes','The Lonely City','Breviary','Metamorphosis','Playbill','Map','Cornice','Lunch Poems','The Mezzanine','Age of Innocence','Produce','Brass & Bell','Side B'];
function printRun(){
 editions('edition-rush',(c,i,r)=>{
   const t=covers[i];
   const a=['#a23b24','#13394e','#f5dfbd','#cebda7','#f3e5b7','#393a39','#e3cec0','#deb244','#f59c34','#351918','#9a3819','#feda3e','#e5d4b2','#ede8d9','#194d82','#558174','#8a2734','#efdec6','#786848','#c49a5f'][i];
   c.fillStyle=a;c.fillRect(0,0,240,240);
   c.fillStyle=[2,3,4,6,7,8,11,12,13,17,19].includes(i)?'#281811':'#fce5c3';
   c.textAlign='center';c.font='bold 33px Georgia';c.fillText(t.toUpperCase(),120,52,215);
   if(t==='Crossword')for(let j=0;j<14;j++)for(let k=0;k<14;k++)c.fillRect(22+k*14,68+j*11,r()<.22?13:1.5,10);
   else if(t==='Nocturnes')for(let j=0;j<3;j++){
      for(let k=0;k<5;k++)c.fillRect(19,82+j*49+5*k,200,1.6);
      for(let k=0;k<11;k++)c.fillRect(28+k*17,80+j*49+r()*19,6,7);
   }
   else if(i===19){
      c.fillStyle='#7d2116';c.beginPath();c.arc(119,134,66,0,pi*2);c.fill();
      c.fillStyle=a;c.font='bold italic 99px Georgia';c.fillText('B',119,164);
   }else if(t==='Map'||t==='Cornice')for(let k=0;k<9;k++){
      c.strokeStyle=t==='Map'?['#944633','#154991','#4f7325'][k%3]:'#244555';c.lineWidth=t==='Map'?5:1;
      c.strokeRect(21+k*13,74+r()*54,56,91);
   }else{
      for(let j=0;j<13;j++)c.fillRect(19,76+j*9,66+131*r(),3);
      c.font='italic 22px Georgia';
      c.fillText(['CARO','GALLEY','Chopin','SUNDAY','AMERICA','E. B. WHITE','REV. 4','8 pm','Olivia Laing','Roma','Kafka','MATINEE','1961','HUDSON ST','FRANK O’HARA','N. Baker','Wharton','HUNTS POINT','WATCHES','RECORDS'][i],120,219,214);
   }
 },88,covers.length);
}
function tailoring(){
 const contour=[[0,.151,.085],[.018,.174,.11],[.139,.181,.12],[.224,.167,.117],[.337,.164,.114],[.428,.184,.119],[.502,.201,.101],[.542,.185,.099],[.586,.091,.076],[.603,.069,.064]];
 const pos=[],uv=[],indices=[],N=18;
 for(let j=0;j<contour.length;j++){
   const [y,w,d]=contour[j];
   for(let k=0;k<=N;k++){
     const a=2*pi*k/N;
     pos.push(sin(a)*w,y,cos(a)*d-.011);
     uv.push(k/N,y);
     const i=j*(N+1)+k;
     if(j&&k)indices.push(i-N-2,i-N-1,i,i-N-2,i,i-1);
   }
 }
 const g=shapes.overcoat=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
}
function reading(title,x,y,z,angle=-.513){
 group(x,y,z,0,()=>{
   for(const s of [-1,1]){
     group(s*.071,0,0,-s*.206,()=>{
       box(0,0,0,.142,.201,.027,cream);
       box(0,0,.014,.149,.212,.007,0x774534);
       plate('edition-rush',covers.indexOf(title),0,0,.018,.145,.209);
     });
   }
 },1,angle);
}
function strap(x,y,z){
 line(x-.067,y+.061,z,x-.053,y+.147,z,.011,0x704625);
 line(x-.053,y+.147,z,x+.054,y+.147,z,.011,0x704625);
 line(x+.053,y+.147,z,x+.067,y+.061,z,.011,0x704625);
}
function parcel(title,y,c,i){
 if(covers.includes(title)&&!['Side B','Brass & Bell'].includes(title)){
   reading(title,0,y,.321);
   if(['Notes','Night Fare','Cornice','Austerlitz'].includes(title))
     line(.146,y+.118,.291,.037,y-.014,.372,.006,i===5?0xb52119:gold);
   if(title==='Breviary')box(-.021,y-.136,.391,.013,.154,.008,0xad1b12);
   if(title==='Crossword')line(.15,.299,.34,.136,-.481,.359,.012,0x603d26);
   return;
 }
 if(title==='ID'){
    for(let s of [-1,1])line(s*.059,.584,.091,.03,.347,.128,.006,0x507f70);
    box(.03,.321,.128,.087,.056,.009,cream);box(.013,.324,.134,.024,.029,.004,navy);
 }else if(title==='Horn'||title==='Bass'||title==='Violin'){
   const f=title==='Bass'?1.932:title==='Horn'?.832:1.067;
   const h=title==='Violin'?-.481:-.834;
   const x=title==='Violin'?0:.245,z=title==='Violin'?.467:.246;
   if(title==='Horn'){
     box(x,-.194,z,.168,.57,.242,0x563820);
     for(let j of [-1,1])box(x,-.194+.2*j,z,.183,.031,.251,gold);
     strap(x,.091,z);
   }else{
     ball(x,h+.216*f,z,.341*f,.434*f,.167*f,black);
     ball(x,h+.443*f,z,.272*f,.254*f,.151*f,0x202127);
     box(x,h+.71*f,z,.082*f,.509*f,.112*f,ink);
     ball(x,h+.943*f,z,.128*f,.138*f,.142*f,black);
     for(let j=0;j<6;j++)box(x-.134*f,h+.114*f+.053*f*j,z+.043,.026,.052,.014,brass);
     line(x,h+.192*f,z+.087*f,x,h+.471*f,z+.081*f,.008,c);
   }
 }else if(title==='Flowers'||title==='Fern'){
    add('cap',0,y-.046,.351,.206,.285,.206,title==='Fern'?terra:0xc8a476,'white',pi);
    for(let j=0;j<21;j++){
       const a=2.39*j;
       const x=.137*sin(a),Y=y+.199+.064*cos(j),z=.354+.101*cos(a);
       line(0,y,.353,x,Y,z,.0049,0x628348,'twig');
       if(title==='Fern')for(let m=0;m<3;m++)add('ball',x*(.64+.181*m),Y-.046*m,z,.058,.101,.022,j%2?0x45783d:0x768f4b,'white',-a,a,.213*j);
       else{
          ball(x,Y,z,.061,.059,.065,j%3?0xf5a517:0xfff4dc);
          for(let k=0;k<6;k++)ball(x+.024*cos(k),Y+.023*sin(k),z+.012,.024,.034,.033,j%3?0xeeb239:cream);
       }
    }
 }else if(title==='Side B'||title==='Brass & Bell'||title==='Courier'||title==='Pottery'){
   const a=title==='Side B',b=title==='Brass & Bell',w=a?.33:b?.437:.332;
   box(0,y,.302,w,a?.345:.223,b?.126:.202,b?silver:a?0xc29558:title==='Pottery'?0xdbad76:0x52623c);
   if(!b)for(let s of [-1,1])box(s*.129,y,.302,.026,a?.356:.233,.219,a?0x834927:0x624a2a);
   if(a||b)plate('edition-rush',covers.indexOf(title),0,y,b?.366:.406,w*.854,b?.144:.322);
   if(b)for(let s of [-1,1])box(s*.144,y+.091,.374,.031,.046,.017,gold);
   strap(0,y+(a?.106:.039),.301);
 }else if(title==='Headset'){
   box(.041,y,.326,.176,.219,.041,cream);
   box(.041,y,.351,.181,.228,.008,0x253245);
   label('godel','GÖDEL|ESCHER|BACH',.043,y,.357,.161,.203,'#252f31','#efc173');
 }else if(title==='35 mm'||title==='Twin Lens'){
    const twin=title==='Twin Lens';
    for(let s of [-1,1])line(.092*s,.578,.057,.063*s,y+.021,.231,.009,0x533020);
    box(0,y,.262,.174,twin?.192:.091,.088,ink);
    for(let j=0;j<(twin?2:1);j++){
       const high=y+(twin?-.043+j*.086:0);
       add('pole',0,high,.336,.079,.11,.079,0x32333c,'white',half);
       ring(0,high,.39,.032,.006,silver);
       ball(0,high,.383,.054,.054,.031,0x213f4d,'white','metal');
    }
 }else if(title==='Barnaby'||title==='Rabbit'){
   const dog=title==='Barnaby',Y=y+.122;
   if(dog){
     box(0,y-.113,.287,.33,.279,.242,cream);
     for(let s of [-1,1])box(.114*s,y-.113,.292,.028,.283,.247,0x396957);
   }else ball(0,y-.03,.33,.244,.332,.224,0x888482);
   ball(0,Y,.32,.176,.157,.153,dog?0xd3a77f:0xc7c3b4);
   for(let s of [-1,1]){
      if(dog||s===-1)add('ball',s*.072,Y+.054,.314,.062,dog?.126:.223,.054,dog?0x673c21:0xaba8a4,'white',0,0,-s*.366);
      ball(s*.038,Y+.012,.391,.015,.018,.015,black);
   }
   ball(0,Y-.027,.39,.09,.061,.061,cream);ball(0,Y-.023,.42,.026,.026,.018,ink);
 }else if(title==='Swatches'){
   for(let j=0;j<7;j++)box(.031*(j-3),y,.317,.086,.238,.135+j*.007,[rust,gold,blue,cream,terra,jade,navy][j],'white',0,0,-.121*(j-3));
 }else if(title==='Thermos'){
   pole(0,y,.297,.056,.261,silver,'white','metal');
   pole(0,y+.125,.297,.06,.061,0x783630);
 }else if(title==='Plans'){
   line(-.231,-.314,.183,-.15,.726,.133,.047,ink);
   line(-.226,-.184,.182,-.221,-.139,.184,.05,0xbeae85);
 }else if(title==='Towel'){
   box(.151,.087,.149,.153,.312,.026,cream,'white',0,0,.046);
   box(.146,-.04,.163,.164,.013,.01,red);
 }else if(title==='Phone'){
   box(.075,.328,.332,.08,.159,.021,ink,'white',-.296);
 }else if(title==='Helmet'){
   ball(.039,y,.332,.265,.172,.257,0xf0932b);
   for(let k=-2;k<3;k++)ball(.037+k*.04,y+.063,.386,.018,.036,.101,ink);
 }
}
const blue=0x42496b,red=0xc63123,rust=0x844720,brass=0xb18346,jade=0x266856;
