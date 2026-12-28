// Extra vignettes selected by the *current* predicate and participants. Every
// coordinate and transform follows the scene clock, including scrubbing.
import {rig} from './rig.js';
import {pens,sketch} from './paper.js';
const ink='#2a4260',water='#399eb3',lake='#93dbdd',sand='#f2c579',wood='#a86535',orange='#ea7928',coal='#513938',snow='#fffdf0',red='#e84a41',gold='#ffc135',fern='#6ba64e',pi=Math.PI;
const clamp=t=>Math.max(0,Math.min(1,t));
const tile=draw=>(g,x,y,d,t=1)=>{
 g.save();
 try{
  g.translate(x-d/2,y-d/2);g.scale(d/100,d/100);
  g.lineJoin=g.lineCap='round';g.setLineDash([]);
  const {rect:r,oval:e,line:l,poly:f,path:a,stroke:z}=pens(g);
  const pic=(k,x=50,y=50,h=85,rot=0)=>{
   g.save();g.translate(x,y);g.rotate(rot);
   if(typeof k==='function')k(g,0,0,h,t);
   else sketch(g,k,0,0,h,t);
   g.restore()
  };
  draw({g,t,q:Math.sin(pi*t),w:Math.sin(pi*2*t),pic,r,e,l,f,a,z})
 }finally{g.restore()}
};
const rising=k=>({pic,t})=>pic(k,50,72-45*t,53);
const beside=(a,b)=>tile(({pic})=>{pic(a,30,37,62);pic(b,73,64,54)});
const clouds=({pic})=>{pic('☀',50,30,54);pic('☁',32,48,56);pic('☁',63,55,60);pic('☁',47,73,56)};
const bow=tile(({z,l})=>{z(wood,6,'M14 77 Q35 37 81 11');l(sand,4,19,83,86,17);l(coal,8,12,90,29,70)});
const tennis=tile(({e,z})=>{e(50,50,41,41,'#b3cc35');z(snow,6,'M31 17 Q64 23 82 64 M16 35 Q38 45 49 88')});
const blanket=tile(({r,l})=>{
 r(9,24,82,58,'#d8554b',9);r(9,56,82,27,'#98343a',9);
 for(let x=18;x<92;x+=17)l('#ffdaa3',4,x,26,x,55);
 for(let y of [35,48,69])l('#ffe3c0',4,10,y,88,y)
});
const shovel=tile(({l,a,z})=>{l(wood,8,34,68,72,23);z(orange,6,'M62 14L74 8L89 21L81 32Z');a(ink,'M21 51L49 72Q34 98 8 90Q5 66 21 51');l('#abcee0',4,34,66,20,78)});
const sugar=tile(({e,f,l,a})=>{
 e(45,74,42,9,'#7445252a');a('#e8f3ed','M10 54Q31 9 69 42L83 58Z');
 for(const [x,y] of [[11,53],[37,59],[24,33],[62,49]]){
  f('#d9b47a',x,y,x+21,y-5,x+28,y,x+28,y+20,x+6,y+24,x,y+20);
  f(snow,x,y,x+20,y-4,x+26,y,x+6,y+6);f('#cfdfdf',x+6,y+6,x+26,y,x+26,y+18,x+6,y+22);
  l('#acc3cb',2,x+11,y+10,x+13,y+11)
 }
});
const blade=tile(({l})=>{l(ink,5,18,83,86,15);l(wood,11,10,91,29,72)});
const seeds=tile(({e})=>{for(let j=0;j<10;j++)e(13+j*23%75,68-j*13%30,7,4,j%2?sand:wood)});
const tail=tile(({z,r})=>{r(8,34,84,31,orange,5);z(ink,5,'M25 34V17H76V34');for(let x of [22,78])r(x-9,65,18,11,ink,4)});
const cart=tile(({r,e,l})=>{
 for(let x of [24,72]){e(x,68,16,16,coal);e(x,68,10,10,sand);e(x,68,4,4,wood)}
 r(8,25,80,33,wood,4);for(let y of [30,41,52])l(sand,5,12,y,84,y);
 for(let x of [18,78])l(wood,5,x,19,x,61)
});
const bean=tile(({e,l})=>{e(49,52,32,35,'#613f81');e(38,39,11,8,'#c18bc2');l(fern,7,49,20,53,7)});
const cherry=tile(({e,z})=>{z(fern,6,'M45 51Q46 25 67 6');e(44,66,27,27,red);e(36,56,10,7,'#ffb5a6')});
const noodle=tile(({z,e})=>{z('#de786f',12,'M9 36C45 -11 30 99 61 74S86 36 93 44');e(15,33,3,3,ink)});
const coat=tile(({a,l,e})=>{
 a('#377bc0','M34 9L16 17L3 56L18 63L26 43L21 89H79L74 43L82 63L97 56L84 17L66 9Z');
 a('#24528a','M34 9L29 37L50 27L70 37L66 9Z');l(ink,4,50,28,50,88);
 for(let y of [40,55,70])e(57,y,3,3,gold)
});
const oven=k=>({r,pic,t,e})=>{
 r(6,8,88,84,ink,10);r(6,8,88,17,water,6);
 for(let x of [21,36,79])e(x,16,5,5,snow);
 r(13,30,74,53,coal,6);r(18,35,64,43,orange,4);
 pic(k,50,60-7*t,22+29*t);r(13,26,74,5,sand,2)
};
const jaw=tile(({r,l})=>{r(12,26,76,46,water,9);l(ink,9,24,48,76,48);l(lake,3,27,55,76,55)});
const fade=(k,place)=>({g,t,pic})=>{
 if(place)pic(place,72,62,54);
 g.globalAlpha*=1-.78*t;pic(k,place?33:50,47,place?60:82)
};
function pool({e,l,z}){
 e(50,79,47,16,lake);l(water,4,14,82,26,84);l(water,4,56,88,77,85);z(water,3,'M20 75q8 -6 13 0t13 0')
}
export function correctC(s,scenes){
 const v=s.word;if(!v||v<'hide'||v>='remind')return;
 const o=(s.obj||'').toLowerCase(),b=(s.subj||'').toLowerCase(),loc=(s.place||'').toLowerCase(),all=(s.signature||'').toLowerCase(),m=s.type.move;
 const node=(slot,key)=>{s.art={...s.art,[slot]:key}};
 const obj=k=>node('obj',k),sub=k=>node('subj',k),place=k=>node('place',k);
 const event=fn=>{s.type={...s.type,scene:tile(fn)}};
 if(v==='hit'&&o.includes('tennis ball')){
  obj(tennis);event(({pic,t,q,l})=>{pic('🎾',22,62,43,-.5+t);l(ink,3,54,53,54,87);for(let y of [56,64,72,80])l(water,2,55,y,68,y+2);pic(tennis,26+62*t,53-35*q,22)})
 }
 if(v==='hitch'&&o.includes('trailer')){obj(tail);event(({pic,t})=>{pic(tail,18+13*t,53,42);pic('🚗',72,52,52)})}
 if(v==='hold'){
  if(o.includes('ladder'))event(({pic,w})=>{pic('🪜',52,49,94,.05*w);pic('✋',33,57,33)});
  if(o==='a bow'&&b.includes('musician')){obj(bow);event(({pic,w})=>{pic('🎻',45,49,80);pic(bow,50+w*9,49+9*w,64,1.57)})}
  if(o.includes('gate')&&b.includes('bar')){
   const gate=tile(({l,t})=>{for(let x of [10,91])l(wood,7,x,15,x,88);const step=10-7*t;for(let j=0;j<8;j++)l(wood,5,12+j*step,25,12+j*step,78);for(let y of [33,65])l(sand,4,12,y,12+7*step,y);l(ink,6,10,81,15+5*step,68)});
   sub(blade);obj(gate);event(({pic})=>pic(gate))
  }
  if(b.includes('wooden frame')&&o.includes('window')){
   const frame=tile(({z})=>{z(wood,12,'M12 10H88V90H12Z');z(sand,3,'M18 15H82V85H18Z')});
   const pane=tile(({r,l})=>{r(15,15,70,70,lake);l(snow,6,24,56,59,21);l(snow,3,33,65,68,30)});
   sub(frame);obj(pane);s.layout=tile(({pic,t})=>{pic(pane,31+19*t,42+8*t,80);pic(frame,50,50,80)})
  }
  if(o.includes('imprint'))event(({pic,g,t,e})=>{e(50,59,45,33,sand);g.globalAlpha*=.8-.46*t;pic('🖐',50,55,69)});
  if(o.includes('breath'))event(({pic,t})=>{pic('🫁',47,50,75);pic('🕒',76,71,39,.2*t)});
  if(o.includes('hand')&&b.includes('girl'))event(({pic,t})=>{pic('🖐',30+9*t,61,49);pic('🖐',72-9*t,36,62,pi)});
  if(b.includes('clip'))event(({pic,t})=>{pic('📑',47,55,80);pic('📎',29+15*t,18+17*t,43)});
  if(o.includes('capsules'))event(({r,pic,t})=>{r(4,35,92,48,sand,6);for(let j=0;j<10;j++)pic('💊',15+j%5*17,45+Math.floor(j/5)*19-19*(1-t),18)});
  if(b.includes('pegs'))event(({pic,l,t})=>{pic('⛺',50,52,77);for(let x of [10,90])l(ink,5,x,55+10*t,x,70+10*t)});
  if(m==='gathering'){
   const key=o.includes('election')||o.includes('poll')?'🗳':o.includes('funeral')?'🪦':o.includes('music')?'🎵':o.includes('feast')?'🍱':o.includes('meeting')?'💬':o.includes('cultural')?'🎭':o.includes('ceremony')?'🎓':'📢';
   event(({pic,t})=>{pic(key,50,32,53);pic('👥',19+12*t,72,45);pic('👥',81-12*t,72,45)})
  }
 }
 if(v==='hunt'&&o.includes('egg')){
  obj(beside('🥚','🥚'));event(({pic,t})=>{pic('🌿',54+14*t,66,62);pic('🥚',35,73-20*t,37);pic('🥚',62,71-26*t,49);pic('🔍',22+39*t,37,56)})
 }
 if(v==='invest'&&loc.includes('shop')){obj(beside('🪙','🏪'));event(({pic,t})=>{pic('🏪',69,56,60);pic('🪙',18+38*t,42,38)})}
 if(v==='invite'&&loc){
  const key=/supper|dinner/.test(loc)?'🍽':/wedding/.test(loc)?'💒':/concert/.test(loc)?'🎵':null;
  if(key)event(({pic,t})=>{pic(key,53,30,55);pic('✉',24+52*t,67,50)})
 }
 if(v==='jump'&&/pond|water/.test(loc)&&(b.includes('dolphin')||b.includes('frog'))){
  const fish=b.includes('dolphin');place(tile(pool));event(p=>{pool(p);p.pic(fish?'🐬':'🐸',19+60*p.t,65-40*p.q,47,fish?p.t-.6:0)})
 }
 if(v==='keep'&&o.includes('blanket')){
  obj(blanket);event(({r,pic,t})=>{r(10,57,80,32,wood,5);pic(blanket,50,26+35*t,57);r(9,66,82,22,sand,3);r(44,65,12,14,gold,2)})
 }
 if(v==='keep'&&loc.includes('loft'))event(({pic,f,l})=>{f(sand,3,72,50,14,97,72);pic('📚',48,56,42);l(wood,6,7,73,93,73);pic('🛏',50,86,33)});
 if(v==='lace'&&o.includes('shoe')||v==='make'&&o.includes('knot')){
  const shoe=v==='lace';event(({pic,z,t})=>{
   if(shoe)pic('👟',49,61,96);
   const d=22*(1-t);z(wood,5,'M'+(8+d)+' 55Q22 22 44 40T89 48');
   z(orange,5,'M'+(87-d)+' 53Q72 23 48 40C27 48 21 8 43 31S79 4 57 19Q53 23 43 47')
  })
 }
 if(v==='land'){
  const dust=b.includes('dust'),k=dust?tile(({e})=>{for(let j=0;j<7;j++)e(32+j*13%38,33+j*27%39,6,5,'#8b8071')}):b.includes('dancer')?'💃':null;
  if(k){if(dust)sub(k);event(({pic,l,t})=>{l(dust?ink:wood,7,9,86,91,86);pic(k,35+14*t,28+28*t,58)})}
 }
 if(v==='launch'&&/website|campaign/.test(o))event(({pic,t})=>{pic(o.includes('website')?'💻':'📢',47,59,76);pic('🚀',34+44*t,47-29*t,38)});
 if(v==='lean'&&b.includes('tree'))event(({pic,t})=>{pic('🛣',78,73,46);pic('🌳',32+13*t,46,79,.43*t)});
 if(v==='learn'){
  if(o.includes('animal cells'))obj(tile(({e})=>{for(let [x,y] of [[33,33],[73,40],[46,72]]){e(x,y,22,21,water);e(x,y,18,17,lake);e(x-4,y,7,7,'#764c77')}}));
  if(o.includes('cook rice'))obj('🍚');
 }
 if(v==='leave'&&o.includes('spade')){obj(shovel);event(({pic,t})=>{pic('🚪',71,55,71);pic(shovel,25,40+27*t,48)})}
 if(m==='lose'||m==='miss'&&/classes|lesson|movie/.test(o)){
  const key=s.art?.obj||(/notebook/.test(o)?'📒':/mobile/.test(o)?'📱':/bag/.test(o)?'🎒':/book/.test(o)?'📗':/wallet/.test(o)?'👛':/keys?/.test(o)?'🔑':/class/.test(o)?'🏫':/lesson/.test(o)?'🏊':/movie/.test(o)?'🎬':'');
  if(key)event(fade(key,loc.includes('train')?'🚆':loc.includes('home')?'🏡':loc.includes('school')?'🏫':null))
 }
 if(v==='lend'&&o.includes('blue coat')){obj(coat);event(({pic,t})=>pic(coat,27+45*t,47,58))}
 if(v==='linger'&&b.includes('bread')){
  place(beside('🍞','🍳'));event(({z,pic,w})=>{pic('🍞',50,69,62);for(let x of [29,47,65])z(wood,3,'M'+x+' 39q11 -6 0 -14t'+w*4+' -16')})
 }
 if(v==='live'&&all.includes('two cats'))event(({pic,w})=>{pic('🏠',50,42,77);pic('🐈',31,73,47,.12*w);pic('🐈',70,73,47,-.12*w)});
 if(v==='love'&&o.includes('blanket'))obj(blanket);
 if(v==='make'){
  if(m==='cook'&&/cake|bread|cookie/.test(o))event(oven(o.includes('cookie')?'🍪':o.includes('bread')?'🍞':'🍰'));
  if(o.includes('effort')&&o.includes('train'))event(({pic,t})=>{pic('🚆',71+8*t,52,51);pic('🏃',19+22*t,60,45)});
  if(b.includes('tree')&&o.includes('shadow')){
   const shadow=tile(({e,t})=>e(49,60,21+23*t,11,ink));obj(shadow);
   s.layout=tile(({pic,t,e})=>{e(51,83,46,11,'#b6d47f');e(31+16*t,83,13+23*t,6,'#33496399');pic('🌳',31,54,67);pic('☀',31-13*t,12+19*t,26)})
  }
  if(b.includes('mole')){
   const mole=tile(({e,r})=>{e(49,57,28,40,coal);e(49,49,20,13,sand);for(let x of [32,66]){e(x,36,4,4,ink);e(x,35,1,1,snow)}e(50,42,8,5,'#e78576');r(9,73,83,20,wood,12);for(let x of [25,75])e(x,72,14,9,sand)});
   sub(mole);event(({pic,e,t})=>{pic(mole,50,56-27*t,59);e(50,80,46,8+14*t,wood)})
  }
  if(o.includes('circuits')&&b.includes('cyclists'))event(({pic,e,t})=>{e(50,51,29,19,lake);pic('🚲',50+34*Math.cos(6*pi*t),49+28*Math.sin(6*pi*t),35)});
  if(o.includes('sweater')||o.includes('jumper'))obj(tile(({a,z,l})=>{a('#e36b35','M31 13L11 24L4 68L19 76L27 45L27 91H73V45L82 76L96 68L89 24L69 13Q48 29 31 13');z(snow,5,'M29 44L40 54L50 44L60 54L71 44');l(wood,6,28,85,71,85)}));
  if(m==='cause'&&o&&s.key==='m'&&scenes?.caus){
   const result=scenes.caus.signature.toLowerCase();
   const k=/feel (happy|better|confident)|smile/.test(result)?'😊':/laugh/.test(result)?'😄':/uncomfortable/.test(result)?'😣':/gag/.test(result)?'🤢':/put on a jacket/.test(result)?'🧥':/miss the movie/.test(result)?'🎬':/stay inside/.test(result)?'🏠':/hurry/.test(result)?'🏃':/speak up/.test(result)?'🗣':/shine/.test(result)?'✨':null;
   if(k)event(({pic,t,l,f})=>{l(water,5,9,53,43,53);f(water,38,42,52,53,38,64);pic(k,73,49,24+30*t)})
  }
 }
 if(v==='measure'&&o.includes('depths')){
  obj('🕳');event(({e,r,t,l})=>{e(50,79,40,12,wood);e(50,77,34,10,coal);r(39,11+19*t,21,55,gold,4);for(let y=20;y<66;y+=8)l(ink,2,40,y+19*t,48,y+19*t)})
 }
 if(v==='mix'&&(/milk/.test(all)||/wood ash/.test(o))){
  const ash=o.includes('wood ash');
  event(({pic,t,e,a,w,l})=>{
   if(ash){e(50,72,45,17,wood);for(let j=0;j<11;j++)e(22+j*13%56,65+j*9%14,5,3,'#90847c')}
   else{pic(o.includes('egg')?'🥚':sugar,19,26,34);pic('🥛',82,24,36);a(water,'M7 54Q50 45 93 54Q85 90 50 90Q15 90 7 54');e(50,54,41,8,snow);e(42+17*w,55,11,4,sand)}
   l(wood,6,43-13*w,15,48+23*w,ash?74:57);e(48+23*w,ash?74:56,9,4,orange)
  })
 }
 if(v==='move'&&o.endsWith('body'))event(({pic,q,w})=>pic('🏃',34+18*q,48-6*q,82,.12*w));
 if(v==='need'&&o.includes('brush')&&loc.includes('hair'))obj(tile(({r,l})=>{r(4,42,84,13,wood,6);r(40,25,56,44,orange,15);for(let x=46;x<90;x+=9)l(coal,5,x,34,x,65)}));
 if(v==='need'&&b.includes('broken window'))sub(tile(({pic,l})=>{pic('🪟',50,51,92);l(ink,4,58,17,67,34,58,45,79,63,70,77);l(ink,3,58,45,71,43,78,33)}));
 if(v==='omit'&&o.includes('detail'))event(({pic,r,t})=>{pic('📑');r(26,44,48*t,11,snow);r(31,62,43*t,11,snow)});
 if(v==='own'&&o.includes('house'))event(({pic,t})=>{pic('🏡',55,41,76);pic('🔑',21+24*t,72,44)});
 if(v==='owe'&&o.includes('dollar'))event(({pic,t})=>{pic('💵',48,35,62);pic('🫴',56,63,72)});
 if(v==='order'){
  if(o.includes('cement'))obj(tile(({a,r})=>{a('#ab8974','M23 12H77L73 27Q89 48 81 89H19Q11 48 27 27Z');r(23,34,54,35,'#afb9c4',5);r(26,49,46,7,ink,2)}));
  if(o.includes('fillet'))obj(tile(({e,a,l})=>{e(50,53,45,37,'#bbd6dd');e(50,53,38,30,snow);a('#ec885c','M15 63Q50 16 81 39Q78 74 15 63');for(let x of [42,53,64])l(sand,3,x,42,x+4,58)}))
 }
 if(v==='overload'&&o.includes('cart'))event(({pic,t})=>{pic('🛒',53,64,70,.22*t);for(let j=0;j<3;j++)pic('📦',j===2?56:45+22*j,j===2?10+19*t:49,29,.33*t)});
 if(v==='paint'){
  if(o.includes('spiral'))obj(tile(({z})=>z(orange,8,'M50 50C48 33 75 42 64 60C44 90 5 48 36 26C88 -12 116 93 35 92')));
  if(o.includes('heaven'))obj(tile(clouds));
  if(o.includes('patterns')&&loc.includes('cups'))obj(tile(({pic,e})=>{pic('☕',46,54,95);for(let j=0;j<3;j++)e(22+17*j,64,6,6,j%2?gold:red)}));
  if(/gates?|nails?|bike|bicycle/.test(o)){
   const nails=o.includes('nail'),gate=o.includes('gate'),color=gate?fern:nails?'#ff9bb3':all.includes('purple')?'#8552b7':red;
   const paint=({g,pic,l,r,e,t},part)=>{
    if(nails){
     r(24,40,50,44,sand,17);l(sand,15,29,60,10,43);
     for(let j=0;j<4;j++){const x=30+13*j,y=15+Math.abs(j-1)*6;l(sand,12,x,57,x,y);e(x,y,5,7,j<part*4?color:snow)}
    }else if(gate){
     for(let j=0;j<7;j++)r(9+12*j,25+Math.abs(3-j)*3,10,58,j<part*7?color:wood,3);
     l(wood,4,10,51,90,51);l(wood,4,10,72,90,72)
    }else{
     pic('🚲',50,56,88);g.save();g.beginPath();g.rect(8,20,85*part,58);g.clip();
     l(color,6,25,69,40,46,65,46,48,70,25,69);l(color,5,48,69,35,37);g.restore()
    }
   };
   obj(tile(p=>paint(p,1)));event(p=>{paint(p,p.t);p.pic('🖌',18+67*p.t,(nails?15:35)+9*p.w,42)})
  }
 }
 if(v==='park'&&o.includes('scooter')){
  obj('🛴');event(({pic,l,t})=>{l(ink,5,74,83,74,43,92,43,92,83);pic('🛴',25+30*t,59,65);l(water,4,6,85,96,85)})
 }
 if(v==='peck'&&o.includes('seeds')){obj(seeds);event(({pic,w})=>{pic(seeds,75,69,49);pic('🐔',39,49,62,.45+.42*w)})}
 if(v==='place'&&loc.includes('hip'))event(({r,e,t,l,pic})=>{r(29,7,49,46,red,15);r(29,50,50,40,ink,7);l(sand,9,75,22,88,40,87-15*t,55);pic('✋',87-15*t,55,32,-1.8)});
 if(v==='play'&&o.includes('three matches'))event(({pic,t})=>{for(let j=0;j<3;j++)pic('🏟',19+31*j,t*3>=j?47:66,34)});
 if(v==='plow'&&all.includes('horse'))event(({pic,l,t})=>{for(let y of [74,82,90])l(wood,5,7,y,21+54*t,y);pic('🐎',32+39*t,48,61)});
 if(v==='plunge'&&loc.includes('pool')&&b.includes('swimmers')){
  s.emerge=tile(p=>{const {g,t,q,e,r,l}=p;
   r(3,46,32,4,water);l(ink,3,8,50,8,78);pool(p);
   for(let i=0;i<2;i++){
    const u=clamp(1.16*t-i*.13),x=26+u*50-i*19;
    const pose=rig.motion({move:'stretch'},u);
    g.save();
    g.translate(x,29+u*51-27*Math.sin(pi*u));g.rotate(2.04*u);g.scale(.109,.109);g.translate(0,144);
    for(const layer of ['back','front'])rig.person(g,s.cast[i]||['he','she'][i],pose,layer);
    g.restore();
    if(u>.79){
     e(x,82,19,9,'#8dd6eacc');
     for(const j of [-1,1]){l(snow,2,x,80,x+11*j,73-9*q);e(x+15*j,70-q*13,2,3,water)}
    }
   }
  })
 }
 if(v==='pop'&&o.includes('grape')){obj(bean);event(({pic,t})=>{pic('👄',71,50,54);pic(bean,22+46*t,50,26-11*t)})}
 if(v==='pour'&&loc.includes('mold'))event(({pic,f,e,t})=>{e(52,77,40,18,ink);e(52,76,35,14,sand);f(orange,34,39,43,40,53,75,47,75);e(50,76,6+24*t,3+9*t,orange);pic('🥣',29,25,54,.47)});
 if(v==='practice'&&o){
  const k=o.includes('piano')?'🎹':o.includes('soccer')?'⚽':o.includes('basketball')?'🏀':/conversation|communication/.test(o)?'💬':/grammar|superlative/.test(o)?'🔤':o.includes('movements')?'💃':'';
  if(k)event(({pic,z,f,t,q})=>{z(water,5,'M80 29A37 37 0 1 0 87 50');f(water,63,31,90,38,83,12);pic(k,50,53,43+12*q,.12*q)})
 }
 if(v==='prepare'&&o.includes('healthy snacks'))obj(beside('🍎','🍌'));
 if(v==='pull'&&o.includes('carriage')){obj(cart);s.layout=tile(({pic,t,l})=>{l(wood,4,30+18*t,53,63+18*t,61);pic('🐎',51+19*t,50,59);pic(cart,19+18*t,59,40)})}
 if(v==='puncture'&&b.includes('nail')){sub(blade);event(({pic,t,l})=>{pic('🛞',60,60,72);l(ink,5,12+t*17,12+t*17,24+t*17,24+t*17);l(ink,6,7+t*17,17+t*17,17+t*17,7+t*17)})}
 if(v==='push'&&/table|cart/.test(o))event(({pic,t,l})=>{
  const ramp=loc.includes('ramp');const x=47+26*t,y=58-(ramp?24*t:0);
  if(ramp)l(wood,6,3,94,96,48);pic('🖐',x-32,y,38,1.3);
  if(o.includes('cart'))pic('🛒',x,y,52);else{l(wood,6,x-20,y,x-20,y+26);l(wood,6,x+20,y,x+20,y+26);l(sand,9,x-25,y,x+25,y)}
 });
 if(v==='put'){
  if(o.includes('bait')){obj(noodle);event(({pic,t})=>{pic('🪝',55,50,88);pic(noodle,23+15*t,19+40*t,43)})}
  if(o.includes('a red cherry')){obj(cherry);event(({pic,t})=>{pic('🍰',50,67,71);pic(cherry,33+11*t,12+32*t,27)})}
  if(o.includes('coin')&&loc.includes('slot')){place(jaw);event(({pic,t})=>{pic(jaw,51,59,84);pic('🪙',50,19+38*t,39-16*t)})}
  if(o.includes('shelves')&&s.art?.obj)event(({pic,t})=>{pic(s.art.obj,50,70-26*t,76);pic('🪛',70,85-26*t,39)});
  if(o.includes('jacket')&&m==='wear')event(({pic,t})=>{pic('🧥',50,61-27*t,79);pic('⬇',51,10+33*t,32)});
  if(o.includes('sugar')){
   obj(sugar);event(({pic,t})=>{pic('☕',71,64,52);pic(sugar,25,25+36*t,49)})
  }
 }
 if(v==='rain'&&b==='it'&&!o){
  const night=all.includes('night'),heavy=all.includes('heavily');
  sub('☁');s.emerge=tile(({pic,r,t,w,e,l})=>{
   r(5,6,90,86,night?'#293d64':'#d4eaf0',16);
   if(night)pic('🌙',78,21,27);
   e(50,85,39,9,night?'#376078':'#97c897');
   pic('🏠',33,72,39);pic('🌳',71,71,32);
   pic('☁',29+w*3,27,48);pic('☁',51-w*4,22,54);pic('☁',73+w*3,30,36);
   for(let j=0;j<(heavy?27:13);j++){
    const u=(j*.43+t*2)%1,x=19+(j*23)%74-7*u,y=31+48*u;
    l(night?'#aedfee':'#3f88b4',1.7,x,y,x-1,y+5)
   }
  })
 }
 if(v==='raise'&&o.includes('baton')){obj(blade);event(rising(blade))}
 if(v==='rattle'&&b.includes('dishes')){
  const cup=tile(({r,t,e,l})=>{r(8,9,84,82,wood,5);r(14,15,72,69,coal);for(const y of [47,82]){for(let j=0;j<3;j++)e(47+3*Math.sin(29*t+j),y-6-8*j,26,5,snow);l(sand,5,13,y,86,y)}});
  place(cup);event(({pic})=>pic(cup))
 }
 if(v==='reach'){
  if(o.includes('shelf'))event(({pic,l,t})=>{for(let x of [24,81])l(wood,6,x,17,x,88);for(let y of [20,47,73])l(sand,6,24,y,81,y);pic('✋',24+24*t,72-51*t,45)});
  if(/mountain|hill/.test(o))event(({pic,t})=>{pic(o.includes('hill')?'⛰':'🏔',50,57,88);pic('🚩',19+37*t,65-47*t,31)});
  if(o.includes('goal'))event(({pic,t})=>{pic('🎯',67,52,66);pic('🏃',22+29*t,59,51)});
  if(o.includes('hotel'))event(({pic,t})=>{pic('🏨',64,53,71);pic('🚶',15+29*t,62,46)})
 }
 if(v==='reduce'&&o.includes('sugar')){obj(sugar);event(({pic,t})=>pic(sugar,50,50+19*t,91-47*t))}
 if(v==='regret')event(({pic,t})=>pic('😢',50,40+14*t,58+24*t,.13*t));
}
