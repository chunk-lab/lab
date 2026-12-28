// Painted scenery and props for the story stage. The keys are identifiers
// shared with the existing vocabulary; drawing never requires an emoji font.
const ink='#243453',coal='#433735',rust='#a74227',brown='#89502f',wood='#c4814e',sand='#efbd79',cream='#fff0cb',snow='#fffdf2',red='#dc4538',rose='#d44464',pink='#ff9796',orange='#ef7d26',sun='#ffbf27',lemon='#ffe58c',mint='#b8d666',leaf='#78a849',fir='#457646',aqua='#a8deda',lake='#459eaa',sea='#3579a9',navy='#24497e',plum='#85548b',tau=Math.PI*2;
export function world(k,p,t=1){
 const {g,oval:o,rect:r,poly:f,line:l,path:a,stroke:s}=p;
 const has=keys=>keys.includes(k),wave=Math.sin(t*tau),beat=Math.sin(t*Math.PI);
 let context;
 const sceneHas=re=>{const q=p.scene;return !!q&&re.test(context??=(q.signature||[q.subj,q.obj,q.place,q.word].join(' ')).toLowerCase())};
 const dot=(x,y,d,c)=>o(x,y,d,d,c);
 const at=(x,y,scale,ang,paint)=>{g.save();g.translate(x,y);g.scale(scale,scale);if(ang)g.rotate(ang);paint();g.restore()};
 const around=(x,y,n,fn)=>{for(let i=0;i<n;i++)at(x,y,1,tau*i/n,fn)};
 const shade=(y=91,w=39)=>!(has('🐈🐦🐸')&&p.scene?.type?.icon==='jump')&&o(50,y,w,4,'#87563325');
 const pane=(x,y,w,h,c=lake)=>{r(x,y,w,h,c,2);f('#fff8',x+1,y+h*.66,x+w*.55,y+1,x+w*.91,y+1,x+w*.28,y+h-1,x+1,y+h-1)};
 const flag=(x,y,c=red)=>{l(brown,2.6,x,y,x,y+19);f(c,x,y,x+17,y+5+2*wave,x,y+11)};
 function wheel(x,y,d){dot(x,y,d,ink);dot(x,y,d*.57,snow);dot(x,y,d*.31,lake);dot(x+d*.42*Math.cos(t*tau),y+d*.42*wave,d*.102,ink)}
 // Context is supplied only for visible words. A shared noun family can
 // resolve to an interior, an exterior, a landscape, or a concrete object.
 if(k==='🏫'&&sceneHas(/\bclass(room)?s?\b/)&&!sceneHas(/\bschools?\b/)){
   r(8,9,84,53,wood,4);r(12,13,76,44,fir,3);
   for(let i=0;i<3;i++)at(25+20*i,30,.74,0,()=>{l(cream,4,-6,10,0,-7,6,10);l(cream,3,-4,5,4,5)});
   r(60,55,16,4,snow,2);
   for(let x of [10,55]){for(let j of [5,29])r(x+j,74,5,18,brown);r(x,67,37,10,sand,2)}
   return true
 }
 if(k==='🏛'&&sceneHas(/museum|exhibit|painting|gallery/)){
   r(5,14,90,58,wood,4);r(11,20,78,46,lemon);r(14,23,72,40,aqua);
   dot(65,34,8,sun);f(lake,14,58,29,39,58,63,14,63);f(leaf,30,63,75,42,86,50,86,63);
   for(let x of [15,85]){r(x-3,68,6,24,navy);dot(x,69,6,orange)}
   s(rose,5,'M21 71Q48 93 79 71');return true
 }
 if(k==='🏛'&&sceneHas(/library/)){
   r(5,9,90,80,wood,4);
   for(let y of [15,52]){r(9,y,82,31,brown);for(let i=0;i<7;i++){
     let h=21+(i*13+y)%10,x=13+i*11;
     r(x,y+31-h,10,h,[sea,red,leaf,sand][(i+y)%4],2);r(x+1,y+23,8,3,cream)
   }}return true
 }
 if(k==='🏬'&&sceneHas(/\b(fruit|bread|vegetable|tea|flower)s?\b/)){
   const shape=sceneHas(/bread/)?'🍞':sceneHas(/vegetable/)?'🥕':sceneHas(/fruit/)?'🍎':sceneHas(/\btea\b/)?'🍵':'🌷';
   if(shape){
     r(9,27,82,62,sand,3);r(14,30,72,39,cream);
     for(let x of [17,50])at(x,32,.34,0,()=>world(shape,p,t));
     for(let j=0;j<7;j++){let c=j%2?cream:red;r(8+j*12,13,12,15,c);dot(14+j*12,28,6,c)}
     r(15,72,70,4,wood);return true
   }
 }
 if(k==='🏡'&&sceneHas(/\bnest\b/))return world('🪺',p,t);
 if(k==='🏨'&&sceneHas(/\bhotel rooms?\b/)){
   r(4,11,92,71,sand,5);r(9,59,82,25,navy);
   pane(19,17,58,34,aqua);l(snow,3,48,17,48,50);l(snow,3,20,34,76,34);
   r(8,52,8,38,brown);r(84,61,8,29,brown);r(17,56,22,10,cream,4);
   r(14,65,71,15,cream);r(38,62,47,19,rose,4);return true
 }
 if(k==='🏢'&&sceneHas(/\boffices?\b/)){
   r(10,61,82,9,wood,2);for(let x of [15,78])r(x,68,7,22,brown);
   r(19,13,59,38,ink,4);pane(23,17,51,29,aqua);l(navy,8,48,49,48,59);r(34,58,28,4,ink);
   r(75,47,14,13,red,3);return true
 }
 if(k==='🌳'&&sceneHas(/\bpark\b/)){
   o(50,86,47,9,mint);tree(25,80,.69);tree(70,83,.58);
   for(let x of [36,69])l(brown,5,x,62,x,89);
   for(let y of [63,75])r(28,y,50,8,wood,3);return true
 }
 if(k==='🌊'&&sceneHas(/\b(pond|lake|river|stream)s?\b/)){
   const still=sceneHas(/\b(pond|lake)/);
   r(4,10,92,80,'#c4e7ed',12);o(50,67,47,25,mint);
   if(still)o(50,69,37,13,lake);
   else a(lake,'M36 40C110 46 7 62 78 88Q48 96 28 85C-8 63 84 51 36 43Z');
   tree(20,59,.47);tree(79,53,.3);waves(still?50:41,68,.26,aqua);return true
 }
 if(k==='🏞'&&sceneHas(/\bfield|farm|meadow|grass/)){
   r(4,9,92,80,'#b9e3ed',12);dot(74,26,11,sun);
   a(leaf,'M4 48Q31 24 96 48V76Q66 90 4 74Z');
   a(mint,'M3 48Q43 64 97 49L94 85Q46 96 7 85Z');
   if(sceneHas(/farm|wheat|rice/))for(let x of [18,35,52,69,86])l(wood,4,x,81,50+(x-50)*.4,59);
   else{for(let x of [22,40,62,74])blossom(x,68+x%7,.18,cream);tree(25,52,.38)}return true
 }
 if(has('🌿🌱')&&sceneHas(/garden|grass|weeds/)){
   let garden=sceneHas(/garden|flower/);
   o(50,78,46,13,leaf);
   for(let i=0;i<5;i++){
     let x=16+17*i,y=27+13*(i%2);l(fir,4,x,82,x+wave*2,garden?y:63);
     sprig(x,75,garden?.37:.79,i%2?-.45:.46,i%2?leaf:mint);
     if(garden)blossom(x+wave*2,y,.41,[pink,lemon,red][i%3])
   }return true
 }
 if(k==='🚧'&&sceneHas(/\bfence/)){
   for(let y of [40,67])r(2,y,96,11,brown);
   for(let x of [9,30,51,72]){f(wood,x,89,x,30,x+9,15,x+18,30,x+18,89);dot(x+9,45,2,cream);dot(x+9,72,2,cream)}
   return true
 }
 if(k==='🍽'&&sceneHas(/restaurant/)){
   r(8,26,84,63,wood,5);r(13,32,74,51,cream);
   at(22,31,.56,0,()=>world(k,{...p,scene:null},t));
   for(let i=0;i<7;i++){let c=i%2?sand:red;r(8+12*i,10,12,15,c);dot(14+12*i,26,6,c)}return true
 }
 if(k==='🍽'&&sceneHas(/breakfast|lunch|dinner|supper|meal|food/)){
   plate();
   at(16,20,.48,-.12,()=>world(sceneHas(/breakfast/)?'🍞':sceneHas(/fish/)?'🐟':'🥩',p,t));
   for(let i of [0,1,2])dot(62+i*6,54-i*6,8,i?leaf:orange);return true
 }
 if(k==='🍎'&&sceneHas(/\bapple trees?\b/)){
   tree(50,90,1);
   for(let [x,y] of [[25,48],[40,27],[68,39],[55,62]]){dot(x,y,7,red);dot(x-2,y-2,2,pink)}return true
 }
 if(k==='🌷'&&sceneHas(/vase/)){
   for(let i of [-1,0,1]){
     l(leaf,3,50,60,50+23*i,24);blossom(50+23*i,22+9*Math.abs(i),.47,i?pink:sun)
   }
   a(lake,'M33 47H67Q58 64 69 75Q72 92 50 92Q28 92 31 75Q42 64 33 47');
   r(35,56,30,5,aqua);return true
 }
 if(k==='🏖'&&sceneHas(/shell/)&&!sceneHas(/beach|sand/))return world('🐚',p,t);
 if(k==='☀'&&sceneHas(/lamp/)){
   r(45,41,10,45,wood);r(26,81,48,8,brown,4);dot(50,53,14,sun);
   f(orange,15,52,29,12,71,12,85,52);l(lemon,4,30,40,35,22);return true
 }
 if(k==='☁'&&sceneHas(/\bsky\b/)){
   const night=sceneHas(/night|dark|stars/);
   r(5,10,90,77,night?navy:'#8ed5e7',14);
   if(night){star(28,27,1.3);star(51,35,1);star(79,22,.8);star(74,64,1.1)}
   else sunshine(73,30,.46);
   cloud(40,58,.67,night?sea:snow);return true
 }
 if(has('🚌🚍🚎🚐🚚🚛🚗🚘🚙🚕🚔🚑🚒🏎')){
   const bus=has('🚌🚍🚎'),van=has('🚐🚑'),truck=has('🚚🚛🚒'),cab=k==='🚕',cop=k==='🚔',fire=k==='🚒',aid=k==='🚑';
   const c=bus||cab?sun:aid||cop?snow:has('🚙🚐🚚')?lake:red;
   shade(84,45);
   if(bus){
     r(7,18,85,44,c,10);r(3,48,94,25,c,6);r(18,14,25,7,navy,3);
     for(let i=0;i<5;i++)pane(11+i*16,27,13,23,navy);
     r(6,54,87,5,orange);r(6,61,87,4,cream);
     r(72,25,17,42,navy,3);pane(75,29,11,20);r(73,60,5,2,snow);
   }else if(truck||van){
     r(3,22,58,49,fire?red:van?c:sea,5);r(58,31,31,38,c,7);
     r(55,50,42,23,c,4);pane(63,34,20,17,navy);
     if(fire){for(let j=0;j<7;j++)r(12+j*7,15,3,12,navy);for(const y of [13,22])l(lake,4,7,y,63,y);r(12,37,38,24,cream,2);for(let y of [43,50,57])l(wood,2,14,y,47,y)}
     else if(aid){l(red,7,20,43,44,43);l(red,7,32,31,32,55);r(4,60,84,5,red)}
     else if(van){for(let i=0;i<3;i++)pane(8+16*i,29,13,21,navy)}
     else {r(14,33,36,23,cream,3);f(sun,14,33,50,33,32,48)}
   }else{
     a(c,'M12 57L23 33Q26 27 36 27H59Q67 27 72 36L81 51Q99 50 97 68L94 73H5Q-1 56 12 57');
     f(navy,19,51,30,33,45,33,45,51);f(navy,50,33,61,33,73,51,50,51);
     f(aqua,51,34,59,34,53,50,51,50);r(37,55,9,3,ink,1);
     r(4,64,92,9,cop?navy:c===red?rust:c===sun?orange:sea,4);
     if(cab){r(37,18,20,9,ink,2);for(let j=0;j<7;j++)r(6+13*j,60,7,5,ink)}
   }
   if(aid||fire||cop){let x=cop?50:73;r(x-10,18,20,10,red,4);r(x-8,20,7,3,cream);for(let i of [-1,0,1])l(orange,3,x+i*8,13,x+i*14,6-2*beat)}
   r(2,67,96,6,ink,3);r(3,53,6,10,rust,2);r(88,54,9,9,lemon,2);
   for(let x of [23,75])wheel(x,71,12);
   return true
 }
 // Public transport
 if(has('🚉🚊🚋🚆🚇🚃🚅🚂')){
   const station=k==='🚉',tube=k==='🚇';
   if(station||tube){
     if(tube){o(50,51,47,46,lake);dot(50,51,39,ink)}
     else{for(let x of [7,85])r(x,13,8,78,wood);r(2,10,96,12,red,4);clock(50,16,13)}
     g.translate(14,23);g.scale(.72,.72)
   }
   for(let x of [25,75])l(coal,6,x,71,x*1.34-17,94);
   r(12,7,76,76,sea,16);r(12,7,76,57,sand,13);r(30,11,40,8,ink,4);
   for(let j of [17,52]){pane(j,22,31,30,navy);dot(j+15,68,7,lemon);dot(j+14,66,3,snow)}
   r(12,55,76,7,red);r(35,75,30,10,ink,3);
   return true
 }
 if(has('🚲🚴🛴🏍')){
   for(let x of [22,78]){
     dot(x,65,20,ink);dot(x,65,16,snow);at(x,65,1,tau*t,()=>around(0,0,8,()=>r(-1,0,2,16,aqua)));dot(x,65,4,navy)
   }
   if(k==='🛴'){l(orange,6,25,78,54,78,72,44)}
   else{const frame=sceneHas(/paint(?:ed|ing)? .*\b(?:bike|bicycle)/)?'#87949e':red;
     l(frame,6,22,65,38,39,66,39,48,66,22,65);l(frame,5,48,65,32,28);l(coal,7,22,27,39,27);dot(47,66,7,lake)}
   l(leaf,5,78,65,62,19,73,19);l(ink,5,65,19,77,19);return true
 }
 if(has('✈🛫🛩🛬🚀')){
   if(k==='🚀'){
     at(48,50,.94,.58,()=>{
       a(orange,'M-9 22L0 '+(48-wave*6)+'L9 22');f(lemon,-5,23,0,38,5,23);
       a(red,'M-7 1Q-29 11 -23 33L0 19L23 33Q27 10 8 0Z');
       a(aqua,'M-12 25Q-22 -23 0 -50Q22 -23 12 25Z');
       a(red,'M-12 -26Q-8 -43 0 -50Q8 -43 12 -26Z');dot(0,-6,10,snow);dot(0,-6,7,sea);dot(-2,-8,2,cream)
     })
   }else{
     at(50,50,1,k==='🛫'?-.62:k==='🛬'?.55:-.28,()=>{
       f(sea,10,-4,-18,-40,-29,-40,-15,-3,-41,-22,-47,-22,-44,0);
       a(cream,'M-42 -8H29Q48 -6 49 4Q43 11 20 11H-35L-46 2Z');
       a(orange,'M-46 0Q15 9 48 3Q47 11 12 11H-35Z');f(sea,15,5,-18,40,-30,40,-9,4);
       f(navy,26,-8,33,-8,44,-1,26,-2);
       for(let x=-26;x<20;x+=10)dot(x,-2,2.7,navy)
     })
   }return true
 }
 if(has('⛵🚢🛳⛴🛶🚣')){
   g.translate(0,2*wave);
   if(k==='⛵'){
     r(48,8,4,60,wood);f(orange,44,14,44,60,8,60);f(lemon,55,28,55,60,90,60);flag(50,7)
   }else if(has('🚢🛳⛴')){
     r(27,14,15,33,red);r(26,12,17,7,ink);r(19,32,63,30,sand,6);
     for(let x=24;x<78;x+=12)pane(x,37,8,12,navy)
   }else l(wood,6,65,18,34,70);
   a(has('🛶🚣')?wood:navy,'M3 55Q60 66 98 52Q83 85 38 84Q16 82 3 55');
   l(cream,3,15,65,78,65);
   s(lake,7,'M6 84Q15 92 28 84T50 84T72 84T94 84');return true
 }
 function clock(x,y,d){
   dot(x,y,d+1,navy);dot(x,y,d,cream);l(ink,d*.16,x,y-d*.65,x,y,x+d*.56,y)
 }
 function windows(x,y,n,m,w,h,color=navy){
   for(let i=0;i<n;i++)for(let j=0;j<m;j++)pane(x+i*(w+4),y+j*(h+5),w,h,color)
 }
 function tower(x,y,w,c){
   r(x,y,w,90-y,c,2);r(x-1,y-2,w+2,4,ink,2);
   windows(x+4,y+5,2,Math.floor((86-y)/12),(w-12)/2,7,has('🌇🌃🌆')?lemon:aqua);
 }
 function tree(x,y,d){
   at(x,y,d,0,()=>{
     o(-13,-41,24,23,leaf);o(7,-58,24,27,mint);o(18,-37,24,23,leaf);
     o(12,-29,22,15,'#38794255');o(-8,-54,21,21,mint);
     a(brown,'M-7 0L-3 -37L4 -37L7 0Z');l(brown,4,0,-27,17,-44);l(brown,5,-1,-36,-15,-50);l(brown,4,-1,-37,1,-60);
     o(-20,-43,5,2.5,leaf);o(25,-30,6,3,fir);o(8,-71,6,3,cream);o(-16,-62,7,3,'#f8f9b080')
   })
 }
 function home(x,y,d,c){
   at(x,y,d,0,()=>{
     r(19,-74,11,36,brown);r(16,-76,17,6,wood,2);
     r(-34,-51,68,51,sand,2);r(-34,-43,68,42,cream,2);
     f(c,-43,-45,0,-83,43,-45);o(0,-60,7,7,snow);
     l(colorRoof(c),6,-40,-45,0,-80,40,-45);
     r(-24,-33,19,33,wood,3);dot(-10,-16,2,lemon);pane(6,-32,21,19);
     l(snow,2,16,-32,16,-13);l(snow,2,6,-23,27,-23);r(3,-13,28,4,c)
   })
 }
 function colorRoof(c){return c===red?rust:c===orange?brown:navy}
 if(has('🏫🏨🏥🏣🏬🏪')){
   const school=k==='🏫',hotel=k==='🏨',shop=has('🏬🏪');
   shade();
   if(shop){
     if(k==='🏬'){
       r(21,13,60,48,sand,4);r(17,10,68,7,sea,3);windows(26,21,4,1,10,11);
     }else r(23,16,54,19,leaf,3);
     r(10,42,80,48,cream);pane(19,55,33,26);r(58,54,23,36,brown,2);pane(62,58,15,20,navy);dot(65,81,2,sun);
     for(let i=0;i<7;i++){let c=i%2?lemon:red; f(c,16+i*10,35,26+i*10,35,8+12*i+12,49,8+12*i,49);o(14+12*i,49,6,7,c)}
     return true
   }
   r(7,36,86,53,sand,3);r(3,31,94,8,red,3);
   for(let x of [11,69])windows(x,45,2,2,8,13,sea);
   r(34,23,32,66,cream);r(38,66,24,23,wood);r(41,69,18,20,navy);l(sand,2,50,70,50,88);
   if(school){
     f(red,24,25,50,5,77,25);l(rust,4,24,26,76,26);clock(50,43,13)
   }else{
     r(32,12,36,47,snow,4);r(31,10,38,6,lake,2);
     if(hotel){for(let x of [42,58])l(navy,6,x,26,x,49);l(navy,6,42,38,58,38)}
     else if(k==='🏣'){for(let y of [27,36])l(red,5,40,y,60,y);l(red,5,50,36,50,49)}
     else{l(red,8,40,37,60,37);l(red,8,50,27,50,47)}
   }
   for(let x of [8,91])tree(x,90,.204);
   r(25,89,50,5,brown,2);return true
 }
 if(has('🏘🏡🏠🏚🛖')){
   shade();o(50,89,46,5,mint);
   if(k==='🏘'){home(27,73,.55,sea);home(74,73,.55,orange);home(51,90,.69,red)}
   else if(k==='🛖'){r(18,42,64,47,wood,8);r(38,57,23,33,brown,6);f(sun,3,47,50,8,97,47);for(let x=18;x<95;x+=15)l(orange,3,x,47,(x+50)/2,31)}
   else if(k==='🏚'){home(49,89,.92,brown);l(ink,3,50,77,54,66,44,62,51,50);l(wood,6,53,78,78,56);l(wood,6,71,78,57,61)}
   else if(k==='🏡'){tree(70,84,.76);home(39,89,.81,red);for(let i of [67,76,86]){r(i,74,5,16,brown);r(65,79,30,4,wood)}}
   else home(50,90,1,red);
   return true
 }
 if(has('🏛🏦')){
   r(11,35,78,49,wood);for(let x of [14,34,54,74]){
     r(x,34,12,49,cream);r(x,36,12,5,sand);r(x+8,42,3,38,'#d8985c77');
     r(x-2,79,16,5,sand)
   }
   f(sand,2,33,50,5,98,33);f(k==='🏦'?fir:rust,13,30,50,10,87,30);dot(50,23,7,lemon);
   for(let y of [32,84,90])r(y===84?10:4,y,y===84?80:92,6,y===84?sand:brown,2);return true
 }
 if(has('🏙🏢🏭🏗🌇🌆🌃🌉🌁')){
   let dark=has('🌃🌉');r(3,7,94,84,dark?navy:has('🌇🌆')?pink:'#d5ebed',12);
   dot(72,26+beat*7,13,dark?cream:sun);
   if(has('🌉🌁')){
     r(4,75,92,16,lake,3);
     for(let x of [23,77]){r(x-4,19,8,66,red);r(x-6,18,12,6,orange)}
     s(rust,3,'M3 62L23 26Q50 83 77 26L97 62');r(2,61,96,9,brown);for(let x of [33,50,67])l(red,2,x,63,x===50?50:x,x===50?55:44)
   }else if(k==='🏭'){
     r(64,11,13,57,red);r(63,15,15,7,cream);r(49,20,10,40,wood);
     f(rust,6,88,6,48,33,29,33,48,60,30,60,48,93,31,93,88);
     windows(12,53,5,1,12,16);r(35,75,30,14,sand)
   }else if(k==='🏗'){
     r(54,55,40,36,sand);r(73,42,21,31,wood);r(17,14,11,76,sun);
     for(let i=0;i<5;i++)l(orange,3,17,16+i*15,29,30+i*15);
     l(orange,4,5,25,23,6,74,25);r(3,23,90,8,sun);l(ink,3,53,31,53,41+wave*4);r(41,41+wave*4,24,8,navy)
   }else if(k==='🏢'){tower(26,10,48,sea);r(40,69,20,21,ink);r(48,69,4,21,sand);tree(13,91,.25)}
   else {tower(8,41,29,sea);tower(37,16,26,navy);tower(63,50,29,lake);l(ink,3,55,15,55,7)}
   return true
 }
 if(has('🏰⛪💒🛕⛩🗼')){
   shade();
   if(k==='🗼'){
     f(red,6,90,45,28,48,3,52,3,55,28,94,90,74,90,50,55,26,90);
     for(let y of [30,52,74])r(50-y*.45,y,y*.9,7,y===52?cream:rust,2)
   }else if(k==='⛩'){
     for(let x of [24,66]){r(x,17,10,74,red);r(x,78,10,12,ink)}
     r(9,36,82,8,red);r(3,15,94,13,red,6);s(ink,7,'M4 12Q50 22 96 12');r(45,23,10,14,sand)
   }else if(k==='🛕'){
     for(let j=0;j<4;j++){let w=36+16*j;r(50-w/2,19+j*17,w,20,red);f(sun,43-w/2,23+j*17,50,6+j*17,57+w/2,23+j*17)}
     r(42,75,16,13,rust)
   }else{
     const castle=k==='🏰',c=castle?sea:rose;
     r(13,54,74,36,sand,3);
     for(let x of [20,80]){let y=castle?44:60;r(x-11,y,22,90-y,wood);f(c,x-16,y,x,y-23,x+16,y);pane(x-6,y+5,12,13,ink)}
     r(32,38,36,52,cream);f(c,27,40,50,14,73,40);
     dot(50,52,8,lake);r(41,68,18,22,brown,5);
     if(castle)flag(50,1);else{l(brown,4,50,3,50,22);l(brown,4,43,10,57,10)}
   }return true
 }
 if(has('🚧🚦🚏🚰⛽🛗⚓')){
   shade();
   if(k==='🚧'){
     for(let x of [19,74]){r(x,14,8,78,brown,3);dot(x+4,15,8,red);dot(x+4,14,4,lemon)}
     for(let y of [29,55]){r(6,y,88,19,sun);for(let i=0;i<4;i++)f(ink,7+i*21,y,19+i*21,y,26+i*21,y+19,14+i*21,y+19)}
   }else if(k==='🚰'){
     a(lake,'M17 63Q4 78 8 85Q17 99 27 85Q30 78 17 63');
     s(sea,16,'M17 55Q16 40 29 40H88V81');l(aqua,4,20,38,82,38);
     r(44,13,10,27,navy);l(red,9,34,15,64,15);r(4,51,26,9,navy,3)
   }else if(k==='🛗'){
     r(14,17,72,74,ink,3);r(19,24,29,67,lake);r(52,24,29,67,aqua);
     f(leaf,27,14,35,4,43,14);f(red,57,4,73,4,65,14);r(87,44,9,20,ink,2);dot(91,50,2,sun)
   }else if(k==='⚓'){
     dot(50,19,14,navy);dot(50,19,6,cream);l(navy,10,50,30,50,90);l(navy,7,29,38,71,38);
     s(navy,9,'M14 64Q21 100 50 86Q78 100 86 64');
     f(navy,4,77,14,51,31,69);f(navy,96,77,86,51,69,69)
   }else if(k==='⛽'){
     s(ink,7,'M57 53Q75 43 75 69C75 87 90 87 90 70V38L79 25');
     r(10,9,53,82,red,6);pane(17,16,39,28,aqua);r(6,85,62,9,ink,2)
   }else{
     r(46,29,8,62,brown);r(34,85,32,7,ink);
     if(k==='🚏'){
       dot(50,29,26,red);dot(50,29,20,cream);r(35,24,30,10,navy,3);r(34,57,32,17,sand);l(brown,3,39,64,60,64)
     }else{
       r(30,6,40,76,ink,9);for(let i=0;i<3;i++)dot(50,20+24*i,10,[red,sun,leaf][i])
     }
   }return true
 }
 if(k==='🚜'){
   r(26,21,33,41,leaf);pane(31,25,22,22,navy);r(18,16,45,7,fir,4);r(75,28,5,35,ink);
   r(24,49,68,29,leaf,5);r(66,56,25,5,lemon);wheel(27,67,24);wheel(76,75,16);return true
 }
 if(has('🎡🎢🎪🏕⛺🏟')){
   o(50,90,46,6,mint);
   if(k==='🎡'){
     l(navy,6,28,90,50,44,72,90);
     dot(50,44,36,lake);dot(50,44,33,cream);
     at(50,44,1,t*.46,()=>around(0,0,8,()=>{l(lake,3,0,0,0,36);dot(0,-35,8,red);dot(0,-36,4,lemon)}));dot(50,44,10,sun)
   }else if(k==='🎢'){
     for(let [x,y] of [[11,51],[23,30],[40,33],[59,49],[75,60],[90,45]])l(lake,4,x,y,x,87);
     s(red,7,'M4 73C38 -53 53 124 96 35');
     at(32+28*t,17+24*t,.8,.5,()=>{r(-17,-8,34,16,sun,3);dot(-10,9,4,ink);dot(10,9,4,ink)})
   }else if(k==='🏟'){
     for(let x of [12,83]){l(brown,5,x,69,x,24);r(x-9,12,18,12,sun,3)}
     r(5,48,90,22,wood);o(50,69,45,22,wood);o(50,50,46,24,orange);o(50,50,37,15,cream);o(50,51,33,10,leaf);l(snow,3,50,42,50,61)
   }else if(k==='🎪'){
     flag(50,2);r(13,53,74,35,red);f(red,2,54,50,19,98,54);
     f(cream,14,54,50,19,28,54,28,88,14,88);f(cream,86,54,50,19,72,54,72,88,86,88);
     f(ink,30,88,50,55,70,88);l(sun,5,7,54,93,54)
   }else{
     if(k==='🏕'){tree(24,67,.57);tree(80,72,.72)}
     f(orange,4,88,37,24,68,29,96,88);f(sun,4,88,37,24,69,88);f(brown,17,88,37,50,57,88);
     for(let x of [24,50])l(brown,4,37,25,x,9)
   }return true
 }
 // Weather, seasons and places.
 function sunshine(x,y,d){
   at(x,y,d,.18*t,()=>{
     around(0,0,10,()=>l(orange,5,0,-33,0,-42-beat*3));dot(0,0,28,sun);
     s(lemon,5,'M-19 -4Q-17 -14 -6 -18')
   })
 }
 function cloud(x,y,d,c){
   at(x+wave*2,y,d,0,()=>{
     a(c,'M-31 19C-54 19 -54 -16 -30 -12C-27 -43 16 -44 20 -14Q36 -19 38 -3C54 4 45 19 36 19Z');
     s(snow,5,'M-20 -15Q-16 -26 -5 -26')
   })
 }
 function snowflake(x,y,d){at(x,y,d,.18*t,()=>around(0,0,6,()=>{
   l(sea,6,0,0,0,42);l(lake,5,-10,32,0,25,10,32)
 }))}
 function bolt(x,y,d){at(x,y,d,0,()=>f(sun,-2,-43,-32,6,-7,6,-21,45,28,-9,4,-9,21,-43))}
 function star(x,y,d,c=lemon){at(x,y,d,0,()=>a(c,'M0 -10Q1 -1 9 0Q1 1 0 10Q-1 1 -9 0Q-1 -1 0 -10'))}
 if(has('☀🌞')){sunshine(50,50,1);if(k==='🌞'){for(let x of [41,59])dot(x,48,3,brown);s(brown,3,'M41 58Q50 68 59 58')}return true}
 if(has('☁⛈🌧🌩⛅🌤🌦🌨❄🌫🌬⚡🌪')){
   if(k==='❄')snowflake(50,50,1);
   else if(k==='⚡')bolt(50,50,1);
   else if(k==='🌬'){
     s(sea,7,'M6 39H61C88 39 73 6 59 19Q54 24 58 28M21 53H78Q96 51 91 39M8 66H54C72 67 64 92 49 82')
   }else if(k==='🌫'||k==='🌪'){
     for(let j=0;j<5;j++){
       let x=wave*7*(j%2?1:-1),z=k==='🌪'?j*8:j%2*8;
       l(j%2?lake:aqua,11,15+z+x,21+j*14,85-z+x,21+j*14)
     }
   }else{
     const wet=has('⛈🌧🌩🌦🌨'),bright=has('⛅🌤🌦');
     if(bright)sunshine(64,34,.7);
     cloud(bright?40:50,wet?42:bright?62:58,bright?.8:.97,has('⛈🌩')?sea:wet?lake:aqua);
     if(wet)for(let i=0;i<4;i++){
       const x=22+19*i,y=65+((t*56+i*13)%19);
       if(k==='🌨')snowflake(x,y+3,.16);
       else if(k!=='🌩')l(sea,5,x,y,x-5,y+10)
     }
     if(has('⛈🌩'))bolt(54,68,.65)
   }return true
 }
 if(has('🌙🌕🌑🌌🌠🪐')){
   if(k==='🌙'){a(sun,'M53 5C-20 16 9 120 75 85Q92 76 94 53C47 89 16 34 53 5Z');star(66,27,1.5+.28*beat,orange);star(89,12,.66,sun)}
   else if(k==='🪐'){
     dot(50,50,33,orange);s(sun,8,'M23 38Q41 51 71 26M33 72Q69 66 80 46');
     s(plum,6,'M15 51C-35 108 133 19 82 30')
   }else if(has('🌠🌌')){
     r(4,7,92,86,navy,18);
     for(let i=0;i<24;i++)dot(12+(i*27)%76,13+(i*16)%77,1+i%2,aqua);
     s('#a89bd5aa',13,'M9 71Q53 57 88 22');star(64,32,1.5+beat);star(26,62,1.4)
   }else{
     dot(50,50,43,k==='🌑'?ink:sun);
     for(let [x,y,z] of [[35,32,8],[25,52,5],[68,67,11],[73,34,6]])dot(x,y,z,k==='🌑'?navy:lemon)
   }return true
 }
 if(k==='🌈'){
   for(let i=0;i<6;i++){let z=44-i*6;g.beginPath();g.arc(50,72,z,Math.PI,tau);g.strokeStyle=[red,orange,sun,leaf,sea,plum][i];g.lineWidth=7;g.stroke()}
   cloud(23,73,.4,aqua);cloud(78,71,.41,aqua);return true
 }
 if(has('🌎🌏🌍🌐')){
   dot(50,50,45,sea);dot(47,46,40,lake);
   if(k==='🌐'){
     for(let d of [14,31]){g.beginPath();g.ellipse(50,50,d,43,0,0,tau);g.strokeStyle=aqua;g.lineWidth=4;g.stroke()}
     for(let y of [30,50,70])l(aqua,4,13,y,87,y)
   }else if(k==='🌎')a(mint,'M9 40L27 18L46 10L66 16L49 28L56 33L38 37L40 46L53 52L64 51L82 62L63 71L53 89L50 69L45 60L50 54L30 46L22 35Z');
   else a(mint,'M10 39L26 17L53 9L72 17L88 39L75 45L66 34L54 43L47 31L32 36L45 44L63 58L46 83L37 79L34 62L20 59L19 48L25 42Z');
   return true
 }
 if(k==='🔥'){
   g.translate(0,5*beat);a(red,'M49 92Q0 84 22 32L33 50Q51 32 43 2Q68 19 69 44L78 32C95 58 91 89 49 92');
   a(sun,'M48 92Q20 78 43 50L49 63L60 34Q87 83 48 92');return true
 }
 if(k==='☃'){
   dot(50,69,24,lake);dot(50,67,22,aqua);dot(50,34,19,aqua);
   for(let i of [-1,1]){l(brown,4,50+18*i,65,50+37*i,45);dot(50+7*i,31,3,ink)}
   f(orange,45,36,65,39,45,42);r(27,13,46,8,ink,4);r(36,3,28,16,navy);
   r(27,46,46,8,red,4);r(54,51,10,23,red,3);return true
 }
 function waves(x,y,d,c=sea){at(x,y,d,0,()=>s(c,7,'M-43 0Q-32 11 -22 0T0 0T22 0T43 0'))}
 if(k==='🌊'){
   g.translate(wave*2,0);
   a(sea,'M5 78C37 77 19 20 65 13Q90 10 96 43C71 21 58 55 86 68L94 76L73 84L45 77L32 88Z');
   a(lake,'M10 70Q24 64 34 39Q62 -6 91 29C56 6 34 44 42 68Z');
   s(aqua,6,'M8 61C29 51 33 7 68 12');dot(74,48,5,lake);waves(50,82,1);waves(50,68,.9,aqua);return true
 }
 function palm(x,y,d){
   at(x,y,d,wave*.03,()=>{
     s(wood,8,'M-12 41Q7 0 -1 -21');
     for(let i of [-1,1])at(0,-21,1,0,()=>{
       g.scale(i,1);a(fir,'M0 0Q31 -21 44 9Q24 -1 0 3');a(leaf,'M0 0Q25 2 30 26Q18 9 0 5');a(mint,'M0 0Q10 -27 30 -17Q19 -13 0 3')
     });
     dot(-3,-17,5,brown);dot(5,-15,6,brown)
   })
 }
 if(has('🏞🛣🏖🏝🏜🌋🌄🌅🏔⛰')){
   let mountain=has('🏔⛰🌄🏞🌋'),beach=has('🏖🏝🌅'),dusk=has('🌄🌅');
   r(3,9,94,80,dusk?sand:'#c5e7e6',14);
   dot(dusk?51:74,dusk?45-beat*4:26,dusk?21:12,dusk?red:sun);
   if(mountain){
     f(lake,22,69,64,29,98,69);f(k==='🌋'?brown:sea,4,71,36,18,48,18,83,71);
     if(has('🏔🏞🌄'))f(snow,24,38,36,18,48,18,63,40,49,32,44,42,37,31);
     if(k==='🌋'){
       f(red,28,30,36,16,49,16,70,52,46,30,40,47,37,24);
       for(let i of [-1,0,1])l(orange,4,42+i*7,10,42+i*15,5)
     }
     o(51,76,46,13,leaf);o(49,82,42,8,aqua);tree(81,76,.39);tree(16,77,.29)
   }else if(beach){
     r(3,46,94,42,sea,9);waves(50,63,.95,aqua);
     if(dusk)for(let j=0;j<4;j++)o(50,49+j*10,18-4*j,2,lemon);
     else{o(50,79,46,13,sand);if(k==='🏖'){
       l(wood,4,30,79,42,41);
       a(red,'M9 38Q56 -3 78 57Z');a(cream,'M30 44Q49 8 55 50Z')
     }else palm(53,49,.76)}
   }else if(k==='🏜'){
     o(50,71,47,21,sand);o(47,80,43,14,wood);
     l(fir,10,40,30,40,80);l(leaf,8,21,39,21,55,40,55,40,63,58,63,58,48)
   }else{
     o(50,64,47,18,leaf);tree(19,59,.38);tree(82,65,.43);
     f(ink,45,49,55,49,92,92,8,92);l(cream,3,50,57,50,63);l(cream,5,50,73,50,86)
   }return true
 }
 if(has('🌳🌲🌴🪵🪨🗿🪸')){
   shade();
   if(k==='🌳')tree(50,91,1);
   else if(k==='🌴')palm(53,50,1);
   else if(k==='🌲'){
     r(45,62,10,29,brown);for(let j=2;j>=0;j--)f([mint,leaf,fir][j],50,5+j*16,24-j*8,42+j*17,76+j*8,42+j*17)
   }else if(k==='🪵'){
     at(50,50,.94,-.5,()=>{
       o(-34,0,13,28,wood);r(-34,-28,68,56,wood);
       for(let y of [-19,-12,14,21])l(brown,3,-26,y,28-Math.abs(y%8)*3,y);
       o(33,0,15,28,brown);o(33,0,12,24,sand);o(33,0,8,18,wood);o(33,0,5,12,sand)
     })
   }else if(k==='🗿'){
     f('#7d7d76',24,5,76,13,70,93,26,90,12,68);f('#b0aa97',24,5,76,13,74,37,19,31);
     l(ink,6,30,39,67,42);f('#b0aa97',43,31,55,32,63,63,42,60);l(ink,4,38,72,61,72)
   }else if(k==='🪨'){
     f('#7d8483',6,67,24,26,62,14,86,35,96,78,34,87);f('#b8b9a9',24,26,62,14,86,35,49,46,6,67);
     f('#9b9892',49,46,6,67,34,87);l(cream,3,25,36,43,28)
   }else{
     for(let i of [-1,0,1])at(50,88,.9,i*.56,()=>{
       l(red,9,0,0,-5,-47,2,-72);l(orange,6,-4,-39,14,-56,13,-69);l(rose,7,-2,-28,-19,-47,-18,-60)
     })
   }return true
 }
 function sprig(x,y,d,ang,c){
   at(x,y,d,ang,()=>{
     a(c,'M0 0Q-25 -18 0 -44Q24 -14 0 0');s('#fbf4ab88',2,'M0 -2L-2 -19')
   })
 }
 function blossom(x,y,d,c,h=sun){
   at(x,y,d,0,()=>{
     around(0,0,8,()=>o(0,-20,9,14,c));dot(0,0,13,h);dot(-3,-3,4,'#fff9')
   })
 }
 function straw(x,y,d,c){at(x,y,d,.24,()=>{l(c,5,0,0,0,52);l(c,6,0,0,18,-5)})}
 if(has('🌱🌿🪴🌾🍀🌷🌼🌻🌸🌺🥀💐🌹🍂🍃🍁🪶')){
   if(has('🍂🍃')){
     for(let i=0;i<2;i++)sprig(42+10*i,69+18*i,1.31,(i?1:-1)*(.5+.12*wave),k==='🍂'?i?orange:rust:i?leaf:mint)
   }else if(k==='🍁'){
     f(red,49,7,62,30,73,17,69,42,94,33,88,51,96,60,66,72,74,83,51,76,27,84,34,72,4,60,14,49,7,30,32,42,26,17,39,28);
     l(brown,4,46,94,51,69,49,35)
   }else if(k==='🪶'){
     a(lake,'M19 76Q28 17 89 5L83 24L68 34L78 31L63 53L42 61L55 62Q43 81 19 76');
     s(navy,4,'M9 93Q29 59 73 23')
   }else if(k==='🌾'){
     for(let i of [-1,0,1])at(50,89,.9,i*.44+wave*.04,()=>{
       l(leaf,4,0,0,0,-73);for(let y of [-74,-62,-50,-38])for(let w of [-1,1])at(7*w,y,1,w*.6,()=>o(0,0,5,10,w===1?orange:sun));
       o(0,-84,5,9,sun);sprig(0,-5,.66,i*.93,leaf)
     })
   }else if(k==='🍀'){
     s(fir,6,'M49 33Q48 68 33 94');
     around(51,43,4,()=>a(leaf,'M0 -1Q-33 -22 -17 -35Q-6 -40 0 -31Q9 -42 17 -35Q33 -22 0 -1'));dot(51,43,5,lemon)
   }else if(k==='🌸'){
     around(50,50,5,()=>a(pink,'M0 0Q-34 -32 -8 -42L0 -33L8 -42Q35 -33 0 0'));
     around(50,50,5,()=>{l(rose,3,0,0,0,-16);dot(0,-16,4,cream)});dot(50,50,8,sun)
   }else if(has('🌱🌿🪴')){
     let seed=k==='🌱',pot=k==='🪴',y=seed?54:pot?49:69;
     if(seed)o(50,88,37,7,brown);
     l(fir,6,49,87,51,y,50,y-16);
     for(let i of [-1,1]){
       sprig(50,y,seed?1.15:.83,i*.94,i===-1?mint:leaf);
       if(!seed)sprig(50,y+20,.91,i*1.15,i===1?mint:fir)
     }
     if(!seed)sprig(50,y-10,pot?.8:1.14,.12*wave,leaf);
     if(pot){f(wood,21,60,79,60,70,93,30,93);r(16,57,68,12,orange,4);o(50,79,5,5,cream)}
   }else if(k==='💐'){
     for(let i of [-1,0,1]){
       l(fir,4,50-i*10,90,50+i*26,30);
       blossom(50+i*26,i?42:24,.62,[sun,rose,pink][i+1],cream)
     }
     f(red,49,73,27,62,28,84,71,62,72,84)
   }else{
     const sad=k==='🥀';s(fir,6,sad?'M36 91Q25 2 63 24':'M43 92Q44 55 53 22');
     sprig(44,86,.83,1.07,leaf);sprig(44,79,.84,-1,mint);
     if(k==='🌷')a(rose,'M26 11Q31 10 41 21Q47 6 54 6Q58 8 65 22Q76 10 81 12C87 73 20 73 26 11');
     else if(has('🌹🥀')){blossom(sad?68:51,36,.69,rose,rust);s(pink,4,sad?'M55 43Q73 53 80 44':'M38 28Q50 19 64 28')}
     else blossom(51,34,.92,k==='🌻'?sun:k==='🌺'?rose:lemon,k==='🌻'?brown:orange)
   }return true
 }
 // Meals, baking, drinks and produce.
 function berry(x,y,d){
   at(x,y,d,0,()=>{
     a(red,'M0 32C-13 32 -45 -24 -1 -22C42 -26 14 32 0 32');
     f(fir,-20,-24,-3,-21,3,-32,9,-24,22,-19,8,-15,-1,-10,-9,-16);
     for(let [x,y] of [[-10,-6],[11,-6],[0,2],[-6,9],[6,10]])o(x,y,2,3,lemon)
   })
 }
 function steam(x,y){
   for(let j of [-1,1])at(x+j*10+wave*2,y-3*beat,.8,0,()=>s('#6798a799',5,'M1 0C-10 -12 7 -11 0 -25'))
 }
 function plate(){
   o(50,59,48,26,aqua);o(50,56,47,24,snow);o(50,58,37,17,cream)
 }
 function bowl(c,food){
   a(c,'M8 45H92Q90 88 50 88Q13 88 8 45');o(50,46,42,16,snow);o(50,46,38,12,food);
   r(28,84,44,7,c,3);s('#fff7',4,'M18 63Q22 72 31 74')
 }
 if(has('🍽🍲🥣🥗🍚🍱🍝🍙🍛🍜')){
   if(k==='🍽'){
     dot(50,50,33,lake);dot(50,50,29,snow);dot(50,50,22,cream);
     l(ink,6,10,16,10,86);for(let x of [4,16])l(ink,3,x,16,x,38,10,45);
     a(ink,'M89 84V57H83Q83 13 95 13V84Z')
   }else if(k==='🍙'){
     a(ink,'M7 66Q32 9 49 8Q65 5 93 64Q104 89 73 89H29Q1 88 7 66');
     a(snow,'M11 66Q34 12 49 12Q68 14 89 65Q97 84 72 84H29Q4 83 11 66');
     r(33,49,34,38,ink,3);for(let x of [25,53,44,66])o(x,x%3*5+32,2,3,sand)
   }else if(k==='🍱'){
     r(4,16,92,72,rust,10);r(7,19,86,65,coal,9);
     r(10,23,38,56,snow,7);dot(28,50,8,red);r(52,23,37,7,orange,3);
     for(let i=0;i<3;i++){r(52+13*i,35,10,16,sun,3);dot(61+9*i,67,10,leaf)}
     o(65,65,10,9,red);dot(80,62,8,brown)
   }else if(k==='🍝'||k==='🍛'){
     plate();o(50,49,36,20,sand);
     if(k==='🍛'){o(36,47,20,22,snow);o(63,46,22,18,brown);r(54,35,10,9,orange,3)}
     else{for(let j=0;j<5;j++)at(51,44+j*4,1,.03*j,()=>s(j%2?orange:sun,4,'M-31 0Q-10 -12 6 1Q20 11 31 -3'));o(50,38,24,12,red);sprig(51,35,.5,.91,leaf)}
   }else if(k==='🥗'){
     bowl(aqua,leaf);for(let j=-2;j<=2;j++)sprig(50,49,.72,j*.67,j%2?leaf:mint);
     for(let x of [25,42,69])dot(x,42+x%7,8,red)
   }else if(k==='🍚'){
     bowl(sea,cream);for(let i=-2;i<3;i++)dot(50+11*i,33+Math.abs(i)*5,15,snow);
     for(let i=0;i<14;i++)o(24+i*4,37+(i*7)%13,1.5,3,sand)
   }else{
     if(k==='🍲')for(let x of [12,88]){dot(x,54,12,brown);dot(x,54,6,cream)}
     bowl(k==='🍲'?red:lake,k==='🍲'?orange:sand);steam(46,29);
     for(let x of [24,40,54,75])o(x,45+x%4,6,5,x===24?leaf:x===40?mint:x===75?red:cream);
     if(k==='🥣'){l(ink,5,58,51,89,15);o(58,50,8,6,navy)}
     if(k==='🍜'){for(let y of [1,7])l(wood,3,42,y+37,90,y+7);dot(30,43,9,snow);dot(30,43,5,sun)}
   }return true
 }
 if(has('🍵☕🥛🥤🧃🥃🍷🫗🍺🍾🍹')){
   shade();
   if(has('🍵☕')){
     if(k==='☕'){o(78,61,18,16,brown);o(78,61,11,9,cream)}
     at(45,5,.92,0,()=>{
       g.translate(-50,0);bowl(k==='☕'?wood:lake,k==='☕'?brown:leaf);steam(48,28)
     })
   }else if(k==='🍷'){
     o(50,90,20,5,lake);l(lake,6,50,60,50,89);
     a(aqua,'M25 9H75C99 89 5 89 25 9');a(rose,'M25 31H75C80 72 18 72 25 31');s('#fff9',4,'M32 18Q28 32 31 41')
   }else if(k==='🧃'){
     r(22,24,56,67,orange,5);r(22,24,56,14,sun,4);straw(57,10,.52,ink);dot(48,64,17,lemon);sprig(50,55,.32,.78,leaf)
   }else if(k==='🍾'){
     r(42,8,16,36,fir);r(29,33,42,60,fir,13);r(29,49,42,28,lemon,3);r(40,5,20,9,sun,3)
   }else if(k==='🫗'){
     a(lake,'M41 42Q20 43 19 84Q10 45 25 31Z');dot(15,90,5,sea);
     f(aqua,31,23,64,8,91,55,64,78,22,42);f(lake,23,35,59,19,82,54,62,69)
   }else{
     let short=k==='🥃',juice=has('🥤🍹'),y=short?30:juice?23:11;
     if(k==='🍺'){o(79,57,17,22,sun);o(79,57,10,13,cream)}
     f(lake,16,y,83,y,73,89,26,89);f(juice?rose:k==='🍺'?sun:short?wood:snow,22,y+10,77,y+10,69,85,31,85);
     if(juice){straw(54,8,.66,navy);r(12,27,76,9,lemon,4);dot(50,57,10,cream)}
     else if(short)r(33,40,20,21,'#fff6',4);
     else if(k==='🍺')for(let j=0;j<4;j++)dot(26+j*15,20,11,cream);
     l('#fff9',5,28,y+14,34,74)
   }return true
 }
 if(has('🍰🎂🧁🥞🍮🥧🍨🍦🍩🍪🍭🍬🍫🍿🍯')){
   shade();
   if(k==='🍰'||k==='🎂'){
     let cake=k==='🎂';r(10,45,80,42,wood,6);r(10,51,80,26,sand);r(10,64,80,7,cream);
     if(cake){o(50,84,40,6,wood);o(50,45,40,13,snow);for(let x of [29,50,71]){r(x-3,23,6,22,rose);o(x+wave,16,4,8+beat,sun)}}
     else{f(cream,10,45,61,18,90,45);if(!sceneHas(/(?:cherry|cream|strawberry) on (?:top of )?(?:my|the|her|his|a) cake/))berry(48,28,.59)}
     for(let i=0;i<6;i++)o(17+i*13,48,7,i%2?5:11,snow)
   }else if(k==='🧁'){
     f(rose,18,50,82,50,72,90,29,90);
     for(let i=-2;i<=2;i++)l(pink,3,50+i*12,55,50+i*8,83);
     for(let i=0;i<3;i++)o(50,49-i*12,37-i*8,13,[pink,snow,pink][i]);dot(50,12,9,red)
   }else if(k==='🥞'){
     for(let y of [75,61,47]){o(50,y,41,15,brown);o(50,y-6,41,14,sand)}
     o(50,38,33,10,orange);r(33,32,10,32,orange,5);r(58,38,7,20,orange,4);r(37,26,26,13,lemon,4)
   }else if(k==='🍮'){
     plate();f(sun,27,24,73,24,84,59,16,59);o(50,59,34,11,sun);o(50,25,24,9,brown);r(27,25,8,14,brown,4)
   }else if(k==='🍦'||k==='🍨'){
     if(k==='🍦'){f(wood,23,44,77,44,50,94);for(let i=0;i<3;i++)l(sand,3,33+i*5,55+i*9,64-i*5,61+i*8);
       dot(49,33,25,pink);dot(34,44,10,pink);dot(64,44,10,pink);s(snow,5,'M32 32Q35 18 47 18')
     }else{bowl(lake,cream);for(let i=0;i<3;i++)dot(29+i*21,i===1?25:37,17,[pink,brown,mint][i])}
   }else if(k==='🍪'||k==='🍩'){
     dot(50,53,41,brown);dot(50,47,40,k==='🍩'?pink:sand);
     for(let i=0;i<12;i++)at(50,47,1,i*2.4,()=>dot(0,17+i%4*4,4,k==='🍩'?cream:brown));
     if(k==='🍩')dot(50,48,15,cream);else dot(46,45,5,brown)
   }else if(k==='🍭'){
     l(brown,7,19,91,51,46);dot(58,37,32,rose);
     s(cream,6,'M53 37C56 24 73 32 67 45S36 51 39 34S77 3 83 35')
   }else if(k==='🍬'){
     f(pink,4,23,50,52,96,20,96,76,50,52,4,79);dot(50,51,26,rose);s(cream,8,'M26 56Q51 51 52 26M49 76Q60 55 75 50')
   }else if(k==='🍫'){
     at(50,50,1,.37,()=>{r(-25,-43,50,86,brown,3);for(let i of [-22,2])for(let j of [-40,-18])r(i,j,20,18,wood,3);r(-26,4,52,41,red);r(-27,-6,54,12,cream);dot(0,23,11,sun)})
   }else if(k==='🍿'){
     for(let i=0;i<12;i++)dot(18+i*6,20+i%3*6,10,i%2?lemon:sun);
     f(red,13,34,87,34,75,91,25,91);for(let i of [-1,0,1])l(cream,8,50+i*19,38,50+i*13,87)
   }else if(k==='🍯'){
     r(17,24,66,66,orange,16);o(50,53,24,19,lemon);r(23,12,54,15,brown,5);r(38,26,14,22,sun,6)
   }else{
     o(50,59,45,21,wood);o(50,47,45,21,sand);o(50,47,36,15,rose);
     for(let i=-1;i<=1;i++){l(sand,6,28+i*11,36,64+i*11,58);l(sand,6,36+i*11,58,72+i*11,36)}
   }return true
 }
 if(has('🍎🍏🍐🍅🍑🍊🍓🍋🍌🍒🍈🍉🍇🍍')){
   shade();
   if(k==='🍓')berry(50,47,1.41);
   else if(k==='🍋'){
     a(sun,'M6 80Q10 71 11 59C11 30 34 14 69 17L86 10L87 25C98 56 62 89 31 82L11 88Z');s(lemon,6,'M24 54Q29 37 45 31')
   }else if(k==='🍌'){
     a(orange,'M12 23Q20 85 81 25L88 25Q80 87 30 82Q2 76 12 23');
     a(sun,'M13 55Q32 93 68 15L77 20Q79 88 31 88Q9 87 9 62');
     l(brown,7,72,18,72,10);s(lemon,5,'M29 79Q53 75 63 51')
   }else if(k==='🍒'){
     s(fir,5,'M26 65Q55 46 58 13L72 64');sprig(58,15,.75,2.2,leaf);
     for(let x of [28,70]){dot(x,67,20,red);dot(x-7,61,6,pink)}
   }else if(k==='🍇'){
     sprig(45,22,.89,1.51,leaf);l(fir,5,45,30,52,9);
     for(let j of [3,2,1,0])for(let i=0;i<=j;i++){
       let x=50+(i-j/2)*18,y=82-j*16;dot(x,y,12,i%2?plum:'#76418c');dot(x-3,y-3,3,pink)
     }
   }else if(k==='🍍'){
     for(let i of [-1,0,1])sprig(50,37,.76,i*.72,leaf);
     o(50,59,30,34,sun);for(let j of [-1,1]){l(orange,4,26,60+7*j,65,50-12*j);l(orange,4,33,74+9*j,73,64-9*j)}
   }else if(k==='🍉'){
     a(fir,'M6 31H94Q92 86 50 86Q8 86 6 31');a(red,'M11 31H89Q84 77 50 77Q13 77 11 31');
     for(let i of [-1,0,1])o(50+i*18,i?46:59,3,5,ink)
   }else{
     if(k==='🍑'){
       a(pink,'M49 92C-24 54 23 8 51 30C78 5 130 55 49 92');s(rose,4,'M52 31Q63 55 49 81')
     }else if(k==='🍐')a(mint,'M41 29Q50 5 62 28C67 48 85 49 82 70Q76 94 47 89Q17 89 18 63Q21 50 31 46Z');
     else if(k==='🍅'){
       o(50,56,40,34,red);f(fir,18,19,42,25,52,11,55,25,80,17,61,32,71,44,49,36,29,45,39,31)
     }else if(k==='🍈'||k==='🍊'){
       dot(50,54,37,k==='🍈'?mint:orange);
       if(k==='🍈'){for(let i of [-1,1]){l(leaf,3,24,54+i*19,60,54-i*27);l(leaf,3,40,54+i*29,76,54-i*16)}}
     }else a(k==='🍎'?red:leaf,'M49 29C7 1 -8 76 36 88L51 86Q69 95 80 78C106 39 78 10 49 29');
     if(k!=='🍅'){l(brown,5,51,29,48,9);sprig(50,21,.66,1.25,fir)}
     s('#fff7',5,'M24 55Q25 47 31 43')
   }return true
 }
 if(has('🥕🌽🌶🥔🥦🥬🧅🫛🫚🍄🌰🫘🥜🧄')){
   shade();
   if(k==='🥕'){
     at(50,50,1,.78,()=>{
       for(let i of [-1,0,1])sprig(0,-22,.74,i*.66,leaf);
       a(orange,'M-22 -20Q-23 -36 0 -33Q22 -33 21 -20Q17 9 2 53Q-4 60 -22 -20');
       for(let y of [-12,4,18])l('#cb5123',3,-14+y*.22,y,-6+y*.22,y)
     })
   }else if(k==='🌽'){
     at(50,50,1,.4,()=>{
       o(0,-5,24,41,orange);
       for(let j=-2;j<=2;j++)for(let i=-1;i<=1;i++)dot(i*14,j*14-7,6.5,sun);
       a(leaf,'M-29 -15Q-12 3 0 28Q4 -2 33 -15Q30 31 0 46Q-36 34 -29 -15')
     })
   }else if(k==='🌶'){
     a(red,'M60 27C101 5 99 80 8 88Q54 59 60 27');s(fir,7,'M64 27Q59 8 82 10');
     s(pink,5,'M68 37Q62 52 52 58')
   }else if(k==='🥬'){
     for(let i of [-1,1,-.48,.48,0])at(50,82,1,i*.51,()=>{
       o(0,-39,21,34,i===0?mint:Math.abs(i)===1?leaf:fir);s(cream,4,'M0 4V-54M-11 -41L0 -31L11 -41')
     })
   }else if(k==='🥦'){
     l(leaf,16,50,42,50,86);l(leaf,11,21,42,50,68,80,42);
     for(let [x,y,z] of [[25,42,18],[72,42,20],[49,29,23]]){dot(x,y,z,fir);dot(x-3,y-5,z*.7,leaf)}
   }else if(k==='🥔'){
     a(sand,'M10 58C16 27 59 -3 84 30Q114 66 47 85Q8 92 10 58');
     for(let [x,y] of [[41,37],[67,47],[55,65],[25,63]])dot(x,y,3,wood)
   }else if(k==='🍄'){
     r(34,41,32,52,sand,14);a(red,'M7 53C-7 14 67 -20 94 41Q107 62 68 55Q54 50 27 59Q9 62 7 53');
     for(let [x,y] of [[23,39],[49,23],[70,37]])dot(x,y,9,snow)
   }else if(k==='🫛'){
     a(leaf,'M8 82Q30 19 93 11Q80 56 64 67Q43 81 8 82');
     for(let x of [31,50,69])dot(x,97-x,11,mint)
   }else if(k==='🫚'){
     s(sand,24,'M18 68L45 60L53 41L78 45M43 60L66 76M23 66L22 37M52 56L44 21');
     for(let [x,y] of [[22,35],[44,21],[78,44],[66,76]])dot(x,y,9,lemon)
   }else if(k==='🥜'){
     at(50,50,1,.69,()=>{
       a(sand,'M-17 4C-39 -59 33 -66 19 -10Q15 1 22 20C31 57 -34 57 -17 4');
       for(let i=0;i<4;i++){let y=i*16-30;l(wood,3,-13,y,12,y+7)}
     })
   }else if(k==='🫘'){
     for(let i of [-1,1])at(50+16*i,50+16*i,.82,i*.85,()=>{a(rust,'M-17 -13Q-20 -37 0 -36C29 -35 37 42 0 38Q-28 35 -16 14Q-4 3 -17 -13');s(sand,5,'M-3 -12Q7 -1 -2 10')})
   }else{
     a(k==='🌰'?brown:k==='🧄'?cream:sand,'M49 7C60 32 98 34 84 74Q77 94 45 90C9 91 0 51 31 33Z');
     s(k==='🌰'?wood:brown,4,'M48 17Q15 62 40 86M55 18Q76 60 59 86');
     if(k==='🌰')o(49,81,29,11,sand)
   }return true
 }
 if(has('🧈🥫🧂🧀🍕🍞🥪🥐🍔🥓🌭🍟🧊🥚🍳🍗🍖🥩🍣🍤🦴')){
   shade();
   if(k==='🥫'||k==='🧂'){
     let salt=k==='🧂',x=salt?26:18,w=100-2*x;
     r(x,16,w,72,salt?aqua:red,8);r(x+2,37,w-4,32,salt?snow:lemon,3);
     if(!salt){dot(50,52,12,red);l(leaf,4,46,43,57,42)}
     o(50,17,w/2,8,navy);o(50,15,w/2,7,lake);for(let i of [-1,0,1])dot(50+10*i,14,2,ink)
   }else if(k==='🧈'||k==='🧊'||k==='🧀'){
     let ice=k==='🧊',h=ice?86:k==='🧀'?79:69;
     f(ice?lake:sun,10,33,63,8,90,28,90,h-18,34,h,10,h-18);
     f(ice?aqua:lemon,10,33,63,8,90,28,34,51);f(ice?sea:orange,10,33,34,51,34,h,10,h-18);
     if(k==='🧀'){for(let x of [47,62,80])dot(x,76-x*.34,6,wood);o(50,26,8,5,sun)}
     if(ice)star(68,53,1.4,snow)
   }else if(k==='🍕'){
     f(sun,15,21,86,21,45,92);s(wood,14,'M12 23Q48 4 87 23');
     for(let [x,y] of [[35,35],[62,37],[47,58]])dot(x,y,9,red)
   }else if(k==='🍞'||k==='🥪'||k==='🍔'||k==='🌭'){
     if(k==='🍞'){
       a(wood,'M17 46C-12 -2 112 -3 83 46V86H17Z');
       a(lemon,'M23 44C-4 6 103 6 77 44V80H23Z');o(42,46,5,6,sand);dot(57,60,4,sand)
     }else if(k==='🌭'){
       at(50,50,1,-.5,()=>{
         r(-43,-23,86,50,sand,18);r(-48,-10,96,20,rust,10);s(sun,5,'M-33 5Q-24 -9 -16 3T1 3T18 3T31 3')
       })
     }else{
       r(9,63,82,23,sand,10);r(8,53,84,14,brown,6);f(sun,15,50,84,50,62,66,26,55);r(7,44,86,10,red,4);
       s(leaf,9,'M10 40Q19 35 27 40T44 40T62 40T88 40');
       if(k==='🍔'){a(sand,'M7 36C10 1 85 0 93 36Z');for(let x of [33,48,67])o(x,24-x%8,4,2,cream)}
       else r(9,18,82,21,sand,5)
     }
   }else if(k==='🥐'){
     s(wood,26,'M18 75C-7 13 106 4 82 75');for(let i=-2;i<=2;i++)at(50,65,1,i*.5,()=>r(-8,-44,16,26,sand,6))
   }else if(k==='🍟'){
     for(let i=0;i<6;i++)r(18+i*11,8+i%3*6,9,60,sun,3);
     f(red,12,43,88,43,78,91,22,91);dot(50,65,13,lemon)
   }else if(k==='🥚')a(sand,'M50 8C21 7 -6 89 50 91C104 92 81 7 50 8');
   else if(k==='🍳'){
     l(ink,11,54,46,91,12);dot(40,59,36,ink);dot(40,59,29,snow);dot(44,56,15,sun);dot(48,51,5,lemon)
   }else if(k==='🥩'){
     a(rose,'M9 65C13 29 61 0 85 27C111 69 51 85 30 83Q8 81 9 65');dot(66,40,12,cream);dot(66,40,6,rust);
     s(pink,4,'M21 68L52 36M35 74L55 55')
   }else if(k==='🥓'){
     for(let y of [23,49])at(5,y,1,0,()=>{s(rust,20,'M8 0Q36 25 59 11L81 18');s(cream,5,'M8 2Q36 29 59 13L81 20')})
   }else if(k==='🍣'||k==='🍤'){
     r(17,37,66,38,cream,15);o(50,42,43,15,orange);for(let i of [25,42,59,76])l(cream,3,i,31,i+7,49);
     if(k==='🍤')f(red,20,46,4,67,2,36)
   }else{
     const bone=k==='🦴',c=bone?wood:sand;
     l(c,15,20,76,79,21);
     for(let i of [-1,1]){dot(18+i*7,76+i*7,11,c);if(bone||k==='🍖')dot(77+i*7,21+i*7,11,c)}
     if(!bone)at(k==='🍖'?50:62,k==='🍖'?49:38,1,.81,()=>{o(0,0,25,34,wood);o(-5,-4,20,27,orange);o(-14,-9,4,10,sand)})
   }return true
 }
 // Living things. Wings, fins, the gaze and paws share the scene's clock.
 const gray='#7c8995',silver='#bbc7cd',ivory='#ffeac1';
 function eye(x,y,d=3.6){
   o(x,y,d,d*1.16,coal);dot(x-d*.28,y-d*.42,d*.29,snow)
 }
 if(k==='🐾'){
   for(let i of [-1,1])at(50+20*i,50-21*i,.82,.4*i,()=>{
     o(0,8,17,12,brown);for(let i=0;i<4;i++)o(i*13-19.5,i%3===0?-8:-18,5,8,brown)
   });return true
 }
 if(has('🐦🐤🕊🐔🐣🦅🦆🪿🦢🐓🦜🦉🐧🦩🦚🦃🪽')){
   const bluebird=k==='🐦',hen=has('🐔🐓'),chick=has('🐣🐤'),duck=k==='🦆',eagle=k==='🦅',owl=k==='🦉';
   const long=has('🪿🦢🦩'),fly=has('🕊🐦🦅🦜🪽'),parrot=k==='🦜';
   const raven=bluebird&&(p.raw?.includes('⬛')||sceneHas(/\b(crow|raven|blackbird)s?\b/));
   let c=raven?ink:bluebird?lake:chick?sun:eagle||duck||owl?brown:parrot?leaf:k==='🦩'?pink:k==='🐧'?navy:ivory;
   if(has('🦉🐧')){
     shade();for(let i of [-1,1]){o(50+14*i,88,11,5,orange);o(50+28*i,58,11,23,c)}
     o(50,52,30,40,c);o(50,62,22,26,cream);
     if(owl)f(brown,16,9,48,19,84,9,73,39,27,39);
     for(let x of [37,63]){dot(x,39,13,cream);eye(x,39,owl?8:4)}
     f(orange,43,49,57,49,50,59);return true
   }
   if(fly)g.translate(0,wave*2);
   else if(!long&&!duck){
     for(let x of [40,56])l(orange,4,x,72,x,86,x+9,86);
     shade()
   }
   if(has('🦚🦃')){
     for(let i=-3;i<3;i++)at(34,54,1,i*.45,()=>{o(0,-24,13,23,k==='🦃'?brown:lake);dot(0,-34,6,sun);dot(0,-34,4,navy)})
   }
   if(long){
     o(40,65,31,19,c);s(c,13,'M59 67C89 69 41 18 71 20');dot(72,21,12,c);
     f(orange,80,19,96,26,79,29);eye(75,20,2.8);o(34,61,20,10,snow);waves(50,81,.94,lake);return true
   }
   if(hen){for(let j=0;j<3;j++)o(55+9*j,j===1?15:19,6,10,red);o(73,53,7,10,red)}
   if(!chick)f(c,24,49,6,36,10,51,4,58,32,72);
   o(46,57,31,23,c);o(53,64,21,14,chick?lemon:cream);
   dot(65,39,21,eagle?snow:duck?fir:c);
   if(eagle)a(sun,'M77 39Q98 33 97 55Q90 47 75 49');
   else f(orange,80,37,98,45,79,50);
   eye(70,34,4.2);
   if(chick||bluebird&&!raven)o(66,47,5,3,pink);
   if(k==='🐣'){
     a(sand,'M15 55L27 62L38 56L49 67L61 56L72 64L83 55Q84 93 49 93Q14 93 15 55')
   }else{
     at(47,56,1,fly?.45+.54*Math.sin(tau*t*2):-.03,()=>{
       a(raven?coal:bluebird?sea:chick?orange:duck?leaf:eagle?coal:parrot?red:k==='🕊'?aqua:sand,
         'M0 -4Q-11 -19 -42 -19L-35 -9L-44 -11Q-31 15 -8 10Q4 7 0 -4');
       s('#fff7',3,'M-29 -5Q-19 1 -9 3')
     })
   }return true
 }
 if(has('🐟🐠🐋🦈🐬🐡🦭')){
   const whale=k==='🐋',shark=k==='🦈',dolphin=k==='🐬',puffer=k==='🐡',tropical=k==='🐠';
   const c=tropical?orange:shark||dolphin?gray:puffer?sun:sea;
   g.translate(0,wave*3);
   if(k==='🦭'){
     a(silver,'M4 54L23 63Q43 70 51 43Q88 22 91 53Q86 86 47 81L14 80L3 91Z');
     dot(72,37,21,silver);eye(80,32);o(82,46,11,8,snow);dot(90,42,4,ink);
     s(gray,7,'M69 61L57 77');return true
   }
   if(whale){
     s(aqua,5,'M61 30Q60 6 45 13M62 29Q63 5 79 14');dot(50,24,2,lake);
     a(c,'M17 42Q19 69 42 43C67 17 111 43 89 76Q78 88 47 84Q12 82 17 42');
     f(c,3,28,17,35,32,25,29,46,17,55);s(cream,4,'M71 68Q77 76 87 68');eye(71,52,4.5)
   }else{
     at(31,50,1,wave*.26,()=>f(c,4,-1,-26,-19,-20,0,-26,19));
     if(shark||dolphin){
       a(c,'M16 50Q27 48 43 39L40 19Q52 19 62 36Q77 34 94 49L87 60Q70 68 51 63L31 57Z');
       if(dolphin)r(83,46,16,6,c,3);
       a(snow,'M44 56Q73 57 90 50Q85 67 44 60');
       if(shark)f(ink,68,55,90,50,80,58,76,54,72,57)
     }else{
       f(tropical?red:lake,38,25,45,12,68,30,63,69,43,86,36,63);
       o(58,50,34,puffer?33:24,c);
       if(tropical){s(cream,9,'M46 29Q57 51 44 70');s(cream,6,'M60 29Q72 46 61 72')}
       else o(63,60,25,8,aqua)
     }
     f(tropical?red:navy,56,50,33,54-wave*3,43,67);eye(75,44);o(91,52,5,2,orange)
   }return true
 }
 if(has('🐚🦪🐙🦑🦀🪼🦐')){
   if(has('🐚🦪')){
     for(let i=-2;i<=2;i++)at(50,78,1,i*.36,()=>{o(0,-29,17,36,i%2?sand:pink);l(cream,3,0,-12,0,-46)});
     r(28,77,44,11,wood,5);if(k==='🦪')dot(50,44,14,snow)
   }else if(k==='🦀'){
     for(let i of [1,-1])at(50,51,1,0,()=>{
       g.scale(i,1);for(let y of [0,9,18])l(red,4,16,y,32,2+y,39,9+y);
       l(red,7,16,-1,36,-11,34,-21+wave*4);
       a(orange,'M33 -15Q11 -18 20 -39L31 -30L40 -41Q54 -22 33 -15')
     });
     o(50,51,27,20,red);for(let x of [39,61]){dot(x,34,6,cream);eye(x,34)}
   }else if(k==='🦐'){
     s(orange,20,'M34 81C82 86 92 32 62 21Q33 8 20 33');eye(26,23);f(red,6,86,32,71,50,83,26,94)
   }else{
     let c=k==='🐙'?red:k==='🪼'?aqua:pink;
     for(let i=0;i<6;i++)at(24+i*10,59,.75,.34*wave,()=>s(c,9,'M0 0C24 18 -15 21 0 39'));
     o(50,41,33,30,c);for(let x of [40,60])eye(x,37);o(50,53,7,5,cream)
   }return true
 }
 if(has('🦋🪲🐝🐜🕷🕸🪱🐌🦠🪺🐛🪰🪳🦟🐞🦂🦗')){
   if(k==='🕸'){
     around(50,50,8,()=>{l(navy,2,0,0,0,46);for(let y of [14,28,40])s(sea,2,'M0 '+y+'Q'+[y*.3,y*.72,y*.707,y*.707].join(' '))})
   }else if(k==='🪺'){
     for(let i of [1,-1,0])o(50+21*i,i?44:38,13,21,aqua);
     a(wood,'M5 50Q49 66 95 50Q91 89 49 89Q10 89 5 50');
     for(let j=0;j<3;j++)at(50,55+j*6,1,.045*j,()=>s(brown,3,'M-37 0Q3 26 37 1'))
   }else if(k==='🦠'){
     at(50,50,1,.45*t,()=>around(0,0,10,()=>{l(fir,6,0,20,0,41);dot(0,41,5,leaf)}));
     dot(50,50,33,leaf);for(let i=0;i<7;i++)dot(35+(i*17)%29,32+(i*13)%37,6,i%2?mint:fir)
   }else if(k==='🐌'){
     s(leaf,14,'M12 79H71Q83 79 79 60L78 47');
     for(let x of [70,89]){l(leaf,4,78,57,x,33);eye(x,32,4)}
     dot(38,51,27,wood);s(sand,6,'M33 51C43 40 53 60 37 64S14 36 37 33Q57 30 60 49')
   }else if(k==='🪱'||k==='🐛'){
     for(let i=0;i<8;i++)dot(12+i*10,55+15*Math.sin(i+wave),10,k==='🪱'?pink:i%2?leaf:mint);
     eye(84,53+15*Math.sin(7+wave))
   }else if(k==='🦋'){
     for(let i of [1,-1]){
       g.save();g.translate(50,51);g.scale(i*(.93+.07*wave),1);
       a(sea,'M2 0C30 -65 63 -34 36 -1C57 28 18 53 1 8Z');o(28,-18,11,13,aqua);o(20,16,8,11,sun);
       l(ink,3,0,-10,6,-27,15,-31);g.restore()
     }
     o(50,53,6,24,ink)
   }else if(k==='🐝'||k==='🪰'||k==='🦟'){
     g.translate(0,wave*6);
     for(let i of [1,-1])at(51,41,1,i*.5,()=>o(0,-13,13,17+wave*4,aqua));
     o(44,57,30,19,k==='🐝'?sun:gray);for(let x of [31,47])l(coal,9,x,43,x,72);f(ink,5,56,16,51,16,62);
     dot(71,51,18,coal);eye(79,45);dot(78,45,2,snow);
     if(k==='🦟')l(ink,3,82,55,97,68)
   }else if(k==='🐜'||k==='🦗'){
     for(let x of [35,48,60])l(brown,4,x-13,76+wave*3,x,51,x+7,76-wave*3);
     o(23,52,18,16,brown);dot(50,48,12,brown);dot(74,39,15,brown);l(brown,3,74,37,61,15,54,17);l(brown,3,74,37,83,14,93,14);dot(79,35,4,ink)
   }else{
     around(50,50,8,()=>l(ink,5,0,7,4,31,-2,41+wave*3));
     o(50,31,19,17,ink);o(50,58,26,28,k==='🕷'?coal:k==='🐞'?red:fir);
     if(k!=='🕷'){l(ink,4,50,33,50,82);for(let x of [38,62])for(let y of [47,66])dot(x,y,5,ink)}
     for(let x of [42,58])dot(x,24,4,snow)
   }return true
 }
 if(has('🐸🐍🐢🦎🐊🦕🦖🐉')){
   shade();
   if(k==='🐸'){
     for(let x of [21,79])dot(x,69,17,fir);
     o(50,68,28,24,leaf);o(50,72,19,17,mint);o(50,45,41,24,leaf);
     for(let x of [27,73]){dot(x,29,18,leaf);dot(x,29,12,snow);eye(x,28,6);o(x,53,6,3,pink)}
     s(fir,4,'M37 51Q50 59 63 51')
   }else if(k==='🐍'){
     s(fir,15,'M9 65C36 109 79 46 83 68C85 88 7 87 44 52L52 33');
     for(let x of [24,46,65])dot(x,76,5,mint);
     o(58,29,26,16,leaf);eye(69,25);l(red,3,80,35,93,42+wave*7)
   }else if(k==='🐢'){
     for(let x of [22,62])r(x-6,58,12,23,leaf,5);dot(81,49,16,leaf);eye(86,46);a(fir,'M5 65Q11 1 51 26Q70 32 76 65Z');
     for(let x of [25,49])dot(x,50,9,leaf)
   }else{
     const long=k==='🦕',x=long?66:74,y=long?17:k==='🐊'?60:36;
     for(let x of [30,62])r(x-6,58,12,30,fir,4);
     a(leaf,'M2 71L34 45Q60 33 72 54Q77 87 2 71');
     if(k!=='🦎')for(let i=0;i<4;i++)f(orange,6+i*11,68-i*6,13+i*11,51-i*6,20+i*11,60-i*6);
     l(leaf,13,58,62,x,y);o(x+3,y,17,12,leaf);eye(x+6,y-3);
     if(k==='🐊')r(75,62,22,8,leaf,4)
   }return true
 }
 if(has('🐕🐈🐩🐶🐱🐺🦊')){
   const cat=has('🐈🐱'),fox=k==='🦊',grayDog=k==='🐺',v=p.scene?.word;
   const fur=cat&&(p.raw?.includes('⬛')||sceneHas(/black cat/))?ink:fox?orange:grayDog?gray:cat?'#ec9845':k==='🐩'?ivory:'#dc9852';
   const dark=fur===ink?coal:grayDog?ink:brown,asleep=v==='sleep'||v==='flop'||sceneHas(/asleep/),running=/^(run|jump|escape|attack|dash|catch|creep|walk|follow|play)$/.test(v);
   const tense=/^(hiss|snarl|bark|tremble)$/.test(v)||sceneHas(/scared|afraid|fearful/);
   let phase=running?Math.sin(t*tau*2):0;
   if(running&&v!=='creep')g.translate(0,-(v==='jump'?13*beat:4*Math.abs(phase)));
   if(tense)g.translate(Math.sin(t*tau*5)*1.7,0);
   shade();
   if(v==='roll'||sceneHas(/belly/)){g.translate(50,53);g.rotate(v==='roll'?t*tau:Math.PI*beat);g.scale(.84,.84);g.translate(-50,-52)}
   if(asleep){
     o(47,66,38,21,fur);s(fur,9,'M35 59C-6 57 8 94 60 84');o(67,84,16,5,ivory)
   }else{
     at(25,60,1,v==='have'?.1:wave*.33,()=>{
       if(cat)s(fur,7,'M5 5Q-19 -2 -11 -27Q-5 -39 0 -28');
       else if(fox)a(orange,'M9 7Q-26 -4 -15 -32Q9 -20 4 5');
       else{s(fur,10,'M6 6Q-16 0 -16 -19');dot(-15,-20,5,k==='🐩'?wood:snow)}
     });
     for(let i of [-1,1])for(let j of [-1,1]){
       let x=44+i*15+j*5,dx=x+phase*i*j*9,y=87-Math.max(0,phase*i*j*6);
       l(j===-1?dark:fur,9,x,65,dx,y);l(j===-1?dark:ivory,6,dx-2,y,dx+4,y)
     }
     o(44,62,30,sceneHas(/skinny/)?11:17,fur);
     if(cat)for(let x of [31,41])r(x,46,5,12,dark,3);
     else{r(55,40,18,27,fur,5);if(!grayDog&&!fox)r(50,52,29,7,red,4)}
   }
   at(asleep?67:66,asleep?60:v==='drink'||v==='eat'?36+beat*26:39+beat*2,asleep?.83:1,asleep?.23:v==='drink'||v==='eat'?beat*.7:0,()=>{
     if(cat||fox||grayDog){
       f(fur,-23,1,-25,-31,-2,-17,23,-33,24,2);f(pink,-20,-23,-19,-7,-10,-15);f(pink,18,-23,9,-15,19,-8)
     }
     o(0,0,26,22,fur);
     if(cat)for(let x of [-6,3,12])r(x,-21,4,10,dark,3);
     else if(!fox&&!grayDog){
       o(-21,-5,10,21,dark);o(19,-10,9,16,dark);o(2,-3,17,17,fur)
     }
     o(4,11,15,11,ivory);
     for(let x of [-8,12]){
       if(asleep)s(coal,2.5,'M'+(x-5)+' -1q5 6 10 0');
       else{if(fur===ink||tense)dot(x,-2,6,lemon);eye(x,-2,3.5)}
     }
     if(cat)for(let i of [-1,1])for(let y of [8,13])l(dark,1.7,3+i*12,y,3+i*27,y+(y-10));
     o(4,6,cat?4:6,cat?3:4,coal);
     if(tense||v==='pant'||v==='drink'||v==='lick'){
       o(5,14,6,5,coal);if(!cat)o(6,18+beat*3,4,6,pink)
     }else s(brown,2,'M-3 11Q0 15 4 11Q8 15 11 11')
   });return true
 }
 if(has('🐎🐴🦓🐄🐏🐑🐂🦬🐖🐷🐗🐐🦌🦒🐘🦣🐫🐪🦏🦛🦙🫎🫏')){
   const sheep=has('🐑🐏'),pig=has('🐖🐷🐗'),horse=has('🐎🐴🦓🫏'),cow=has('🐄🐂🦬'),deer=has('🦌🫎'),gi=k==='🦒',big=has('🐘🦣🦛🦏'),goat=k==='🐐';
   const fur=sheep||goat?cream:k==='🐄'||k==='🦓'?snow:cow?brown:pig?pink:big?gray:deer||gi?sand:wood;
   const long=horse||deer||gi||k==='🦙',v=p.scene?.word;
   shade();
   let h=long?16:20;
   if(horse)a(brown,'M26 41Q2 37 11 65L4 82Q23 82 22 58Z');
   else l(big?gray:brown,3,23,44,9,52,12,65);
   for(let i of [-1,1])for(let j of [-1,1]){
     let x=42+i*17+j*5,dx=x+(/^(run|walk|ride|trot|follow)$/.test(v)?8*Math.sin(t*tau*2)*i*j:0);
     l(big?gray:j<0?brown:wood,big?11:7,x,61,dx,86);l(coal,6,dx-1,88,dx+2,88)
   }
   if(has('🐪🐫'))for(let x of k==='🐪'?[39]:[29,47])o(x,35,11,13,fur);
   o(42,54,33,h,fur);
   if(k==='🐄'){o(26,49,10,11,coal);o(50,62,9,11,coal);o(41,74,9,4,pink)}
   if(sheep)around(42,52,10,()=>dot(0,-18,10,snow));
   if(long){l(fur,18,61,55,70,gi?18:31);if(horse)s(coal,8,'M54 43Q59 14 71 20')}
   if(deer||gi)for(let x of [24,35,47]){dot(x,50,4,gi?wood:snow);dot(x+4,59,3,gi?wood:snow)}
   if(k==='🦓')for(let x of [22,33,44,55])l(ink,4,x,41,x-4,64);
   let down=/^(graze|eat|drink)$/.test(v);
   at(73,(gi?19:long?33:43)+(down?24*beat:v==='snort'?wave*4:0),1,down?.58:0,()=>{
     if(cow||goat||deer||gi)for(let i of [-1,1]){
       let x=11*i;
       l(brown,4,x*.6,-9,x*1.5,gi?-14:deer?-26:-20);
       if(deer)l(brown,4,x*1.12,-17,x*1.94,-16,x*2,-21)
     }
     if(big&&k!=='🦏')o(-14,1,15,20,silver);
     else{f(fur,-13,0,-21,-17,-5,-13,9,-13,16,-18,14,-2);if(sheep)o(-16,-1,9,5,brown)}
     o(0,2,big?19:16,18,sheep?brown:fur);
     if(big&&has('🐘🦣'))s(gray,10,'M10 10Q19 48 1 37');
     else{
       o(long?9:3,long?12:10,long?12:15,long?11:9,pig||cow?pig?rose:pink:ivory);
       if(pig||cow)for(let x of [-2,9])dot(x,11,2.5,coal);
       if(goat)f(brown,-4,18,4,30,8,17);
       if(k==='🦏')f(cream,9,10,20,-16,21,11)
     }
     eye(-4,-2,3);if(!long&&!big)eye(10,-2,2.6)
   });return true
 }
 if(has('🐇🐻🐭🦁🐯🐒🐿🦧🦥🦨🐀🦫🦇🐹🦘🐨🐼🐅🦍🦦🦡🐆🦔🦝')){
   const mouse=has('🐭🐀'),rabbit=k==='🐇',ape=has('🐒🦧🦍'),tiger=has('🐯🐅'),panda=k==='🐼',bat=k==='🦇',squirrel=k==='🐿',lion=k==='🦁',polar=p.raw?.includes('❄');
   const fur=rabbit||panda||polar?ivory:mouse||has('🐨🦝🦍')?gray:k==='🦨'||bat?coal:tiger?orange:lion||k==='🐆'?sun:k==='🦔'?sand:k==='🐻'?brown:wood;
   shade(91);
   if(ape)s(brown,6,'M48 69C-3 97 -4 45 18 49Q30 51 19 61');
   if(mouse)s(pink,4,'M51 78Q25 94 14 75L6 63');
   if(squirrel||k==='🦨'){
     s(fur,20,'M43 76C23 86 -1 15 24 24');
     s(ivory,5,'M38 76Q12 59 15 32')
   }
   if(k==='🦫'||k==='🦦')o(25,79,22,10,brown);
   if(k==='🦘')f(wood,3,86,32,65,49,77);
   if(k==='🦔')around(46,51,14,()=>f(brown,-9,26,0,49,14,30));
   let hx=squirrel||k==='🦘'||ape?60:50;
   if(rabbit&&p.scene?.word==='jump')g.translate(0,-beat*10);
   if(bat)for(let i of [-1,1])at(50,50,1,i*.18*wave,()=>{g.scale(i,1);a(plum,'M9 0Q30 -32 48 -27L36 9Q25 -1 23 16L10 14Z')});
   else{
     o(hx-5,70,22,19,fur);o(hx,72,14,16,cream);
     for(let i of [-1,1]){o(hx+15*i,86,11,6,panda?coal:fur);o(hx+i*17,70+wave,7,9,panda?ink:fur)}
   }
   if(k==='🦥'){l(wood,6,7,9,93,9);for(let x of [22,78])l(brown,9,x,10,x,56)}
   if(lion)around(hx,44,10,()=>dot(0,29,12,rust));
   let hy=rabbit?53:43;
   for(let i of [-1,1]){
     if(rabbit){o(hx+12*i,26,9,22,fur);o(hx+12*i,23,4,15,pink)}
     else if(bat||tiger||k==='🦘')f(fur,hx+i*26,34,hx+i*24,8,hx+i*6,26);
     else{dot(hx+i*23,26,mouse?17:12,panda?coal:fur);dot(hx+i*23,26,mouse?10:6,ape||mouse?pink:cream)}
   }
   o(hx,hy,29,23,fur);
   if(tiger)for(let i of [-1,0,1])f(coal,hx+10*i-4,hy-21,hx+10*i+4,hy-21,hx+8*i,hy-9);
   if(k==='🐆')for(let i of [-1,0,1])dot(hx+10*i,hy-15,4,brown);
   if(k==='🦨'||k==='🦡')l(ivory,8,hx,hy-22,hx,hy+5);
   if(k==='🦝'||k==='🦥')r(hx-26,hy-7,52,11,brown,5);
   for(let i of [-1,1]){
     if(ape||panda)dot(hx+i*11,hy,11,panda?coal:sand);
     if(panda||fur===coal||fur===brown)dot(hx+i*11,hy-2,6,ivory);
     eye(hx+i*11,hy-2)
   }
   o(hx,hy+10,14,10,ape?sand:snow);o(hx,hy+6,6,k==='🐨'?8:4,mouse||rabbit?rose:coal);
   if(k==='🦫'||rabbit)r(hx-5,hy+12,10,10,cream);
   s(coal,2,'M'+(hx-6)+' '+(hy+12)+'q6 6 12 0');
   return true
 }
 if(k==='🛸'){
   o(50,72,30,9,lemon);o(50,44,24,28,aqua);o(50,53,46,16,sea);
   for(let x of [16,34,50,66,84])dot(x,53,4,sun);return true
 }
 if(k==='⛲'){
   o(50,81,45,12,lake);r(42,44,16,39,wood,4);o(50,46,22,8,sand);
   s(sea,5,'M10 76Q17 1 50 40Q91 1 90 76M50 40V11');return true
 }
 return false
}
