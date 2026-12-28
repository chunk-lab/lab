// Short word-specific situations. Match the live words so changing a noun
// or attachment also changes what is depicted, including in custom drills.
import {pens,sketch} from './paper.js';
const sky='#71b6dc',sun='#f7b437',ice='#d7eff7',leaf='#87b75e',teal='#388d83',wood='#ca8450',ink='#404c6d',red='#d75648',snow='#fffdf2';
const panel=fn=>(g,x,y,d,t=1)=>{
 g.save();
 try{
  g.translate(x-d/2,y-d/2);g.scale(d/100,d/100);g.lineCap=g.lineJoin='round';
  const pic=(k,x=50,y=50,d=82,a=0)=>{
   if(d<1)return;
   if(!a)return sketch(g,k,x,y,d,t);
   g.save();g.translate(x,y);g.rotate(a);sketch(g,k,0,0,d,t);g.restore();
  };
  fn({...pens(g),pic,t,b:Math.sin(Math.PI*t),q:Math.sin(Math.PI*2*t)});
 }finally{g.restore()}
};
const blend=(a,z)=>panel(({pic,t})=>{pic(a,39+11*t,47,90*(1-t));pic(z,61-11*t,50,t*89)});
const pair=(a,z)=>panel(({pic,b})=>{pic(a,27,59,55);pic(z,73,47-b*5,53)});
const pulse=k=>panel(({pic,b})=>pic(k,50,50-b*5,81+15*b));
const sunset=panel(({pic,rect,line,t})=>{
 rect(4,12,92,75,'#f9d098',10);pic('☀',55,43+15*t,53);rect(4,57,92,30,'#739fb7',6);
 for(let i=0;i<4;i++)line('#ffe398',4,33+i*4,58+7*i,77-i*5,58+7*i);
});
const cover=[
 [/forest/,'⛰','🌳'],[/eruption|volcanic/,'🌾','🪨'],[/frost/,'🌿','❄'],[/clothes/,'🪑','👕'],[/mountain/,'⛰','☁'],
 [/pile of books/,'🪑','📚'],[/roof/,'🏠','❄'],[/the sun/,'☀','☁']
];
export function correctB(s,scenes){
 const v=s.word;
 if(!v||s.state||v==='have'||v<'calculate'||v>='hide')return;
 const w=s.signature.toLowerCase(),has=re=>re.test(w);
 const slot=(key,val)=>{s.art={...s.art,[key]:val};if(key==='subj')s.rig=false};
 const sub=a=>slot('subj',a),obj=a=>slot('obj',a),at=a=>slot('place',a);
 const act=scene=>{s.type={...s.type,scene};s.layout=null};
 const draw=fn=>act(panel(fn));
 switch(v){
 case 'capture':if(has(/sunset/))obj(sunset);break;
 case 'carry':
  if(has(/nut up the tree/))s.layout=panel(({pic,t})=>{pic('🌳',62,48,97);pic('🐿',32,78-t*44,49);pic('🌰',16,78-t*44,15)});
  if(has(/drinks on a .*tray/))obj(panel(({pic,line,b})=>{pic('🥤',35,41,49);pic('🍵',71,49,38);line(wood,9,8,67,92,67);pic('🫴',54,78+b,37)}));
  break;
 case 'cause':
  if(has(/destruction.*trees/))obj(panel(({pic,t})=>{pic('🌳',34,51+t*11,69,-t*1.21);pic('🌳',71,53+t*20,56,t*1.37)}));
  if(has(/displacement.*families/))obj(panel(({pic,t})=>{pic('🏘',29,26,49);pic('🌊',36,62,63);pic('👪',38+35*t,62,59)}));
  if(has(/clash.*schedules/))sub(panel(({pic,t})=>{pic('📅',22+t*15,53,61);pic('📅',78-15*t,47,60);pic('💥',50,47,t*52)}));
  if(has(/distortion.*music/))obj(panel(({pic,line,q})=>{pic('🎵',29,27,51,-.3);for(let i=0;i<9;i++)line(red,5,10+10*i,65,10+10*i,65+(i%2?1:-1)*(9+q*6+i))}));
  break;
 case 'celebrate':if(has(/harvest/))obj(pair('🌾','🌽'));break;
 case 'change':
  if(has(/my mood/)){obj('😊');act(blend('😔','😊'))}
  if(has(/colour.*flower/)){
   const bloom=panel(({pic,t})=>{pic('🌼');pic('🌸',50,38,t*61)});
   sub(bloom);act(bloom);at('☀');
  }
  break;
 case 'chase':if(has(/playground/))at('🛝');break;
 case 'check':
  if(has(/jacks/))obj(panel(({pic,line,t})=>{pic('🚗',48,37-9*t,67);for(const x of [26,72]){
    line(ink,5,x-17,80,x,60-t*9,x+17,80,x-17,80);line(red,5,x-9,57-t*9,x+9,57-t*9);
  }}));
  if(has(/hair/))obj('💇');
  break;
 case 'choke':draw(({pic,b})=>{pic('😣',46,43,68);pic('✋',54+b*5,75,39);pic('💦',81,26,32)});break;
 case 'choose':
  if(has(/minority/))sub(panel(({pic,oval})=>{for(let i=0;i<6;i++){
   const x=19+i%3*30,y=31+(i>2?37:0);if(i===4)oval(x,y,20,21,sun);pic(i===4?'🙋':'🧑',x,y,32);
  }}));
  if(has(/for lunch/))obj(pair('🥪','🍱'));
  if(has(/three passages/))obj(panel(({pic,line})=>{pic('📖');for(const n of [37,46,56])line(red,4,17,n,42,n)}));
  break;
 case 'classify':if(has(/animals/))obj(pair('🐎','🐇'));break;
 case 'clean':
  if(has(/cat.*face/))s.layout=panel(({pic,oval,q,b})=>{pic('🐱',47,43,84);oval(63,72-12*b,10,10,'#ed9e56');oval(62+q*3,56,4,5+6*b,'#e47583');pic('✨',83,47,24+b*9)});
  if(has(/vents/))obj(panel(({rect,line})=>{rect(4,19,92,62,ink,8);for(let j=0;j<5;j++)line(ice,5,12,30+j*10,88,30+j*10)}));
  if(has(/grease/))obj(panel(({pic,oval,t})=>{pic('🍳');for(let i=0;i<6;i++)oval(36+16*Math.sin(i),57+16*Math.cos(i),7-6*t,5-4*t,'#b1782d')}));
  break;
 case 'click':if(has(/blue tab/))obj(panel(({rect,pic,b})=>{rect(5,21,90,63,ink,8);rect(9,34,82,46,snow,4);rect(11,17,45,23,sky,6);pic('👆',42,46+b*5,44)}));break;
 case 'climb':if(has(/ape/))sub('🦧');break;
 case 'clog':if(has(/printer/))draw(({pic,b,t})=>{pic('🖨',50,59,76);pic('📄',50,21+b*8,39,.35*b);pic('⚠',78,65,42*t)});break;
 case 'collapse':if(has(/bridge/))draw(({pic,rect,line,t})=>{pic('🌊',52,80,50);for(const i of [-1,1])line(wood,10,49+39*i,43,49+t*10*i,43+34*t);for(const x of [10,88])rect(x-5,38,10,40,ink,2)});break;
 case 'come':
  if(has(/blood.*finger/))at(panel(({pic,t})=>{pic('👆',42,58,72);pic('🩸',56,24+12*t,17+14*t)}));
  if(has(/coming home/))draw(({pic,t})=>{pic('🏠',70,47,60);pic('🚶',17+t*41,67,43)});
  if(has(/wave.*boat/))draw(({pic,t,b})=>{pic('⛵',75,50-11*t,53,-t*.3);pic('🌊',27+t*35,62-b*5,58+t*18)});
  break;
 case 'compare':if(has(/brands of tea/))obj(pair('🍵','🫖'));break;
 case 'compete':if(has(/boxer/))draw(({pic,b})=>{pic('🥊',23+16*b,48,56,-1);pic('🥊',77-16*b,50,56,1);pic('💥',50,47,34*b)});break;
 case 'condense':draw(({pic,oval,t})=>{pic('🥛');for(let i=0;i<6;i++)oval(35+14*(i%3),27+22*(i%2)+t*i*4,2+3*t,3+5*t,sky)});break;
 case 'connect':if(has(/\bridge\b/))s.layout=panel(({pic,line,t})=>{pic('⛰',27,51,65);pic('⛰',73,49,64);line(wood,8,25,42,25+t*51,43)});break;
 case 'consume':if(has(/buildings/)){sub('🏢');obj('⚡')}break;
 case 'contain':{
  const spec=[
   [/prayers/,'📖','🙏'],[/atmosphere/,'🌎','💨'],[/ciphers/,'✉','🔢'],[/fiber/,'🧥','🧶'],[/grains/,'🌾','🌱'],[/prose/,'📖','✍'],
   [/fruit pulp/,'🥃','🍊'],[/spoiler/,'📰','🎬'],[/first aid/,'🧰','🧴'],[/drawer/,'🗄',pair('🖊','🧾')],[/small toys/,'📦',pair('🧸','⚽')]
  ].find(([re])=>has(re));
  if(spec){
   const [,v,k]=spec;sub(v);obj(k);
   draw(({pic,oval,g,t})=>{pic(v);oval(61,56,23+t*9,23+t*9,'#fffcf4e6');if(typeof k==='string')pic(k,61,56,28+t*31);else k(g,61,56,35+27*t,t)});
  }
  break;
 }
 case 'convert':if(has(/garage/)){obj(pair('🏠','🚗'));act(blend('🚗','🛠'))}break;
 case 'cook':if(has(/kitchen/))at(pair('🍳','🍲'));break;
 case 'cover':{
  const c=cover.find(([re])=>has(re));
  if(c){
   const [,base,top]=c;obj(base);
   s.layout=panel(({pic,t})=>{
    pic(base,49,53,92);for(let i=0;i<5;i++){
      const x=17+16*i,y=base==='🏠'?26+Math.abs(i-2)*6:base==='☀'?42:59-8*(i%2);
      pic(top,x,y-16+16*t+(base==='☀'?13:0),(base==='☀'?47:37)*Math.min(1,.57+t*3-i*.5));
    }
   });
  }
  if(has(/carpet|rug|mosaic/))s.layout=panel(({rect,line,t})=>{
   rect(4,14,92,72,'#d2ad83',5);for(let i=1;i<6;i++)line(wood,1,6,14+12*i,94,14+12*i);
   const w=18+63*t;
   rect(10,20,w,60,has(/mosaic/)?teal:'#984d76',4);
   for(let i=6;i<w-2;i+=9)for(let j=0;j<5;j++)rect(5+i,26+10*j,8,8,[sky,sun,red,snow][(j+i)%4],1);
   rect(6+w,17,10,65,'#cb7b68',5);
  });
  if(has(/brush/))s.layout=panel(({line,pic,oval,t})=>{oval(48,56,9,10,red);line(teal,22,12,56,12+t*69,56);pic('🖌',22+t*60,38,46)});
  break;
 }
 case 'crash':if(has(/program/))act(blend('💻','⚠'));break;
 case 'crawl':case 'creep':if(has(/baby|beetle|cat/))draw(({pic,line,t,q})=>{
   line(has(/floor/)?wood:leaf,7,6,72,94,72);
   if(has(/fence/)){for(let x=10;x<100;x+=16)line(wood,8,x,17,x,46);line(wood,5,7,28,92,28)}
   pic(has(/cat/)?'🐈':has(/beetle/)?'🪲':'👶',24+t*52,58+q*2,46,q*.15);
  });break;
 case 'create':{
  const k=has(/new game/)?'🎮':has(/design/)?'🎨':has(/study space/)?'📚':has(/gardens/)?'🌷':has(/unity/)?'🤝':has(/discord/)?'💢':'';
  if(k){obj(k);draw(({pic,t,b})=>{pic(k,50,54,35+t*56);pic('✨',70,25,36*b)})}
  break;
 }
 case 'crunch':if(has(/snow/))draw(({pic,t,b,oval})=>{oval(50,74,45,12,ice);pic('🥾',47,31+23*t,66);for(let i=0;i<4;i++)pic('❄',10+26*i,69-b*16,18)});break;
 case 'deal':if(has(/sadness/))act(blend('😢','😌'));break;
 case 'deflate':if(has(/balloon/)){sub('🎈');draw(({pic,t})=>pic('🎈',48,47+25*t,94-59*t,-t*.5))}break;
 case 'declare':if(scenes?.comp?.signature?.includes('meeting'))draw(({pic,t})=>{pic('📢',26,53,48);pic('🏁',68,42,28+t*31)});break;
 case 'deform':if(has(/shelf/))obj(panel(({line,pic,t})=>{
  for(let i=0;i<3;i++)pic('📗',20+30*i,36+18*t*(i===1),32);
  line(wood,9,7,52,50,52+18*t,93,52);
 }));break;
 case 'descend':if(has(/runway/))at(panel(({line,poly})=>{
  poly(ink,6,86,44,14,56,14,94,86);for(let i=0;i<4;i++)line(snow,4,50,27+i*16,50,32+i*16);
 }));break;
 case 'describe':
  if(has(/treatment of animals/))obj(pair('🐕','😟'));
  if(has(/lost dog/))obj(pair('🐕','❓'));
  if(has(/unexpected peril/))obj(pair('🧳','⚠'));
  if(has(/riot/))obj(pair('👥','💢'));
  break;
 case 'destroy':if(has(/houses/))act(blend('🏡','🏚'));break;
 case 'dig':if(has(/rabbit/))s.layout=panel(({pic,oval,t,q})=>{
   oval(51,76,46,10,'#e7bb83');oval(58,74,11+t*16,3+8*t,'#71432c');
   pic('🐇',37,45+14*t,57,.2+t*.41+q*.1);
   for(let i=0;i<4;i++)oval(73+i*5,68-17*Math.sin((i+t)*2),4,3,wood);
  });break;
 case 'disappear':
  if(has(/boat.*distance/)){
   at('🌊');draw(({pic,t,rect})=>{rect(3,42,94,39,sky,8);pic('⛵',27+36*t,45-5*t,64-56*t)});
  }
  if(has(/sun.*horizon/))draw(({pic,line,rect,t})=>{
   rect(5,13,90,72,'#ffc985',8);pic('☀',50,27+52*t,44);rect(5,55,90,35,sky,5);line(snow,3,36,64,58,64);
  });break;
 case 'determine':if(has(/date/))draw(({pic,oval,t})=>{pic('📅');oval(45,56,3+7*t,3+7*t,red);pic('👆',45,79-10*t,38)});break;
 case 'disperse':draw(({pic,t})=>{for(let i=0;i<4;i++)pic(i%2?'👧':'👦',50+(i%2?1:-1)*(9+22*t),50+(i>1?1:-1)*(9+22*t),36)});break;
 case 'display':case 'exhibit':{
  if(has(/territorial/)){
   sub(pair('🐕','🐈'));draw(({pic,g,t,line})=>{
    line(red,3,50,18,50,82);pic('🐕',26,50+t*6,48);g.translate(100,0);g.scale(-1,1);pic('🐈',26,50,48);
   });break;
  }
  const display=[
   [/hats/,'👒🧢👒'],[/royal/,'👗👔'],[/crowns/,'👑👑👑'],[/toys/,'🧸🚂⚽'],[/fleet/,'⛵🚢'],[/gems/,'💎💍💎'],[/inventions/,'💡📻'],
   [/primitive tools/,'🪓⛏'],[/wooden shield/,'🛡'],[/shipwreck/,'⚓🏺'],[/telegraph/,'📻'],[/paintings/,'🖼🖼']
  ].find(([re])=>has(re));
  if(display){
   const items=[...display[1]];
   draw(({pic,rect,line,t})=>{
    rect(4,17,92,64,ice,6);line(wood,8,5,78,95,78);
    items.forEach((k,i)=>pic(k,50+(i-(items.length-1)/2)*82/items.length,72-(36/items.length),88/items.length));
    line(snow,3,10+60*t,22,23+60*t,53);line(snow,2,19+60*t,22,32+60*t,53);
   });
   if(has(/hats/))obj(pair('👒','🧢'));
   if(has(/fleet/))obj(pair('🖼','🚢'));
  }
  break;
 }
 case 'distort':if(has(/mirror/))draw(({pic,g,t})=>{g.translate(50,50);g.scale(.67+.47*t,1-.48*t);pic('🙂',0,0,80)});break;
 case 'divide':if(has(/teams/))draw(({pic,t,oval})=>{for(const q of [-1,1]){const x=50+q*(11+15*t);oval(x,50,22,38,q<0?'#aadaff':'#fdc698');pic('👦',x,35,34);pic('👧',x,65,34)}});break;
 case 'dominate':if(has(/window/))obj('🪟');break;
 case 'drain':draw(({line,t,rect,pic})=>{line(ink,5,6,25,6,73,82,73,82,25);rect(9,31+38*t,70,39-38*t,sky);pic('💧',90,73+17*t,19)});break;
 case 'dribble':if(has(/tap.*bowl/))draw(({pic,oval,t,path})=>{
  pic('🚰',42,25,38);path(teal,'M14 69H86Q79 97 50 94T14 69');oval(50,69,35,5,sky);pic('💧',49,39+29*((t*3)%1),14);
 });break;
 case 'drink':case 'graze':case 'eat':{
  const a=/\b(cow|cows|cattle|monkey|cat|dog)\b/i.exec(s.subj)?.[1].toLowerCase();
  if(!a){if(has(/eat out/))draw(({pic,oval})=>{oval(51,75,44,10,leaf);pic('🧺',32,51,48);pic('🥪',65,60,41)});break}
  if(!has(/grass|banana|water|very well|graz/))break;
  const cow=/cow|cattle/.test(a),monkey=a==='monkey',dog=a==='dog';
  const eat=panel(({pic,oval,t,b,q,path})=>{
   if(cow){
    oval(50,77,48,12,'#b6d783');
    if(has(/river/))path(sky,'M3 83Q34 74 48 85T98 82V91Q66 101 42 92T3 94Z');
    if(/cattle|cows/.test(a))pic('🐄',66,28,46,.16);
    pic('🌿',70,73,30-19*t);
    pic(has(/brown/)?'🐂':'🐄',40,48+3*b,69,.18+.22*b);
   }else if(monkey){
    pic('🐒',42,51,84);pic('🍌',70-22*t,65-17*t,45-21*t,.45*q);
   }else{
    pic(dog?'🐕':'🐈',41,48+5*b,74,.09+.19*b);
    oval(72,78,21,7,wood);oval(72,74,20,6,dog?sky:sun);
    if(dog)oval(65,69+q*3,3,5,red);else pic('🐟',72,66,32-15*t);
   }
  });
  if(s.obj)s.layout=eat;else act(eat);
  break;
 }
 case 'drop':if(has(/anchor/))s.layout=panel(({pic,rect,line,t})=>{
   rect(3,49,94,42,sky,8);pic('⛵',42,32,56);line(ink,2,60,42,67,42+31*t);pic('⚓',67,46+t*30,30);
  });break;
 case 'drown':if(has(/animals/)){
  sub(pair('🐭','🐇'));draw(({pic,rect,line,t})=>{pic('🐭',50,35+t*35,42);rect(8,49,84,39,'#4589cf99',4);line(sky,5,8,49,92,49);pic('🫧',68,45-10*t,24*t)});
 }break;
 case 'dry':if(has(/blue ink/))draw(({pic,oval,line,t})=>{pic('📄');line('#3f78c4',5,32,54,69,51);oval(47,49,10-8*t,7-6*t,'#2756cd');oval(46,46,4-4*t,3-3*t,snow)});break;
 case 'earn':if(has(/rent/))obj(pair('💵','🏠'));break;
 case 'end':if(has(/village.*isolation/))s.layout=panel(({pic,line,t})=>{pic('🏘',22,42,45);pic('🏘',78,42,45);line(ink,9,19,64,19+63*t,64);line(snow,2,19,64,19+63*t,64)});break;
 case 'enjoy':{
  const k=has(/game/)?'🎮':has(/music|songs?|concert/)?'🎵':has(/garden|hills|mountain|scenery|view/)?'🏞':has(/bath/)?'🛁':has(/festival|party/)?'🎉':has(/movie/)?'🎬':has(/dinner/)?'🍲':has(/discussions|ideas|views/)?'💬':has(/holiday|vacation/)?'🏖':has(/story/)?'📖':'';
  if(k)draw(({pic,b,t})=>{pic('😄',40,54,60+b*9);pic(k,75,29,33+b*12,-.2+b*.3);pic('❤',73,71,19+t*15)});
  if(has(/summer evenings/))obj('🌇');
  break;
 }
 case 'enter':if(has(/sunlight/))draw(({pic,poly,t})=>{pic('🪟',29,39,59);poly('#ffce588e',18,22,56,22,57+t*41,81,18+t*35,87);pic('☀',28,26,30)});break;
 case 'evoke':if(has(/smell of bread/))sub(pair('🍞','👃'));break;
 case 'examine':if(has(/leaves/))draw(({pic,oval,line,t})=>{pic('🌿');oval(34+24*t,53,23,24,'#84cef48a');line(ink,7,50+t*24,69,69+t*24,88)});break;
 case 'exhaust':if(has(/journey/))act(blend('🙂','😴'));break;
 case 'explain':
  if(has(/agriculture/))obj(pair('🌾','🚜'));
  if(has(/cannons/))obj(panel(({line,pic,oval})=>{line(wood,10,12,76,66,63);line(ink,19,39,53,84,29);oval(83,29,5,8,'#17263d');pic('🛞',39,65,44)}));
  if(has(/dose/))obj(pair('💊','🥄'));
  if(has(/parking/))obj(pair('🚗','🚫'));
  if(has(/reproduction in plants/))obj(pair('🌼','🌱'));
  if(has(/infections/))obj(panel(({pic,t})=>{pic('🦠',29,47,45);pic('🦠',53,74,13+t*25);pic('🦠',73,32,17+t*22)}));
  if(has(/heat/))obj(pair('🧪','♨'));
  if(has(/rights/))obj(pair('👥','⚖'));
  if(has(/features of the new bicycle/))obj('🚲');
  break;
 case 'explore':if(has(/castle/))draw(({pic,t})=>{pic('🏰');pic('🔎',30+47*t,60,39)});break;
 case 'express':
  if(has(/sorrow/)){obj('😢');draw(({pic,t})=>{pic('😢',39,59,66);pic('🎵',67,42-25*t,33+13*t)})}
  if(has(/sympathy/)){obj('🤗');draw(({pic,t})=>{pic('😔',65,55,53);pic('❤',24+18*t,42,31+t*18)})}
  break;
 case 'extend':if(has(/garden/))draw(({pic,rect,t})=>{rect(4,60,36+56*t,21,leaf,6);pic('🏡',28,50,53);pic('🌷',57,58,39*t);pic('🌳',80,50,57*t)});break;
 case 'fall':
  if(has(/asleep/)&&/cat/.test(w))draw(({pic,t})=>{pic('🐈',44,54,72);pic('💤',67,38-19*t,20+t*23)});
  break;
 case 'fasten':if(has(/button/))draw(({rect,oval,line,t})=>{rect(5,10,48,80,sky,9);rect(54-21*t,10,40,80,teal,6);line(ink,5,64-20*t,49,79-20*t,49);oval(40+10*t,49,14,14,sun);for(const x of [36,44])oval(x+t*10,49,2,2,ink)});break;
 case 'feel':
  if(has(/pain.*knee/))draw(({pic,b})=>{pic('🦵',50,54,84);pic('💥',62,37,23+18*b)});
  if(has(/pulse.*wrist/))draw(({pic,q,b})=>{pic('✋');pic('❤',53,76,28+10*b+7*q)});
  if(has(/soft.*cat/))draw(({pic,q})=>{pic('🐈',50,58,75);pic('🫲',42+q*12,22,43)});
  break;
 case 'fill':
  if(has(/voices|smell|melancholy|warmth/))draw(({pic,t,b})=>{
   const k=has(/voices/)?'🗣':has(/smell/)?'🌸':has(/melancholy/)?'😔':'❤';
   pic(has(/hallway/)?'🚪':'🛋',50,63,69);
   for(let i=0;i<5;i++)pic(k,27+i*12,49-22*t-12*(i%2)+4*b,Math.min(29,17+44*t-10*i));
  });break;
 case 'find':{
  if(has(/balance/))draw(({pic,t,line})=>{pic('💃',50,48,78,.51*(1-t));line(teal,6,24,85,80,85)});
  if(has(/small pip/)){
   obj(panel(({pic,oval})=>{pic('🍎');oval(50,59,29,24,'#ffedc7');oval(52,56,4,7,ink)}));
   draw(({pic,oval,t})=>{pic('🍎');oval(50,59,29,24,'#ffedc7');oval(52,56,3+t*4,5+t*7,ink)});
  }
  if(has(/fox.*way/))draw(({pic,t})=>{pic('🌷',73,41,51);pic('🦊',21+t*41,65,39)});
  if(s.neg)break;
  const find=[
   [/bargains/,'🏪','🏷'],[/berry/,'🛣','🍓'],[/boot/,'🚪','👢'],[/chestnut/,'🌳','🌰'],[/under the chair/,'🪑','🪙'],[/in the wooden frame/,'🖼','❌'],
   [/desolate house/,'🛣','🏚'],[/restaurant/,'🚉','🍽'],[/in the box/,'📦','🧩'],[/in my pocket/,'👖','🪙'],[/on the train/,'🚆','💺'],[/on the beach/,'🏖','🐚'],[/under my bed/,'🛏','👟'],
   [/near the station/,'🚉','🏪'],[/on the plane/,'✈','💺'],[/near the lake/,'🌊','🪨'],[/in her bag/,'👜','🎫'],[/inside the trap/,'🪤','🧀'],[/bottom of the sea/,'🌊','🚢']
  ].find(([re])=>has(re));
  if(find)draw(({pic,t,oval,line,g})=>{
   const under=has(/under/),x=under?51:67,y=under?76:61;
   pic(find[1],38,under?39:46,68);
   const cx=21+(x-21)*t,cy=31+(y-31)*t;
   oval(cx,cy,22,22,ink);oval(cx,cy,18,18,'#f4faf5');line(ink,8,cx-14,cy+16,cx-27,cy+27);
   g.save();g.beginPath();g.arc(cx,cy,18,0,Math.PI*2);g.clip();pic(find[2],x,y,32);g.restore();
  });
  break;
 }
 case 'fit':
  if(has(/wheel.*groove/))s.layout=panel(({line,pic,t})=>{line(teal,9,8,57,28,57,28,84,72,84,72,57,92,57);pic('🛞',50,25+37*t,47,t*2)});
  if(has(/camera.*bag/))draw(({rect,line,pic,t})=>{line(wood,6,34,48,34,30,65,30,65,48);rect(16,46,68,43,'#8f4932',8);pic('📷',50,22+t*38,47);rect(16,58,68,32,wood,7);rect(42,54,17,11,sun,3)});
  break;
 case 'flex':if(has(/ankle/))draw(({pic,b,line})=>{line(wood,17,37,12,37,65);pic('🦶',49,64,60,-b*.68)});break;
 case 'flicker':if(has(/candle/))draw(({pic,q})=>{pic('🕯',50,60,75);pic('🔥',50+q*5,24,32+q*8,q*.35)});break;
 case 'flourish':if(has(/flowers/))draw(({pic,t,b})=>{for(let i=0;i<3;i++)pic(['🌷','🌼','🌻'][i],24+26*i,71-19*t-(i%2)*10,17+32*t,b*.13)});break;
 case 'flow':
  if(has(/pipe/))draw(({line,pic,t})=>{line(ink,21,10,29,73,29,73,61);line(ice,11,10,29,73,29,73,65);for(let j=0;j<3;j++){
   const u=(t+j/3)%1;line(sky,7,9+Math.min(64,u*123),29+Math.max(0,u*123-64),13+Math.min(60,u*123),29+Math.max(0,u*123-60))
  }});
  else if(has(/cascade/))draw(({pic,line,t})=>{for(let i=0;i<3;i++){pic('🪨',28+i*20,40+i*17,41);line(sky,8,25+i*20,19+i*17,45+i*20,19+i*17,45+i*20,36+i*17)}pic('💧',85,65+t*22,18)});
  else if(has(/fields/))draw(({rect,stroke,pic,t})=>{rect(4,22,92,60,leaf,8);stroke(sky,19,'M8 46Q20 32 47 53T92 58');pic('🍂',12+76*t,48-10*Math.sin(6*t),19)});
  break;
 case 'fly':
  if(has(/birds.*different directions/))draw(({pic,g,t})=>{pic('🐦',51+t*26,51-26*t,44);g.translate(100,0);g.scale(-1,1);pic('🐦',51+t*26,51+24*t,43)});
  else if(/birds/.test(s.subj))sub(panel(({pic,b})=>{pic('🐦',29,42,52);pic('🐦',69,25+8*b,48);pic('🐦',70,72-6*b,45)}));
  break;
 case 'fold':if(has(/towels/)){
  const towel=panel(({rect,line,t})=>{for(let i=0;i<3;i++){
   const y=61-i*9;rect(9,y,50,20,[teal,sun,sky][i],6);line(snow,3,14,y+5,54,y+5);
  }
  const x=55+36*Math.cos(Math.PI*t),y=43-35*Math.sin(Math.PI*t);
  line(ice,18,53,50,x,y);line(sky,12,53,50,x,y)});
  obj(towel);act(towel);
 }break;
 case 'follow':
  if(has(/trail.*woods/))draw(({pic,stroke,t})=>{pic('🌲',21,41,47);pic('🌳',79,55,47);stroke(wood,9,'M26 87Q52 76 46 49T59 12');pic('👣',31+t*26,86-71*t,31)});
  if(has(/dog.*command/))draw(({pic,t})=>{pic('🐕',34,63,60);pic('📢',65,33,49-14*t);pic('👍',77,69,t*39)});
  if(has(/quest for answers/))obj(pair('👧','❓'));
  break;
 case 'forbid':if(has(/eating/))draw(({pic,line,g,t})=>{pic('🍽',50,50,75);line(red,8,23,23,23+54*t,23+54*t);g.strokeStyle=red;g.lineWidth=6;g.beginPath();g.arc(50,50,40,0,Math.PI*2);g.stroke()});break;
 case 'forget':if(has(/name of that song/))obj(pair('🎵','❓'));break;
 case 'form':
  if(has(/condensation/))draw(({pic,oval,t})=>{pic('🪟');for(let i=0;i<7;i++)oval(22+i%3*23,22+(i%4)*14+t*11,1+3*t,1+6*t,sky)});
  if(has(/river/))s.layout=panel(({pic,stroke,t})=>{pic('🏠',21,34,45);pic('🏠',79,68,45);stroke(sky,14,'M55 12Q44 27 50 49T42 91');for(let j=0;j<3;j++){let q=((j+t)/3),x=50+3*Math.cos(8*q);stroke('#fffdf0',3,'M'+x+' '+(13+69*q)+'l-1 6')}});
  if(has(/ensemble|quartet/))draw(({pic,t})=>{['🎻','🎺','🎸','🪈'].forEach((k,i)=>pic(k,50+(i%2?-1:1)*(33-t*14),50+(i<2?-1:1)*(32-t*13),39))});break;
 case 'fracture':if(has(/bone/))draw(({line,oval,t})=>{for(let q of [-1,1]){const x=50+q*33;line('#dfae79',15,x,47,50+q*t*6,47+t*13);oval(x,41,9,10,'#d49a61');oval(x,56,9,10,'#d49a61')}line(red,4,47,34,55,53,48,60,51,70)});break;
 case 'freeze':if(has(/bottle/))draw(({rect,pic,t})=>{rect(37,14,26,13,teal,5);rect(26,25,48,63,sky,11);rect(31,30,38,53,ice,8);pic('💧',50,53,37*(1-t));pic('🧊',50,53,t*39)});break;
 case 'gather':
  if(has(/flowers/))draw(({pic,t})=>{for(let i=0;i<3;i++)pic(['🌷','🌼','🌻'][i],50+(i-1)*(32-22*t),55-6*(i%2),48,(i-1)*t*.51);pic('🎀',50,65,24*t)});
  if(has(/family/))draw(({pic,t})=>{pic('👦',20+t*12,30,36);pic('👧',80-t*12,30,36);pic(has(/meal/)?'🍽':'📻',50,60,46);pic('👵',15+t*9,71,32);pic('👨',85-t*9,71,32)});
  break;
 case 'gauge':if(has(/buildings/))obj(pair('🏢','🏢'));break;
 case 'get':
  if(has(/knee injury/)){sub('🦵');draw(({pic,t})=>{pic('🦵');pic('🩹',63,33,38-32*t);pic('✨',77,28,t*33)})}
  if(has(/exercise/))act(pulse('🏃'));
  if(has(/equal chance/)){obj('⚖');act(pulse('⚖'))}
  break;
 case 'give':
  if(has(/eraser/)){
   const rubber=panel(({g,rect,line})=>{g.translate(50,50);g.rotate(-.5);rect(-40,-21,80,42,'#df8275',6);rect(-6,-22,44,44,'#5495c4',3);line(snow,5,2,-19,2,19)});
   obj(rubber);draw(({g,t,pic})=>{pic('🫴',24+52*t,64,48);rubber(g,25+52*t,44,43,t)});
  }
  if(has(/fair chance/)){obj('⚖');act(pulse('⚖'))}
  if(has(/passion for music/))obj(pair('❤','🎵'));
  if(has(/pleasant sensation/))draw(({pic,b})=>{pic('🤲',50,62,68);pic('💧',49,42,48);pic('✨',75,25,25+b*14)});
  if(has(/warm hug/))draw(({pic,t})=>{pic('👩',26+t*13,47,47);pic('👦',75-t*13,60,42);pic('❤',59,31-t*13,37*t)});
  if(has(/baby.*kiss/))draw(({pic,t})=>{pic('👩',26+t*16,37,49);pic('👶',73,66,50);pic('❤',57,30,31*t)});
  if(has(/friendly look/))draw(({pic,t})=>{pic('🐕');pic('❤',80,35-12*t,16+15*t)});
  if(has(/speech|presentation|keynote|lectures/))draw(({pic,b,t})=>{pic('🎤',34,65,62,.11*b);pic('💬',66,37-7*t,34+20*t)});
  if(has(/grim picture/))obj(pair('🌨','🥶'));
  if(has(/two ten-dollar/))draw(({pic,t})=>{pic('🫴',23+54*t,66,44);pic('💵',17+52*t,41,38);pic('💵',29+52*t,49,38)});
  break;
 case 'glow':if(has(/stars/))draw(({rect,pic,b,t})=>{rect(5,14,90,73,ink,10);pic('🌟',39,42,37+b*20);pic('⭐',69,61,17+17*t);pic('✨',78,31,28)});break;
 case 'go':
  if(has(/walk after dinner/))draw(({pic,t})=>{pic('🍽',24,44,41);pic('🚶',32+42*t,55,53)});
  if(has(/driver.*fog/))draw(({pic,rect,t})=>{pic('🚗',26+t*48,61,53);for(let i=0;i<3;i++)rect(10+i*4,29+i*13,74,9,'#9db9ca9f',6)});
  break;
 case 'grasp':if(has(/handle/))draw(({pic,t,line})=>{pic('🚪',56,49,82);line(ink,5,30,49,56,49);pic('✊',19+18*t,52,36)});break;
 case 'grow':{
  if(has(/as they grow/)&&/vines|trees/.test(scenes?.m?.signature||''))sub('🌳');
  const plant=has(/flowers?/)?'🌼':has(/grass/)?'🌿':has(/carrot/)?'🥕':has(/rice/)?'🌾':has(/melon/)?'🍈':has(/tomato/)?'🍅':'';
  if(plant==='🌿'){
   const grass=panel(({line,oval,t})=>{oval(50,79,42,6,wood);for(let i=0;i<12;i++){
    const x=18+i*6;line(i%2?teal:leaf,4,x,76,x+9*Math.sin(3*i),68-t*(28+21*Math.sin(2*i)));
   }});
   act(grass);if(!s.cast.length)sub(grass);
  }else if(plant)draw(({pic,oval,t,line,poly})=>{
   const d=20+56*t;
   if(plant==='🥕'){
    oval(50,52,42,7,wood);poly('#ec7b3b',50,57+32*t,40,51,60,51);for(let i=0;i<3;i++)line(leaf,6,50,51,50+(i-1)*18*t,45-(19+i%2*7)*t);
   }else{
    oval(50,80,39,7,wood);
    if(plant==='🍈'||plant==='🍅'){
     line(teal,4,50,79,50,80-53*t);oval(62,76-33*t,14*t,7*t,leaf);pic(plant,42,75-32*t,d*.68);
    }else pic(plant,50,79-d*.38,d);
   }
  });
  break;
 }
 case 'guide':if(has(/beacon/))draw(({poly,pic,t})=>{pic('🚨',74,37,39);poly('#fdce76ad',69,31,10,48,10,79);pic('⛵',20+t*34,65,42)});break;
 case 'hack':if(has(/fallen tree/))obj(panel(({pic})=>pic('🌳',50,50,85,-1.47)));break;
 case 'happen':if(has(/kitchen/))at('🍳');break;
 case 'harness':if(has(/wind/))draw(({line,pic,g,t})=>{line(ink,5,46,31,46,84);g.save();g.translate(46,37);g.rotate(5*t);for(let i=0;i<3;i++){line(teal,8,0,0,2,-29);g.rotate(2*Math.PI/3)}g.restore();pic('⚡',73,66,26+14*t)});break;
 case 'heal':if(has(/hand/))draw(({pic,t})=>{pic('✋');pic('🩹',49,61,43-37*t);pic('✨',71,38,36*t)});break;
 case 'hear':{
  if(has(/hardly/))break;
  if(has(/strange sound|sudden noise|unusual sound/))draw(({pic,t,q})=>{pic('👂',26,54,51);pic('🔊',67+q*3,57,43,-.15);pic('❓',65,21,t*37)});
  const k=has(/pitch|music/)?'🎵':has(/machine/)?'⚙':has(/laughter/)?'😆':has(/news/)?'📰':has(/opinion/)?'💬':has(/thunder/)?'🌩':has(/piano/)?'🎹':has(/birds/)?'🐦':has(/phone/)?'📞':has(/stream/)?'🌊':has(/bell/)?'🔔':has(/upstairs/)?'🏠':'';
  if(k)draw(({pic,stroke,t,b})=>{
   pic('👂',21,50,46);pic(k,77,46,42+6*b);
   for(let i=0;i<3;i++){
    const x=55-26*((t+i/3)%1);
    stroke(teal,3,'M'+x+' 36q-11 14 0 28');
   }
  });break;
 }
 case 'heave':if(has(/shelf/))draw(({line,pic,t})=>{line(wood,8,42,50,90,50);pic('📦',24+t*41,78-45*t,34)});break;
 case 'help':{
  // The head still means help: two hands support the effect of the
  // following infinitive. Keep clauses independent when either is edited.
  const clause=s.key==='m'?scenes?.caus:null;
  if(!clause&&has(/carry|build|protect|tension|strengthen|prevent/))break;
  const h=(clause?[s.obj,clause.signature].join(' '):w).toLowerCase();
  const change=[
   [/business|technology/,'🏢','📈'],[/plants.*grow/,'🌱','🌼'],[/holiday|trip/,'🗺','🧳'],
   [/settle|make friends|disagreement|work together/,'💬','🤝'],[/succeed|\bwin\b|improve/,'🏁','🏆'],[/english|learn|remember/,'📖','💡'],
   [/quiet classroom/,'📖','🤫'],[/direction/,'🧭','➡'],[/restaurant/,'🍽','✅'],[/finish/,'📝','✅'],[/relax|misery|feel fresh/,'😣','😌'],
   [/hairstyle/,'🪮','✨'],[/classroom/,'🧹','✨'],[/process.*food/,'🍲','💪'],[/oxygen/,'💨','🫁'],
   [/concert/,'🎵','🎤'],[/touch/,'📱','💬'],[/insects/,'🔍','🪲'],[/escape poverty/,'🪙','💵'],
   [/prejudice/,'👥','🤝'],[/save.*time/,'🕒','💰'],[/qualifications/,'📖','📜'],[/save.*money/,'🪙','💰'],
   [/sadness/,'😢','🙂'],[/chairs/,'🪑','🪑'],[/garden/,'🌱','🌷'],[/sorrow/,'😢','🎵'],[/seats/,'✈','💺'],
   [/musicians|skills/,'🎵','🌟'],[/suffering|tension/,'😣','😌'],[/hunger/,'🍲','😋'],[/discussion/,'💬','💡'],[/festival/,'📅','🎉']
  ].find(([re])=>re.test(h));
  if(change)draw(({pic,t,b})=>{
   pic('🤲',50,66,63);pic(change[1],43+6*t,36-7*b,45*(1-t));
   pic(change[2],57-6*t,36-7*b,54*t);
  });
  break;
 }
 }
}
