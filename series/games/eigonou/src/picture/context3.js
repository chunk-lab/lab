import {inkText} from './paper.js';
import {nounArt} from './nounArt.js';

// Reuse the predicate clock: the object is what moves, not a generic parcel.
// All details below are confined to one local 64-unit gesture or noun tile.
const ink='#254373',blue='#2774ca',teal='#048e82',warm='#d57f34',ice='#7fd9ee',
 red='#df5045',green='#80aa45',gold='#ffba3a',tau=Math.PI*2;
const images={apple:'🍎',ball:'⚽',box:'📦',flower:'🌼',book:'📗'};
const symbol=(text,actor)=>{const a=nounArt(text,actor);return images[a]||a||'●'};
const limit=x=>Math.min(1,Math.max(0,x));
function stamp(g,glyph,item,x,y,size,t){
 if(typeof item==='function'){
  g.save();item(g,x,y,size,t);g.restore();
 }else glyph(item,x,y,size);
}
function art(paint){
 return (g,x,y,size,t,flip)=>{
  g.translate(x,y);g.scale(size/64,size/64);
  const wave=Math.sin(tau*t),peak=Math.sin(Math.PI*t);
  function line(x,y,X,Y,c=ink,w=3){
   g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.stroke();
  }
  function box(x,y,w,h,c){
   g.fillStyle=c;g.fillRect(x,y,w,h);
  }
  function dot(x,y,r,c,h=r){
   g.beginPath();g.ellipse(x,y,r,h,0,0,tau);g.fillStyle=c;g.fill();
  }
  function glyph(k,x=0,y=0,d=39,angle=0,c=ink){
   g.save();g.translate(x,y);g.rotate(angle);
   g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;
   g.font='bold '+d+'px sans-serif';inkText(g,k,0,0,d,d*1.18,t);g.restore();
  }
  function arrow(x,y,X,Y,c=teal){
   const a=Math.atan2(Y-y,X-x);
   line(x,y,X,Y,c,3);
   for(const b of [a-.57,a+.57])line(X,Y,X-8*Math.cos(b),Y-8*Math.sin(b),c,3);
  }
  paint({g,line,box,dot,glyph,arrow,t,peak,wave,flip});
 };
}
const pair=(a,b)=>art(({glyph})=>{glyph(a,-16,-5,35);glyph(b,15,8,35)});
const waveFan=art(({dot,line,t,g})=>{
 line(0,0,0,25,ink,6);line(-18,26,18,26,ink,6);
 dot(0,-5,24,ink);dot(0,-5,21,'#e2f4ff');g.translate(0,-5);g.rotate(3*tau*t);
 for(let i=0;i<3;i++){g.rotate(tau/3);dot(0,-10,6,teal,10)}
 dot(0,0,5,ink);
});
function tabletop(line,y){
 line(-22,y,22,y,warm,6);
 for(const i of [-1,1])line(i*18,y+2,i*18,y+19,'#976339',4);
}
const table=art(({line})=>tabletop(line,-7));
const glove=art(({line,box,dot})=>{
 for(let i=0;i<4;i++)line(-14+9*i,-14-(i===1?9:i===2?6:0),-14+9*i,4,blue,8);
 line(-14,9,-24,-3,blue,10);dot(0,5,17,blue,16);box(-14,17,28,8,ink);
});
const bead=art(({dot})=>{dot(0,0,16,blue);dot(-4,-5,4,ice)});
const radish=art(({dot,line})=>{
 for(const i of [-1,0,1])line(0,-6,12*i,-21+4*i,green,8);
 line(0,15,5,25,red,3);dot(0,6,17,red,14);dot(-6,1,4,'#ffb4b4');
});
const cream=art(({line})=>{
 for(let i=0;i<4;i++)line(-23+i*6,17-i*10,23-i*7,17-i*10,'#e8cfab',16);
 for(let i=0;i<4;i++)line(-22+i*6,15-i*10,22-i*7,15-i*10,'#fffbea',11);
});
const harp=art(({line})=>{
 for(let i=0;i<5;i++)line(-15+i*7,-19+i*3,-15+i*7,22,ink,2);
 line(-21,-22,-21,22,warm,7);line(-21,22,16,22,warm,7);
 line(-21,-22,21,-7,gold,7);line(21,-7,16,22,gold,6);
});
const timber=art(({box,line})=>{
 box(-29,-13,58,26,'#dfa45e');box(-29,10,58,6,'#9b542f');
 for(const y of [-6,3])line(-29,y,29,y,'#b8783e',1);
});
const roadBend=art(({g,t})=>{
 for(const [w,c] of [[16,'#687889'],[2,'#fffadc']]){
  g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(-17,17,35,-Math.PI/2,(-1+t)*Math.PI/2+.04);g.stroke();
 }
});
const blade=art(({line})=>{line(-28,22,28,-22,'#9e602f',5);line(-26,24,30,-20,'#ddaa62',2)});
const towel=art(({box})=>{
 box(-26,-22,52,44,'#84d3db');box(-26,7,52,6,'#eaffff');box(-26,16,52,2,teal);
});
const pillow=art(({dot,box})=>{
 box(-25,-17,50,34,'#7098ce');dot(0,-2,29,'#a6d7fb',19);dot(0,-4,25,'#caefff',16);
});
const pin=art(({line,dot})=>{line(-24,24,23,-23,ink,3);dot(17,-17,6,ink,8);dot(17,-17,3,'#fff',5)});
const inkSpot=art(({dot})=>dot(0,0,15,red));
const hive=art(({line,dot,glyph})=>{
 for(let i=0;i<5;i++)line(-9-i*3,-20+i*10,9+i*3,-20+i*10,gold,10);
 dot(0,10,8,ink);glyph('🐝',20,-17,23);
});
const plume=art(({dot,t})=>{
 for(let i=0;i<4;i++){const q=(i/4+t)%1;dot(7*Math.sin(q*tau),23-45*q,5+6*q,'#8796a7')}
});
const openWing=art(({g,glyph,t})=>{g.scale(.19+.81*t,1);glyph('🦋',0,0,48)});
const knot=art(({line,glyph,t})=>{glyph('🧶',0,11,30);for(const i of [-1,1])line(i*(13+6*Math.sin(t*tau*2)),-24,-10*i,7,ink)});
const drawShelf=art(({box})=>{
 for(const x of [-27,22])box(x,-26,5,53,'#895c39');
 for(const y of [-24,-1,21])box(-26,y,51,6,'#d49c54');
});
const arrowDraw=art(({arrow,t})=>arrow(-26,0,24*t,0));
const disappointment=art(({t,glyph})=>glyph('😔',0,5*t,40+6*t));
const foliage=art(({glyph,t})=>{glyph('🍃',-17+t*13,-3,28);glyph('🍃',17-t*13,5,28)});
const makeSprout=art(({dot,line,t})=>{
 dot(0,18,28,'#ac7144',6);dot(0,18,5,gold);line(0,17,0,14-32*t,teal);
 for(const d of [1,-1])dot(d*10*t,14-28*t,11*t,green,6*t);
});
const fanOut=art(({dot,t,line})=>{
 for(const [x,y] of [[18,18],[18,-18],[25,0]]){
  line(-19,0,x,y,'#8fb9bb');dot(x,y,6,teal);
  dot(-19+(x+19)*t,y*t,4,gold);
 }
 dot(-19,0,8,blue);
});
const sort=art(({box,t})=>{
 for(let i=0;i<3;i++)box(-25+i*17,(i%2?1:-1)*14*(1-t)-6,14,14,[teal,warm,blue][i]);
});
const tire=art(({dot})=>{dot(0,0,25,ink);dot(0,0,17,'#7898a3');dot(0,0,11,'white')});
const gap=art(({line,t})=>{
 for(const i of [-1,1])line(i*(8+18*t),-23,i*(8+18*t),23,teal,7);
 line(-4-13*t,0,4+13*t,0,warm);
});
const snowball=art(({dot})=>{dot(0,0,24,'#9ed5f1');dot(-3,-4,19,'#edfaff')});
const material={house:'🏠',fireplace:'🔥',ice:'🧊',pool:'🏊',pouch:'👝',box:'📦',boxes:'📦',basket:'🧺',folder:'📁',bag:'👜',purse:'👛',cabinet:'🗄️',tin:'🥫',vault:'🏦',chest:'🧳',pot:'🍲',salad:'🥗',case:'🧰',drawer:'🗄️',mouth:'👄',slot:'🗳️',bed:'🛏️',truck:'🚚',van:'🚐',hook:'🪝',potatoes:'🥔',cake:'🍰',chair:'🪑',mat:'🟫',plate:'🍽️',map:'🗺️',cups:'☕',wall:'🧱',tree:'🌳',shelf:'📚',gate:'🚪',door:'🚪',river:'🌊',album:'🏞️',glass:'🥛'};
function place(item,prep,landing){
 const loc=landing.match(/\b(house|fireplace|ice|pool|pouch|boxes|box|basket|folder|bag|purse|cabinet|tin|vault|chest|case|pot|salad|drawer|mouth|slot|bed|truck|van|hook|potatoes|cake|chair|mat|plate|map|cups|wall|tree|shelf|gate|door|river|album|glass|table|desk)\b/);
 return art(({g,glyph,t,line,box,dot})=>{
  const inside=/^(in|into|inside|away|behind)\b/.test(prep),side=/^(next|by|beside|near|against)\b/.test(prep);
  const tx=side?14:0,ty=side?0:14,kind=loc?.[0];
  function base(){
   if(kind==='table'||kind==='desk'){if(side)glyph('🛎️',tx,ty,31);else tabletop(line,5)}
   else if(kind==='box'||kind==='boxes'||inside&&!kind){
    box(-23,2,46,22,'#935937');line(-28,-1,28,-1,'#cf8b4e',5);
   }else if(kind)glyph(material[kind],tx,ty,side?30:35);
   else line(-26,15,26,15,teal,5);
  }
  if(/^beneath|^under/.test(prep)&&material[kind]){
   glyph(material[kind],5,-6,37);stamp(g,glyph,item,-21+t*24,19,18,t);return;
  }
  if(/necklace/.test(landing)){
   for(let i=-3;i<=3;i++)if(i)dot(8*i,10-i*i*2,4,'#c99c4a');
   stamp(g,glyph,item,0,-20+t*30,24,t);return;
  }
  const behind=/^behind/.test(prep);
  if(!behind)base();
  const x=side?-16-5*(1-t):-17*(1-t),y=-20+(inside||kind==='map'?31:side?23:kind?12:20)*t;
  if(/^against/.test(prep))glyph(item,x+4,y,27,.33*t);
  else stamp(g,glyph,item,x,y,24,t);
  if(behind)base();
  if(inside&&!behind){
   if(kind==='box'||kind==='boxes'||!kind)box(-23,9,46,16,'#e9a752');
   else if(t>.53){g.beginPath();g.rect(-30,10,60,24);g.clip();base()}
  }
 });
}
function placementNoun(o){
 if(/cherry/.test(o))return '🍒';
 if(/strawberry/.test(o))return '🍓';
 if(/cream/.test(o))return cream;
 if(/blue bead/.test(o))return bead;
 if(/red point/.test(o))return inkSpot;
 if(/towels?\b/.test(o))return towel;
 if(/wooden board/.test(o))return timber;
 if(/\brods?\b|wooden stake/.test(o))return blade;
 if(/\bneedles?\b/.test(o))return pin;
 if(/\bpieces\b/.test(o))return '🧩';
 if(/radish/.test(o))return radish;
 if(/food/.test(o))return '🍙';
 if(/lid/.test(o))return art(({line})=>{line(-28,6,28,6,ink,7);line(0,6,0,-8,ink,8)});
 if(/cushion/.test(o))return pillow;
 if(/prescriptions?\b/.test(o))return '📄';
 if(/blankets?/.test(o))return '🛏️';
 if(/scoops?/.test(o))return '🥄';
 if(/hives?/.test(o))return hive;
}
// State changes are evaluated from the result component, not just the verb.
const moods=[
 [/unhappy|miserable|difficult|less pleasant|uncomfortable/,'😣'],
 [/happy|cheerful|enjoyable|excited|better/,'😄'],[/popular/,'😍'],[/wrong/,'❌'],[/brighter/,'☀️'],[/warm/,'♨️'],
 [/easier|efficient|clear|suitable/,'✅'],[/comfortable|calm/,'😌'],[/sleepy|tired/,'😴'],[/success/,'🏆'],
 [/longer/,'⏳'],[/stronger/,'💪']
];
function effect(after){
 const cue=moods.find(([re])=>re.test(after))?.[1];
 if(!cue)return null;
 return art(({glyph,t,arrow})=>{
  arrow(-26,0,-11,0);glyph(cue,9,0,10+26*t);
 });
}
function gesture(symbol,reverse=false,vertical=false){
 return art(({glyph,t,flip,arrow})=>{
  const fraction=reverse!==flip?1-t:t;
  const p=36*fraction-18;
  if(vertical){glyph(symbol,0,-p,26);arrow(-21,17,-21,-18)}
  else{glyph(symbol,p,-6,24);const dir=reverse!==flip?-1:1;arrow(-23*dir,16,23*dir,16)}
 });
}
function bounce(k,what){
 return art(({glyph,t,peak,line})=>{
  line(-26,20,26,20,teal,3);
  glyph(k,0,6-19*peak,28);
  if(what)glyph(what,18*t-10,-22*peak,17);
 });
}
function openBook(what){
 return art(({g,glyph,t})=>{
  g.scale(.34+.66*t,1);glyph(what,0,0,44);
 });
}
function measure(vertical=false){
 return art(({line,t,g})=>{
  if(vertical)g.rotate(-Math.PI*.5);
  line(-26,-2,26,-2,'#f7b946',18);
  for(let i=-24;i<=24;i+=6)line(i,-10,i,i%12?-6:0,ink,2);
  line(-24,13,-24+48*t,13,teal);
  line(-24+48*t,8,-24+48*t,18,teal);
 });
}
function melt(){
 return art(({box,t,dot})=>{
  dot(0,14,9+21*t,ice,3+5*t);
  const h=35-33*t;
  box(-h/2,14-h,h,h,'#8ccaf0');box(-h*.38,14-.85*h,h*.46,h*.38,'#eaf7ff');
 });
}
function paintColor(o,m){
 const tone=[['blue',blue],['red',red],['purple','#8745b6'],['pink','#fd8cac'],['green',green]].find(([s])=>m.includes(s))?.[1]||teal;
 return art(({g,line,box,t,dot})=>{
  function base(c){
   if(/bike|bicycle/.test(o)){
    for(const x of [-17,17]){dot(x,10,12,ink);dot(x,10,9,'#fff')}
    line(-18,10,-8,-9,c,5);line(-18,10,0,10,c,5);line(-6,-6,0,10,c,4);
    line(0,10,11,-7,c,4);line(-7,-7,11,-7,c,4);line(17,10,8,-17,c,5);
    line(0,-17,8,-17,ink);line(-14,-11,-4,-11,ink);
   }else if(/nails/.test(o)){
    for(let i=0;i<3;i++){const x=i*17-17,y=i===1?-5:0;line(x,23,x,y-8,'#e6a67e',15);line(x,y-13,x,y-4,c,11)}
   }else if(/gate/.test(o)){
    for(const x of [-21,-7,7,21])line(x,20,x,-20,c,9);
    for(const y of [-12,11])line(-25,y,25,y,c);
   }else if(/door/.test(o)){
    box(-17,-25,34,50,ink);box(-14,-22,28,46,c);dot(9,2,3,gold);
   }else{box(-26,-21,52,42,c)}
  }
  base('#bfaa94');
  const x=-29+t*58;g.save();g.beginPath();g.rect(-32,-32,32+x,64);g.clip();base(tone);g.restore();
  if(t<.95)line(x,-24,x,24,tone,6);
 });
}
function plantLife(habitat){
 return art(({dot,glyph,t,peak})=>{
  dot(0,13,25,'#d5e4ab',9);glyph(habitat,0,-1-5*peak,32+8*t);
 });
}
function transfer(s,icon){
 return gesture(icon,['receive','obtain','reclaim','recapture','pick','redeem','pull','pluck'].includes(s.word));
}
function production(item){
 return art(({g,glyph,t,peak})=>{
  stamp(g,glyph,item,0,6-6*t,16+24*t,t);
  for(const i of [-1,1])glyph('✦',i*22,-15-6*t,7+9*peak,0,warm);
 });
}
function knock(contact,tool='✊',times=1){
 return art(({g,glyph,t,line})=>{
  const q=Math.sin(Math.PI*t*times)**4;
  stamp(g,glyph,contact,16,2,33,t);glyph(tool,-18+14*q,2,25);
  if(q>.5){line(1,-10,-4,-20,red);line(6,-10,12,-22,red)}
 });
}
function burn(){
 return art(({dot,line,t})=>{
  const color=t<.5?green:'#b68342';line(0,21,10*t,-18+28*t,color,4);
  dot(-4,6*t,9,color,5);dot(11,2+12*t,9,color,5);line(-18,22,18,22,warm,4);
 });
}
function handwriting(){
 return art(({box,line,glyph,t})=>{
  box(-26,-23,44,49,'#a9d5f2');box(-23,-20,38,43,'#fff');
  line(-17,-8,7,-8,blue);line(-17,6,-17+24*t,6,ink);
  glyph('✏️',-7+24*t,-5,25);
 });
}

export function context3(s,main){
 const w=s.word,v=s.type.move,a=s.subj.toLowerCase(),o=s.obj.toLowerCase(),
  m=(s.manner||'').toLowerCase(),l=(s.place||'').toLowerCase(),e=s.signature.toLowerCase();
 const set=(role,k)=>{if(k){s.art||={};s.art[role]=k}},sub=k=>set('subj',k),obj=k=>set('obj',k),loc=k=>set('place',k);
 const draw=fn=>{if(fn)s.type.scene=fn};
 const item=()=>typeof s.art?.obj==='string'?s.art.obj:symbol(o,s.actors[1]);
 if(/\bfan\b/.test(a)&&/air|motor|circulation|turn/.test(e))sub(waveFan);
 if(/\bfan\b/.test(o)&&/motor|turn/.test(e)){sub('⚙️');obj(waveFan)}
 if(/\bplan(s)?\b/.test(o)&&!/^.*\bplans?\s+(?:of|for)\s+.*\btrip/.test(o))obj('📋');
 if(/\bplan(s)?\b/.test(a))sub('📋');
 if(/rainy weather/.test(a))sub('🌧️');
 if(/winter weather|cold weather/.test(a))sub('❄️');
 if(/expressions?|kind behavior|kind spirit|kind character/.test(a))sub('😊');
 if(/\bskills?\b/.test(o))obj(/theatrical/.test(o)?'🎭':/english/.test(o)?'🔤':'💡');
 if(/a message\b|suspicious message/.test(o))obj('✉️');
 switch(w){
 case 'hide':case 'obscure':{
  const thing=/bug/.test(a)?'🪲':/mountain/.test(o)?'⛰️':item();
  const cover=/bug/.test(a)?'🍃':/cloud/.test(a)?'☁️':/bag/.test(l)?'👜':'😐';
  draw(art(({glyph,t})=>{glyph(thing,0,2,25);glyph(cover,0,-30+30*t,24+24*t)}));break;
 }
 case 'hire':case 'invest':draw(gesture('🪙'));break;
 case 'hit':
  if(/shin/.test(o))draw(knock('🪑','🦵'));
  if(/tennis/.test(o))draw(art(({dot,t,peak,line})=>{line(0,18,0,-4,teal,3);dot(44*t-22,9-30*peak,6,'#b8cb28')}));
  break;
 case 'hold':
  if(/bow/.test(o)&&/musician/.test(a))obj(blade);
  if(/breath/.test(o))draw(art(({line,peak})=>{for(const i of [-1,1])line(i*9,-14-peak*4,i*9,14+peak*4,blue,9)}));
  if(/window glass/.test(o)){obj('🪟');sub('🪟')}
  if(/imprint/.test(o)){
   obj('🖐️');draw(art(({dot,line,glyph,t,g})=>{
    dot(0,7,30,'#f2d59a',20);
    for(let i=-2;i<3;i++)line(i*6,6,i*7,-6+Math.abs(i)*2,'#b4864c',4);
    dot(0,11,12,'#b4864c',9);g.globalAlpha*=1-t;glyph('🖐️',0,4-17*t,33);
   }));break;
  }
  if(/metal bar/.test(a))sub(blade);
  if(/hand/.test(o))draw(art(({glyph,t})=>glyph('🤝',0,0,24+t*19)));
  if(/baby/.test(o))draw(art(({glyph,wave})=>glyph('🤱',0,0,44,wave*.12)));
  break;
 case 'hop':
  if(/bird/.test(a)&&/along/.test(l)){
   loc('🌿');
   draw(art(({line,t,glyph})=>{
    line(-28,18,28,18,'#cc9652',7);glyph('🐦',-20+40*t,4-18*Math.abs(Math.sin(2*Math.PI*t)),21);
   }));
  }
  break;
 case 'hope':draw(production('🌟'));break;
 case 'hover':if(/bird/.test(a)&&/water/.test(l))draw(art(({glyph,wave,line})=>{glyph('🐦',0,-8+4*wave,27);line(-22,19,22,19,blue,6)}));break;
 case 'hush':case 'neutralize':draw(production('🔇'));break;
 case 'immobilize':if(/table leg/.test(o)){sub('🔩');obj(timber)}break;
 case 'import':draw(gesture('📦',true));break;
 case 'improve':if(/air circulation/.test(o))obj('💨');if(/urban transport/.test(o))obj('🚌');break;
 case 'include':
  if(/citation/.test(o))obj('📑');
  if(/pool/.test(o))obj('🏊');
  if(/red and blue/.test(o))obj(pair('🔴','🔵'));
  if(/supplement/.test(o))obj('📄');
  if(/books and a pen/.test(o))obj(pair('📚','🖊️'));
  break;
 case 'increase':if(/bicycles/.test(o))obj('🚲');break;
 case 'indicate':case 'point':case 'refer':draw(arrowDraw);break;
 case 'inflate':draw(art(({t,glyph})=>glyph('🎈',0,11-12*t,14+34*t)));break;
 case 'insert':if(/key/.test(o))draw(art(({glyph,t})=>{glyph('🔒',12,1,35);glyph('🔑',-22+26*t,8,23,1.1)}));break;
 case 'inject':if(/ideas?/.test(o))draw(gesture('💡'));break;
 case 'interpret':draw(art(({glyph,t})=>{glyph('A',-15,0,21);glyph('あ',15,0,11+12*t)}));break;
 case 'invite':case 'issue':draw(gesture('✉️'));break;
 case 'itch':if(/feet|foot/.test(a))draw(art(({glyph,wave})=>glyph('🦶',wave*5,2,41,wave*.24)));break;
 case 'jerk':if(/bus/.test(a))draw(art(({glyph,t})=>glyph('🚌',-13+limit(t*3)*27-7*Math.sin(t*Math.PI*3),0,24)));break;
 case 'juggle':draw(art(({dot,t})=>{
   for(let i=0;i<5;i++){const q=(t+i/5)%1;dot(22*Math.sin(tau*q),14-32*Math.sin(q*Math.PI),5,[red,blue,green,warm,teal][i])}
 }));break;
 case 'keep':
  if(v==='protect'){
   if(/customs/.test(o))obj('🎎');
   if(/property/.test(o))obj('🏫');
   break;
  }
  if(/tools/.test(o))obj('🛠️');
  if(o==='it'&&/library/.test(a))obj('📚');
  if(/indoor|inside/.test(l))draw(plantLife('🏠'));
  else if(/warm/.test(m))draw(production('♨️'));
  else if(/score/.test(o)&&/low/.test(m)){obj('1');draw(art(({line,t})=>line(-24,17-t*3,24,17-t*3,teal,7)))}
  else if(/record|english notes/.test(o)){obj('📝');draw(handwriting())}
  else if(/faith/.test(o))draw(production('🙏'));
  else if(/dogs/.test(o))draw(plantLife('🏠'));
  else if(/clean/.test(m))draw(production('✨'));
  else if(l&&o&&v==='keep'){
   if(/explosive/.test(o))obj('💥');
   obj(placementNoun(o));draw(place(s.art?.obj||item(),l,l));
  }break;
 case 'kill':if(/plants/.test(o))draw(burn());break;
 case 'knit':draw(knot);break;
 case 'knock':draw(knock(/door|^$/.test(o)?'🚪':item(),'✊',/twice/.test(e)?2:1));break;
 case 'lace':draw(knot);break;
 case 'lag':if(/computer/.test(a))obj('💻');break;
 case 'lament':case 'regret':draw(disappointment);break;
 case 'land':
  if(/screen/.test(l))loc('🖥️');
  if(/carpet/.test(l))loc(towel);
  draw(art(({glyph,t,line})=>{line(-21,20,21,20,teal);glyph(/dancer/.test(a)?'💃':symbol(a,s.actors[0]),0,-19+26*t*t,23)}));break;
 case 'last':case 'precede':draw(art(({line,t,dot})=>{line(-25,0,25,0,ink);line(-25,0,-25+50*t,0,teal,8);dot(-25+50*t,0,6,warm)}));break;
 case 'lay':case 'leave':
  if(/decision/.test(o))draw(gesture('✅'));
  else if(/train|ship/.test(a)){
   if(/port$/.test(o))obj('⚓');
   if(/platform/.test(l))loc('🚉');
   draw(gesture(/train/.test(a)?'🚆':'🚢'));
  }
  else if(o&&/tip/.test(o)){obj('🪙');draw(gesture('🪙'))}
  else if(o&&l&&(v==='put'||w==='lay'))draw(place(item(),l,l));
  break;
 case 'learn':
  if(/good and evil/.test(o))obj(pair('😇','😈'));
  if(/table manners/.test(o))obj('🍽️');
  if(/gut/.test(o))obj(art(({line})=>{
   for(let i=0;i<4;i++)line(-18,-16+i*11,18,-16+i*11,'#dc7a56',8);
   for(let i=0;i<3;i++){const x=i===1?-18:18;line(x,-16+i*11,x,-5+i*11,'#dc7a56',8)}
   line(-18,17,-18,24,'#dc7a56',8);
  }));
  if(/units/.test(o))obj('📑');
  if(/truth/.test(o))obj('✅');
  break;
 case 'lend':case 'provide':case 'publish':case 'offer':case 'receive':case 'reclaim':case 'obtain':case 'recapture':case 'relay':case 'redeem':
  if(/storage/.test(o))obj('🧳');
  if(/superficial view/.test(o))obj('👁️');
  if(/harbor/.test(o))obj('⚓');
  if(/first place/.test(o))obj('🥇');
  if(/recognition/.test(o))obj('🏅');
  if(/kind treatment/.test(o))obj('💗');
  if(/more space/.test(o)){obj(gap);draw(gap)}
  else if(o&&o!=='?'&&item()!=='●')draw(transfer(s,item()));
  break;
 case 'lick':case 'nibble':case 'nip':case 'peck':
  if(/seed/.test(o))obj('🌾');
  draw(knock(item(),w==='peck'?'🐔':w==='lick'?'👅':w==='nip'?'🐶':'🐭'));break;
 case 'lie':if(/grass/.test(l))draw(art(({glyph,t,line})=>{line(-27,19,27,19,green,6);glyph('🧍',0,8*t,34,1.57*t)}));break;
 case 'lift':if(/baby/.test(o))draw(gesture('👶',false,true));break;
 case 'lighten':draw(production('😊'));obj('😊');break;
 case 'like':case 'love':
  if(/kind of music/.test(o))obj('🎵');
  if(/beginning/.test(o))obj('📖');
  if(/different sports/.test(o))obj(pair('🏀','🎾'));
  if(/dress/.test(o))obj('👗');
  if(/art and music/.test(o))obj(pair('🎨','🎶'));
  if(/bread/.test(o))obj('🍞');
  break;
 case 'line':draw(art(({dot,t})=>{for(let i=0;i<=4*t;i++)for(const d of [-9,9])dot(-19+i*10,d,4,green)}));break;
 case 'linger':draw(plume);break;
 case 'live':
  if(/bird/.test(a))sub('🐦');
  if(/fish/.test(a))sub('🐟');
  if(/animals/.test(a))sub(pair('🐯','🐒'));
  if(/polar bear/.test(a))sub('🐻‍❄️');
  if(/polar bear|animals|snakes|bird|fish|creature/.test(a)){
   const env=/cold/.test(l)?'🧊':/warm/.test(l)?'☀️':/ocean|river/.test(l)?'🌊':/rock/.test(l)?'🪨':'🌴';
   loc(env);draw(plantLife(symbol(a,s.actors[0])==='🐾'?'🌱':env));
  }break;
 case 'load':draw(place(item(),'into',l));break;
 case 'lock':draw(openBook('🔒'));break;
 case 'look':
  if(/for the little cat/.test(m))loc('🐈');
  if(/at the camera/.test(m))draw(openBook('📷'));
  break;
 case 'lose':if(/one glove/.test(o))obj(glove);if(/control/.test(e)&&/bike|bicycle/.test(o))draw(art(({glyph,t,wave})=>glyph('🚲',wave*4,0,36,t*.85)));break;
 case 'lower':if(/voice/.test(o))draw(art(({t,glyph})=>glyph('🔈',0,0,48-27*t)));break;
 case 'make':
  if(/arrangement of chairs/.test(a))sub(pair('🪑','🪑'));
  else if(/closeness of the station/.test(a))sub('🚉');
  else if(/addition of a window/.test(a)){sub('🪟');if(o==='it')obj('🛋️')}
  else if(/flowers/.test(a))sub('💐');
  else if(/road closure/.test(a))sub('🚧');
  else if(/lack of sleep/.test(a))sub('🥱');
  else if(/sense of humor/.test(a))sub('😄');
  else if(/motion of the boat/.test(a))sub('⛵');
  else if(/piano performance/.test(a))sub('🎹');
  else if(/air pollution/.test(a))sub(plume);
  else if(/width of this table/.test(a))obj('🪑');
  if(/ticks/.test(o))obj('🕰️');
  else if(/audience/.test(o))obj('👥');
  else if(/everything/.test(o))obj('📋');
  else if(/answer/.test(o))obj('📝');
  else if(/funn[y] faces/.test(o))obj('🤪');
  else if(/web\b/.test(o)&&/spider/.test(a))obj('🕸️');
  else if(/paste/.test(o))obj('🥣');
  else if(/snowball/.test(o))obj(snowball);
  else if(/\bcard$/.test(o))obj('💌');
  else if(/local delicacy|pork dish/.test(o))obj(/fish/.test(m)?'🐟':'🥩');
  else if(/\bspace\b/.test(o))obj(gap);
  if(v==='change')draw(effect(m)||production(item()));
  else if(/impression/.test(o)){obj('😊');draw(production('👍'))}
  else if(/\bcurve/.test(o)){obj(roadBend);draw(roadBend)}
  else if(/drawings/.test(o))draw(handwriting());
  else if(v==='knit'||/knot/.test(o))draw(knot);
  else if(/friend/.test(o)&&v==='make')draw(production('🤝'));
  else if(/\bspace\b/.test(o))draw(gap);
  else if(v==='fail')draw(production('❌'));
  else if(/\bshadow/.test(o))draw(art(({dot,t})=>dot(-19+20*t,6,6+t*20,'#344763',9)));
  else if(/circuits/.test(o))draw(art(({dot,t})=>{dot(0,0,21,ice,15);dot(23*Math.cos(3*tau*t),17*Math.sin(3*tau*t),5,red)}));
  else if(v==='make'&&o&&item()!=='●')draw(production(/\btable$/.test(o)?table:s.art?.obj||item()));
  else if(/big difference/.test(e))draw(fanOut);
  break;
 case 'manipulate':case 'mould':if(/clay/.test(o))draw(art(({dot,t})=>dot(0,19-t*20,25-13*t,warm,8+t*18)));break;
 case 'mark':if(/fence/.test(a))draw(art(({line,t})=>{for(let i=0;i<6*t;i++)line(-24+9*i,-19,-24+9*i,19,warm,6)}));break;
 case 'marry':draw(production('💍'));break;
 case 'measure':draw(measure(/depth/.test(o)));break;
 case 'meet':
  if(/roads/.test(a))draw(art(({line,t})=>{for(const d of [-18,18])line(-22,d,-22+28*t,d*(1-t),teal,6);line(8,0,25,0,teal,6)}));
  else if(/会う|集まる/.test(s.gloss))draw(art(({glyph,t})=>glyph('🤝',0,0,16+t*28)));
  break;
 case 'melt':draw(melt());break;
 case 'memorize':if(/lines/.test(o))obj('📜');break;
 case 'miss':
  if(/bus/.test(o)){obj('🚌');draw(gesture('🚌'))}
  else if(/movie/.test(o))obj('🎬');
  else if(/swimming/.test(o))obj('🏊');
  break;
 case 'mix':if(/wood ash/.test(o))obj(plume);break;
 case 'move':
  if(/wind/.test(a)){
   if(o.includes('branches'))obj('🌿');
   draw(art(({glyph,wave})=>glyph('🌳',3*wave,0,40,.24*wave)));
  }else if(/backward/.test(e))draw(gesture('🪑',true));
  else if(/earth/.test(a)&&/sun/.test(l))draw(art(({glyph,t,dot})=>{dot(0,0,10,gold);glyph('🌍',23*Math.cos(t*tau),17*Math.sin(t*tau),15)}));
  else if(/submarine/.test(a)){
   const subSea=art(({t,dot,line,box})=>{line(-25,-14,25,-14,blue,4);const x=-10+t*20;dot(x,10,17,teal,8);box(x-5,-2,10,9,teal);dot(x+6,10,2,'white')});
   sub(subSea);draw(subSea);loc('🌊');
  }else if(/bus|train|boat|slug/.test(a))draw(gesture(symbol(a,s.actors[0])));
  break;
 case 'multiply':draw(production('×'));break;
 case 'name':if(o.includes('round')){obj('🔵');draw(production('🏷️'))}break;
 case 'need':
  if(/input/.test(o))obj('💬');
  else if(/material/.test(o)&&/bag/.test(e))obj(towel);
  else if(/food and water/.test(o))obj(pair('🍙','💧'));
  else if(/shoes/.test(o))obj(pair('👟','👟'));
  else if(/quantity of water/.test(o))obj('💧');
  else if(/sheet/.test(o)&&/bed/.test(e))obj(towel);
  else if(/vegetables/.test(o))obj('🥬');
  else if(/transmission/.test(o)&&/car/.test(a))obj('⚙️');
  else if(/brush/.test(o))obj(art(({box,line})=>{line(-23,20,21,-23,teal,8);box(-4,-19,25,20,warm)}));
  break;
 case 'nod':draw(art(({glyph,t})=>glyph('🙂',0,6*Math.sin(tau*t),40,.2*Math.sin(tau*t))));break;
 case 'notice':
  if(/bird/.test(o))obj('🐦');
  else if(/fatigue/.test(o))obj('😓');
  else if(/deduction/.test(o))obj('💴');
  break;
 case 'open':
  if(/wings/.test(o)){obj('🦋');draw(openWing)}
  else if(/umbrella/.test(o))draw(openBook('☂️'));
  else if(/account/.test(o))draw(openBook('🏦'));
  else if(/attachment/.test(o))draw(openBook('📧'));
  else if(/window/.test(o))draw(art(({line,t,box})=>{
   box(-24,-20,48,40,'#9cdaf4');box(-23,-18,46,36,'#fff8ef');
   for(const j of [-1,1]){const x=j<0?-21:21*t;box(x,-16,21*(1-t),32,ice);line(j*22*t,17,j*22*t,-17,warm,3)}
  }));
  else if(/box/.test(o))draw(art(({line,box,t})=>{box(-22,-7,44,27,warm);box(-18,-7,36,8,ink);line(-22,-9,22-10*t,-9-16*t,'#eda95c',7)}));
  break;
 case 'operate':if(/lift/.test(o))draw(gesture('🛗',false,true));break;
 case 'orient':draw(arrowDraw);break;
 case 'organize':case 'organise':draw(sort);break;
 case 'overlap':draw(foliage);break;
 case 'override':obj('⚙️');break;
 case 'overrun':if(/weeds/.test(a))draw(makeSprout);break;
 case 'overturn':draw(art(({glyph,t})=>glyph(item(),0,0,33,3.14*t)));break;
 case 'paint':draw(/door|nails|walls?|gates|bicycle|bike/.test(o)?paintColor(o,m):handwriting());break;
 case 'pass':
  if(/tube/.test(l)){
   loc(art(({line})=>{for(const y of [-10,10])line(-26,y,26,y,blue,5)}));
   draw(art(({line,t,dot})=>{for(const y of [-9,9])line(-26,y,26,y,teal,4);for(let i=0;i<3;i++)dot(((i/3+t)%1)*50-25,0,4,blue)}));
  }else if(/train/.test(a))draw(gesture('🚆'));
  break;
 case 'pay':draw(gesture('🪙'));break;
 case 'pat':
  if(/table/.test(o))draw(art(({line,glyph,t})=>{
   tabletop(line,7);glyph('🖐️',0,-7-12*Math.cos(Math.PI*t)**4,27,.3);
  }));
  else if(o)draw(knock(item(),'🖐️'));break;
 case 'peep':case 'penetrate':
  if(/curtain/.test(e))draw(art(({glyph,box,t})=>{
   glyph(w==='peep'?'🐱':'☀️',0,0,31);
   for(const j of [-1,1])box(j<0?-25:15*t,-23,25-15*t,46,'#cb6061');
  }));break;
 case 'perform':if(/manoeuvre/.test(o))draw(gesture('🚙'));break;
 case 'pierce':case 'prick':draw(art(({line,dot,box,t})=>{
  box(-24,-16,48,36,'#d6e6fc');dot(0,4,8*t,ink);line(-15*t,14*t+4,24-15*t,-19+14*t,warm,4);
 }));break;
 case 'pinch':draw(art(({line,t,dot})=>{dot(0,2,4,ink);for(const d of [-1,1])line(d*17,-17,d*(21-t*14),1,'#db8849',8)}));break;
 case 'plant':if(/bulbs/.test(o))obj('🌷');draw(makeSprout);break;
 case 'play':
  if(/piano|organ\b/.test(e)){
   obj('🎹');
   draw(art(({box,t,line})=>{
    for(let i=0;i<6;i++){box(-27+9*i,-16,8,32,i===Math.floor(5*t)?gold:'white');line(-27+i*9,-16,-27+i*9,16,ink,1)}
    for(const i of [1,2,4,5])box(i*9-30,-16,6,18,ink);
    line(-27,-16,27,-16,ink);line(-27,16,27,16,ink);
   }));
  }else if(/harp/.test(o))obj(harp);
  else if(/fiddle/.test(l))obj('🎻');
  else if(/golf/.test(a))draw(bounce('⛳'));
  else if(/tennis/.test(o))draw(art(({line,t,dot,peak})=>{line(0,18,0,-7,teal,3);dot(-24+t*48,8-30*peak,6,'#b8cb28')}));
  else if(/bears|cats/.test(a))draw(bounce(/bears/.test(a)?'🐻':'🐈'));
  else if(/outside/.test(l))loc('🌳');
  break;
 case 'plow':draw(art(({line,t})=>{for(let i=0;i<4;i++)line(-19,-18+i*12,-19+40*t,-18+i*12,warm,7)}));break;
 case 'plug':draw(art(({dot,t,box})=>{dot(0,13,18,ink,7);box(-12,-18+t*22,24,12,warm)}));break;
 case 'plunge':draw(art(({glyph,t,line})=>{line(-24,13,24,13,blue,5);glyph('🏊',0,-16+29*t*t,26)}));break;
 case 'poison':draw(production('⚠️'));break;
 case 'poke':draw(art(({dot,line,t})=>{dot(0,16,19,warm,7);line(0,-2+t*18,17,-25+t*18,ink,4)}));break;
 case 'pop':if(/grape/.test(o))draw(knock('👄','🍇'));break;
 case 'pour':
  if(/mixture/.test(o))obj('🥣');
  draw(art(({line,t,glyph})=>{
   glyph(/tea/.test(o)?'🫖':'🥣',-14,-14,25,-.58*t);line(-7,-9,-1,13,/tea/.test(o)?warm:gold,2+5*t);glyph(/tea/.test(o)?'🍵':'🥣',1,16,27);
  }));break;
 case 'practice':if(/sequence of movements/.test(o))obj('💃');break;
 case 'praise':draw(production('👏'));break;
 case 'pray':draw(production('🙏'));break;
 case 'prefer':
  if(/carrots/.test(o))obj(pair('🥕','🍲'));
  if(/classrooms/.test(o))obj(pair('🏫','🌳'));
  if(/literature/.test(o))obj(pair('📗','📖'));
  break;
 case 'prepare':
  if(/programme/.test(o))obj('📋');
  if(/field/.test(o))draw(makeSprout);
  else if(/dinner|snacks/.test(o))draw(production('🍳'));
  else draw(handwriting());
  break;
 case 'present':if(/view of/.test(o))obj('💭');break;
 case 'press':
  if(/creases/.test(o))obj('👖');
  draw(art(({line,t,glyph})=>{line(-23,19,23,19,warm,7);glyph(/creases/.test(o)?'👖':/flower/.test(o)?'🌼':'👍',0,-13+19*t,24);line(-24,-28+t*21,24,-28+t*21,ink,6)}));break;
 case 'prevent':if(/cover/.test(a))sub('☂️');break;
 case 'print':draw(production('🖨️'));break;
 case 'process':if(/food/.test(o))draw(art(({dot,t})=>{for(let i=0;i<5;i++)dot((i-2)*11*t,Math.sin(i*t)*12,11-7*t,warm)}));break;
 case 'produce':if(o)draw(production(item()));break;
 case 'propagate':draw(fanOut);break;
 case 'puff':if(/smoke/.test(a)){sub(plume);draw(plume)}break;
 case 'pull':if(/carriage/.test(o))obj('🛒');break;
 case 'pump':draw(gesture('💧',false,true));break;
 case 'punch':if(/pillow/.test(o))obj(pillow);if(o)draw(knock(s.art?.obj||item()));break;
 case 'puncture':if(/nail/.test(a))sub(pin);if(/tire|tyre/.test(o)){obj(tire);draw(knock(tire,'📌'))}break;
 case 'push':if(v!=='open')draw(art(({glyph,t,arrow})=>{
   const y=/ramp/.test(l)?14-28*t:0;
   arrow(-25,y,11,y);glyph('✋',-14+25*t,y-3,22);
  }));break;
 case 'place':case 'put':
  if(v==='wear'||v==='hurt')break;
  if(v==='display'&&/shelves/.test(o)){obj(drawShelf);draw(production('🪛'));break}
  if(!o||o==='?')break;
  obj(placementNoun(o));
  if(o==='them'&&/away/.test(e)&&/towels?/i.test(main?.obj))obj(towel);
  draw(place(s.art?.obj||item(),/away/.test(e)?'away':l,l));
  break;
 case 'puzzle':draw(production('❓'));break;
 case 'quench':draw(art(({glyph,t})=>glyph('💧',0,11*t,44-29*t)));break;
 case 'quiver':draw(art(({glyph,t})=>glyph('🐦',5*Math.sin(t*tau*4),0,36)));break;
 case 'quote':obj('📜');draw(production('“ ”'));break;
 case 'raise':case 'rally':draw(gesture(/baton/.test(o)?'🪄':/hand/.test(o)?'✋':/elbow/.test(o)?'💪':'●',false,true));break;
 case 'rattle':draw(art(({glyph,t})=>glyph('🍽️',6*Math.sin(3*tau*t),0,35)));break;
 case 'reach':
  if(/crest/.test(o))obj('⛰️');
  if(/settlement/.test(o))obj('🤝');
  if(/shelf/.test(o))obj(drawShelf);
  draw(art(({line,t,dot})=>{line(-24,0,23,0,ice,4);line(23,-11,23,11,ink,4);dot(-24+44*t,0,6,teal)}));break;
 case 'read':if(/poets/.test(a))obj('📜');if(/column/.test(o))obj('📰');if(/\bsign\b/.test(o))obj('🪧');break;
 case 'rebound':draw(art(({line,t,glyph})=>{line(20,22,20,-22,warm,7);glyph('⚽',6-Math.abs(t-.5)*56,14-28*t,18)}));break;
 case 'recoil':draw(art(({glyph,t})=>{glyph('🔊',15,0,26);glyph('😧',-10-11*t,0,21)}));break;
 case 'recover':case 'refresh':case 'rejuvenate':case 'relieve':draw(production('😊'));break;
 case 'recruit':draw(production('🤝'));break;
 case 'reduce':if(/gases/.test(o))obj(plume);break;
 case 'reflect':if(/water/.test(a))draw(art(({g,glyph,t,line})=>{
  line(-24,0,24,0,blue,4);glyph('☁️',0,-14,25);g.scale(1,-1);g.globalAlpha=.3+t*.48;glyph('☁️',0,-14,25);
 }));break;
 case 'regenerate':draw(makeSprout);break;
 case 'regress':if(/language/.test(a))sub('🔤');draw(art(({arrow,t})=>arrow(-16,-21,-15+t*32,-21+t*43)));break;
 case 'reign':draw(production('👑'));break;
 case 'release':if(/fish/.test(o))draw(gesture('🐟'));break;
 case 'remain':
  if(/paint/.test(a)&&/cheek/.test(l))draw(art(({glyph,dot,t})=>{glyph('🙂',0,0,44);dot(12,6,3+t*2,blue)}));
  if(/apples/.test(a)&&/basket/.test(l))draw(art(({glyph,t})=>{glyph('🧺',0,7,42);for(const i of [-1,1])glyph('🍎',i*7,-7,13+3*t)}));
  break;
 case 'remember':if(/words/.test(o))obj('🔤');break;
 }
}
