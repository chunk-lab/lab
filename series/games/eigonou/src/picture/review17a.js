// Illustrate the relationship as well as the two nouns. Keep roles, IDs,
// stored wording and the shared word-order clock untouched.
import {rig} from './rig.js';
import {pens,sketch} from './paper.js';
const ink='#233c56',blue='#247fb9',aqua='#88d7e6',red='#db424b',amber='#f9ae35',green='#50894f',
      peach='#ffca93',wood='#bd7543',brown='#78412b',milk='#fff8dc',white='#fffef8';
const panel=paint=>(g,x,y,d,t=1)=>{
 g.save();
 try{
   g.translate(x-d/2,y-d/2);g.scale(d/100,d/100);
   g.lineCap=g.lineJoin='round';g.setLineDash([]);
   const {oval:o,rect:r,line:l,poly:b,path:f,stroke:h}=pens(g);
   const put=(key,u=50,v=50,w=90)=>{
     if(typeof key==='function')key(g,u,v,w,t);
     else if(key)sketch(g,key,u,v,w,t);
   };
   const tip=(x,y,X,Y,c=green)=>{
     const a=Math.atan2(Y-y,X-x),dx=9*Math.cos(a),dy=9*Math.sin(a);
     l(c,4,x,y,X,Y);l(c,4,X-dx-dy*.7,Y-dy+dx*.7,X,Y,X-dx+dy*.7,Y-dy-dx*.7)
   };
   paint({g,t,o,r,l,b,f,h,tip,put,swell:Math.sin(Math.PI*t),swing:Math.sin(2*Math.PI*t)});
 }finally{g.restore()}
};
const pair=(a,b)=>panel(({put,swell})=>{put(a,34,38,65);put(b,70,68,51+6*swell)});
const detail=(item,round)=>panel(({o,l,r,put,t})=>{
 if(round){
   l(green,4,6,50,42,50);o(6,50,5,5,green);
   const d=25+14*t;
   o(55,50,d+3,d+3,green);o(55,50,d,d,milk);put(item,55,50,d*1.7)
 }else{
   r(5,11,90,78,'#73b8a0',12);r(10,16,80,68,milk,9);
   put(item,50,50,47+t*22);
 }
});
const eat=fish=>panel(({o,r,l,f,put,t})=>{
 const x=74-33*t,y=74-19*t;
 put('😋',34,42,59);o(70,82,28,9,'#a2d2db');o(70,78,28,8,white);
 l(ink,3,x+2,y,92,y-5);l(ink,2,x+6,y-3,x+14,y-2);l(ink,2,x+6,y+3,x+14,y+2);
 if(fish){
  o(x,y,11,6,'#ed8956');l(milk,2,x-6,y-3,x-4,y+4);l(milk,2,x-1,y-4,x+1,y+5)
 }else{o(x,y,10,7,milk);o(x,y,5,5,amber)}
});
const handover=(a,b)=>panel(({put,t})=>{put(b,61,67,62);put(a,21+t*38,21+t*34,40)});
const steps=(a,b)=>panel(({put,t})=>{put(a,31,48,55);put(b,71,59,36+20*t)});
const portrait=(mood,old=false)=>panel(({put,f,o,l})=>{
 put(mood);
 if(old){o(76,19,15,15,'#aabaa9');f('#aea9aa','M13 47Q9 -5 58 9Q91 11 85 45Q69 41 64 32Q57 42 13 47');l('#ebe6df',4,24,30,39,21,52,20)}
});
const stripe=panel(({r,l})=>{
 r(5,14,90,72,'#305064',16);for(let i=0;i<4;i++)l(ink,8,17+19*i,26,26+19*i,44,17+19*i,67)
});
const bookcase=panel(({r})=>{
 r(4,6,92,88,wood,5);
 for(let j=0;j<2;j++){
   r(9,10+43*j,82,35,brown,2);
   for(let i=0;i<7;i++){
     const x=12+i*11,y=13+43*j+i*2%7;
     r(x,y,9,45+43*j-y,[red,green,blue,amber,aqua][(i+j)%5],2);r(x,34+43*j,9,3,milk)
   }
 }
});
const library=pair('🏛',bookcase);
const mushroom=panel(({r,o,f,l})=>{
 f('#f4d2a1','M41 43L59 43L67 82Q52 98 33 82Z');l('#c28d59',4,43,57,39,81);
 f('#976146','M6 54Q5 11 48 9Q94 9 94 54Z');o(50,54,44,9,'#c48a57');o(50,54,31,5,'#f6d79c');
 l('#d09f72',5,20,39,26,30,36,24)
});
const pot=panel(({r,o,l})=>{
 for(const x of [12,88])r(x-10,40,20,9,brown,4);
 r(14,33,72,50,'#b96734',12);r(14,35,72,10,'#e39561',3);l('#f3b982',5,25,52,25,70);
 o(50,32,37,8,'#834828')
});
const veggies=panel(({put})=>{put('🥦',36,33,63);put('🍅',26,72,46);put('🥕',67,60,64)});
const sickPlant=panel(({put,t,g,o})=>{
 put('🪴',40,60,76);
 if(t>.25){g.globalAlpha*=t;for(let i=0;i<4;i++)o(22+i*10,40+(i%2)*8,6,4,wood)}
 put('🦠',81-32*t,20+22*t,35)
});
const beaver=panel(({put,r,l,o})=>{
 o(24,78,22,11,brown);o(56,65,28,23,'#a56436');
 for(const x of [43,74])o(x,88,10,5,brown);
 o(66,41,28,25,wood);o(48,23,9,9,brown);o(70,39,4,5,ink);o(88,46,8,7,ink);
 r(72,54,12,10,white,2);l(brown,1,78,54,78,64);
 for(let i=0;i<3;i++)l(wood,2,6+i*8,74,13+i*8,84)
});
const painting=subject=>panel(({put,r,o,b,l})=>{
 r(4,10,92,80,wood,6);r(10,16,80,68,amber,3);r(13,19,74,62,milk,2);
 if(subject==='abstract'){
   o(34,40,17,18,red);b(blue,26,68,52,25,77,67);l(ink,5,20,57,64,47,76,32);
 }else if(subject==='saint'){
   o(50,43,23,22,amber);put('👨',50,55,58);
 }else{put('⛰',50,51,66);put('⚔',50,48,59)}
});
const pace=panel(({r,l,tip,t})=>{
 const y=[56,18,64,40,83,28];
 l(ink,4,10,11,10,90,90,90);
 for(let j=1;j<6;j++){
   const a=Math.max(0,Math.min(1,5*t-j+1));
   if(a)l(j%2?green:red,6,j*15,y[j-1],15*(j+a),y[j-1]+a*(y[j]-y[j-1]))
 }
});
const nightRoad=panel(({r,b,o,l,put,t})=>{
 r(3,8,94,83,'#263761',9);o(23,25,12,12,milk);o(29,21,11,12,'#263761');
 b('#365b53',3,46,25,35,56,55,97,32,97,91,3,91);b('#182838',2,91,44,45,54,45,98,91);
 l(milk,3,49,50,49,55);l(milk,5,49,66,49,83);
 for(let x of [35,73,87])o(x,14+x%17,1.5,1.5,milk);
 put('⚠',69,34,28+18*t)
});
const autumn=panel(({r,o,l,put,t,swing})=>{
 o(48,82,41,7,'#ecd9ac');
 for(let j=0;j<3;j++){
   const x=20+29*j,y=j===1?34:47;
   l(brown,5,x,79,x,y);
   for(let k=0;k<3;k++)o(x+9*(k-1),y-(k===1?12:0),11,13,[amber,red,'#e7772e'][j])
   l(brown,3,x,y+18,x+9,y+4)
 }
 put('🍁',50+swing*12,25+t*64,26)
});
const glass=panel(({r,l,b})=>{r(12,18,76,64,'#97deea',4);l(blue,3,12,18,88,18,88,82,12,82,12,18);b('#dbf6fc',20,76,57,21,68,21,31,76);l(white,4,40,75,74,24)});
const cap=panel(({r,o,b,f,l,t})=>{
 r(12,26,8,65,wood,3);r(14,63,70,9,wood,4);r(73,67,7,24,wood,3);
 f(blue,'M28 60Q28 28 51 28Q72 29 72 60Z');o(62,60,24,3,ink);o(49,27,4,3,amber);l(amber,4,27,63,28+54*t,63)
});
const umbrella=panel(({h,r,f,l,t})=>{
 r(51,9,41,82,wood,4);r(57,14,29,73,brown,3);r(59,18,25,64,'#d79051');r(60,49,6,7,milk,3);
 h(ink,4,'M35 26V81Q35 98 22 87');
 f(blue,'M4 52Q6 18 34 20Q62 19 66 52Q54 41 46 52Q35 42 24 52Q15 42 4 52');
 f('#4bade2','M24 52Q24 33 34 20Q45 32 46 52Q35 41 24 52');
});
const shoulder=panel(({f,l,put,o})=>{
 f(blue,'M7 93L14 60Q14 51 28 49L64 49Q76 51 78 61L85 93Z');
 put('🙂',45,27,55);l(brown,6,60,52,65,77);
 put('🎒',72,77,41);o(61,53,7,7,'#ffb02b88');o(61,53,3,3,amber)
});
const kettle=panel(({r,h,f,o,l,t})=>{
 h(ink,7,'M24 44Q23 10 52 10Q77 11 76 40');
 f(blue,'M24 38H75Q99 89 69 90H30Q4 87 24 38');
 f(aqua,'M66 59L90 31L97 37L74 80Z');
 o(49,38,28,6,ink);o(49,34,23,5,blue);r(42,24,15,9,brown,3);
 l(aqua,6,29,48,25,65);
 for(let j=0;j<2;j++)o(85+j*6,23-15*((j*.5+t)%1),5,6,'#c4e4e8')
});
const ruler=panel(({h,l,t})=>{
 const y=50+18*t;h(amber,14,'M10 32Q50 '+(y*2-32)+' 90 32');
 for(let i=0;i<=10;i++){const u=i/10,dy=4*(y-32)*u*(1-u);l(brown,2,10+i*8,28+dy,10+i*8,dy+(i%5?31:36))}
});
const plainRoom=panel(({r,l,o,put,t,b})=>{
 r(4,16,92,68,'#e9dfc7',5);r(24,28,52,38,'#fff9ea');b('#ffdb8688',24,66,76,66,76+17*t,66+16*t,24-17*t,66+16*t);
 l('#baaa88',2,24,66,6,82);l('#baaa88',2,76,66,94,82);
});
const splitClock=panel(({put,l,r,t})=>{r(7,76,86,8,wood,2);put('🕓',50,43,71);l(red,4,58,15,58-15*Math.min(t*3,1),15+21*Math.min(t*3,1));if(t>.33)l(red,4,43,36,56,44,56-14*(t-.33)*1.49,44+24*(t-.33)*1.49)});
const boilEgg=panel(({put,l,r,h,o,t})=>{
 put(pot,50,64,85);o(50,49,31,7,aqua);o(51,49-t*7,12,15,'#f7cd93');
 for(let i=0;i<4;i++){const x=27+15*i,y=41-23*((i/4+t*2)%1);o(x,y,3,4,blue)}
});
const motion=(a,b)=>panel(({put,t,swell})=>{put(b,71,58,50);put(a,19+t*28,60-swell*21,43)});
const group=(a,b,c)=>panel(({put})=>{put(a,26,34,50);put(b,71,35,48);put(c,48,73,50)});
// Reuse the actor's clothing, proportions and limb layers. Balance
// changes the raised leg and the two wrists of the standing pose.
const actor=(id,move,older=false)=>panel(({g,t,o,put,swing})=>{
 const x=move==='walk'?30+t*39:move==='bow'?35:50;
 if(move==='walk'){put('☀',16,15,21);put('🌳',22,59,40)}
 o(x,94,21,3,'#7c523624');
 const q=move==='walk'?rig.pose('walk',t):rig.motion({move},t,move==='bow'?'sad':'');
 q.elder=older;
 if(move==='balance'){
   // The balance pose edits both arms and the far leg locally.
   q.legs=[q.legs[0],{...q.legs[1]}];
   q.arms=q.arms.map(arm=>({...arm}));
   q.legs[1].p=[q.legs[1].p[0],[53,-99],[28,-51]];
   q.arms.forEach((arm,j)=>{
     const side=j?1:-1;
     arm.p=[arm.p[0],[53*side,-176+swing*6*side],[88*side,-168+swing*14*side]];
     arm.rot=side<0?Math.PI:0;arm.kind='open'
   });
   q.head+=.08*swing
 }
 g.translate(x,94);g.scale(.276,.276);
 for(const layer of ['back','front'])rig.person(g,id,q,layer)
});
const maskFace=(key,hair=brown)=>panel(({put,f})=>{
 put(key,50,55,87);f(hair,'M12 68Q4 11 49 11Q96 10 89 72L82 79L79 44L63 44L59 33L58 45L19 45L18 79Z')
});
const divided=(target)=>panel(({g,put,r,l,t})=>{
 const v=Math.max(0,t-.35)*24;
 for(let j of [-1,1]){
   g.save();g.translate(j*v,v*.3);g.beginPath();g.rect(j<0?0:50,0,50,100);g.clip();put(target,50,50,69);g.restore();
 }
 if(t>.27)l(red,4,52,23,46,40,56,49,44,68,53,75)
});
const rain=panel(({put,t})=>{put('☁',39,26,63);put('⚽',61-30*t,70,48);for(let i=0;i<3;i++)put('💧',30+i*20-t*18,32+38*t,20)});
const wind=panel(({put,t,swing,l,h})=>{
 put('💨',34,40,62);
 for(let i=0;i<3;i++)put('🍃',36+40*t+i*6,24+i*24+9*swing,21);
 h(blue,4,'M6 79Q20 75 40 79T67 79')
});
const seed=panel(({r,o,t})=>{
 const y=18+42*Math.min(1,t*1.8);
 r(6,68,88,18,wood,3);
 for(let i=-1;i<=1;i++)o(51+20*i,y,5,8,brown);
 const rise=Math.max(0,t-.45)*40;
 r(6,68-rise,88,2+rise,'#b97d4c',3);
 for(let i=0;i<7;i++)o(12+i*12,69-rise,6,3,'#c38953')
});
const lift=panel(({r,l,t,tip})=>{
 const y=62-25*t;
 r(14,y-27,10,37,wood,4);r(15,y,46,10,wood,4);
 for(const x of [23,52])r(x,y+5,6,83-y,wood,2);
 tip(77,80,77,y,blue)
});
const warmSoup=panel(({r,o,h,put})=>{put('🍲',41,60,74);put('🌶',69,25,43)});
const pale=panel(({put,g,o})=>{put('😟');o(50,57,30,23,'#b7d4ea70')});
const chocolateCake=panel(({put,r,o,l})=>{put('🍫',72,20,35);r(8,32,83,51,brown,4);r(8,50,83,9,milk);r(8,30,83,9,'#412927',4);o(30,25,9,9,red);l(green,4,30,19,40,11)});
const shore=panel(({r,b,put})=>{r(6,10,88,81,aqua,6);b('#ecc886',5,90,4,22,43,42,64,50,88,92);put('🥫',34,57,27);put('📄',48,74,30);put('🧴',75,69,29)});
const printed=panel(({r,l})=>{r(14,6,72,89,'#dce5e8',4);r(18,10,64,81,white,3);for(let i=0;i<4;i++){const y=17+i*19;l(blue,4,34,y,73,y);l(ink,3,25,y+6,69,y+6);l(ink,3,25,y+11,46,y+11)}});
const frame=panel(({r,l,b})=>{r(9,14,82,72,blue,7);r(20,24,60,53,milk);l(aqua,4,15,79,15,19,82,19);b(ink,21,24,79,24,79,76,72,69,72,32,29,32)});
const straps=panel(({put,r,l,t})=>{put('👟');for(const j of [0,1]){const k=Math.min(1,Math.max(0,2*t-j));l(amber,7,32+13*j,38+8*j,32+13*j-9*k,38+8*j+12*k)}});
const two=panel(({r,l,o,put,t})=>{put('🧑',20,42,40);put('🧑',78,42,40);l(green,5,26,72,43,72,59,72,74,72);r(42,68,16,9,peach,4)});
const intro=panel(({put,t,l})=>{put('🕙',26,47,50);l(green,4,50,47,63+t*19,47);put('🎶',77,44,28+t*16)});
const goal=(thing)=>panel(({put,l,tip,t})=>{l(wood,4,7,83,93,83);l(red,4,25,70,25,91);tip(18,50,59,50);put(thing,28+38*t,52,49)});
const gate=panel(({r,l,t})=>{for(let k=0;k<4;k++)r(13+k*18,18,14,63,wood,5);l(brown,5,12,30,81,30);l(brown,5,12,67,81,67);l(brown,5,12,30,81,67);r(69,43,12,8,ink,2)});
const guest=panel(({put,r})=>{put('👨',26,37,50);put('👩',73,36,49);put('👨',50,69,51);for(let j=0;j<3;j++){let x=[27,72,50][j],y=[18,17,49][j];r(x-16,y-6,34,12,white,5);r(x-16,y+2,36,5,ink,3);r(x-2,y-3,5,5,amber,1)}});
const chairbelt=panel(({put,r,l,t})=>{put('🧑',50,49,79);l(ink,8,78,37,27+t*12,92);r(28,82,14,10,red,3)});
const shoeMud=panel(({put,swell})=>{
 for(let x of [30,65]){
  put('👟',x,51,57);
  put('🟤',x+7,61,12+7*swell);put('🟤',x-6,53,9+6*swell)
 }
});
const safeWindow=panel(({put,b,t})=>{put('🪟',47,37,68);b('#ffdc7388',26,50,67,50,86+t*9,88,48,88)});
const gloss=panel(({put,r,l,t})=>{put('🔪',46,53,82);put('✨',63,79-53*t,27)});
const cure=panel(({r,o,t,put})=>{put('🍋',30,67,57);put('😣',66,34,64)});
const hotel=panel(({r,l,put,t})=>{put('🏨',49,43,84);for(let i=0;i<3;i++){put('🛏',19+i*31,70,29);if(t*3<i+.12)continue;l(red,4,11+31*i,55,25+31*i,82);l(red,4,26+31*i,55,11+31*i,82)}});
const answer=tone=>panel(({put,t})=>{put('❓',26,37,36);put('💬',59,67,56);put(tone,74,36,22+29*t)});
const shelf=panel(({put,r,l,t})=>{r(39,12,57,74,ink,5);r(43,16,49,65,aqua,4);l(white,3,56,45,76,21);put('🏷',22+41*t,59,36)});
const landing=panel(({put,t,l})=>{l(green,4,4,83,96,83);put('✈',77,47,39);put('👫',24+27*t,51,46)});

export function correctA(s,scenes){
 const v=s.word,a=(s.subj||'').toLowerCase(),b=(s.obj||'').toLowerCase(),line=(s.signature||'').toLowerCase();
 const art=(key,value)=>{s.art={...s.art,[key]:value};if(key==='subj')s.rig=false};
 const who=value=>art('subj',value),what=value=>art('obj',value),compose=value=>{s.layout=value;s.rig=false};
 const action=value=>{s.type={...s.type,scene:typeof value==='function'?value:panel(({put})=>put(value))}};
 const grand=/\bgrand(mother|father)$/.test(a);
 if(grand&&(v==='have'||s.state))who(a.endsWith('mother')?'👵':'👴');
 if(v==='admire'&&/\bgrand(mother|father)$/.test(b))what(b.endsWith('mother')?'👵':'👴');
 if(v==='have'&&/^(our |the )?library$/.test(a))who(bookcase);
 if(v==='be'&&/heavy sleeper/.test(b))what('🛌');
 if(s.state){
   if(/my domain/.test(b))what(pair('👦','⭐'));
   if(a.includes('blue cap')&&b==='on the chair')compose(cap);
   if(/black rubber/.test(b))what(stripe);
   if(/reaction.*gift/.test(a))who(pair('🎁','🤩'));
   if(b==='litter'&&/beach/.test(line))what(shore);
   if(/broken clock/.test(a)&&b==='on the shelf')compose(splitClock);
   if(a.includes('blue umbrella')&&a.includes('door'))who(umbrella);
   if(/variable/.test(b)&&/weather/.test(a))what(steps('☀','🌧'));
   if(/sharp/.test(b)&&/knife/.test(a))compose(gloss);
   if(/ruler/.test(a)&&/flexible/.test(b))compose(ruler);
   if(/shoes/.test(a)&&/dirty/.test(b))compose(shoeMud);
   if(/\bavailable\b/.test(b))what(pair(/library/.test(b)?bookcase:'📅','✅'));
   if(/^these birds/.test(a))who(steps('🐦','🐦'));
   if(a.endsWith('bag')&&b==='on my left shoulder')compose(shoulder);
   if(/made of glass/.test(b))what(glass);
   if(grand&&/\b(active|fit)\b/.test(b))compose(actor(a.endsWith('mother')?'she':'i',/walking/.test(line)?'walk':'exercise',true));
   if(/road/.test(a)&&/dangerous/.test(b)&&/night/.test(line))compose(nightRoad);
   if(/volatile|in a state of flux/.test(b))what(pace);
   if(/instruments/.test(a)&&/band/.test(b)){who(steps('🎺','🎸'));what(pair('🏫','🎶'))}
   if(/fare/.test(a)&&/cheaper/.test(b))what(pair('🪙','⬇'));
   if(/soup/.test(a)&&/hot/.test(b)){who(warmSoup);what('🥵')}
   if(/everything/.test(a)&&/ready.*trip/.test(b)){who(pair('🎫','🧳'));what('✅')}
   if(/light from the window/.test(a)&&/bright/.test(b))compose(safeWindow);
   if(a==='none'&&b==='left'&&/cookies/.test(scenes?.m?.signature||''))who(pair('🍪','🚫'));
   if(/hobby/.test(a)&&/taking pictures/.test(b)){who('📷');what(pair('🌷','📷'))}
   if(/wet floor/.test(a))who(pair('💧','👣'));
   if(/fully booked/.test(b)&&/hotel/.test(a))compose(hotel);
   if(/old pot/.test(a))who(pot);
   if(/very hot/.test(b))what(s.art?.subj==='🐕'?pair('🐕','🌡'):'🥵');
   if(/\balone\b/.test(b))what(/she/.test(a)?maskFace('😔'):'😔');
   if(a==='the trees'&&/autumn/.test(line)&&/beautiful/.test(b))compose(autumn);
   if(/telephones/.test(a)&&/phones/.test(b))what(pair('📱','↔'));
   if(/chocolate cake/.test(a))who(chocolateCake);
   if(/room/.test(a)&&b==='plain')compose(plainRoom);
   if(a.endsWith('face')&&b==='pale')compose(pale);
   if(/madness/.test(b))what('🤯');
   if(/detached/.test(b))what(pair('💬','😶'));
   if(/satisfied/.test(b))what('😊');
   if(/indifferent/.test(b))what('😐');
   if(v==='taste'&&/sour/.test(b)&&/lemon/.test(a))compose(cure);
   if(v==='taste'&&/bitter/.test(b))what('😖');
 }
 if(v==='have'){
   const old=s.art?.obj;
   if(/abstract paintings/.test(b))what(painting('abstract'));
   else if(/paintings.*battles/.test(b))what(painting('battle'));
   else if(/painting.*saint/.test(b))what(painting('saint'));
   else if(/basketball team/.test(b))what(pair('👥','🏀'));
   else if(/\bgig$/.test(b))what(steps('🎤','🎶'));
   else if(/children's (books|fiction)/.test(b))what(pair('📖','🧒'));
   else if(/books about/.test(b)&&/religious art|space/.test(b))what(pair('📖',/space/.test(b)?'🪐':'⛪'));
   else if(/four.*paragraphs/.test(b))what(printed);
   else if(/rigid.*frame/.test(b))what(frame);
   else if(/crew/.test(b)&&/ship/.test(a))what(guest);
   else if(/happy face|healthy complexion/.test(b)&&/girl|she|woman/.test(a))what(maskFace('😊'));
   else if(/straps/.test(b)&&/shoes/.test(a))compose(straps);
   else if(/wicked.*queen/.test(b))what(panel(({put})=>{put(portrait('😠',true),50,61,78);put('👑',50,21,43)}));
   else if(/gray beard/.test(b))who('👴');
   else if(/party/.test(b))action(group('👩','👨','🎉'));
   else if(/egg/.test(b)&&/breakfast/.test(line))what('🍳');
   else if(/fish/.test(b)&&/dinner/.test(line))what(pair('🍽','🐟'));
   if(s.art?.obj&&old!==s.art.obj&&/^(?:have|contain)$/.test(s.type.move))action(detail(s.art.obj,/complexion|face/.test(b)));
   if(s.type.move==='eat'&&/egg|fish/.test(b))action(eat(/fish/.test(b)));
   if(/quick temper/.test(line))action('😠');
 }
 if(v==='add'&&/mushroom/.test(b)&&/soup/.test(line)){what(mushroom);action(handover(mushroom,'🍲'))}
 else if(v==='adhere'&&/labels/.test(a))action(shelf);
 else if(v==='adjust'&&/chair/.test(b)&&/height/.test(line))action(lift);
 else if(v==='administer'&&/school/.test(b))action(pair('🏫','📋'));
 else if(v==='advertise'&&/online/.test(line))action(pair('💻','📣'));
 else if(v==='affect'){
   if(/disease/.test(a)&&/plants/.test(b))action(sickPlant);
   else if(/rain/.test(a)&&/soccer/.test(b))action(rain);
   else if(/business/.test(b))action(pair('🏪','📉'));
   else if(/price/.test(b))action(pair('🪙',pace));
   else if(/termination/.test(a))action(pair('📋','❌'));
   else if(/story/.test(a))action(pair('📖','💓'));
 }
 else if(v==='amuse')action('😂');
 else if(v==='annoy')action('😠');
 else if(v==='answer')action(answer(/correctly/.test(line)?'✅':/calm|polite/.test(line)?'😊':'💡'));
 else if(v==='apologize'&&s.cast?.length===1)action(actor(s.cast[0].replace('Peer',''),'bow'));
 else if(v==='arouse'&&/happy memories/.test(b))action(pair('💭','😊'));
 else if(v==='arrive'){
   if(a==='autumn')action(autumn);
   else if(a==='we'&&/airport/.test(line))action(landing);
 }
 else if(v==='ascend'&&/hikers/.test(a))action('🧗');
 else if(v==='ask'&&/police/.test(b))what('👮');
 else if(v==='assimilate'&&/information/.test(b))action(handover('📄','🧠'));
 else if(v==='astonish')action('😲');
 else if(v==='attack'&&/dog/.test(a)&&b==='people')action(motion('🐕','😨'));
 else if(v==='attempt'&&/replication/.test(b))action(steps('🗿','🗿'));
 else if(v==='balance'&&/one foot/.test(line)&&a==='you')action(actor('you','balance'));
 else if(v==='begin'){
   if(/music/.test(a)&&/ten/.test(line))action(intro);
   else if(/correspondence/.test(a))action(goal('✉'));
   else if(/distribution.*books/.test(a))action(handover('📚','🫴'));
   else if(/friendship/.test(a))action(two);
   else if(/concert/.test(a))action(goal('🎶'));
   else if(/journey/.test(a))action(goal('🧳'));
   else if(/project/.test(a))action(goal('📋'));
 }
 else if(v==='behave'&&/dog/.test(a))action(pair('🐕','💗'));
 else if(v==='bend'&&/tree/.test(a)&&/wind/.test(line))action('💪');
 else if(v==='bite'&&/baby/.test(a)&&/banana/.test(b))action(panel(({put,t})=>{put('👶',39,40,72);put('🍌',75-24*t,76-18*t,44)}));
 else if(v==='blast'&&/mountain/.test(line))action(pair('⛰','💥'));
 else if(v==='blow'&&/wind/.test(a))action(wind);
 else if(v==='boil'&&/egg/.test(b))compose(boilEgg);
 else if(v==='boil'&&/kettle/.test(a)){who(kettle);action(kettle)}
 else if(v==='borrow'&&/library/.test(line)&&/book/.test(b))action(handover('📖','🫴'));
 else if(v==='brace'&&/passenger/.test(a))action(chairbelt);
 else if(v==='breach'&&/water/.test(a)&&/wall/.test(b))action(pair(divided('🧱'),'🌊'));
 else if(v==='break'&&/toy/.test(b))action(divided('🧸'));
 else if(v==='build'){
   if(/regular exercise/.test(a))who('🏋');
   if(/beaver/.test(a))who(beaver);
   if(/public library/.test(b))what(library);
 }
 else if(v==='bury'&&/seeds/.test(b))action(seed);
 else if(v==='bust'&&/gate/.test(b))action(divided(gate));
 else if(v==='buy'&&/vegetables/.test(b))what(veggies);
}
