import {inkText} from './paper.js';
// Meaning panels share the same clock as the character rig. Geometry is
// expressed in a 64-unit square to work in the picker as well as playback.
import {art,shapes} from './property.js';
import {rig} from './rig.js';
import {nounDetail,drawNounDetail} from './nounArt.js';
const ink='#254465',red='#d7474f',gold='#edac3e',brown='#b97948',green='#18876c',blue='#387ac2',aqua='#8edbea',cream='#fff9e6',white='#fff',tau=2*Math.PI;
const panel=fn=>(g,x,y,d,t=1,reverse)=>{
 g.save();g.translate(x,y);g.scale(d/64,d/64);
 g.textAlign='center';g.textBaseline='middle';g.lineJoin=g.lineCap='round';
 function oval(x,y,a,b,c){g.beginPath();g.ellipse(x,y,a,b,0,0,tau);g.fillStyle=c;g.fill()}
 function rect(x,y,w,h,c,r=2){g.beginPath();g.fillStyle=c;g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h);g.fill()}
 function line(c,w,...p){g.beginPath();g.strokeStyle=c;g.lineWidth=w;for(let i=0;i<p.length;i+=2)i?g.lineTo(p[i],p[i+1]):g.moveTo(...p.slice(0,2));g.stroke()}
 function put(k,x=0,y=0,z=40,c=ink,m=z*1.32){
   if(!k)return;
   if(typeof k==='function'){g.save();k(g,x,y,z,t,reverse);g.restore()}
   else if(shapes.has(k)){g.save();g.translate(x,y+(k==='flower'?z*.35:0));rig.symbol(g,k,k==='flower'?z*.62:z);g.restore()}
   else {g.fillStyle=c;g.font='bold '+z+'px system-ui,Noto Color Emoji,sans-serif';inkText(g,k,x,y,z,m,t)}
 }
 function arrow(x,y,u,v,c=green){const a=Math.atan2(v-y,u-x);line(c,3,x,y,u,v);line(c,3,u-7*Math.cos(a-.6),v-7*Math.sin(a-.6),u,v,u-7*Math.cos(a+.6),v-7*Math.sin(a+.6))}
 const wave=Math.sin(t*tau),peak=Math.sin(t*Math.PI);
 fn({g,t,reverse,wave,peak,oval,rect,line,put,arrow});
 g.restore();
};
const note=(text,color=ink)=>panel(({put})=>put(text,0,0,29,color,64));
const duo=(a,b)=>panel(({put,peak})=>{put(a,-11,-8,36);put(b,14,12,28+6*peak)});
const noun=(t,entity)=>{
 const detail=nounDetail(t);
 return detail?((g,x,y,d)=>drawNounDetail(g,detail,x,y,d)):art(t,entity);
};
const set=(s,slot,key)=>{if(!key)return;s.art={...s.art,[slot]:key};if(slot==='subj')s.rig=false};
function pick(t,map){
 for(const [pattern,k] of map)if(pattern.test(t))return k;
}
const satchel=c=>panel(({rect,line,oval})=>{
 line(ink,4,-11,-12,-9,-26,9,-26,11,-12);rect(-25,-19,50,43,ink,9);rect(-22,-16,44,37,c,7);
 rect(-20,-10,40,13,'#ffffff60',5);rect(-6,-1,12,10,ink);oval(0,4,3,3,gold)
});
const eyes=c=>panel(({oval,wave})=>{
 for(const i of [-13,13]){oval(i,0,14,17,ink);oval(i,0,12,15,white);oval(i+2*wave,0,9,12,c);oval(i+2*wave,0,4,9,ink);oval(i-2,-5,2.5,3,white)}
});
const bottle=panel(({line,rect,t})=>{
 line('#96cce2',1.5,0,-1,0,1+17*t);line('#96cce2',1.5,-3,15*t,0,3+15*t,3,15*t);
 line(blue,3,-7,-27,-7,-15,-14,-8,-14,25,14,25,14,-8,7,-15,7,-27,-7,-27);rect(-10,-26,20,4,blue);rect(-10,-6,4,26,'#b5ecf7');
});
const battery=panel(({rect,wave})=>{
 rect(-26,-14,50,28,ink);rect(22,-7,6,14,ink);rect(-22,-10,42,20,cream);rect(-20,-8,5,16,red);rect(-22,-10,42,20,'#ff0000'+(wave>0?'1a':'00'));
});
const stripe=(c,n,vertical=false)=>panel(({rect})=>{
 rect(-26,-22,52,44,vertical?'#fbcb81':'#efac4c',6);
 for(let i=0;i<n;i++)vertical?rect(-19+i*15,-22,8,44,c):rect(-25,-18+i*36/(n-1),50,6,c)
});
const layer=panel(({rect,peak})=>{
 for(let i=0;i<3;i++){const y=(i-1)*(12+peak*5);rect(-24,y-6,48,11,i===1?'#e87971':brown);rect(-24,y-6,48,4,cream)}
});
const bars=(a,b)=>panel(({rect,line})=>{rect(-26,19-a,21,a,blue);rect(5,19-b,21,b,green);line(ink,3,-28,21,28,21)});
const grain=(color,grain)=>panel(({rect,line})=>{rect(-26,-22,52,44,color,5);for(let i=-14;i<20;i+=9)line(grain,2,-22,i,-10,i+2,6,i-1,22,i)});
const water=(level,waves=0)=>panel(({rect,wave,line})=>{
 rect(-29,-22,58,44,'#dcf6ff');rect(-29,22-level,58,level,aqua);
 for(let i=0;i<2;i++){const y=22-level+i*6;line(blue,2,-28,y,-13,y+wave*waves,1,y,16,y-wave*waves,28,y)}
});
const sky=(c,stars=false,change=false)=>panel(({g,t,rect,oval,put,peak})=>{
 if(change){
   rect(-29,-23,58,46,'#79c3f7',8);
   g.globalAlpha*=t;
 }
 rect(-29,-23,58,46,c,8);
 if(stars){for(let i=0;i<8;i++)put('✦',-21+i%4*14,-12+(i%3)*12,8+(i%3)*peak*3,cream)}
 else if(c==='#223362'){
   oval(9,-8,9,9,cream);oval(5,-12,8.5,8.5,c);
   for(let x of [-17,-8,18])put('✦',x,6+6*Math.sin(x),5+3*peak,cream)
 }else{
   oval(-14,-10,6,6,'#ffe48a');
   g.translate(-14+28*t,0);oval(-5,10,9,3.5,white);oval(0,7,6,6,white);oval(6,10,7,3.5,white)
 }
});
function relation(s,a,b){
 const levels=/^on the (first|second|third|upper|top|ground) floor$/.exec(b);
 const on=/^on (?:my|the|this|a) (.*)$/.exec(b);
 const inBox=/^(?:in|inside) (?:the |my |a )?(?:top drawer|garage|closet|blue bag|bag|big pot|box|drawer)/.test(b);
 const near=/^(behind|between|in the background of|outside|near|at the rear of|beyond|beside|opposite|close to|below|at the bottom|in the middle)\b/.exec(b);
 if(!levels&&!inBox&&!near&&!(on&&/chair|shelf|table|shoulder|list|street/.test(on[1])))return;
 const ref=near?.[1],obj=b.replace(/^(?:behind|between|in the background of|outside|near|at the rear of|beyond|beside|opposite|close to|below|at the bottom|in the middle) /,'');
 const k=pick(a,[[/bathroom/,'🚻'],[/classroom/,'🏫'],[/name/,note('A',blue)],[/shoes$/,duo('👟','👟')],[/kitchen/,panel(({rect,put})=>{rect(-28,-9,56,33,brown);rect(-29,-10,58,6,ink);rect(-11,1,22,19,cream);put('🍳',0,-18,24)})],[/forest/,panel(({put})=>{for(let i of [-1,1,0])put('🌲',i*18,i?0:8,i?33:39)})],[/entrance/,'🚪'],[/bus terminal/,'🚏'],[/^the keys/,duo('🔑','🔑')],[/coats/,'🧥'],[/blue cap/,'🧢']])||noun(a,s.actors[0]);
 if(!k||s.cast.length)return;
 const h=pick(obj,[[/village|house/,'🏠'],[/parks/,'🌳'],[/parking/,'🅿️'],[/station/,'🚉'],[/name/,note('B',green)],[/library/,'🏛️'],[/door/,'🚪'],[/window/,'🪟'],[/sea/,water(27,4)],[/bridge/,'🌉']])||noun(obj,s.actors[1]);
 if(!h&&near&&!/middle|bottom|background/.test(ref)&&!/near the end/.test(b))return;
 s.layout=panel(({t,rect,line,oval,put,peak})=>{
   if(levels){
     const n=({first:1,second:2,ground:1})[levels[1]]||3;
     rect(-24,-30,48,60,brown);for(let i=1;i<=3;i++){const y=40-i*20;rect(-22,y-9,44,18,i===n?'#ffdb79':cream);put(i+'F',-12,y,8,i===n?red:ink)}
     put(k,8,40-n*20,15+3*peak);
   }else if(on){
     if(/shoulder/.test(b)){put('👕',-4,7,45);put(k,12,0,23+6*peak);return}
     if(/list/.test(b)){put('📋',0,0,54);put(k,0,1,15+5*peak);return}
     if(/table|chair/.test(b))for(let i of [-18,18])rect(i-1,8,4,19,brown);
     if(/chair/.test(b))rect(-23,-24,5,34,brown);
     rect(-26,6,52,5,/street/.test(b)?ink:brown);oval(1,5,15,2,'#752f2730');put(k,1,-9,27+peak*2);
   }else if(inBox){
     const bag=/bag/.test(b),color=bag?blue:/pot/.test(b)?ink:brown;
     if(bag)line(ink,3,-15,-13,-10,-28,10,-28,15,-13);
     rect(-26,-20,52,44,color,6);rect(-22,-16,44,35,cream);
     if(/garage/.test(b))line(brown,4,-29,-15,0,-28,29,-15);
     if(/drawer/.test(b)){rect(-22,-15,44,18,'#f9d67f');line(brown,3,-22,4,22,4);put(k,0,-6,20+5*peak)}
     else{put(k,0,0,30+3*peak);rect(-25,8,50,15,color+'b0')}
   }else if(/behind|rear|background|beyond/.test(ref)){
     if(/rear/.test(ref)&&/kitchen/.test(a)){
       rect(-25,-24,50,48,brown);rect(-22,-21,44,42,cream);
       rect(-22,-21,44,22,'#adcbb8');line(brown,2,-22,1,-5,1);line(brown,2,5,1,22,1);
       put(k,0,-10,22+4*peak);put('🚪',0,19,12);
     }else if(/background/.test(ref)){
       rect(-30,-23,60,46,brown);rect(-27,-20,54,40,'#c5e9f3');
       put(k,0,-5,32);rect(-27,5,54,15,'#84b87a');put('🌳',13,8,11+9*t);
     }else{put(k,-9,-11,26+5*peak);put(h||'🏠',9,9,30+9*t)}
   }else if(ref==='between'){put(h,-23,5,18);put(h,23,5,18);put(k,0,3,19+7*peak)}
   else if(ref==='below'||ref==='at the bottom'){
     if(h&&ref==='below')put(h,0,-13,25);
     line(ink,2,-24,25,24,25);put(k,0,12,19+6*peak);
   }else if(ref==='in the middle'){rect(-30,-23,60,46,'#ffde92');put(k,0,0,28+7*peak)}
   else if(/near the end/.test(b)){
     put('🎞️',0,-9,34);line(ink,3,-25,14,25,14);line(red,2,25,8,25,20);oval(18,14,3+2*peak,3+2*peak,red);
   }
   else{if(ref==='opposite'||ref==='outside')rect(-3,-25,6,50,'#a5b0c5');put(k,-15,0,24+6*peak);put(h,15,0,27)}
 });
}
const stateHeads=[
 [/sum of these two/,note('＋')],[/price|cost|total|fare|estimate/,'💰'],[/length of this table/,noun('table')],[/duty|cleaning/,'🧹'],
 [/sense of smell/,'👃'],[/programs/,'💻'],[/height of .*tree/,'🌳'],[/operation of .*machine/,'⚙️'],[/part of .*movie/,'🎞️'],[/title of .*book/,'📕'],
 [/hands/,'👐'],[/weather/,'⛅'],[/kitchen$/,'🍳'],[/beauty of .*lake|surface of .*lake/,water(31,1)],[/reaction to .*gift/,'🎁'],
 [/umbrella by/,'☂️'],[/blade/,'🔪'],[/voice/,'🗣️'],[/half of .*book/,'📖'],[/flesh of .*peach/,'🍑'],[/sound/,'🔊'],
 [/making tea/,'🍵'],[/battery/,battery],[/math/,'🔢'],[/resolution|intention/,'💭'],[/schedule/,'📅'],[/old prison/,'🔒'],
 [/instruments/,'🎺'],[/science/,'🔬'],[/jobs/,'💼'],[/mind|logic/,'🧠'],[/food$/,'🍽️'],[/fresh fruit/,'🍎'],[/first item/,'📋'],[/photograph/,'🖼️'],
 [/everything/,'🧳'],[/favorite thing about summer/,'🌞'],[/distance between .*school/,duo('🏫','🏫')],[/door handle/,'🚪'],[/^parking/,'🅿️'],
 [/provision of clean water/,'💧'],[/walls of/,'🧱'],[/pair of shoes|heel of this shoe/,duo('👟','👟')],[/customs of/,'🏘️'],[/fear of dogs/,duo('🐶','😨')],
 [/sky$/,sky('#69c4ef')],[/flowers in/,'🌷'],[/stars/,'⭐'],[/moon/,'🌕'],[/chocolate cake/,'🍰'],[/behavior/,'🧒'],[/salad dressing/,'🥗'],[/plum/,'🟣'],[/green apple/,'🍏'],
 [/rush for tickets/,duo('👥','🎟️')],[/gardener/,'👩‍🌾'],[/my name/,note('A')]
];
const stateObjects=[
 [/twenty dollars plus/,note('$20 +')],[/twenty dollars/,note('$20')],[/twenty$/,note('20')],[/five hundred dollars/,note('$500')],[/minus the discount/,note('$50 −')],[/two meters/,note('2 m')],[/fifth grade/,note('5年')],[/reading twice/,duo('📖',note('×2'))],
 [/red or blue/,duo(satchel(red),satchel(blue))],[/duty/,'📋'],[/domain/,'🎶'],[/mild/,'🌤️'],[/incompatible/,duo('💻','❌')],[/simple and clear|surprisingly simple/,'✅'],
 [/complement to her coat/,duo('🧣','🧥')],[/reward/,'🏅'],[/preventive/,'🛡️'],[/heavy sleeper/,'💤'],[/within five minutes/,duo('🚶',note('5分'))],
 [/immune/,'🛡️'],[/rules of this game/,'🎲'],[/essential|necessity/,'❗'],[/typical/,'📆'],[/full of rice/,'🍚'],[/plants/,'🌱'],
 [/steel and stone/,duo(grain('#9faebf','#77899f'),'🪨')],[/rubber/,'🛞'],[/made .*wood/,'🪵'],[/functional/,'✅'],[/school day/,'🏫'],
 [/pleased|glad|proud|manifestation of happiness/,duo('😊','✨')],[/upset about/,duo('😟','📰')],[/angry about|frightened by|fearful of/,duo('🔊','😣')],[/ready to discuss/,'💬'],[/very responsible/,'🛡️'],
 [/variable|volatile|state of flux/,'📈'],[/dusty/,duo('💨','🧹')],[/students$/,'🧑‍🎓'],[/block away/,'🏘️'],[/what i wanted/,'😍'],[/to help/,'🤝'],
 [/nearly at the station/,'🚉'],[/derivative/,duo(note('A'),note('A′'))],[/tenderness/,'💕'],[/linen|cotton|silk/,grain('#faf8e6','#d8d1ba')],[/leather/,grain('#af6744','#87401e')],
 [/made .*wool/,'🧶'],[/made .*glass/,bottle],[/made .*plastic/,grain('#a3e5e7','#69b7bb')],[/slate/,grain('#677c94','#425579')],[/made .*brass/,grain('#dfae49','#f9d270')],
 [/made .*copper/,grain('#ca7544','#f2a06a')],[/made .*(?:metal|iron)/,grain('#94a3b9','#d8e0ed')],[/made .*gold/,grain('#f1b734','#ffea92')],[/red brick/,'🧱'],[/made .*milk|^milk$/,'🥛'],
 [/in (?:a )?good (?:condition|state)/,'✅'],[/different from/,'≠'],[/morning ritual/,duo('☀️','🍵')],[/common in/,'🏘️'],[/math/,'🔢'],[/hard for me/,'😓'],
 [/too low|^low$|^lower$/,bars(40,12)],[/at tennis/,'🎾'],[/at soccer/,'⚽'],[/^zero$/,note('0')],[/picnic/,'🧺'],[/mile from/,duo('🏨',note('1 mi'))],
 [/speaking/,'🎤'],[/human body/,'🧍'],[/to read/,'📚'],[/last bus/,'🚌'],[/full of meetings/,duo('📅','👥')],[/health/,'❤️‍🩹'],[/taboo/,'🚫'],
 [/collector of old coins/,'🪙'],[/full .*books/,'📚'],[/different in size/,bars(36,16)],[/equal in size/,bars(30,30)],[/big and clean/,duo('🏫','✨')],[/hollow/,panel(({oval})=>{oval(0,0,21,26,brown);oval(0,0,13,17,ink)})],
 [/favorite subject/,'📚'],[/school band/,'🎺'],[/save water/,duo('🚰','💧')],[/scarce/,bars(33,6)],[/fortune/,'🍀'],[/education/,'👩‍🏫'],[/useless/,'❌'],[/culture/,'🌍'],
 [/songs/,'🎶'],[/ideas/,'💡'],[/ready for the trip/,'🧳'],[/summer memories/,duo('🌴','💭')],[/absent/,duo('🪑','❌')],[/^left$/,note('0')],[/inactive|idle/,'⏸'],
 [/afraid of dogs/,duo('🐕','😨')],[/very young/,'🌱'],[/^short$/,note('↔')],[/tall$/,bars(16,44)],[/flowers/,'🌷'],[/hazard/,'⚠️'],[/fully booked/,duo('🏨',note('満',red))],
 [/delayed|cause of the delay/,'⏳'],[/offense/,'🚫'],[/friday/,note('金')],[/long and black/,'👩🏻'],[/indication of rain/,'🌧️'],[/^high$/,bars(10,42)],
 [/good friends/,'🤝'],[/^(a |one of the foremost )?teachers?\b/,'🧑‍🏫'],[/slack/,panel(({g,wave})=>{g.strokeStyle=brown;g.lineWidth=5;g.beginPath();g.moveTo(-26,-18);g.quadraticCurveTo(0,48+5*wave,26,-18);g.stroke()})],
 [/alien to/,'❓'],[/awkward/,'😬'],[/loose on/,'👣'],[/warm and comfortable/,duo('☀️','🛋️')],[/smaller/,bars(38,11)],[/brighter/,duo('💡','✨')],[/shocked/,'😲'],[/stark|plain/,note('□')],[/pale/,'😨'],
 [/madness/,'😵'],[/detached|indifferent/,'😐'],[/immature/,'👶'],[/infinite stars/,sky('#203164',true)],[/different from yesterday/,'≠'],[/sweet and soft|soft and sweet|sweet and fresh/,'😋']
];
function states(s,a,b){
 relation(s,a,b);
 if(s.layout)return;
 set(s,'subj',pick(a,stateHeads));
 set(s,'obj',pick(b,stateObjects));
 if(/cake|meal|salad|soup|fruit|peach|orange|apples?/.test(a)&&/\bgood\b|sweet|delicious/.test(b))set(s,'obj','😋');
 if(a==='it'&&/cold|late|dark/.test(b))set(s,'subj',/cold/.test(b)?'🌡️':/late/.test(b)?'🕙':sky('#273568',true));
 if(/weather/.test(a))set(s,'obj',pick(b,[[/fine|nice/,'🌤️'],[/bad|terrible/,'⛈️']])||s.art?.obj);
 if(/banana.* on the table/.test(a))s.layout=panel(({put,rect,peak})=>{rect(-28,7,56,5,brown);for(let i of [-21,21])rect(i,10,4,18,brown);put('🍌',0,-9,30+4*peak)});
 if(/chair/.test(a)&&/unstable/.test(b))s.layout=panel(({g,put,wave})=>{g.rotate(.25*wave);put('🪑',0,0,49)});
 if(/ruler/.test(a)&&/flexible/.test(b))s.layout=panel(({g,peak})=>{g.lineWidth=8;g.strokeStyle=gold;g.beginPath();g.moveTo(-26,-12);g.quadraticCurveTo(0,60*peak-12,26,-12);g.stroke()});
 if(/bottle/.test(a)&&b==='empty')s.layout=bottle;
 if(/sky/.test(a))s.layout=sky(/dark|night/.test(a+b)?'#223362':'#60b7ee',/stars/.test(b),s.word==='get');
 if(/clouds/.test(a)&&/pink/.test(b))s.layout=panel(({oval,wave})=>{for(let i=-1;i<=1;i++)oval(i*14+wave*2,Math.abs(i)*6,14,14,'#f3a4b2')});
 if(/walls/.test(a)&&/yellow/.test(b))s.layout=panel(({rect,t,line})=>{
   rect(-30,-20,60,40,'#ffeea9');rect(-30,-20,60*t,40,'#ffda43');
   rect(-18,-13,36,20,brown);rect(-16,-11,32,16,green);line(white,1,-10,-5,6,-5);
   for(let x of [-21,0,21]){rect(x-9,11,18,4,brown);line(brown,2,x-6,15,x-6,20);line(brown,2,x+6,15,x+6,20)}
 });
 if(/water|lake|sea/.test(a)&&/shallow|calm|smooth/.test(b))s.layout=water(/shallow/.test(b)?10:30,1);
 if(/sun/.test(a)&&b==='high')s.layout=panel(({put,line,peak})=>{put('☀️',0,-15-peak*2,26);line(green,4,-27,22,27,22)});
 if(/snow/.test(a)&&/deep/.test(b))set(s,'obj',bars(6,46));
 if(/battery/.test(a))set(s,'obj','🪫');
 if(/tea/.test(a)&&/bitter/.test(b))set(s,'obj',duo('🍵','😖'));
 if(/bike/.test(a)&&/red/.test(b))set(s,'obj','🔴');
 if(/^(?:hot|cold|wet|tired|fresh|yellow)$/.test(b)&&s.art?.subj)set(s,'obj',({hot:'🥵',cold:'❄️',wet:'💧',tired:'😫',fresh:'✨',yellow:'🟡'})[b]);
 // Prefer the word's effect on the subject to an unrelated analogy.
 const direct=pick(b,[
   [/^convenient/,duo('✅','⏱️')],[/very good$|good for everyone|good on you/,'👍'],[/^too big/,bars(14,44)],
   [/^very sharp$/,'🔪'],[/awake/,'👀'],[/likely to finish/,duo('🏁','?')],[/very neat/,'✨'],
   [/awkward/,duo('😬','🧑‍🏫')],[/loose$/,'🔩'],[/^very useful/,'👍'],[/^very comfortable|^comfortable/,'😌'],
   [/^smooth/,'✨'],[/^blessed/,'😇'],[/family memory/,duo('👪','💭')],[/free for/,note('0円')],[/too tight/,note('→←')],
   [/^about .*crime/,'🚨'],[/full of books/,'📚'],[/^partly painted/,grain('#ffa677',cream)],[/new.*songs/,'🎼'],
   [/busy/,duo('⏰','💨')],[/morning ritual/,duo('🌅','🔁')],[/books and magazines/,duo('📚','📰')],[/of our visit/,duo('🖼️','✅')]
 ]);
 if(direct)set(s,'obj',direct);
 if(/study|^science|public transport|tablecloth|thing about summer|two pieces|contr[a]st between|^her agitation|^this site|sweater|arrival at the hotel|^the essence of/.test(a))set(s,'subj',pick(a,[
   [/public transport/,duo('🚌','🚆')],[/tablecloth/,grain(cream,'#c5d6ed')],[/thing about summer/,'🌞'],[/two pieces/,duo('🧩','🧩')],[/contrast between/,duo('🏚️','🏙️')],[/agitation/,'😰'],[/this site/,'🌳'],[/sweater/,'👕'],[/hotel/,duo('🏨','📍')],[/essence/,'💬']
 ]));
 if(/bicycle pedal/.test(a)&&/loose/.test(b))s.layout=panel(({put,rect,wave})=>{
   put('🚲',0,-3,43);rect(-2,7+wave*4,12,5,red)
 });
 if(/bottle/.test(a)&&/made of/.test(b))set(s,'subj',bottle);
 if(/pot$/.test(a)&&/copper/.test(b))set(s,'subj',soup);
 if(/hair$/.test(a)&&/black/.test(b))s.layout=portrait(true);
 if(/stars|trees|flowers/.test(a)&&/beautiful/.test(b))s.layout=panel(({put,peak})=>{
   const k=/stars/.test(a)?'⭐':/trees/.test(a)?'🌳':'🌷';for(let i=-1;i<=1;i++)put(k,18*i,i?7:-5,19);put('✦',18,-15,8+peak*10,gold)
 });
 if(/moon/.test(a)&&/big/.test(b))s.layout=panel(({put,t})=>put('🌕',0,0,23+27*t));
 if(/book/.test(a)&&/easy to read/.test(b))set(s,'obj',duo('📖','✅'));
 if(/soup/.test(a)&&/big pot/.test(b))s.layout=soup;
 if(/fruit/.test(a)&&/breakfast/.test(b))set(s,'obj',duo('🌅','🍽️'));
 if(/two wives/.test(a)){s.cast=['she','you']}
 if(/students/.test(a)&&/absent/.test(b))s.layout=panel(({put,t})=>{for(let i=-1;i<=1;i++){put('🪑',i*19,6,18);if(t>=(i+1)*.32)put('×',i*19,-11,19,red)}});
 if(/chocolate cake/.test(a))set(s,'subj',layer);
 if(/rope/.test(a)&&/slack/.test(b))s.layout=panel(({g,t,oval})=>{
   g.strokeStyle=brown;g.lineWidth=4;g.beginPath();g.moveTo(-26,-11);g.quadraticCurveTo(0,-11+54*t,26,-11);g.stroke();
   for(const x of [-26,26])oval(x,-11,4,4,ink);
 });
 if(/bike/.test(a)&&/red/.test(b))s.layout=panel(({oval,line,t})=>{
   for(const x of [-18,18]){oval(x,9,12,12,ink);oval(x,9,10,10,cream)}
   line(ink,3,-14,-12,-6,-12);line(ink,3,10,-16,17,-16);
   line(t>.24?red:'#ad7870',3,-18,9,-9,-6,0,9,-18,9,-9,-6,12,-6,0,9,-11,-12);line(red,3,10,-16,18,9);
 });
 if(/empty room/.test(a))s.layout=panel(({g,rect,line,t})=>{
   g.scale(.85+.15*t,.85+.15*t);rect(-29,-21,58,43,'#e2deca');rect(-17,-15,34,26,'#fffdf1');
   for(let i of [-1,1])line('#bebaaa',1,17*i,11,29*i,22)
 });
 if(/clouds/.test(a)&&/pink/.test(b))s.layout=panel(({oval,t})=>{for(let j=-1;j<=1;j++)oval(j*14+2*t,Math.abs(j)*6,14,14,'rgb(243,'+Math.round(235-73*t)+','+Math.round(244-66*t)+')')});
 const mood=/^(?:(?:extremely|so|truly|highly|rather|very|a little|really) )?(glad|happy|upset|angry|afraid|pleased|shocked|excited|ready|tired|frightened|worried|proud|surprised|anxious|nervous|lonely|sad|disappointed|mad|bored|kind|sick|grateful|ashamed|embarrassed|sorry|relaxed)\b/.exec(b);
 if(mood&&s.cast.length){
   s.mood=({mad:'angry',shocked:'surprised',grateful:'glad',lonely:'sad',sorry:'sad',disappointed:'sad',frightened:'afraid',bored:'tired',nervous:'worried'})[mood[1]]||mood[1];
   s.stimulus=pick(b,[[/news/,'📰'],[/noise/,'🔊'],[/dogs/,'🐕'],[/game/,'🎮'],[/school/,'🏫'],[/weather/,'🌦️'],[/results?|exam|test/,'📝'],[/group/,'👥'],[/children/,'🧒'],[/discuss/,'💬'],[/help/,'🤝']]);
 }
 if(s.form==='exist')set(s,'obj',pick(b,[[/litter/,'🗑️'],[/fresh fruit/,'🍎'],[/early bus/,'🚌'],[/issue/,'⚠️'],[/library/,'🏛️'],[/difference/,bars(16,38)]]));
}
export function context1(s){
 const a=s.subj.toLowerCase(),b=s.obj.toLowerCase();
 if(s.state)states(s,a,b);
 else if(s.word==='have')have(s,a,b);
 else act(s,a,b);
}
const counts={two:2,three:3,four:4,five:5,several:3,many:4,twenty:20};
function multi(k,n){
 if(!k||n<2)return k;
 return panel(({put})=>{
   const cols=Math.ceil(Math.sqrt(n)),rows=Math.ceil(n/cols),step=59/cols;
   for(let i=0;i<n;i++)put(k,(i%cols-(Math.min(cols,n-Math.floor(i/cols)*cols)-1)/2)*step,(Math.floor(i/cols)-(rows-1)/2)*step,step*.94);
 });
}
const part=(d)=>panel(({put,oval,peak})=>{
 oval(0,0,26,26,'#f4c057');oval(0,0,23.5,23.5,cream);put(d,0,0,33+5*peak);
});
const light=panel(({put,peak})=>put('✨',0,0,31+22*peak));
const blackNose=panel(({oval})=>{oval(0,0,22,16,'#1a2032');oval(-6,-6,7,4,'#707990')});
const root=panel(({line})=>{line(brown,6,0,-25,0,20);for(let i=0;i<4;i++){let y=-14+9*i;line(brown,3,-17,y+10,0,y,17,y+11)}});
const volume=panel(({line,rect,t})=>{
 rect(-23,-15,38,38,'#cc8951');rect(-20,-12,32,32,cream);
 const a=30*t;rect(-19,19-a,30,a,'#7ed9df');line(brown,3,-23,-15,-12,-25,25,-25,25,12,15,23);line(brown,3,15,-15,25,-25);
});
const horn=panel(({g})=>{g.fillStyle='#e3b453';g.fill(new Path2D('M-22 11 Q 8 9 19 -25 Q 24 16 -12 23 Z'))});
const tail=panel(({g,wave})=>{g.rotate(.48*wave);g.beginPath();g.moveTo(-13,21);g.bezierCurveTo(-8,-13,25,8,11,-22);g.strokeStyle=brown;g.lineWidth=9;g.stroke()});
const buttons=panel(({oval})=>{oval(0,0,23,23,blue);for(let x of [-8,8])for(let y of [-7,7])oval(x,y,4,4,white)});
const heartCake=panel(({put,peak})=>{put('♥',0,3,49,brown);put('♥',0,-5,49,'#ee7483');put('♥',0,-5,45-13*peak,'#ffa6a2');put('🍓',0,-5,16)});
const tape=panel(({oval,rect})=>{rect(0,9,28,9,aqua);oval(-5,0,21,21,aqua);oval(-5,0,12,12,white)});
const arch=panel(({g})=>{g.strokeStyle=brown;g.lineWidth=9;g.beginPath();g.arc(0,18,23,Math.PI,tau);g.stroke()});
// Attribute views keep the feature attached to its owner. Small movement
// draws attention to the part; the underlying count/colour never changes.
function faceFeature(head,detail){
 const cat=/cat$/.test(head),dog=/dog$/.test(head),baby=/baby$/.test(head);
 return panel(({g,wave,peak,oval,rect,line,put})=>{
   const fur=cat?'#ea9f46':dog?'#e2a260':'#ffcc96';
   for(const i of [-1,1]){
     if(cat){
       line(fur,6,20*i,-9,19*i,-24,7*i,-14);line('#f99d8d',4,17*i,-17,14*i,-14);
     }else if(dog)oval(i*20,-5,9,15,brown);
     else if(baby)oval(i*22,2,5,6,fur);
   }
   oval(0,0,dog?20:23,21,fur);oval(0,11,16,10,cream);
   if(cat)for(let i=-1;i<2;i++)line(brown,2.5,6*i,-19,5*i,-13);
   if(baby){oval(0,4,20,17,fur);line(brown,3,-3,-20,3,-24,5,-20,2,-19)}
   for(const i of [-1,1]){
     const x=i*9,c=/green eyes/.test(detail)?'#249954':ink;
     oval(x,-3,6,7,white);oval(x,-3,4.9,6,c);oval(x+wave*.7,-3,2.6,4,ink);oval(x-1,-6,1.5,1.5,white);
     if(cat)for(let j=0;j<2;j++)line(brown,1,14*i,j*4+7,27*i,4+8*j);
   }
   if(!baby){oval(0,5,dog?6+peak:3,dog?4.7:2,ink);oval(-1,4,1,.7,white)}
   if(/teeth/.test(detail)){
     oval(0,12,10,5+peak,ink);
     for(let i of [-1,1]){
       if(cat){
         const x=i*6;
         g.fillStyle=white;g.beginPath();g.moveTo(x-2.6,8);g.lineTo(x+2.6,8);g.lineTo(x,15+peak);g.fill();
       }else rect(i*2.6-2,8,4,5,white,1);
     }
   }else line(brown,1.6,-6,11,0,14,6,11);
   if(/green eyes/.test(detail))put('✦',19,-8-peak*3,6+peak*4,white);
 });
}
const elephant=panel(({g,oval,line,peak,wave})=>{
 const gray='#809eb5';
 for(const x of [-18,18]){oval(x,-7,12,16,gray);oval(x,-7,9,12,'#d6bec8')}
 oval(0,-9,17,16,gray);
 for(const x of [-8,8]){oval(x,-9,3,4,ink);oval(x-1,-10,1,1,white)}
 g.beginPath();g.moveTo(0,-2);g.bezierCurveTo(0,6,-5,26,8+6*wave,24);g.quadraticCurveTo(17+6*wave,23,16+6*wave,16-6*peak);g.strokeStyle=gray;g.lineWidth=8;g.stroke();
 for(let y=2;y<18;y+=5)line('#50778f',1.2,-2,y,1,y+1,3,y)
});
const dottedMap=panel(({line,oval,rect,peak})=>{
 rect(-28,-22,56,44,'#9addef',4);
 oval(-8,2,18,16,'#92c977');oval(11,-7,12,10,'#92c977');
 line(cream,2,-25,7,13,0,22,-18);line(cream,2,-13,-17,3,17);
 for(const [x,y] of [[-15,5],[15,-6],[3,13]]){oval(x,y,4+peak,4+peak,cream);oval(x,y,3+peak,3+peak,red)}
});
const fin=panel(({g,oval,line,wave})=>{
 g.translate(wave,0);g.fillStyle=blue;g.fill(new Path2D('M-10 -8 Q-4 -23 14 -26 Q7 -17 15 -7 M11 0 L28 -13 L24 0 L28 13 Z'));
 oval(-4,1,22,13,aqua);oval(-16,-1,2.5,2.5,ink);line(ink,1,-25,3,-20,5);
 g.fillStyle=blue;g.fill(new Path2D('M-6 0Q-2 13 12 9L7 1Z'));
});
function rack(toys){
 return panel(({rect,put,t})=>{
   const rows=toys?3:2;
   for(const x of [-25,22])rect(x,-25,3,51,brown,1);
   for(let r=0;r<rows;r++){
     const y=21-r*(48/rows);
     rect(-26,y,52,3,brown,1);
     for(let i=-1;i<2;i++){
       if(toys)put(['🧸','🚗','⚽'][(i+r+1)%3],14*i,y-7,11);
       else for(let j=0;j<3;j++)rect(14*i-6,y-4-j*4,12,3,j%2?blue:aqua,1);
     }
     if(t>0&&r===Math.min(rows-1,Math.floor(t*rows)))rect(-22,y,44,2,gold);
   }
 });
}
const greenMonster=panel(({oval,line,peak,wave})=>{
 oval(0,1,21,22,'#86bd45');line(green,4,-21,8,-27,5-5*peak);line(green,4,20,9,27,-4-9*peak);
 for(let x of [-9,9]){oval(x,-16,9,10,'#86bd45');oval(x,-13,7,8,white);oval(x+wave,-12,4,5,ink)}
 line(ink,2.3,-10,5,-5,9,5,9,10,5);
});
const bridgeArches=panel(({g,rect,line,t})=>{
  rect(-31,10,62,13,aqua);rect(-30,-9,60,5,brown);line(brown,2,-29,-16,-29,-10,29,-10,29,-16);
  for(let i=-1;i<=1;i++){
    g.beginPath();g.arc(i*19,7,9.5,Math.PI,tau);g.strokeStyle=brown;g.lineWidth=4;g.stroke();
    rect(i*19-11,5,3,9,brown,1);rect(i*19+8,5,3,9,brown,1);
    rect(i*19-8+t*4,16,10,1.5,white);
  }
});
const cloudShape=panel(({g,oval,wave})=>{
  oval(0,0,30,28,'#95d6ed');
  for(const [x,y,r] of [[-16,7,10],[0,2,12],[11,-7,9],[17,5,7],[-9,-11,5]])oval(x+2*wave,y,r,r,cream);
});
function decoratedBag(pocket){
 return panel(({put,rect,line,t})=>{
   put(satchel('#d79f64'),0,0,61);
   if(pocket){rect(-20,-15,40,32,cream,5);rect(-15,0,30,13,brown,2);line(ink,1,-15,2,15,2);rect(23*t-13,1,3,5,gold)}
   else for(let x of [-13,0,13])rect(x-3,-12,6,30*Math.max(0,Math.min(1,3*t-1-x/13)),red,1);
 });
}
const board=panel(({rect,line})=>{rect(-28,-21,56,42,brown);rect(-25,-18,50,36,green);line(white,2,-18,-8,6,-8);line(white,2,-18,1,-3,1)});
function treePart(long){
 return panel(({rect,oval,put,t})=>{
   rect(-27,5,54,22,'#e3bc91');const span=long?3:4+5*t;rect(-span,-12,2*span,19,brown);
   for(let i=-1;i<=1;i++)oval(12*i,-15+4*Math.abs(i),12,12,'#81b760');
   if(long)put(root,0,8+8*t,5+19*t);else rect(1-span,-6,3,10,'#e0a26b');
 });
}
const wool=panel(({oval})=>{
 for(let i=0;i<8;i++){const x=16*Math.sin(i*tau/8),y=13*Math.cos(i*tau/8);oval(x,y,11,11,'#cbb49f');oval(x,y,9,9,cream)}
 oval(0,0,18,17,cream);
});
const control=panel(({rect,oval,peak})=>{rect(-27,-11,54,28,ink,7);oval(0,-5,21,12,brown);oval(0,-9+peak*4,21,11,red);oval(-4,-13+peak*4,6,2,'#ffc399')});
const switchOutfit=hood=>panel(({g,rect,oval,line,t})=>{
 if(hood){oval(0,-10-2*t,18,10+7*t,brown);oval(0,-9-2*t,13,6+7*t,'#563d37')}
 for(let i of [-1,1])line('#d69761',9,10*i,-9,22*i,14);
 rect(-14,-14,28,38,'#d69761',5);line(brown,1,0,-13,0,24);
 if(hood){for(let x of [-5,5])line(cream,2,x,-13,x,2)}
 else for(let i=0;i<5;i++){if(t<i*.195)continue;oval(0,i*7-9,2.6,2.6,blue);oval(0,i*7-10,1,1,white)}
});
function bird(curved){
 return panel(({g,oval,line,wave})=>{
   oval(-6,5,17,19,blue);oval(1,-10,14,13,'#468dc1');
   oval(5,-13,4,4,white);oval(6,-13,2.5,2.5,ink);
   oval(-18,4+wave,9,12,'#2e6593');
   for(let i=0;i<3;i++)oval(-3,5*i+6,6,5,i%2?gold:cream);
   if(curved){g.fillStyle=gold;g.fill(new Path2D('M12 -14Q30 -13 24 3Q21 -5 12 -5Z'))}
   else line(gold,4,14,-10,23,-9,14,-7);
 });
}
function coat(sheep){
 return panel(({oval,put,rect,wave})=>{
   for(let i of [-1,1])rect(i*11-3,11,5,12,ink,1);
   if(sheep)put(wool,0,0,56);
   else{
     oval(2,4,20,15,'#d4caba');oval(2,4,19,14,white);
     for(let x of [-21,-13]){oval(x,-14,4,12,'#d4caba');oval(x,-14,2,9,'#ffa995')}
     oval(22,4,6,6,cream);
   }
   oval(-17,1+wave,11,11,sheep?ink:'#efded5');
   for(let x of [-22,-14])oval(x,-1+wave,1.5,2,sheep?cream:ink);
   oval(-18,4+wave,2,1.5,sheep?'#ffa995':brown);
 });
}
function petBody(tiger){
 return panel(({g,oval,rect,line,put,wave})=>{
   g.beginPath();g.moveTo(16,0);g.bezierCurveTo(32,10,29,-20,21+5*wave,-25);
   g.strokeStyle=brown;g.lineWidth=4;g.stroke();
   const color=tiger?'#f5ab47':'#db8e52';
   for(let x of [-15,8])rect(x,6,6,15,color);
   oval(0,2,20,11,color);
   if(tiger)for(let x of [-4,4,12])line(ink,3,x,-6,x-2,3);
   put(tiger?'🐯':'🐶',-17,-5,22);
 });
}
const slopedRoad=panel(({line,g,put,t})=>{
 line(ink,12,-23,14,24,-12);line(cream,1,-23,14,24,-12);
 g.translate(-19+t*38,4-20*t);g.rotate(-.5);g.scale(-1,1);put('🚗',0,0,14);
});
const creamCake=panel(({rect,oval,peak})=>{
 rect(-26,-15,52,32,'#d89549',3);rect(-26,-3-4*peak,52,8+8*peak,cream);
 for(let x=-20;x<25;x+=10)oval(x,-14,6,6,white);
 rect(-26,-20,52,6,cream);oval(0,-22,5,5,red);oval(0,-27,3,2,green)
});
const cowHead=panel(({oval,rect,line,peak})=>{
 for(let i of [-1,1])oval(19*i,-6,10,6,ink);
 oval(16,-22,6+4*peak,6+4*peak,'#ffd94d55');line(gold,6,12,-16,17,-20,16,-25);
 oval(0,0,21,22,'#ebdec9');oval(0,-2,20,19,white);oval(8,-6,9,11,ink);oval(0,12,18,10,'#efad99');
 for(let x of [-8,8]){oval(x,-4,4,5,white);oval(x,-4,3,3,ink);oval(x,11,2,3,brown)}
});
function portrait(hair){
 return panel(({oval,rect,line,t,wave})=>{
   const c='#ffc88f',gray='#758095';
   if(hair)rect(-22,-21,44,48,'#282334',13);
   oval(0,-3,18,20,c);oval(0,-17,16,9,hair?'#282334':'#745340');
   for(let x of [-7,7])oval(x,-3,2,2.5,ink);
   if(!hair){oval(0,10,14,11,gray);oval(0,7,8,5,c)}
   else{rect(14,-16,4,36+3*wave,'#423949');rect(-18,-17,4,38-3*wave,'#423949')}
   line(brown,1.6,-4,6,0,8,4,6);
 });
}
const necklace=panel(({g,oval,put,peak})=>{
 g.strokeStyle=gold;g.lineWidth=2;g.beginPath();g.ellipse(0,-6,20,20,0,0,tau);g.stroke();
 oval(0,16,8,10,gold);oval(0,16,6,8,'#27ac67');put('✦',-2,12,5+4*peak,cream);
});
const legPads=panel(({rect,line,oval,peak})=>{
 rect(-21,-27,6,28,brown);rect(-22,-6,43,7,brown);
 for(let x of [-14,14]){rect(x-3,0,6,20,brown);oval(x,21,7,4+peak,'#5174b8')}
});
const jeanPatches=panel(({rect,line,t})=>{
 rect(-18,-24,36,16,blue);
 for(let x of [-10,10]){rect(x-8,-13,16,39,blue);if(t<(x+12)/36)continue;rect(x-6,3,12,12,ink);rect(x-5,4,10,10,aqua)}
});
const houseSlope=panel(({rect,line,t,put})=>{
 rect(-25,-13,37,29,'#ebc587');rect(-13,-1,9,18,brown);
 line(red,4,-28,-17,17,-10);line(gold,2.5,-28,-22,-28+45*t,-22+7*t);put('🌱',21,10,14);
});
const fringe=panel(({rect,line,wave})=>{
 rect(-23,-22,46,27,red);rect(-23,-15,46,5,gold);
 for(let i=-3;i<=3;i++)line(red,4,i*6,4,i*6+2*wave,23);
});
const bedroom=panel(({rect,put,t})=>{
 rect(-29,-25,58,50,'#e8ba80');rect(-27,-23,54,43,cream);
 put('🪟',-13,-10,14+8*Math.min(1,t*2));put('🪟',13,-10,14+8*Math.max(0,t*2-1));put('🛏️',0,10,23);
});
function uneven(upper){
 return panel(({rect,oval,put,t})=>{
   rect(-25,-4,50,23,brown);rect(-25,4,50,4,cream);
   if(upper){const y=-25+7*t;rect(-15,y,30,15,'#ed8d92');put('🍓',1,y-1,13)}
   else for(let i=-2;i<=2;i++){const h=8+((i+2)%2?-3:4)*t;rect(i*10-5,-h,10,h+1,brown);oval(i*10,-h,5,4,cream)}
 });
}
function integrated(a,b){
 if(/bedroom$/.test(a)&&/two big windows/.test(b))return bedroom;
 if(/cow$/.test(a)&&/short horn/.test(b))return cowHead;
 if(/chair$/.test(a)&&/pads/.test(b))return legPads;
 if(/necklace$/.test(a)&&/jade/.test(b))return necklace;
 if(/jeans$/.test(a)&&/two .*patches/.test(b))return jeanPatches;
 if(/scarf$/.test(a)&&/fringe/.test(b))return fringe;
 if(/roof$/.test(a)&&/slant/.test(b))return houseSlope;
 if(/cake$/.test(a)&&/uneven top|top tier/.test(b))return uneven(/tier/.test(b));
 if(/bird$/.test(a)&&/curved beak|bright feathers/.test(b))return bird(/beak/.test(b));
 if(/rabbit$/.test(a)&&/white fur/.test(b))return coat(false);
 if(/sheep$/.test(a)&&/thick fleece/.test(b))return coat(true);
 if(/dog$/.test(a)&&/long tail/.test(b))return petBody(false);
 if(/tiger$/.test(a)&&/dark stripes/.test(b))return petBody(true);
 if(/road$/.test(a)&&/gradual rise/.test(b))return slopedRoad;
 if(/cake$/.test(a)&&/cream filling/.test(b))return creamCake;
 if(/\bcat$/.test(a)&&/green eyes|sharp teeth/.test(b)||/\bdog$/.test(a)&&/black nose/.test(b)||/\bbaby$/.test(a)&&/two small teeth/.test(b))return faceFeature(a,b);
 if(/elephant$/.test(a)&&/long nose/.test(b))return elephant;
 if(/bridge$/.test(a)&&/three arches/.test(b))return bridgeArches;
 if(/map$/.test(a)&&/red dots/.test(b))return dottedMap;
 if(/fish$/.test(a)&&/blue fin/.test(b))return fin;
 if(/bag$/.test(a)&&/three red stripes|inner pocket/.test(b))return decoratedBag(/pocket/.test(b));
 if(/jacket$/.test(a)&&/five small buttons|warm hood/.test(b))return switchOutfit(/hood/.test(b));
 if(/tree$/.test(a)&&/thick trunk|long root/.test(b))return treePart(/root/.test(b));
 if(/cloud$/.test(a)&&/strange form/.test(b))return cloudShape;
 if(/cake$/.test(a)&&/heart shape/.test(b))return heartCake;
 if(/cake$/.test(a)&&/three thin layers/.test(b))return layer;
 if(/box$/.test(a)&&/volume/.test(b))return volume;
 if(/circle$/.test(a)&&/radius of five/.test(b))return radius;
 if(/three shelves of toys|two racks for/.test(b))return rack(/toys/.test(b));
}

const radius=panel(({oval,line,put,t})=>{oval(0,0,27,27,blue);oval(0,0,24,24,white);line(red,3,0,0,25*t,0);oval(0,0,2,2,red);if(t>.5)put('5 cm',0,-9,11)});
// The object of 'have' is its own picture. A question about a word is
// a speech bubble over a highlighted word, not the meaning of 'have'.
const wordQuestion=panel(({line,rect,oval,put,peak})=>{
 rect(-29,-14,52,37,blue,4);rect(-27,-16,49,35,cream,3);
 for(const y of [-8,0,8])line('#9db5c6',2,-21,y,14,y);
 rect(-15,-4,18,8,'#ffce5d',2);line(ink,2,-12,0,0,0);
 oval(4,-5,2,2,green);oval(8,-9,3,3,green);
 oval(16,-17,14,12,green);put('?',16,-16,16+2*peak,white);
});
const missedDates=panel(({rect,line,oval,t})=>{
 rect(-27,-21,49,46,blue,5);rect(-25,-11,45,34,cream,3);
 for(const x of [-13,9])line(ink,4,x,-24,x,-18);
 for(let j=0;j<3;j++)for(let i=0;i<4;i++){
   const x=-18+10*i,y=-4+10*j;
   if(i+j===2&&t>.17*j){
     line(red,2.6,x-3,y-3,x+3,y+3);line(red,2.6,x+3,y-3,x-3,y+3);
   }else oval(x,y,2.4,2.4,'#99b5ca');
 }
 oval(17,-14,12,12,gold);oval(17,-14,9,9,white);line(ink,2,17,-20,17,-14,22,-11);
});
const haveObj=[
 [/\bquestion about (?:this|the) word/,wordQuestion],[/forget.*appointments?/,missedDates],
 [/long black hair/,portrait(true)],[/gray beard/,portrait(false)],[/conservative views/,duo('💬','🔒')],[/liberal views/,duo('💬','🔓')],[/library system/,duo('📚','💻')],[/good effect|good influence/,'😊'],[/\bclocks?\b/,'🕒'],[/strange form/,cloudShape],[/green monster/,greenMonster],[/hood/,switchOutfit(true)],[/stove/,panel(({oval,rect})=>{rect(-28,-21,56,41,ink);for(let i of [-13,13]){oval(i,-3,10,10,blue);oval(i,-3,7,7,ink);oval(i,13,3,3,white)}})],
 [/fresh vegetables/,duo('🥦','🥕')],[/roles? in this game/,duo('🧑','🎲')],[/choices for lunch/,duo('🍱','🍝')],[/separate sections/,duo('🧒','🧸')],[/stars and planets/,duo('🌟','🪐')],[/plenty of flowers/,duo('🌷','🌻')],[/variety of cakes/,duo('🍰','🧁')],[/paths/,panel(({rect,line})=>{rect(-29,-24,58,48,'#9cca74');line(cream,7,-3,24,0,0,-21,-24);line(cream,6,0,0,21,-23)})],
 [/open rooms/,duo('🪟','🛋️')],[/beard/,panel(({oval,line})=>{oval(0,-2,21,22,'#ffc88f');for(let x of [-8,8])oval(x,-6,2,3,ink);oval(0,13,16,12,'#7b8593');oval(0,10,9,5,'#ffc88f');line(brown,2,-3,10,3,10)})],
 [/color labels/,panel(({rect})=>{for(let i=-1;i<2;i++){rect(18*i-8,-12,16,24,brown);rect(18*i-7,-4,14,8,[green,blue,red][i+1])}})],[/\b(?:fur|fleece)\b/,wool],[/splendid view of .*mountain/,'🏔️'],[/clear visual guides/,duo('📖','🔎')],[/automatic lock/,'🔒'],[/oil/,panel(({oval,rect})=>{rect(-12,-16,24,40,'#d89f20',5);rect(-6,-25,12,12,'#e9b626');rect(-7,-27,14,5,green);oval(0,4,8,11,cream);oval(0,5,4,7,gold)})],

 [/absolute confidence/,'💪'],[/effect|influence|impact/,'💥'],[/music lesson/,'🎼'],[/abstract paintings|beautiful pictures|paintings/,'🖼️'],[/ancient times/,'🏺'],[/arches/,arch],[/artificial lake|lakes/,water(25,2)],[/basketball/,'🏀'],[/association|strong link/,'🔗'],[/bearing/,'🧭'],
 [/windows?/,'🪟'],[/broken wheel|bent wheel/,duo('🛞','❌')],[/old bombs/,'💣'],[/feathers/,'🪶'],[/budget/,'💰'],[/capacity/,duo('👥',note('200'))],[/museums?/,'🏛️'],[/chamber|bedrooms/,'🛏️'],[/charm/,'✨'],[/river/,water(29,4)],[/small parts/,duo('⚙️','⚙️')],[/core/,panel(({oval})=>{oval(0,0,24,23,red);oval(0,0,21,20,cream);oval(-4,0,2,5,brown);oval(4,0,2,5,brown)})],
 [/counters/,noun('desk')],[/idea/,'💡'],[/exercise plan/,duo('📅','🏃')],[/description/,'📄'],[/colors and shapes/,duo('🌻','🌷')],[/red dots/,'🔴'],[/dwarf trees/,'🌳'],[/beaches/,'🏖️'],[/empire/,'🏛️'],[/engines?/,'⚙️'],[/exits/,'🚪'],[/experience with children/,'👧'],[/fiction|books/,'📚'],[/door/,'🚪'],[/false answer/,'❌'],
 [/fever/,'🤒'],[/cream filling/,layer],[/blue fin/,panel(({g})=>{g.fillStyle=blue;g.fill(new Path2D('M-25 18 Q-19 -12 19 -24 Q12 -5 24 17Z'))})],[/height/,note('↕')],[/fresh vegetables/,'🥦'],[/flights/,'✈️'],[/wooden furniture/,'🪑'],[/gig/,'🎸'],[/gloss/,light],[/gradual rise|gentle slant/,note('↗')],[/history/,'📜'],[/horn/,horn],[/hospitals/,'🏥'],[/humour/,'🤣'],[/implication/,duo('📅','❗')],[/expenses/,'💸'],[/creative work/,'🎨'],[/opinion/,'💬'],[/atmosphere/,duo('🕯️','♥')],[/introduction/,'📖'],[/\blayers\b/,layer],
 [/limitations/,'🚧'],[/bags|big blue bag/,satchel(blue)],[/white school bag/,satchel(white)],[/magnetic/,'🧲'],[/parks?/,'🌳'],[/marine life/,'🐠'],[/mechanism/,'⚙️'],[/military/,'🪖'],[/open rooms/,'🪟'],[/musical ability|music room/,'🎹'],[/output/,'📈'],[/paragraphs/,note('¶')],[/celebrating spring/,'🌸'],[/moons/,'🌙'],[/flowers/,'🌷'],[/phone policy/,duo('📱','📋')],[/preference/,duo('🍵','☕')],[/problem with/,duo('💻','⚠️')],
 [/racks/,rack(false)],[/radius/,radius],[/reciprocal/,'🤝'],[/reputation/,'⭐'],[/rhythm/,'🎶'],[/frame/,note('□')],[/romance/,'💕'],[/root/,root],[/sad ending/,'😢'],[/sections/,'👧'],[/sensitivity/,'☀️'],[/shelves of toys/,rack(true)],[/shower/,'🌦️'],[/society/,'👥'],[/source/,'🏔️'],[/span/,note('50 m')],[/quiet spots/,'🌳'],[/standing/,'🏅'],[/coats/,'🧥'],[/rules|new rule/,'📋'],[/sunny days/,'☀️'],[/clear tape/,tape],[/forget/,'❓'],[/top tier/,'🎂'],[/dark stripes/,stripe(ink,4)],
 [/tribe/,'👥'],[/trunk/,'🪵'],[/turnout|customers/,'👥'],[/underground train/,'🚇'],[/uneven top/,duo('🎂',note('〰'))],[/blue uniform/,'👕'],[/stars and planets/,duo('⭐','🪐')],[/cakes/,'🍰'],[/verses/,'🎵'],[/volume/,volume],[/war/,'🪖'],[/wines/,'🍷'],[/tennis ace/,'🎾'],[/crew/,'👥'],[/employees/,'👤'],[/female players/,'🏃‍♀️'],[/twin/,'👦'],[/economic/,'📉'],[/bridges/,'🌉'],
 [/curved beak/,horn],[/complexion|happy face/,'😊'],[/long nose/,'🐘'],[/green eyes/,eyes('#49ae6c')],[/irregular shapes/,duo('🪨','🪨')],[/black nose/,blackNose],[/heart shape/,heartCake],[/teeth/,'🦷'],[/strong arms/,'💪'],[/tail/,tail],[/adventure/,'🧗'],[/awful smell/,'🤢'],[/smell|scent/,'👃'],[/\block\b/,'🔒'],[/buttons?$/,buttons],[/chain/,'⛓️'],[/fringe/,stripe(brown,3,true)],[/gears/,'⚙️'],[/pocket/,satchel(brown)],[/jade/,'🟢'],[/labels/,duo('🔖','🏷️')],[/pads/,'🟫'],[/patches/,'🟦'],[/rims/,'🛞'],[/stopper/,blackNose],[/straps/,grain(brown,cream)],
 [/animals/,duo('📖','🐻')],[/stories|guides/,'📖'],[/bit of cake/,'🍰'],[/scale/,note('↔')],[/insurance/,duo('🚗','🛡️')],[/meat and vegetables|beef and vegetables/,duo('🥩','🥕')],[/red stripes/,stripe(red,3,true)],[/loss/,'📉'],[/devil/,'😈'],[/monster/,'👾'],[/queens?/,'👸'],[/school life/,'🏫'],[/postcards/,duo('🖼️','✉️')],[/views/,'💬'],[/umbrella/,'☂️'],[/marriage/,'💍'],[/fresh fruit/,'🍎'],[/egg$/,'🥚'],[/^fish$/,'🐟'],[/^lunch$/,'🍱'],[/^the weather$/,'🌤️']
];
const pulseWave=panel(({g,t,arrow})=>{for(let i=0;i<3;i++){let p=(t+i/3)%1;g.strokeStyle=blue;g.lineWidth=3;g.globalAlpha=1-p;g.beginPath();g.arc(-25,0,10+p*42,-.56,.56);g.stroke()}g.globalAlpha=1;arrow(-23,0,26,0)});
const eating=k=>panel(({g,put,t,peak})=>{put('😮',-10,0,34);if(t<.87)put(k,21-32*t,12-10*peak,22-12*t);else put('😋',-10,0,35)});
function have(s,a,b){
 const v=s.type.move;
 const layout=integrated(a,b);
 if(/cake$/.test(a)&&/cream filling/.test(b)&&s.place==='inside')set(s,'place',creamCake);
 if(layout)s.layout=layout;
 if(v==='contain'&&/eyes|beak|nose|feathers|hair|tail|teeth|complexion|arms|face|shape|beard|fleece|fur|form/.test(b))s.cue='特徴';
 if(v==='contain'&&/buttons?|gears|pads|rims|pocket|straps|stopper|lock|hood|chain/.test(b))s.cue='ついている';
 if(v==='have'&&/volume|radius|arches|stripes|thick trunk|root|wheel|\blayers\b|blue fin/.test(b))s.cue='特徴';
 if(/choices/.test(b))s.cue='選べる';
 if(/female players|tennis ace|friendly crew|new employees/.test(b))s.cue='いる';
 if(/marriage/.test(b))s.cue='夫婦の関係';
 if(v==='use'&&/library/.test(b))s.cue='利用できる';
 set(s,'subj',pick(a,[[/board$/,board],[/buildings$/,'🏙️'],[/entry on the list/,'📋'],[/capital of/,'🏙️'],[/flowers/,duo('🌷','🌻')],[/side of the island|part of the island/,'🏝️'],[/kitchen/,'🍳'],[/universe/,'🌌'],[/circle/,note('○')],[/palace/,'🏰'],[/story/,'📖'],[/apple$/,'apple'],[/cuff of/,'👔'],[/gases/,'💨'],[/button$/,control],[/seed/,'🌱']]));
 let icon=pick(b,haveObj);
 const k=icon||noun(b,s.actors[1]),n=counts[b.split(' ')[0]]||1;
 if(!/\blayers\b|stripes|choices|stars and planets/.test(b)&&n>1&&k)icon=multi(k,n);
 set(s,'obj',icon);
 const event=f=>s.type.scene=f;
 if(v==='change'&&/room$/.test(a))return event(panel(({put,t,peak})=>{put('🛋️',0,2,33);put('✨',6,-8,9+peak*16);if(t>.5)put('🌷',-19,-11,15)}));
 if(v==='taste'&&/apples?$/.test(a))return event(eating('apple'));
 if(v==='use'&&/library/.test(b))return event(panel(({put,t,arrow})=>{put('🔓',0,-9,30);arrow(-22,15,4+t*19,15)}));
 if(/friendly green monster/.test(b))return event(greenMonster);
 if(v==='eat'&&!/choices/.test(b))return event(eating(k||'🍽️'));
 if(v==='emit')return event(panel(({g,t,line})=>{for(let i=-1;i<=1;i++)for(let j=0;j<8;j++){
   const at=y=>13*i+4*Math.sin(.86*y-6*t);
   line(/awful/.test(b)?'#85993d':green,3,at(j),20-j*5,at(j+1),15-j*5)
 }}));
 if(v==='enjoy')return event(panel(({put,peak,wave})=>{put('😄',0,5-peak*10,34);put('♫',21,-11+wave*5,17,red);put('♪',-21,-15-wave*5,16,blue)}));
 if(v==='win'&&/weather/.test(b))return event(part('🍀'));
 if(v==='rest')return event(part('⏸'));
 if(v==='lack'&&!b&&/gases/.test(a))return event(panel(({oval,put,wave,t})=>{for(let i=0;i<4;i++){const a=i*1.57+t;oval(19*Math.cos(a),19*Math.sin(a),6,6,'#c3d8e2');oval(19*Math.cos(a),19*Math.sin(a),4,4,white)}put('∅',0,0,24,ink)}));
 if(/marriage/.test(b))return event(part('💕'));
 if(/bit of cake/.test(b))return event(part('🍰'));
 if(/adventure/.test(b))return event(part('🏔️'));
 if(/effect|influence|impact|bearing|implication/.test(b))return event(pulseWave);
 if(/volume|\blayers\b|radius|stripes|blue fin|heart shape|red dots/.test(b))return event(icon);
 if(v!=='have'&&v!=='contain'&&!/choices/.test(b))return;
 // A detail grows out of the subject. Never suggest a transfer or a hand
 // holding a parcel for a property, an attribute or an abstract possession.
 const partOf=/core|wheel|nose|tail|teeth|shape|beak|complexion|hair|eyes|fin|feathers|button|arches|face|trunk|arms|horn|roots?|window|jade|clock|beard|pocket|fleece|fur/.test(b);
 if(!partOf){
   // Keep object detail in the object slot; never copy it to the verb.
   s.type.possession=true;
   return;
 }
 const thing=icon||k;
 event(panel(({put,t,line,oval})=>{
   line(green,2.5,-30,0,-12,0);oval(-29,0,3,3,green);
   const r=14+10*t;oval(4,0,r+2,r+2,green);oval(4,0,r,r,cream);put(thing,4,0,r*1.55);
 }));
}

// Motion is chosen from the intended sense, not just the dictionary verb.
// The moving item is resolved after every word substitution.
const move=(k,back=false)=>panel(({put,t,peak,arrow,reverse})=>{
 const dir=back!==!!reverse?-1:1;
 arrow(-23*dir,19,23*dir,19);put(k,dir*(t*32-16),-2-peak*7,24);
});
const bounce=k=>panel(({put,t,line})=>{line(brown,2,-25,23,25,23);put(k,0,10-27*Math.abs(Math.cos(t*Math.PI)),23)});
const reveal=(k,disappear=false)=>panel(({g,put,t,peak})=>{let u=disappear?1-t:t;g.globalAlpha=.1+.9*u;put(k,0,0,16+30*u);put('✦',21,-20,10+peak*9,gold)});
const thief=panel(({rect,oval,put,line})=>{
 oval(-4,-4,19,20,'#f3b176');oval(-4,-15,19,12,ink);rect(-25,-14,42,6,'#445776');
 rect(-22,-7,36,12,ink,5);
 for(const x of [-12,4]){oval(x,-1,6,4,cream);oval(x+1,-1,2,3,ink)}
 line(brown,2,-6,10,-2,9);rect(-18,15,28,13,ink,5);rect(-18,19,28,4,white);put('💰',16,12,27)
});
const emerge=(self,soil)=>panel(({g,put,t,peak,line,oval})=>{
 if(soil)oval(0,16,22,6,brown);
 g.save();g.globalAlpha*=.12+.88*t;
 put(self,0,(1-t)*(soil?14:9),16+32*t);g.restore();
 for(let i of [-1,1]){
   const x=i*(17+10*t);line(gold,1+2*peak,x,-15,x+5*i*peak,-15-6*peak);
 }
});
const shelves=panel(({rect})=>{
 for(let n=0;n<3;n++){rect(-27,n*17-10,54,4,brown);for(let i=0;i<6;i++)rect(-25+9*i,n*17-22,7,12,[red,blue,green,gold][(n+i)%4],1)}
});
const belt=panel(({rect})=>{rect(-30,-9,60,18,brown);rect(-6,-13,26,26,gold);rect(-2,-8,18,16,cream);rect(-3,-1,16,3,ink)});
const gate=panel(({rect})=>{for(let i=-2;i<=2;i++)rect(i*12-4,-20,9,42,brown);for(let y of [-12,9])rect(-30,y,60,5,'#804029')});
const threads=panel(({rect,line})=>{
 for(const [i,c] of [red,blue,green].entries()){
   const x=i*20-20;
   rect(x-7,-18,14,36,c);for(let j=-14;j<17;j+=5)line('#ffffff90',1,x-7,j+2,x+7,j);
   for(const y of [-20,17])rect(x-9,y,18,4,brown);
 }
});
const towel=panel(({rect,line})=>{
 rect(-22,-25,38,40,'#d3a254',6);rect(-15,-25,35,48,'#ffe2ad',5);
 for(const y of [-18,14,18])line(brown,2,-15,y,20,y);
 for(let x=-12;x<20;x+=5)line(brown,2,x,22,x,26)
});
const softPad=panel(({rect,peak})=>{const r=24-10*peak;rect(-r,-19,2*r,38,blue,8);rect(-r+2,-17,2*r-4,34,aqua,7)});
const seeds=panel(({oval})=>{for(const x of [-14,0,14])oval(x,x?6:-7,6,10,brown)});
const sandcastle=panel(({rect,oval})=>{
 const sand='#eaaf58';oval(0,15,30,6,'#ffd48a');
 rect(-22,-8,44,25,sand);for(const i of [-15,15]){rect(i-7,-19,14,18,sand);for(let x=-6;x<=6;x+=6)rect(i+x-2,-25,4,11,sand)}
 rect(-5,1,10,16,brown,5);
});
const glassCold=panel(({line,rect})=>{
 rect(-15,-8,30,30,'#9addea');line(blue,3,-19,-22,-15,23,15,23,19,-22,-19,-22);line(white,4,-7,-4,-7,12)
});
const menuAndDrink=panel(({put})=>{put('📜',-16,4,23);put('📜',0,-8,25);put(glassCold,17,5,27)});
const bags=panel(({rect,line,oval})=>{for(let x of [-18,0,18]){rect(x-8,-9,16,25,'#d59c61',5);oval(x,-9,8,6,cream);line(brown,1.5,x-8,-6,x+8,-6)}});
const titlePage=panel(({rect})=>{rect(-20,-24,40,48,ink);rect(-18,-22,36,44,white);rect(-14,-18,28,8,red);for(let i=0;i<4;i++)rect(-14,-5+i*6,26,2,blue)});
const hillPath=panel(({line})=>{line(green,9,-26,22,-8,15,3,-7,24,-22);line(gold,4,-26,22,-8,15,3,-7,24,-22)});
const waveFront=(line,rect,y,wave)=>{
 rect(-27,y,54,23-y,aqua);
 for(let i=0;i<2;i++)line(blue,2,-27,y+i*6,-14,y+i*6+wave*3,0,y+i*6,14,y+i*6-wave*3,27,y+i*6)
};
const soup=panel(({rect,oval})=>{oval(0,4,27,17,brown);rect(-27,-8,54,16,brown);oval(0,-7,27,9,cream);oval(0,-7,23,6,'#e29543');for(let x of [-12,2,8])oval(x,x/4-7,4,2,green)});
const oven=panel(({put,t,rect,oval})=>{rect(-29,-26,58,52,ink);rect(-24,-15,48,34,'#ffc879');for(let i=-1;i<=1;i++)oval(i*13,-21,3,3,gold);put('🍰',0,11-9*t,12+18*t)});
const limes=panel(({oval,line})=>{oval(0,0,23,20,'#6cae31');line('#d9f8a8',3,-16,-6,-11,-11,-4,-13)});
const steam=k=>panel(({put,t,rect,oval,wave})=>{rect(-22,-6,44,26,ink,6);oval(0,-6,22,6,aqua);put(k,1,-9+wave*2,17);for(let i=0;i<6;i++)oval(-16+i*6,-7-((t+i*.36)%1)*21,2,2,blue)});
const shock=panel(({put,t,peak})=>{put(t>.45?'😮':'🙂',0,2,37);put('!',17,-16,14+peak*15,red)});
const court=panel(({rect,line})=>{rect(-27,-18,54,36,green);rect(-24,-15,48,30,white);rect(-22,-13,44,26,green);line(cream,2,0,-15,0,15);line(cream,2,-22,0,22,0)});
const raft=panel(({rect})=>{for(let i=-2;i<=2;i++)rect(i*10-4,-22,9,44,brown);for(let y of [-13,10])rect(-26,y,52,4,gold)});
const shopping=item=>panel(({line,oval,put,t,peak})=>{
 // Buyer on the left. The purchase enters the cart as payment moves out.
 for(const x of [-13,11]){oval(x,21,4,4,ink);oval(x,21,1.6,1.6,white)}
 put(item,16*(1-t),-13+17*t,20);
 line(ink,3,-27,-7,-21,-7,-14,14,15,14,22,-4);
 line(ink,2,-19,-4,21,-4);
 const x=-20+40*t,y=-17-5*peak;oval(x,y,7,7,brown);oval(x,y,5.5,5.5,gold);line(brown,1.5,x,y-3,x,y+3)
});
const notebook=panel(({rect,line})=>{
 rect(-22,-26,44,52,ink,3);rect(-19,-24,39,47,gold);
 for(let i=0;i<4;i++)rect(-18,-23+i*11,37,12,[red,gold,blue,green][i],2);
 for(let y=-18;y<22;y+=8)line(cream,2,-24,y,-16,y)
});
const verbObjects=[
 [/books$/,'📚'],[/our plan$/,'📋'],[/some chairs$/,duo('🪑','🪑')],[/apples$/,duo('🍎','🍎')],[/some chocolate/,'🍫'],[/balls$/,duo('ball','ball')],

 [/colorful notebook/,notebook],[/sharpness of .*picture/,'🖼️'],[/happy memories/,duo('💭','😊')],[/steep path/,hillPath],
 [/being late/,duo('🕘','❗')],[/glass of water|cold water/,glassCold],[/some food/,duo('🥪','🍎')],[/sales$/,'💰'],
 [/tree house/,duo('🌳','🏠')],[/seeds$/,seeds],[/envelopes/,duo('✉️','✉️')],
 [/^(?:the |a )?(?:first |colorful )?design/,'🎨'],[/payments?/,'💳'],[/ideas?|suggestion|proposal|ambitions/,'💡'],[/mushroom/,'🍄'],[/soil/,grain('#926445','#704731')],[/streaks of blue/,grain('#a9cbff',blue)],[/illumination/,'💡'],[/program/,'📋'],[/paintings/,'🖼️'],[/\bcolors?$/,'🎨'],[/mistake/,'❌'],[/technology/,'💻'],[/caution/,'⚠️'],[/proposition/,'📄'],[/length of .*trousers/,'👖'],[/rules?/,'📋'],[/job/,'💼'],
 [/transportation/,'🚌'],[/flowers/,'💐'],[/directions/,'🧭'],[/project/,'📋'],[/bell/,'🔔'],[/computer/,'💻'],[/model of a ship/,'⛴️'],[/original model/,'🗿'],[/water/,'💧'],[/drum/,'🥁'],[/ribbon/,'🎀'],[/passage/,note('↔')],[/banana/,'🍌'],[/egg/,'🥚'],[/chairs/,'🪑'],[/rabbits/,'🐇'],[/benefits/,'👍'],[/warmer weather/,'🌤️'],[/relief/,'😌'],[/good results/,'✅'],[/happy memory/,'💭'],[/menus/,'📜'],[/tea$/,'🍵'],[/interview/,'🎙️'],[/shelves/,shelves],[/teeth/,'🦷'],[/relationship/,'🤝'],[/strength/,'💪'],[/network/,duo('🌐','🏪')],[/court/,court],[/shelters/,'🛖'],[/nest/,'🪺'],[/raft/,raft],[/garden gate|wooden gate/,gate],[/castle/,'🏰'],[/wall/,'🧱'],[/bridge/,'🌉'],[/library/,'🏛️'],[/knee/,'🦵'],[/belt/,belt],[/calendar/,'📆'],[/cups of coffee/,'☕'],[/limes?$/,limes],[/lemons?$/,'🍋'],[/pair of shoes/,duo('👟','👟')],[/skirts/,panel(({g})=>{g.fillStyle=red;g.fill(new Path2D('M-13 -17H13L25 17H-25Z'))})],[/thread$/,'🧵'],[/magazine/,duo('📖','🐕')]
];
function act(s,a,b){
 const v=s.word,body=s.signature.toLowerCase(),place=s.place.toLowerCase();
 set(s,'subj',pick(a,[[/towel$/,towel],[/soft material/,softPad],[/economic depression/,'📉'],[/books$/,'📚'],[/the new sign/,'🪧'],[/heart$/,'❤️'],[/stars/,'🌟'],[/thief/,thief],[/witch/,'🧙‍♀️'],[/header/,titlePage],[/worm/,'🪱'],[/zombie/,'🧟'],[/problems/,'⚠️'],[/message$/,'✉️'],[/sacks of flour/,bags],[/autumn/,'🍂'],[/correspondence/,'✉️'],[/distribution of free books/,'📚'],[/establishment of .*library/,'🏛️'],[/knee$/,'🦵'],[/boats/,'⛵'],[/kettle/,'🫖'],[/shelf/,shelves],[/wood$/,'🪵'],[/wind$/,'💨']]));
 const n=counts[b.split(' ')[0]]||1,oj=pick(b,verbObjects);
 if(/colors of thread$/.test(b))set(s,'obj',threads);
 else if(/menus and .*water/.test(b))set(s,'obj',menuAndDrink);
 else if(/equipment/.test(b)&&/science/.test(place))set(s,'obj','🔬');
 else if(/castle/.test(b)&&/sand/.test(place))set(s,'obj',sandcastle);
 else if(oj)set(s,'obj',n>1?multi(oj,n):oj);
 set(s,'place',pick(place,[[/airport/,'✈️'],[/different sounds/,'🔊'],[/palace/,'🏰'],[/soup/,soup],[/letters/,'✉️'],[/birds/,'🐦'],[/oven/,oven],[/port/,'⚓'],[/fireplace/,'🔥']]));
 let k=s.art?.obj||noun(b,s.actors[1]),self=s.art?.subj||noun(a,s.actors[0]);
 const draw=f=>{s.type.scene=f};
 switch(v){
   case 'buy':if(k&&!s.passive)return draw(shopping(k));break;
   case 'accommodate':return draw(panel(({rect,put,t})=>{rect(-26,-14,52,38,brown);rect(-23,-11,46,32,cream);put('🛏️',0,12,16);put('👥',0,-20+18*t,17)}));
   case 'acknowledge':return draw(panel(({put,t})=>{put('📖',0,6,40);put('♥',0,-10-t*8,10+11*t,red)}));
   case 'advertise':return draw(part('📣'));
   case 'activate':return draw(panel(({put,t,wave})=>put(t>.38?'🔔':'🔕',6*wave,0,34)));
   case 'abandon':return draw(reveal(k||'🎨',true));
   case 'absorb':return draw(panel(({put,rect,t})=>{rect(-24,-1,48,24,'#ddb172');rect(-23,1,46,19,'rgba(54,150,203,'+t+')');put('💧',0,-20+29*t,23-18*t)}));
   case 'accept':case 'acquire':case 'adopt':case 'borrow':return draw(move(k||'📜',true));
   case 'accustom':return draw(panel(({put,t})=>{put('🐶',10,3,30);put('🔊',-16,1,12+14*t)}));
   case 'act':return draw(/buffer/.test(body)?panel(({put,peak,rect})=>{put('box',-21+6*peak,0,19);put('box',21-6*peak,0,19);rect(-9+4*peak,-19,18-8*peak,38,aqua)}):part('💛'));
   case 'add':
     if(/soil/.test(b)&&/tree/.test(place))return draw(panel(({put,oval,t})=>{put('🌳',0,-4,38);oval(0,15,8+19*t,3+4*t,brown)}));
     if(/streaks/.test(b))return draw(panel(({line,put,t})=>{put('☁️',0,1,41);for(let y of [-6,1,8])line(blue,3,-23,y,-23+46*t,y-2)}));
     return draw(panel(({put,t,rect})=>{put(/soup/.test(place)?soup:'＋',0,12,34,green);put(k||'➕',-12+t*12,-22+27*t,21)}));
   case 'adjust':case 'alter':
     if(/sharpness/.test(b))return draw(panel(({put,t,rect,oval})=>{put(k,0,-7,33);rect(-17,-24,34,34,'rgba(255,255,255,'+.84*(1-t)+')');rect(-23,17,46,3,ink);oval(-20+40*t,18,5,5,gold)}));
     return draw(panel(({t,line,oval,put})=>{put(k||'⚙️',0,-10,20+14*t);line(ink,4,-22,17,22,17);oval(-21+42*t,17,6,6,gold)}));
   case 'administer':return draw(part('📋'));
   case 'affect':return draw(pulseWave);
   case 'aim':return draw(panel(({rect,put,peak})=>{put('🐦',0,0,24);const x=28-9*peak;for(let i of [-1,1])for(let j of [-1,1]){rect(x*i-2,j*x-5,4,10,ink);rect(x*i-5,j*x-2,10,4,ink)}}));
   case 'apologize':return draw(panel(({g,put,peak})=>{g.rotate(.38*peak);put('🙇',0,peak*7,42)}));
   case 'appeal':case 'attract':return draw(move('♥',true));
   case 'appear':case 'arise':
     // The subject must be recognizable before the verb has been revealed.
     if(/\bstars\b/.test(a)){
       set(s,'subj',duo('⭐','⭐'));
       return draw(panel(({g,put,rect,t,peak})=>{
         rect(-31,-24,62,48,'#223362',8);
         for(let i=0;i<4;i++){
           g.save();const f=Math.min(1,Math.max(0,1.8*t-i*.24));g.globalAlpha*=f;
           put('✦',[-19,3,19,-5][i],[-9,9,-10,-5][i],7+11*f+4*peak,'#ffe27a');g.restore()
         }
       }));
     }
     if(self&&!s.obj&&!s.iobj){set(s,'subj',self);s.emerge=emerge(self,/soil/.test(place))}
     return draw(reveal(self||'✦'));
   case 'apply':case 'appoint':case 'assign':return draw(move(v==='appoint'?'🏅':v==='apply'&&/job/.test(b)?'📝':k||'📝'));
   case 'approach':case 'arrive':case 'advance':{
     const dest=s.art?.place||art(place,s.location)||(!/^(it|them)$/.test(b)&&k)||'🚩';
     const group=counts[a.split(' ')[0]]||1;
     const traveller=s.cast.length?'🚶':group>1&&!/sacks/.test(a)?multi(self,group):self||'●';
     return draw(panel(({put,line,t,reverse})=>{
       line(green,2,-25,16,23,16);put(s.art?.obj||dest,19,0,19);
       put(traveller,-21+t*(v==='approach'?13:21),2,21);
     }));
   }
   case 'arrange':
     if(/flowers/.test(b))return draw(panel(({put,t,rect,line})=>{for(let i=-1;i<=1;i++){const x=i*(22-11*t),y=-20+i*i*6*t;line(green,2,x,y,x*.5,12);put('🌷',x,y,15)}rect(-10,0,20,23,'#9adef3aa');line(blue,2,-10,0,-8,23,8,23,10,0)}));
     return draw(panel(({put,t})=>{for(let i=-1;i<=1;i++)put(/flowers/.test(b)?'🌷':'🚌',i*(22-5*t),i*14*(1-t),18)}));
   case 'ascend':return draw(panel(({put,t})=>{put(hillPath,0,0,54);put('🚶',-20+38*t,9-31*t,18)}));
   case 'ask':if(/for directions/.test(body))return draw(panel(({put,arrow,t})=>{put('❓',-13,0,20);arrow(4,19,21,16-t*19);arrow(4,19,4,10-t*27)}));break;
   case 'astonish':case 'amaze':return draw(shock);
   case 'attach':return draw(panel(({put,t})=>{put(art(place,s.location)||'🚲',0,7,39);put(k||'🔔',13,-24+16*t,17)}));
   case 'attempt':return draw(panel(({put,peak})=>{put(k||'🎯',0,2,35);put('?',20,-12-peak*7,23,red)}));
   case 'bail':return draw(panel(({put,t,peak})=>{put('🛶',-6,9,39);put('💧',-11+35*t,7-peak*25,16)}));
   case 'bake':return draw(oven);
   case 'balance':return draw(panel(({line,wave,oval})=>{
     line(brown,3,-23,24,23,24);line(ink,4,0,22,0,0,12,6,6,14);
     line(blue,7,0,0,4*wave,-15);line(blue,4,-19,-11+wave*6,3*wave,-12,19,-11-wave*6);oval(6*wave,-21,6,6,brown)
   }));
   case 'bang':case 'beat':return draw(/heart/.test(a)?panel(({put,t})=>put('♥',0,0,44+12*Math.sin(3*tau*t),red)):panel(({put,line,t})=>{put('🥁',0,10,29);for(let i of [-1,1])line(brown,4,23*i,-20,7*i,-10+10*i*Math.cos(tau*t*2))}));
   case 'base':return draw(panel(({put,rect,t})=>{rect(-25,10,50,17,green);put('✓',0,17,15,white);put('📋',0,-17+13*t,24)}));
   case 'bathe':return draw(panel(({put,peak,rect,line,wave})=>{put('🧒',0,-10+peak*4,29);waveFront(line,rect,7,wave);put('💧',-21,-peak*14,10);put('💧',20,-8-peak*10,9)}));
   case 'become':if(/used to/.test(body))return draw(panel(({put,t})=>put(t<.4?'😟':'😊',0,0,36)));break;
   case 'behave':return draw(part('😌'));
   case 'belong':return draw(panel(({put,t,line})=>{line(green,3,-20,0,20,0);put('🔗',0,0,24+10*t)}));
   case 'breathe':if(/nose/.test(body))return draw(panel(({put,arrow,peak})=>{put('👃',-10,0,28);arrow(8,-10,15+11*peak,-10);arrow(15+11*peak,10,8,10)}));break;
   case 'bend':return draw(panel(({g,put,wave})=>{g.translate(0,22);g.rotate(.4+.33*wave);put(self||'🌳',0,-21,38)}));
   case 'betray':return draw(panel(({put,t})=>put(t<.4?'❤️':'💔',0,0,41)));
   case 'bind':return draw(panel(({put,t})=>{put('📚',0,0,33);put('🎀',0,-14,7+22*t)}));
   case 'bite':return draw(eating(k||'🍌'));
   case 'blame':if(/himself|herself/.test(b))return draw(panel(({g,arrow,t})=>{g.beginPath();g.lineWidth=4;g.strokeStyle=red;g.arc(0,0,18,-2.4,-2.4+5*t);g.stroke();if(t>.69)arrow(1,18,-20,14,red)}));break;
   case 'blast':return draw(panel(({put,t,peak,oval})=>{put('⛰️',0,1,43);oval(0,12,11*t,10*t,ink);put('💥',-3,5,1+peak*27)}));
   case 'blaze':case 'burn':return draw(panel(({put,peak,wave})=>put('🔥',wave*3,0,30+20*peak)));
   case 'bleed':return draw(panel(({put,t})=>put('🩸',0,34*t-15,22)));
   case 'blend':return draw(panel(({g,put,t})=>{g.rotate(t*2*tau);put('🍎',-14,0,20);put('🥛',14,0,20)}));
   case 'blur':return draw(panel(({g,put,t})=>{put('🪟',0,0,41);g.globalAlpha=t;put('🌫️',0,0,52)}));
   case 'block':if(/road|path/.test(b))return draw(panel(({rect,put,t})=>{rect(-16,-23,32,46,'#828a92');rect(-2,-23,4,46,white);put('🚧',-18+18*t,0,27)}));break;
   case 'bob':return draw(panel(({put,rect,line,wave,peak})=>{
     const d=6*wave-6*peak;put('⛵',0,-6+d,29);waveFront(line,rect,8+d,wave)
   }));
   case 'boil':return draw(steam(/egg/.test(b)?'🥚':''));
   case 'bombard':return draw(panel(({put,t})=>{for(let i=0;i<4;i++)put('?',-24+48*((t+i*.25)%1),-18+i*12,15,red)}));
   case 'boost':case 'boom':return draw(panel(({arrow,t,rect})=>{for(let i=0;i<3;i++)rect(-24+i*19,21-(i+1)*11*t,11,(i+1)*11*t+1,blue);arrow(-22,2,22,-23)}));
   case 'bore':return draw(part('🥱'));
   case 'bother':return draw(part('😣'));
   case 'bounce':return draw(bounce(/balls?$/.test(b)?'ball':k||'ball'));
   case 'breed':return draw(panel(({put,t})=>{put('🐇',-11,0,30);put('🐇',14,3,8+16*t)}));
   case 'bring':return draw(move(k||'💭',/back/.test(body)));
   case 'broadcast':return draw(pulseWave);
   case 'brush':return draw(panel(({put,wave})=>{put('🦷',0,4,36);put('🪥',8*wave,-6,28)}));
   case 'buckle':return draw(panel(({put,peak,line})=>{const h=3+11*peak;line(brown,5,-26,3,0,h,26,3);put('📚',0,h-14,23)}));
   case 'build':return draw(panel(({g,put,t,rect})=>{rect(-25,22,50,3,brown);g.beginPath();g.rect(-29,22-52*t,58,52);g.clip();put(k||'🏠',0,0,39)}));
   case 'bump':case 'butt':return draw(panel(({put,peak})=>{put(v==='butt'?'🐐':'🦵',-18+peak*12,1,24);put(v==='butt'?gate:noun('table'),16,0,26);if(peak>.7)put('💥',4,-4,20*peak)}));
   case 'bury':return draw(panel(({put,rect,t})=>{put(k||seeds,0,-12+22*t,24);rect(-26,17-21*t,52,8+21*t,brown)}));
 }
}
