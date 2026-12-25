import {rig} from './rig.js';
import {labParts} from './meaning.js';

// One image lookup for the word list, property previews and finished scene.
 const shapes=new Set(['box','flower','apple','book','ball']);
 const symbols=[[/\b(stone|pebble)\b/,'🪨'],[/\bcan\b/,'🥫'],
  [/sunny|sunshine|\bsun\b/,'☀️'],[/rain|storm/,'🌧️'],[/snow|winter/,'❄️'],[/cloud/,'☁️'],[/wind/,'💨'],[/fire|hot/,'🔥'],[/light|bright|idea/,'💡'],[/happy|smile|glad|happy/,'😊'],[/sad|upset|cry/,'😢'],[/angry/,'😠'],[/tired|sleep/,'😴'],[/cold/,'🧊'],[/sick/,'🤒'],[/heart|kind|love/,'❤️'],
  [/\bcat(s)?\b/,'🐈'],[/dog|puppy/,'🐕'],[/horse/,'🐎'],[/chick/,'🐤'],[/bird/,'🐦'],[/fish/,'🐟'],[/rabbit/,'🐇'],[/butterfly/,'🦋'],[/lion/,'🦁'],[/cow/,'🐄'],[/duck/,'🦆'],[/bear/,'🐻'],[/rabbit/,'🐰'],[/elephant/,'🐘'],[/frog/,'🐸'],[/tiger/,'🐅'],
  [/guitar/,'🎸'],[/piano/,'🎹'],[/drum/,'🥁'],[/song|music|sound/,'🎵'],[/violin/,'🎻'],[/pic(ture)?|photo|painting/,'🖼️'],[/camera/,'📷'],[/film|movie/,'🎬'],[/news|paper/,'📰'],[/notebook|diary/,'📓'],[/letter|mail/,'✉️'],[/pencil/,'✏️'],[/\bpen/,'🖊️'],[/scissors/,'✂️'],[/gift|present/,'🎁'],[/ticket/,'🎫'],[/key/,'🔑'],[/clock|minute|hour|time/,'🕓'],[/watch/,'⌚'],[/month|day|year|week/,'📆'],[/telephone|phone/,'📱'],[/computer/,'💻'],[/money|dollar/,'💵'],[/coin/,'🪙'],[/bag/,'🎒'],[/umbrella/,'☂️'],[/hat/,'👒'],[/dress|shirt/,'👕'],[/shoe/,'👟'],[/bed/,'🛏️'],[/table|chair/,'🪑'],[/lamp/,'💡'],[/window/,'🪟'],[/door/,'🚪'],
  [/cake/,'🍰'],[/orange/,'🍊'],[/banana/,'🍌'],[/bread/,'🍞'],[/cookie/,'🍪'],[/sandwich/,'🥪'],[/rice/,'🍚'],[/food|meal|lunch|dinner/,'🍽️'],[/pizza/,'🍕'],[/milk/,'🥛'],[/bottle/,'🍼'],[/tea/,'🍵'],[/coffee|cup/,'☕'],[/soup/,'🍲'],[/water|rain/,'💧'],[/tree|park|forest/,'🌳'],[/garden|leaf|leaves/,'🌿'],[/grass|plant/,'🌱'],[/star/,'⭐'],[/moon/,'🌙'],[/world|earth/,'🌎'],[/river|ocean|sea|wave/,'🌊'],[/mountain/,'⛰️'],[/beach/,'🏖️'],[/road|street/,'🛣️'],[/city|town/,'🏙️'],[/house|home/,'🏠'],[/school/,'🏫'],[/hospital/,'🏥'],[/store|shop/,'🏬'],[/building/,'🏢'],[/airplane|plane/,'✈️'],[/train/,'🚃'],[/\bbus\b/,'🚌'],[/\bcar/,'🚗'],[/bike|bicycle/,'🚲'],[/boat|ship/,'⛵'],[/soccer|football/,'⚽'],[/baseball/,'⚾'],[/basketball/,'🏀'],[/tennis/,'🎾'],[/game/,'🎮'],[/medal|gold/,'🏅'],[/doll|toy/,'🧸']
 ];
 const artMemo=new Map();
 function art(v,raw){
   const text=String(v||'').toLowerCase(),id=text+'|'+(raw?.id||'');
   if(artMemo.has(id))return artMemo.get(id);
   let p=labParts.prop(text);
   let s=shapes.has(p)?p:symbols.find(([rx])=>rx.test(' '+text+' '))?.[1];
   if(!s&&raw?.e&&!/^data:/.test(raw.e)&&!['📦','📍','🧑','✨','❔','▫️','🙂'].includes(raw.e))s=raw.e;
   if(artMemo.size>=320)artMemo.delete(artMemo.keys().next().value);
   artMemo.set(id,s||'');return s||'';
 }
export {shapes, art};

// A property modifies the original object. Scale and weight cues are drawn
// in a 100-unit square so that a thumbnail and the large subject line up.
const tints={red:'#ee4541',blue:'#4481e6',yellow:'#ffcd19',green:'#65ac30',
 pink:'#fa77a0',white:'#fffef4',orange:'#f58b27',purple:'#9f5fd4',gray:'#9899a3',black:'#293447',brown:'#a05832'};
const badges={
 delicious:'😋',sweet:'🍬',sour:'🍋',spicy:'🌶️',tasty:'😋',good:'👍',bad:'👎',nice:'♥',
 fresh:'💧',beautiful:'♥',pretty:'♥',cute:'♥',lovely:'♥',interesting:'🤩',boring:'🥱',fun:'🎵',
 exciting:'⭐',difficult:'❓',easy:'✓',popular:'♥',expensive:'💰',cheap:'🪙',strong:'💪',
 cold:'❄',cool:'❄',sunny:'☀',cloudy:'☁',rainy:'☂',snowy:'❄',quiet:'🤫',noisy:'🔊',
 crowded:'👥',busy:'👥',safe:'🛡️',dangerous:'⚠',dark:'🌙',bright:'☀',slow:'🐌',
 happy:'😊',sad:'😢',hungry:'🍽️',tired:'💤',friendly:'♥',kind:'♥',dirty:'🟤',
 peaceful:'🕊️',weak:'💧',important:'❗',different:'≠',useful:'🛠️',clear:'☀'
};
const cues=new Set(('big large small little tall short long high thick thin heavy light full empty open closed round soft hard new old warm hot clean shiny fast').split(' '));
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
export function hasProperty(word){
 return cues.has(word)||has(tints,word)||has(badges,word);
}
export function drawProperty(g,w,h,subject,word='',t=1,entity){
 const name=String(subject||'').toLowerCase().trim();
 const key=/^(it|this|that|these|those)$/.test(name)?'box':
   /\b(bag|backpack)s?$/.test(name)?'bag':/\b(rose|tulip|sunflower)s?$/.test(name)?'flower':
   /\bnovels?$/.test(name)?'book':/\bsky$/.test(name)?'☁️':art(name,entity);
 const tint=has(tints,word)?tints[word]:null;
 const large=/^(large|big)$/.test(word),small=/^(small|little)$/.test(word);
 const weight=word==='heavy'?1:word==='light'?-1:0,hot=word==='hot'||word==='warm';
 const open=word==='open'||word==='empty'||word==='full';
 const size=1+t*(large?(key==='bag'?.12:.26):small?-.46:weight||hot?-.14:0);
 const sw=Math.min(w,h)/100;
 const teal='#088976',rust='#ce5824',gold='#f5a20b',ink='#244271';
 const path=(d,fill,stroke,width=3)=>{
   const curve=new Path2D(d);
   if(fill){g.fillStyle=fill;g.fill(curve)}
   if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(curve)}
 };
 const disk=(x,y,r,fill,ry=r)=>{
   g.beginPath();g.ellipse(x,y,r,ry,0,0,2*Math.PI);g.fillStyle=fill;g.fill();
 };
 function text(str,x,y,fs,max=fs*1.3,c=ink){
   g.fillStyle=c;g.font='700 '+fs+'px system-ui, Noto Color Emoji, sans-serif';
   g.textAlign='center';g.textBaseline='middle';g.fillText(str,x,y,max);
 }
 function shine(x,y,r){
   g.save();g.translate(x,y);g.scale(r,r);
   path('M0 -1Q.1 -.1 1 0Q.1 .1 0 1Q-.1 .1 -1 0Q-.1 -.1 0 -1',gold,'#ffffff',.11);g.restore();
 }
 function sack(){
   path('M-10 -22Q-11 -42 0 -42Q11 -42 10 -22',null,'#753141',6);
   path('M-29 19V-8Q-29 -34 0 -34Q29 -34 29 -8V19Q29 31 17 31H-17Q-29 31 -29 19','#972e45');
   path('M-23 18V-7Q-23 -31 0 -31Q23 -31 23 -7V18Q23 29 14 29H-14Q-23 29 -23 18',tint||'#e95749');
   path('M-17 5Q-17 1 -12 1H12Q17 1 17 5V21H-17Z','#b62c3d');
   path('M-14 6H14',null,'#ffd481');path('M10 7V12',null,'#fff7c4');
 }
 function container(){
   const bag=key==='bag';
   if(bag)sack();
   else{
     path('M-30 -12L0 -24L30 -12V17L0 30L-30 17Z','#cf8144');
     path('M0 1L30 -12V17L0 30Z','#f6b962');
     path('M-30 -12L0 -24L30 -12L0 1Z','#7d492c');
     path('M-30 -12L-43 -4L-11 10L0 1L11 10L43 -4L30 -12L0 1Z','#ffd783');
   }
   g.save();if(bag){g.translate(0,-9);g.scale(.75,1)}
   disk(0,-12,23,9,bag?'#632a3b':'#7d492c');
   if(word==='full'){
     for(const [x,y,r,c] of [[0,-30,11,'#ffb928'],[-13,-21,11,'#ed584a'],[12,-21,11,'#70ba54'],[0,-13,9,'#ffe085']]){
       disk(x,y,r,c);disk(x-r*.3,y-r*.35,2.5,'#ffffffaa');
     }
   }else if(word==='empty'){
     g.setLineDash([3,4]);path('M-17 -12Q0 -21 17 -12Q0 -3 -17 -12',null,'#fff3ce',2.5);g.setLineDash([]);
   }
   g.restore();
 }
 // Show the page block edge-on, keeping the same teal cover and red ribbon.
 function thickness(){
   const d=13+t*(word==='thick'?9:-8);
   path('M-33 '+(-d)+'H33V'+d+'H-33Z','#fff7dd','#067f7a',5);
   for(let y=4-d;y<d-2;y+=4)path('M-31 '+y+'H30',null,'#dab88c',1.6);
   path('M-31 '+(-d)+'V'+d,null,'#16a39b',9);
   path('M10 0H18V'+(d+12)+'L14 '+(d+9)+'L10 '+(d+12)+'Z','#de4246');
 }
 function openBook(){
   path('M-41 -22Q-23 -30 0 -19Q23 -30 41 -22V24Q18 18 0 30Q-18 18 -41 24Z','#067f7a');
   for(const sign of [-1,1]){
     g.save();g.scale(sign,1);
     path('M0 -19Q16 -29 36 -26V17Q16 13 0 24Z','#fffef1','#d9c392',1.6);
     for(const y of [-11,-3,5]){g.save();g.translate(0,y);path('M8 0Q19 -5 29 -4',null,'#8aafb4',2.7);g.restore()}
     g.restore();
   }
 }
 g.save();g.translate(w/2,h/2);g.scale(sw,sw);g.lineJoin='round';g.lineCap='round';
 const y=weight?(weight>0?13:4)*t:hot?12*t:0;
 disk(0,y+33*size+(weight<0?9*t:0),28*size,'#76442123',4*size);
 g.save();g.translate(0,y);g.scale(size,size);
 if(word==='soft')g.scale(1+t*.16,1-t*.26);
 if(key!=='book'&&(word==='thick'||word==='thin'))g.scale(1,1+(word==='thick'?.25:-.65)*t);
 if(word==='tall'||word==='high')g.scale(.85,1+t*.27);
 if(word==='short')g.scale(1,1-.37*t);
 if(word==='long')g.scale(1+t*.29,.8);
 if((key==='box'||key==='bag')&&open&&t>.12)container();
 else if(key==='book'&&(word==='thick'||word==='thin'))thickness();
 else if(key==='book'&&word==='open'&&t>.12)openBook();
 else if(key==='bag')sack();
 else if(shapes.has(key)){
   if(key==='flower'){
     g.translate(-3,16);
     if(word==='white')disk(4,-34,20,'#c8d4d0');
   }
   if(key==='apple')g.translate(0,6);
   rig.symbol(g,key,key==='flower'?39:key==='apple'?54:65,tint);
 }else if(key)text(key,0,1,52,66);
 else text(name,0,0,21,73);
 g.restore();
 g.globalAlpha*=t;
 if(tint){
   disk(31,-28,14,'#fffef9');disk(31,-28,11,tint);disk(28,-32,3,'#ffffff9e');
 }else if(weight){
   const tone=weight>0?rust:teal;
   g.save();g.translate(0,weight>0?-30:-32);g.scale(1,weight);
   path('M0 -12V10M-9 2L0 11L9 2',null,tone,6);g.restore();
   if(weight>0)path('M-34 40H34',null,tone,4);
   else path('M-32 21Q-24 26 -16 21M16 24Q24 28 32 24',null,teal);
 }else if(large||small){
   for(const sign of [-1,1]){
     g.save();g.scale(sign,1);g.translate(large?38:32,-31);if(small)g.rotate(Math.PI);
     path('M-6 6L6 -6H-4M6 -6V4',null,large?rust:teal,4);g.restore();
   }
 }else if(word==='round'){
   g.beginPath();g.arc(0,0,39,-Math.PI*.5,(1.99*t-.5)*Math.PI);g.strokeStyle=teal;g.lineWidth=4;g.stroke();
 }else if(word==='soft')path('M0 -44V-29M-6 -35L0 -29L6 -35M0 44V29M-6 35L0 29L6 35',null,teal,4);
 else if(word==='hard')path('M27 -21L37 -30M14 -26L17 -42M31 -10L45 -13',null,rust,4);
 else if(word==='closed'){
   if(key==='box'||key==='book'||key==='bag'){
     path('M-10 0V-7C-10 -22 10 -22 10 -7V0',null,ink,5);
     path('M-16 -2H16V18H-16Z','#ffd053',ink,2);disk(0,7,4,ink);
   }else text('🔒',26,-28,25);
 }else if(word==='new'||word==='clean'||word==='shiny'){
   shine(-28,-23,13);shine(26,-33,11);shine(38,-18,6);
 }else if(word==='old'){
   path('M-24 -8L-14 -4L-19 3L-10 7M5 21L10 11L18 16L25 11',null,'#693a2f',3.5);
   disk(15,-5,5,'#5b302d66');disk(20,2,3,'#5b302d66');
 }else if(hot){
   for(const x of [-13,0,13]){
     g.save();g.translate(x,-32);path('M0 10C-11 2 6 -2 0 -11',null,word==='hot'?rust:gold,4);g.restore();
   }
 }else if(word==='fast')path('M-47 -7H-28M-41 4H-25M-46 14H-34',null,teal,4);
 else if((word==='open'||word==='empty'||word==='full')&&key!=='bag'&&key!=='box'&&key!=='book'){
   path('M-39 -42H-16V-13H-39Z','#fffef4',teal,2);
   if(word==='full')path('M-36 -38H-19V-16H-36Z',teal);
   if(word==='open')path('M-38 -41L-19 -48',null,teal);
 }else if(has(badges,word)){
   const cue=badges[word];
   disk(29,-27,18,'#ffffffea');text(cue,29,-26,25,32,cue==='♥'?'#d63f55':cue==='❄'?'#177bcf':teal);
 }
 g.restore();
}
