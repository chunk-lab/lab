// Small painted portraits, gestures and relationship diagrams. The lookup
// keys are dictionary metadata only. All geometry is drawn at the scene scale.
const ink='#283658',navy='#22396e',sky='#6ac9e6',sea='#2678ad',teal='#218981',leaf='#709b45',
 red='#d84049',berry='#aa343a',gold='#ffbe38',tangerine='#ed7627',cream='#fff7df',white='#fffef8',
 skin='#ffc487',tan='#e18e53',blush='#eb8059',brown='#64312b',violet='#7966ad',rose='#f48e8a';
const tau=2*Math.PI;
const faces='😄😊🙂😮😋😣😌😰😟🤗😔😠😢🤩🤕😇😂🤫🥱😖😤🥶🤔😐😵😈😨🤒😲😴😳🥵🤪😱☺😍🤣😜🤯😓🤢😞🤡🥺🤧😧😡😬🥹🤓😩😕😆';
const facesExtra='😀😁😃😉🥲😅🙃😎😗😚😥😁😪🤐🙁🤨🤥😤😯😫😶🤬😏😝😒😭😑';
const job='👥👤🧑👨👩👪👧👦👶🧒🧓👵👷👸💇👰🤱🫂🫃🗣👫🧙🧟🦸';
const hand='🫴🫲✋👍👇🤝🤲👆🖐🙏✊👏🙌👉✍👋👌👐🤏🫵👎💅';
const body='💪👣🦶🦵🧠👃👁👀👅👄💋🫁🫀🦷👂';
const moves='🏃🚶🧍🏊🙋💃🙅🧘🏋🙇💁🛌🚴🚣🤸🫡🤾🏇🧗🚻🚸';
const ticks='✅❌❓⚠🚫❗🛑☑⭕❔✔✖➗➖';
const arrows='🔄⬆↔🔁➡↗⬇🔀↕↪↙↖⬅🔙';
const shapes={'🟫':brown,'🟧':tangerine,'🟦':sea,'🟪':violet,'⬜':white,'🔷':sea,'🔹':sky,'🔺':red,'🟠':tangerine,'🔵':sea,'🟤':brown,'⚫':ink,'🔴':red,'🟢':leaf,'🟣':violet,'🔘':teal};
export function cast(k,p,t=1){
 if(!k)return false;
 const {g,raw=k,rig,oval:o,rect:r,line:l,path:f,stroke:s,poly:b}=p;
 const scene=p.scene, text=(scene?.signature||'').toLowerCase(), action=scene?.word;
 const wave=Math.sin(t*tau),peak=Math.sin(t*Math.PI),bounce=peak*peak;
 const dot=(x,y,d,c)=>o(x,y,d,d,c);
 const at=(x,y,z,a,fn,sy=z)=>{g.save();g.translate(x,y);if(a)g.rotate(a);g.scale(z,sy);g.translate(-50,-50);fn();g.restore()};
 const star=(x,y,d,c,n=5)=>{let q=[];for(let i=0;i<n*2;i++){const a=i*Math.PI/n,v=i%2?d*.47:d;q.push(x+Math.sin(a)*v,y-Math.cos(a)*v)}b(c,...q)};
 function heart(x,y,z,c=red){
   at(x,y,z,0,()=>{f(c,'M50 91C38 80 4 59 6 31C7 9 35 2 50 23C65 0 95 10 94 32Q95 55 50 91Z');s('#fff8',5,'M16 34Q16 21 30 20')});
 }
 function drop(x,y,z,c=sky){
   at(x,y,z,0,()=>{f(c,'M50 4C44 19 16 46 16 63A34 33 0 0 0 84 63C84 43 60 25 50 4');s('#fffc',6,'M28 63Q28 52 38 42')});
 }
 function rays(x,y,c=gold){
   l(c,5,x,y,x+10,y-8);l(c,4,x+4,y+9,x+15,y+7);
 }
 // Broad hair shapes leave room for expressive eyes at phone size.
 function face(kind='🙂',hair=navy,style='',tone=skin){
   const has=list=>list.includes(kind);
   if(style==='bob')f(hair,'M7 80Q-1 -1 50 8Q98 1 94 80Q54 94 7 80');
   if(kind==='😈'){b(berry,13,31,9,5,37,22);b(berry,87,31,92,5,63,22)}
   for(const x of [13,87]){o(x,57,9,11,tone);o(x,58,4,5,tan)}
   f(tone,'M13 52Q12 13 50 16Q88 14 87 53Q89 90 50 91Q12 90 13 52');
   if(style==='baby'){
     s(hair,5,'M37 30C30 10 56 13 51 23C49 30 38 26 47 16Q57 6 66 12');
   }else if(style==='bob'){
     f(hair,'M8 53Q3 2 50 7Q92 5 92 53L82 42L62 42L58 30L57 42L28 43L27 35L25 43L17 43L16 59Z');
   }else if(style==='spike'){
     f(hair,'M15 57L3 36L17 34L3 23L23 24L18 9L39 18L44 2L57 12L74 3L71 16L93 13L81 24L98 25L88 34L96 42L85 53L75 33L72 42L54 28L59 43L34 29L35 41L22 35Z');
   }else {
     f(hair,'M13 57L10 40L2 40Q23 31 24 21Q39 7 63 14Q71 10 62 3Q82 4 81 21Q98 29 86 56L78 40L69 32Q61 41 42 40L52 30Q41 40 21 42L25 36L17 41Z');
     s('#ffffff22',4,'M29 26Q41 16 53 20');
   }
   const joy=has('😄😊😋🤗😂🤣😆😅😁☺😜'), tired=has('🥱😴😔😌😞😩😓😇'),
    fear=has('😰😟😣😖😔🥵😢🤕🤒😨🥺😱😩😧😵😞🥹😕😫😭😥🙁'),mad=has('😠😡😤😈🤬');
   for(let side of [-1,1]){
     const x=50+side*15;
     o(50+side*24,65,has('😳😊😡🥵')?10:7,has('😳😊😡🥵')?6:3.7,has('🥶')?sky:'#f2835b99');
     if(fear||mad||kind==='🤔')l(brown,3,x-side*6,mad?50:44,x+side*6,mad?44:49);
     if(has('😍🤩')){
       if(kind==='😍')heart(x,56,.23);else star(x,55,12,gold);
     }else if(kind==='😵') {l(ink,3,x-5,50,x+5,60);l(ink,3,x-5,60,x+5,50)}
     else if(has('😣😆😖🤧'))l(ink,4,x+side*4,51,x-side*5,56,x+side*4,60);
     else if(tired||(joy&&kind!=='😜')||has('😜😉')&&side<0){
       s(ink,3.6,'M'+(x-6)+' 58q6 '+(tired?7:-12)+' 12 0');
     }else {
       const wet=has('🥺🥹😢'),w=wet?7:has('😱😳😲😨')?5:3.8;
       o(x,56,w,wet?9:7.2,ink);dot(x+1.2,53,w*.36,white);
       if(wet)dot(x-2,60,2,sky);
     }
     if(kind==='🤓'){o(x,56,13,13,ink);dot(x,56,10,cream);o(x,56,3,6,ink);l(ink,3,47,55,53,55)}
     if(has('😂🤣😭'))drop(50+side*29,69+4*bounce,.21);
   }
   if(has('😄😂😍🤩😆🤣😁😅🤗😜🤪😋🤡😈')) {
     f(berry,'M35 67Q51 70 65 67Q62 85 50 84Q38 84 35 67');
     f(rose,'M41 79Q49 72 59 79Q52 89 41 79');
     if(has('😋😜🤪'))o(56,81,6,8,rose);
   }else if(has('😮😲😱😨🥱😩😧😰🤯🥵'))o(50,74,kind==='😮'?5:9,kind==='😮'?6:10,berry);
   else if(has('🥶😬')){r(37,69,26,9,white,4);for(let x=43;x<61;x+=6)l('#a9bfd7',1.5,x,70,x,77)}
   else if(has('😐😳🤫🤒😑'))l(berry,3,43,73,57,73);
   else if(has('😴😵'))o(50,73,4,5,berry);
   else if(kind==='😕'||kind==='🤔')s(berry,3,'M43 75Q55 72 57 70');
   else if(fear&&kind!=='🥹'||mad||kind==='🤢')s(berry,3.4,'M41 76Q50 66 59 76');
   else if(kind!=='😶')s(berry,3.5,'M40 70Q50 81 60 70');
   if(has('😓😰🥵😅'))drop(82,40+8*t,.25);
   if(kind==='😢')drop(35,69+8*t,.19);
   if(kind==='😇')s(gold,4,'M19 12A31 7 0 1 0 81 12A31 7 0 1 0 19 12');
   if(kind==='😴')l(sea,3,77,8,91,8,77,21,91,21);
   if(kind==='😡'||kind==='😤')at(85,25,.26,0,anger);
   if(kind==='🤒'){l(white,8,54,74,88,86);l(red,3,63,77,86,85);dot(87,86,5,red)}
   if(kind==='🤕'){l(cream,17,16,33,85,20);l('#e9dabb',2,16,36,84,24);l(red,4,63,19,63,29);l(red,4,58,24,68,24)}
   if(kind==='🤧'){b(white,33,87,24,74,50,62,79,74,67,88,51,84);o(30,83,8,10,tan);o(69,83,8,10,tan)}
   if(kind==='🤫'||kind==='🤔'){l(tan,9,47,92,kind==='🤫'?50:63,kind==='🤫'?66:81);o(44,88,10,8,skin)}
   if(kind==='🤡'){dot(50,64,7,red);dot(9,40,8,red);dot(91,40,8,red)}
   if(kind==='😱'||kind==='🤗'){o(20,73,9,16,tan);o(80,73,9,16,tan)}
   if(kind==='🥱')o(56,81,10,14,tan);
   if(kind==='🤯')star(52,16,16,gold,7);
 }
 function portrait(x,y,z,type,mood,shade){
   at(x,y,z,0,()=>{
     f(shade,'M3 98Q3 70 49 70Q96 70 97 98Z');
     r(39,80,23,8,cream,2);
     at(50,42,.93,0,()=>face(mood,type==='spike'?'#ac3c19':type==='bob'?brown:navy,type));
   })
 }
 if(faces.includes(k)||facesExtra.includes(k)){
   at(50,50-3*peak,.96,k==='🤣'?.26:wave*.047,()=>face(k,k==='😈'?violet:navy,'',k==='🥶'?'#bee7ef':k==='🤢'?'#d1dc92':skin));return true;
 }
 const family=raw.includes('👩‍')&&k==='👨'||k==='👪',friends=raw.includes('🤝')&&k==='🧑';
 if(job.includes(k)||'👴🧔🤵💑🕵👿👮💂🥳👹🧌🧚🤰'.includes(k)){
   if(family||friends||'👥👫🫂💑'.includes(k)){
     const crowd=k==='👥',pair=k==='👫'||friends,child=family||crowd;
     if(crowd&&text){
       const team=/\bteams?\b|players|tennis/i.test(text);
       if(/assembly|audience|passengers|community|capacity|society|people|crowd|turnout|customers|population|festival/i.test(text)){
         const active=/crowd|turnout|population|audience/.test(text);
         for(let j=0;j<2;j++)for(let i=0;i<3;i++){
           const n=i+j*3;
           if(action==='grow'&&n>2&&t<(n-2)/4)continue;
           portrait(17+32*i,32+j*38+(active?2*Math.sin(n+tau*t):0),.336,['spike','bob',''][(n*5+j)%3],action==='surprise'?'😮':active?'😄':'🙂',[violet,teal,sea,leaf,red,tangerine][n]);
         }
         return true;
       }
       if(/class|students|school|teacher|children/i.test(text)&&!team){
         r(9,9,82,44,'#ba7c49',3);r(13,13,74,36,'#286356',2);
         s(white,3,'M35 39L44 20L53 39M40 33L48 33M60 22V39M60 29C73 21 76 41 60 38');
         for(let i=0;i<3;i++)portrait(18+32*i,69+wave*2*(i-1),.35,['','bob','spike'][i],action==='sing'?'😮':'🙂',[leaf,red,sea][i]);
         r(4,83,92,9,'#d39457',3);
         return true;
       }
       if(team){
         const win=/victory|success|\b(?:won|wins?|succeed|high score)\b/.test(text);
         const expression=action==='lose'?'😔':win?'😄':action==='surprise'?'😮':'🙂';
         for(let i=0;i<3;i++){
           const x=17+33*i, y=56+(i===1?-12:6)-(win?8*peak:0);
           portrait(x,y,.348,/female/i.test(text)?'bob':['spike','bob',''][i],expression,teal);
           l(gold,2,x-8,y+14,x+8,y+14);
         }
         if(win){star(49,14,11,gold);rays(71,17);l(gold,4,13,11,21,19)}
         if(/soccer|game|players/.test(text)){g.save();g.translate(67+t*15,85-9*peak);rig.symbol(g,'ball',22);g.restore()}
         return true;
       }
       if(/meet|committee|club|discussion/i.test(text)){
         portrait(50,29,.37,'','🙂',leaf);portrait(23,48,.41,'bob','🙂',red);portrait(77,48,.41,'spike','🙂',teal);
         o(50,76,45,17,'#a46139');o(50,72,45,17,'#da9250');r(35,60,24,15,cream,1);l(ink,2,40,65,55,65);
         for(let j=0;j<3;j++)dot(62+j*8,11-3*Math.sin(4*t-j),3,sea);
         return true;
       }
     }
     portrait(28,child?44:54,.53,'','🙂',sea);
     portrait(72,child?44:54,.53,'bob','😊',red);
     if(child)portrait(50,crowd?65:72,crowd?.56:.4,crowd?'spike':'baby','😄',crowd?tangerine:leaf);
     if(k==='🫂'){l(sea,9,11,64,35,73,65,69);l(red,9,91,64,73,73,43,67);dot(67,69,5,skin);dot(41,67,5,skin)}
     if(k==='💑'||k==='🫂')heart(50,16,.26+bounce*.04);
     if(pair)l(skin,9,38,85,50,89,62,85);
     return true;
   }
   if(k==='🫃'){
     f(sea,'M14 28L34 16Q50 30 66 16L86 28L92 46L78 55L70 46L74 89H26L30 46L24 55L8 46Z');
     o(50,61,23,23,cream);
     const y=62+3*wave;
     at(50,y,.46,0,()=>{s(berry,9,'M43 7V35M47 70Q21 56 18 89');f(rose,'M42 35C94 -9 98 99 43 77Q23 63 42 35')});
     for(let j of [-1,1])l(gold,4,50+j*31,69,50+j*44,74);
     return true;
   }
   if(k==='🤱'||k==='🤰'){
     portrait(49,37,.64,'bob','😊',red);
     o(50,71,34,25,k==='🤱'?sky:tangerine);l(red,11,24,62,18,75,40,85);l(red,11,78,62,82,75,61,85);
     if(k==='🤱')at(63,65-3*peak,.39,-.35,()=>face('😌',brown,'baby'));
     dot(44,85,6,skin);dot(57,85,6,skin);

     return true;
   }
   if(k==='👶'&&text){
     const asleep=action==='sleep'||action==='wake'&&t<.5;
     if(asleep||action==='wake'){
       if(/crib|wooden|cradle/.test(text))r(6,30,88,61,'#c27c4d',9);
       r(8,35,84,48,cream,6);
       at(33,46,.49,-.4,()=>face(asleep?'😴':'😮',brown,'baby'));
       f(sky,'M9 65L53 53L88 36L92 82H9Z');s(white,4,'M13 74Q56 59 85 47');
       if(asleep)l(sea,3,62,27,73,27,62,38,73,38);
       return true;
     }
     if(action==='crawl'){
       const x=39+18*t;
       o(x,83,32,4,'#8c54331f');l(skin,10,x-14,60,x-24,76,x-33,78);l(teal,20,x-18,58,x+6,58);
       l(skin,8,x,61,x+5+wave*5,78);at(x+11,39,.48,.18,()=>face('🙂',brown,'baby'));
       return true;
     }
     if(/bath/.test(text)){
       at(50,42,.6,0,()=>face('😊',brown,'baby'));
       r(9,56,82,34,sky,14);r(5,55,90,10,sea,4);
       for(let i of [19,68,81])bubble(i,55+wave*4,9);
       return true;
     }
   }
   const has=c=>raw.includes(c);
   const teacher=has('🏫'),medical=has('⚕'),artist=has('🎨'),grad=has('🎓'),chef=has('🍳'),tie=has('💼')||k==='🤵',old='👵🧓👴'.includes(k);
   const tall=chef||grad||'👸👷👰🧙💂👮🥳👵🕵'.includes(k);
   const girl='👩👧👸💇👰🧙👵🧚'.includes(k)||k==='🧑'&&/\b(she|mother|her|daughter)\b/i.test(scene?.subj||'');
   const evil='👹🧌👿🧟'.includes(k);
   if(teacher){
     r(29,5,69,59,'#a7663e',3);r(33,9,61,51,'#306969',2);
     l(cream,3,56,41,64,21,73,41);l(cream,3,59,34,69,34);l(cream,3,78,39,87,39);
   }
   if(k==='👰')f('#fffdf3','M9 92Q4 2 49 8Q94 3 94 91Z');
   if(k==='🦸')b(red,12,92,45,49,91,81,99,96,78,90,57,97);
   if(k==='🗣'){
     const soft=/tender|quiet|gentle|mellow|lower|hardly/i.test(text);
     const fem=/\b(she|her|mother)\b/i.test(text);
     if(/throat/.test(text)){
       r(17,66,47,27,sea,7);at(41,39,.72,0,()=>face('🙂',brown,'bob'));
       dot(41,71,8+3*peak,red);l(red,4,54,69,76,61);return true;
     }
     if(/conversation|interview|gossip/.test(text)){
       portrait(27,63,.51,'bob',t<.5?'😮':'🙂',red);portrait(73,63,.51,'',t<.5?'🙂':'😮',sea);
       r(t<.5?18:49,7,35,22,teal,10);for(let i of [0,1,2])dot((t<.5?27:58)+8*i,17,2,cream);
       return true;
     }
     at(34,55,.62,.06,()=>face(soft?'😊':t<.15?'🙂':'😮',fem?brown:navy,fem?'bob':''));
     for(let j=-1;j<=1;j++)l(soft?teal:sea,soft?3:5,71,58+j*7,soft?81:92+peak*4,58+j*(soft?12:18));
     return true;
   }
   if(k==='🧚')for(let x of [20,80])o(x,54,16,37,sky);
   const base=teacher?35:tall?50:49, size=teacher?.65:tall?.66:.9;
   at(base,93-46*size,size,0,()=>{
     const shirt=medical||chef||k==='👰'?white:tie||k==='👮'?ink:girl?red:k==='👷'?tangerine:k==='👦'?leaf:sea;
     f(shirt,'M5 98Q8 70 49 70Q92 70 95 98Z');
     if(k==='👷'){l(gold,6,22,80,27,98);l(gold,6,78,80,73,98)}
     if(k==='👤'||k==='👨'||k==='👦')r(25,89,50,5,cream,1);
     if(k==='🦸')star(50,90,10,gold);
     if(tie){b(cream,28,76,50,94,72,76);b(red,42,74,57,74,53,83,57,98,43,98,47,83)}
     if(medical){s(ink,3.8,'M26 74Q21 97 37 92Q47 90 47 80');dot(70,86,6,teal);dot(70,86,3,white)}
     if(old&&girl)dot(50,9,19,'#b6b3ae');
     at(50,40+wave*1.1,.9,old?.07:0,()=>face(old||teacher?'🤓':evil&&/friendly/.test(text)?'😄':evil?'😠':k==='👶'?'😊':k==='🥳'?'😄':'🙂',old?'#b8b3ad':evil?teal:girl?brown:k==='👦'?'#a83816':navy,k==='👶'?'baby':girl?'bob':k==='👦'||evil?'spike':'',evil?'#a1d096':skin));
     if(grad){
       r(20,-3,60,20,navy,3);b(ink,-11,-9,48,-28,111,-9,48,7);l(gold,3,49,-10,97,-3,97,19);dot(97,23,5,gold);
     }else if(chef){
       r(17,-9,65,26,'#cedce1',4);r(20,-15,60,28,white,3);
       for(const [x,y] of [[21,-11],[79,-11],[49,-18]]){dot(x,y,20,'#dbe7e7');dot(x,y+3,19,white)}
     }else if(artist){
       o(41,10,39,12,red);dot(44,-2,5,berry);
     }else if(k==='👷'){
       f(gold,'M4 19Q5 -22 49 -22Q96 -22 96 19Z');r(40,-26,19,39,'#ffdf75',5);r(-3,12,106,10,tangerine,4);
     }else if(k==='🧙'){b(violet,5,16,30,-33,74,-38,57,-20,90,17);o(50,16,58,9,ink);star(41,-3,10,gold)}
     else if(k==='👸'){b(gold,21,14,10,-24,34,-8,50,-31,66,-8,90,-24,79,14);dot(50,2,8,red)}
     else if(k==='👰'){for(let x=22;x<=78;x+=14)dot(x,7,8,white);dot(50,7,5,gold)}
     else if(k==='👮'||k==='🕵'||k==='💂'){r(10,-12,80,26,ink,8);o(50,17,47,8,navy);star(49,3,10,gold)}
     else if(k==='🥳'){b(teal,24,13,45,-34,73,13);dot(45,-34,7,gold);l(gold,5,37,-6,60,2)}
     if(k==='🧔'||k==='👴')f(old?'#b0afac':ink,'M13 44Q24 77 50 75Q79 76 86 44Q83 87 50 90Q15 83 13 44');
   });
   if(teacher){l(skin,9,56,86,71,68);l('#bc7c44',4,69,71,86-8*t,34);dot(71,68,6,skin)}
   if(artist){o(73,78,24,16,'#f3bf73');for(let i=0;i<3;i++)dot(58+i*14,75,5,[sea,leaf,red][i])}
   if(k==='💇'){for(let i of [-1,1]){l('#7594a9',4,78+i*8,77,78-i*(6+6*peak),39);dot(78+i*8,80,7,red);dot(78+i*8,80,3,cream)}}
   return true;
 }
 // For whole-body action signs, reuse the character rig and animation clock.
 function actor(x,y,scale,id,move,flip=false){
   const pose=['walk','run','idle'].includes(move)?rig.pose(move,t):rig.motion({move},t);
   g.save();g.translate(x,y);g.scale(flip?-scale:scale,scale);
   for(let layer of ['back','front'])rig.person(g,id,pose,layer);
   g.restore();
 }
 if(moves.includes(k)||'⛷🏄👯🚮'.includes(k)){
   const girl=raw.includes('♀')||k==='💃'||/\b(she|girl|mother|aunt|woman)\b/i.test(scene?.subj||'');
   if(k==='🏋'){
     if(/basketball|gym/.test(text)){
       r(38,8,57,40,'#a96339',4);r(42,12,49,32,cream,2);r(53,26,26,17,red,2);r(56,29,20,11,cream);
       l(teal,3,50,43,56,66,77,66,83,43);l(red,5,45,43,87,43);
       const x=16+t*51,y=77-54*peak;
       dot(x,y,13,tangerine);l(brown,2,x-13,y,x+13,y);l(brown,2,x,y-13,x,y+13);
     }else if(/leverage/.test(text)){
       b(teal,31,81,46,56,62,81);at(46,51,1,.3*t-.18,()=>{
         l(navy,6,10,49,87,49);r(12,22,24,24,tangerine,2);l(cream,4,24,26,24,44);
         l(red,5,77,11,77,37);l(red,5,69,29,77,38,85,29)
       })
     }else if(/box|bag/.test(text)){
       const bag=/bag/.test(text),base=83-17*peak;
       at(49,25+3*wave,.48,0,()=>face('😣'));
       r(35,41,30,44,sea,6);l(navy,8,41,79,33,92);l(navy,8,59,79,67,92);
       if(bag)s(brown,4,'M39 '+(base-27)+'q1 -20 21 0');
       r(22,base-29,56,30,bag?brown:'#bf8248',bag?5:2);
       if(!bag){r(22,base-29,56,10,'#db9f61');r(46,base-29,8,30,cream)}
       for(let j of [1,-1]){l(sea,9,50+j*14,44,50+j*30,base-10);dot(50+j*26,base-6,6,skin)}
       drop(73,29+4*t,.15)
     }else{
       const y=38-26*t;
       r(38,50,24,24,sea,5);l(navy,9,41,72,32,91);l(navy,9,59,72,68,91);
       at(50,38,.4,0,()=>face('😣'));
       for(let j of [1,-1]){
         l(sea,7,50+j*11,54,50+j*20,45-13*t);l(skin,6,50+j*20,45-13*t,50+j*21,y);
         r(45+j*35,y-10,10,20,teal,3)
       }
       l(navy,4,10,y,90,y);dot(29,y,4,skin);dot(71,y,4,skin);
     }
     return true;
   }
   if(k==='🏊'||k==='🏄'){
     let x=35+18*t;
     if(k==='🏊'&&/drain|too deep|free use|by the pool|into the pool|dive|plunge/.test(text)){
       const level=action==='drain'?39+t*46:68;
       r(5,30,90,65,'#cbe8e8',3);r(7,level,86,94-level,sky);
       s(sea,5,'M20 80V28Q20 11 37 20M41 80V28Q41 11 56 20');for(let i of [43,55,67])l(sea,3,21,i,41,i);
       if(action==='drain'){l(red,5,67,36,67,68);l(red,5,57,61,67,71,77,61)}
       else if(/jump|dive|plunge/.test(action)){
         const y=62+29*t-14*peak;actor(51+t*22,y,.166,'he','dance');
         r(7,level,86,94-level,'#67cae8cf');
       }
       return true;
     }
     if(k==='🏊'){
       l(skin,9,x+7,59,x+21,42+10*wave,x+34,54+11*wave);
       o(x-5,66,28,13,sea);at(x,48+4*wave,.45,.29,()=>face());
     }else{actor(x,74,.217,'he','dance');o(x,74,33,4,gold)}
     for(let j=0;j<3;j++){
       const y=72+9*j;
       s([sky,sea,teal][j],7,'M6 '+y+'q11 -7 22 0t22 0t22 0t22 0');
     }
     return true;
   }
   if(k==='🛌'){
     r(3,54,94,32,brown,5);r(3,36,9,55,brown,4);r(87,49,10,42,brown,4);
     r(10,45,79,25,cream,5);
     at(32,43,.43,-.48,()=>face('😴'));r(41,43-3*peak,46,26,sky,6);l(white,4,48,47,48,65);
     return true;
   }
   if(k==='🚻'||k==='🚸'||k==='👯'){
     actor(29,91,.257,'i',k==='🚸'?'walk':k==='👯'?'dance':'idle');
     actor(73,91,k==='🚸'?.18:.26,'you',k==='🚸'?'walk':k==='👯'?'dance':'idle');
     if(k==='🚻')l(teal,4,50,9,50,92);
     return true;
   }
   if(k==='🚴'||k==='🏇'||k==='🚣'||k==='🧗'){
     if(k==='🚴'){
       for(let x of [24,76]){dot(x,75,19,ink);dot(x,75,15,cream);l(teal,4,x-13*wave,75-13*Math.cos(t*tau),x+13*wave,75+13*Math.cos(t*tau))}
       l(red,4,24,75,41,53,68,53,76,75);l(red,4,41,53,52,73,24,75);l(red,4,51,73,71,44);
       const sleeve=girl?red:sea;
       l(sleeve,13,39,52,45,35);l(sleeve,6,44,37,56,45);l(skin,5,56,45,68,44);
       l(navy,7,41,53,57,55+3*wave,52+6*Math.cos(t*tau),72+6*wave);
       l(sleeve,5,50+6*Math.cos(t*tau),72+6*wave,59+6*Math.cos(t*tau),72+6*wave);
       at(46,21,.37,.18,()=>face('🙂',girl?brown:navy,girl?'bob':''));
     }else if(k==='🏇'){
       for(let i=0;i<4;i++){const x=25+(i%2)*38;l(brown,6,x,65,x+(i>1?10:-10)*wave,90)}
       s(ink,6,'M25 58Q12 46 5 72');actor(43,74,.22,'he','sit');o(44,60,31,13,'#b76539');l(brown,19,64,56,74,32,86,39);b(brown,64,32,66,15,76,29);dot(77,31,2,cream);
     }else if(k==='🚣'){
       actor(48,79,.239,'i','sit');b(tangerine,3,61,97,61,82,82,19,82);l(brown,5,67-16*wave,39,25+14*wave,87);l(sky,5,5,88,94,88);
     }else{
       b('#d7af7b',73,5,98,7,98,96,42,96);actor(43,90-13*t,.235,'he','walk');l(skin,6,48,56-13*t,66,35-13*t);l(sea,5,60,32-13*t,73,31-13*t);
     }
     return true;
   }
   if(k==='🧘'){
     at(50,30,.5,0,()=>face('😌',brown,'bob'));
     r(32,49,36,32,teal,8);
     for(const i of [-1,1]){l(skin,7,50+i*18,55,50+i*22,69,50+i*34,64-3*peak);l(navy,13,50+i*8,87,50+i*27,77,50-i*6,75)}
     return true;
   }
   if(k==='🤸'&&/grandfather|elderly/.test(text)){
     o(50,94,29,4,'#92513730');
     for(let i of [-1,1]){
       const lifted=Math.max(0,i*wave);
       l(navy,8,50+i*6,68,50+i*16,78-10*lifted,50+i*20,90-10*lifted);
       l(brown,6,50+i*18,91-10*lifted,50+i*25,91-10*lifted);
       l(teal,8,50+i*9,48,50+i*23,51-8*wave*i);
       l(skin,7,50+i*23,51-8*wave*i,50+i*32,37-13*wave*i);
     }
     r(34,40,32,32,teal,6);r(34,58,32,4,cream);
     at(50,25+wave,.48,.09*wave,()=>face('🤓','#b8b3ad'));
     return true;
   }
   if(k==='🤸'){at(50,50,.94,(t-.5)*Math.PI,()=>actor(50,95,.29,'he','dance'));return true}
   if('💁🙅🫡'.includes(k)){
     portrait(49,49,.85,'bob','🙂',red);
     if(k==='🙅'){l(leaf,10,18,89,71,58);l(red,10,82,89,29,58);dot(72,57,6,skin);dot(28,57,6,skin)}
     if(k==='🫡'){l(red,11,22,82,8,51);l(skin,8,8,51,22,35,48,29)}
     if(k==='💁'){l(red,11,74,86,89,81,89,65);l(skin,8,79,59,95,59)}
     return true;
   }
   const walk=k==='🚶',run=k==='🏃',travel=walk||run;
   const move=run?'run':walk?'walk':k==='🙇'?'bow':k==='💃'?'dance':k==='🙋'?'wave':k==='🤾'?'cheer':'idle';
   const x=travel?38+24*t:50;
   o(x,93,19,3,'#8c543322');
   if(k==='⛷')l(sea,5,12,96,89,84);
   const multiple=/\b(?:visitors|guests|dancers|students|players|children|runners|hikers|team)\b/i.test(text)&&!run;
   if(multiple){
     actor(32,92,.215,girl?'she':'he',move);actor(73,92,.215,'you',move)
   }else actor(x,92,k==='💃'?.263:.278,girl?'she':run?'he':'i',move);
   if(k==='🤾'){dot(69+21*t,35-12*peak,9,tangerine);l(cream,2,64+21*t,31-12*peak,74+21*t,38-12*peak)}
   else if(k==='💃'){note(80,28,.25);note(16,61,.2)}
   else if(run){for(let j=0;j<3;j++)l(gold,3,x-27,39+j*10,x-15+j*2,39+j*10)}
   else if(k==='🚮'){r(72,63,22,28,teal,3);dot(79,49+t*23,6,cream)}
   return true;
 }
 // Open palm, cradling, pointing, thumb opposition and paired contact. Keep
 // the thumb in front of folded fingers and the cuff behind the wrist.
 function palm(spread=1,shade=sea){
   r(34,63,34,29,skin,6);r(30,82,42,15,shade,4);l(cream,2,35,87,67,87);
   for(const [x,y,dx] of [[31,25,-9],[44,14,-4],[56,11,5],[68,17,12]]){
     l(tan,12,x,49,x+dx*spread,y+1);l(skin,11,x,48,x+dx*spread,y);
   }
   f(skin,'M25 38Q43 44 74 36L74 61Q74 78 48 79Q26 75 25 60Z');
   f(skin,'M54 63Q66 50 82 40C92 32 98 42 89 50L68 71Q52 83 54 63');
   s(tan,2.6,'M69 51Q56 55 54 65M32 50Q40 54 44 63');
 }
 function cradle(shade){
   f(tan,'M5 44L23 50L44 63L63 50Q73 42 78 50L91 45Q97 44 96 51Q75 79 50 79L22 73L5 67Z');
   f(skin,'M6 41L25 45Q42 36 59 41L73 48C80 57 69 59 55 55L51 56Q72 60 86 49Q98 43 96 50Q91 59 77 67Q62 77 46 76L18 69L6 65Z');
   s(tan,2.5,'M71 54Q55 55 48 51M74 65Q62 70 52 69');
   b(shade,4,33,29,40,19,76,4,71);l(cream,3,20,42,14,68);
 }
 function fist(){
   r(34,51,35,37,skin,7);r(29,78,44,16,sea,3);
   r(19,28,63,42,tan,17);
   for(let i=0;i<4;i++){
     const h=[25,20,22,27][i];
     r(21+i*15,h,14,24,skin,7);l('#ffdfae',2.5,26+i*15,h+6,30+i*15,h+6);
   }
   f(skin,'M31 66Q22 57 20 45Q20 38 28 39L53 44Q62 52 50 56L37 54Q46 58 55 66Z');
 }
 function thumb(){
   f(tan,'M21 44Q40 33 43 13C44 4 53 5 56 14Q59 26 54 36L80 36Q91 40 86 53L77 78Q75 90 53 86L27 79Z');
   f(skin,'M18 42Q40 32 43 12C46 5 52 6 54 12Q58 24 52 37L63 40L59 81Q41 81 21 74Z');
   for(let i=0;i<4;i++)r(55-i,36+12*i,34-i*3.2,11.2,skin,5);
   r(6,35,20,50,teal,4);dot(16,74,3,gold);
 }
 function point(){
   r(31,56,37,32,skin,5);r(26,80,47,17,sea,4);
   r(24,33,56,39,tan,13);
   r(26,4,14,62,skin,7);
   for(let j=0;j<3;j++)r(41+13*j,30+4*j,12,24,skin,6);
   l(skin,13,29,66,18,49,28,49,44,59);s(tan,2,'M31 49Q40 51 47 59');
 }
 if(hand.includes(k)||k==='🫶'){
   if(k==='🫴')at(50,50-3*peak,1,0,()=>cradle(sea));
   else if(k==='🫲')at(50,50+2*wave,-1,.06,()=>cradle(red),1);
   else if(k==='🤲'||k==='👐'||k==='🙌'){
     for(const i of [-1,1]){
       const lifted=k==='🙌';
       at(50+i*24,54-(lifted?16:3)*peak,-i*.52,i*(lifted?.15:.25),()=>palm(k==='🤲'?.08:.8,i===1?leaf:teal),.72);
       if(lifted)l(gold,4,50+11*i,19,50+16*i,7);
     }
   }else if(k==='🤝'){
     at(50,50-4*wave,.96,0,()=>{
       b(sea,2,25,29,31,19,66,2,61);b(red,98,25,71,30,82,65,98,60);
       b(tan,24,36,49,30,76,35,83,59,56,75,19,59);
       f(skin,'M27 34L41 30L77 56Q84 64 75 67L59 55L73 67Q77 74 68 74L53 62L65 75Q65 81 57 78L21 57Z');
       f('#ec9e60','M73 35Q55 22 43 32L32 43Q32 55 52 41L72 58L80 54Z');
       for(let i=0;i<4;i++)l('#eea365',7,27+i*8,55+i*5,24+i*8,61+i*5);
       l(cream,2,21,35,14,59);l(cream,2,79,35,87,59);
     })
   }else if(k==='👍'||k==='👎')at(50,50,.98,k==='👎'?Math.PI-.1:.09-.15*peak,thumb);
   else if(k==='👉'||k==='👆'||k==='👇')at(50,50,.98,k==='👆'?0:k==='👇'?Math.PI:Math.PI/2,point);
   else if(k==='🫵'){fist();dot(37,33,14,tan);dot(37,31,13,skin);o(36,26,6,4,'#ffdfae')}
   else if(k==='✊')at(50,51-6*peak,1,0,fist);
   else if(k==='👏'){
     const x=9-8*peak;
     at(50+x,50,.77,.36,()=>palm(.1,tangerine));
     at(50-x,54,.76,.7,()=>palm(.16,sea));
     rays(68,15)
   }else if(k==='🙏'){
     for(let j of [-1,1]){
       l(j===1?red:sea,18,49+j*33,83,49+j*18,69);
       l(skin,15,49+j*17,67,49+j*9,49,49+j*8,15);
       l(tan,3,49+j*4,66,49+j*2,43);
     }
   }else if(k==='✍'){
     at(49+wave*5,53,.94,0,()=>{
       b(cream,7,66,90,66,97,94,5,94);
       s(sea,3,'M10 80q6 -7 10 0t12 0');
       l(gold,9,37,75,78,11);b(ink,32,82,33,72,41,77);
       at(60,54,.8,-.48,fist);
     })
   }else if(k==='👌'||k==='🤏'){
     r(30,60,33,34,skin,5);r(26,81,40,15,tangerine,4);
     o(45,56,24,22,skin);
     for(let i=0;i<3;i++)l(skin,11,28+i*10,48,10+i*17,23-6*i);
     s(skin,11,k==='👌'?'M49 45C71 5 98 29 83 52Q78 63 48 60':'M49 45Q60 17 88 31M44 62Q68 67 87 54');
     s(tan,2,'M42 47Q47 60 55 65');
   }else if(k==='💅'){
     palm(.7);for(let [x,y] of [[25,25],[41,14],[60,11],[76,17]])o(x,y+4,4,6,red);
     l(berry,6,87,12,75,20);r(83,4,13,17,navy,3);
   }else if(k==='🫶'){
     heart(50,51,.55);
     for(let i of [-1,1])s(skin,9,i>0?'M51 31Q78 3 90 35Q95 65 51 84':'M49 31Q22 3 10 35Q5 65 49 84');
   }else {
     at(50,50,.96,k==='👋'?-.12+wave*.19:0,()=>palm(k==='✋'?.14:1));
     if(k==='👋')rays(81,13)
   }
   return true;
 }
 if(body.includes(k)){
   if(k==='💪'){
     if(/strong wind|harsh conditions/.test(text)){
       const winter=text.includes('winter');
       o(48,89,39,7,winter?'#c3e0ee':leaf);
       at(46,86,.84,.06+.15*peak,()=>{
         l(brown,10,50,48,48,18,56,-6);l(brown,5,49,25,27,-3);l(brown,5,49,25,68,-6);
         for(const [x,y] of [[26,-7],[66,-10],[46,-28]]){dot(x,y,20,leaf);o(x,y-8,18,11,winter?white:'#96ba5c')}
       });
       s(sky,4,'M6 22H30Q45 22 38 11M5 34H48M12 46H30Q45 46 38 59');
       return true;
     }
     if(/elbows/.test(text)){
       r(34,45,32,47,sea,7);at(49,26,.49,0,()=>face('🙂',brown,'bob'));
       for(let i of [-1,1]){
         const x=50+i*36,y=69-26*t;
         l(sea,10,50+i*12,50,x,y);l(skin,8,x,y,50+i*24,47-24*t);
         dot(x,y,9,red);dot(x,y,5,gold);
       }
       return true;
     }
     f(skin,'M11 72L21 21L42 14L54 27L49 36L35 31L36 62C41 45 60 46 67 55C83 44 98 60 92 82Q59 96 12 85Z');
     s(tan,4,'M13 83Q61 94 91 80');s(tan,3,'M34 68Q41 55 54 55');
     l(skin,10,43,22,50,32);s(tan,3,'M22 27L37 24L46 33');
     rays(64,28);
   }else if(k==='👣'){
     for(let i of [-1,1]){
       at(50+21*i,50+13*i+5*wave*i,.55,i*.21,()=>{
         if(/dog/.test(text)){
           o(50,65,28,19,brown);
           for(let j=0;j<4;j++)o(17+22*j,18+(j===0||j===3?13:0),10,14,brown);
           return;
         }
         if(/chicken/.test(text)){
           for(let j=0;j<3;j++)l(brown,8,50,62,15+35*j,j===1?6:23);
           l(brown,8,50,63,50,85);
           return;
         }
         o(50,77,16,20,tan);o(50,45,20,23,tan);r(36,40,28,32,tan);
         for(let j=0;j<5;j++)dot(50+(j-2)*11*i,10+j*4,7-j*.75,tan);
       })
     }
   }else if(k==='🦶'||k==='🦵'){
     f(skin,k==='🦵'?'M19 12L51 8L71 36Q79 48 59 63L51 78L65 86Q72 94 56 94L29 92L26 84L43 50L19 28Z':'M20 7L55 7Q48 51 61 54L87 68Q98 84 77 87L31 88Q8 87 16 61Z');
     if(k==='🦶'){o(32,63,7,6,tan);s(tan,3,'M19 84Q43 90 82 85M69 65Q72 74 69 82M77 68Q81 73 78 81')}
     else{s(tan,3,'M33 78L49 51L58 49');o(61,43,8,6,blush)}
   }else if(k==='🧠'){
     r(58,59,15,32,rose,6);o(75,63,14,15,'#d85f69');
     for(let [x,y,d] of [[23,53,17],[27,36,17],[45,28,18],[68,33,19],[76,47,18],[52,53,23],[34,57,16]])dot(x,y,d,rose);
     s('#c34a54',3.7,'M20 45Q37 33 33 58M44 16Q38 33 49 35Q63 36 58 21M44 67Q36 45 54 49L63 52Q69 52 69 42Q71 32 80 36M63 61Q75 53 82 57');
   }else if(k==='👃'){
     f(skin,'M39 7L64 7C61 43 84 47 84 60Q84 79 68 78Q47 96 34 80C3 86 19 50 27 47Z');o(35,73,10,5,brown);o(65,73,10,5,brown);s(tan,3,'M40 35Q28 58 46 61');
   }else if(k==='👁'||k==='👀'){
     const both=k==='👀';
     for(const x of both?[27,73]:[50])at(x,50,both?.49:1,0,()=>{
       f(ink,'M4 50Q48 -10 96 49Q48 110 4 50');f(white,'M9 50Q48 2 91 50Q48 99 9 50');
       const v=52+wave*6;dot(v,50,21,teal);dot(v,50,14,navy);dot(v+5,42,6,white);
     },both?.92:1)
   }else if(k==='👅'||k==='👄'||k==='💋'){
     f(red,'M5 47C26 38 32 18 50 31C69 18 78 38 95 47Q47 108 5 47');
     f(berry,'M11 47C32 47 41 35 51 44C62 36 72 48 89 47Q50 71 11 47');
     if(k==='👅'){r(30,49,40,41,rose,21);l(red,3,50,57,50,71)}
     else s(rose,3,'M34 65Q45 70 55 68');
   }else if(k==='🫁'){
     for(const i of [1,-1])at(50,50,1+.04*peak,0,()=>{
       f('#ef9386',i===1?'M45 36C41 7 10 31 8 78Q7 95 39 80Q46 78 45 36':'M55 36C59 7 90 31 92 78Q93 95 61 80Q54 78 55 36');
       l(berry,4,50,33,50+i*15,49,50+i*24,68);l(berry,3,50+i*17,54,50+i*29,50);
     });l(berry,7,50,9,50,34)
   }else if(k==='🫀'){
     at(50,50,.95+.05*Math.sin(t*tau*2),0,()=>{
       s(red,12,'M22 50C12 5 80 2 65 44');l(sea,12,25,12,31,46,79,22);
       f(red,'M82 76Q86 99 55 90Q11 76 14 47Q21 28 45 37C58 21 80 30 82 76');
       s(berry,4,'M42 40Q69 52 67 79M57 54L76 56');
     })
   }else if(k==='🦷'){
     f('#a9cecd','M11 36Q4 -3 50 13Q95 -2 90 37Q77 130 59 78Q51 46 41 78Q25 131 11 36');
     f(white,'M15 36Q10 0 50 17Q95 2 85 37Q72 112 62 72Q51 37 38 72Q26 114 15 36');star(78,18,13,gold,4);
   }else{
     f(skin,'M18 52C6 12 43 -4 68 15Q96 33 67 63Q47 110 27 90C11 74 24 65 18 52');
     s(tan,6,'M28 38C44 -1 87 36 58 53Q41 63 44 74M26 52Q45 35 45 51Q53 65 32 65');
   }
   return true;
 }
 function anger(){
   for(let i=0;i<4;i++)at(50,50,1,i*Math.PI/2,()=>s(red,9,'M13 42Q42 46 42 13'));
 }
 function note(x,y,z){
   at(x,y,z,wave*.12,()=>{
     s(navy,8,'M27 74L27 25L77 14L77 62');b(sea,24,23,80,10,80,29,24,41);
     o(19,77,16,13,teal);o(68,65,16,13,teal);
   })
 }
 function bubble(x,y,z){
   dot(x,y,z,sky);dot(x,y,z*.9,'#dff7ef');o(x-3,y-z*.4,z*.45,z*.23,white);
   o(x+z*.44,y+z*.49,z*.13,z*.09,white);
 }
 if('💧💦🩸🫧'.includes(k)){
   if(k==='🫧'){
     bubble(62,63-10*t,28);bubble(24,44-7*t,16);bubble(47,26-9*t,10);
   }else if(k==='💦'){
     for(let j of [-1,0,1])at(50+29*j,40+20*t+12*j*j,.51,-j*.5,()=>drop(50,50,1));
    }else if(k==='🩸')drop(50,48+5*t,.97,red);
   else if(/tears|sweat/.test(text)){
     const tears=text.includes('tears');
     at(43,49,.81,.09,()=>face(tears?'😟':'😣',brown,'bob'));
     drop(tears?61:80,(tears?64:30)+11*t,.26);
   }else if(/humid|condens|wet|dribb?le|drip|rain|spray/.test(text)){
     for(let j=0;j<3;j++)drop(22+28*j,27+37*((t+j*.32)%1),j===1?.61:.41);
   }else if(/pond|stream|on the water|sea water|deep water|still water|green fields|near the shore/.test(text)){
     const oil=/oil/.test(text),poison=/poison/.test(text);
     o(50,61,46,26,poison?'#9cb158':sky);
     o(50,57,30,12,oil?ink:sea);o(50,57,21,7,oil?violet:sky);
     s(white,4,'M16 52Q17 46 28 45M67 73Q78 72 82 66');
     if(!/oil|poison|still water/.test(text))drop(50,25+22*t,.41,sea);
   }else if(/freeze|ice melt/.test(text)){
     const z=action==='freeze'?t:1-t;
     drop(50,50,.35+.59*(1-z),sky);
     at(50,50,.3+.68*z,0,()=>{
       r(13,13,74,74,'#368bdcd9',12);r(19,19,62,62,'#82ddec',10);
       for(let i=0;i<3;i++)at(50,50,1,i*Math.PI/3,()=>{
         l(white,4,50,24,50,76);l(white,3,43,30,50,36,57,30);l(white,3,43,70,50,64,57,70);
       })
     })
   }else if(/warm|boil/.test(text)){
     drop(50,61,.76,sky);
     for(let j of [-1,0,1])s(tangerine,4,'M'+(50+16*j+wave*3)+' 29q8 -6 1 -12t0 -12');
   }else if(/tap|pipe|narrow tube/.test(text)){
     r(4,12,57,18,'#8097a1',5);r(47,14,16,25,'#8097a1',3);
     l('#cfe2e8',4,9,17,54,17,54,26);r(43,34,24,7,navy,3);
     drop(55,51+26*t,.46,sky);
   }else drop(50,48+5*t,.97,/blue ink/.test(text)?navy:/oil|grease|fuel/.test(text)?'#ab722e':sky);
   return true;
 }
 if('😲💥✨⭐🌟💫🎉🎊🎆'.includes(k)){
   if(k==='✨'){
     star(39,51,32+4*peak,gold,4);star(78,23,13+3*peak,tangerine,4);
     star(72,79,16,gold,4);star(39,51,13,cream,4)
   }else if(k==='💫'){
     s(gold,6,'M81 36Q105 56 67 71C2 101 -16 55 43 31Q95 15 62 43');star(49,32,23,tangerine);
   }else if(k==='⭐'||k==='🌟'){
     star(50,52,39+4*peak,tangerine);star(50,50,38+4*peak,gold);star(39,40,11,cream,4);
     if(k==='🌟')for(let i=0;i<5;i++)at(50,50,1,Math.PI/5+i*tau/5,()=>l(tangerine,4,50,7,50,17));
   }else if(k==='💥'){
     star(50,51,39+8*peak,tangerine,9);star(50,51,28+3*peak,gold,8);star(50,51,16,cream,6);
     l(red,4,9,21,19,26);rays(79,24,red)
   }else{
     if(k==='🎉'){
       b(red,6,94,20,36,62,78);b(gold,14,61,18,48,49,80,36,86);
       s(berry,7,'M22 39Q45 55 61 77');
       s(teal,5,'M42 54C37 24 76 45 58 15');
       s(tangerine,4,'M54 65Q54 48 81 53');
     }else if(k==='🎊'){
       l(sea,4,50,3,50,21);f(red,'M17 47A33 33 0 0 1 83 47Q50 26 17 47');l(gold,6,32,19,69,19);
     }
     for(let i=0;i<13;i++){
       const v=i*2.4,a=(i%3+2)*(8+3*t),c=[teal,gold,red,violet][i%4];
       const x=(k==='🎉'?57:50)+Math.cos(v)*a*.8,y=(k==='🎉'?39:47)+Math.sin(v)*a*.8+8*t;
       if(i%2)l(c,4,x,y,x+5*Math.sin(v),y+7*Math.cos(v));else dot(x,y,3,c)
     }
   }
   return true;
 }
 if('♥❤💓💕💔💗💞💛💚🩷💝'.includes(k)){
   if(k==='💕'||k==='💞'){
     heart(35,61,.67);heart(72,33-5*t,.53,rose);
   }else{
     heart(50,52,.92+.08*peak,k==='♥'?berry:k==='💛'?gold:k==='💚'?leaf:k==='🩷'?rose:red);
     if(k==='💗'){heart(50,52,.65,rose);heart(50,52,.35,cream)}
     if(k==='💓')l(cream,5,14,52,36,52,45,33,54,69,62,46,67,52,86,52);
     if(k==='💔'&&!raw.includes('🩹'))l(cream,6,50,17,43,42,56,51,45,62,54,91);
     if(raw.includes('🩹')||k==='💝')l(cream,10,29,64,71,37);
   }
   return true;
 }
 if('🎵🎶'.includes(k)){
   if(k==='🎵')note(51,51-4*peak,.96);
   else{note(34,59-6*peak,.64);note(76,34-4*wave,.47)}
   return true;
 }
 if('💬🗨💭🗯'.includes(k)){
   if(k==='💭'){
     for(let [x,y,d] of [[26,36,21],[44,28,21],[68,30,19],[78,44,18],[59,52,19],[38,47,21],[28,76,9],[14,89,5]])dot(x,y,d,teal);
   }else if(k==='🗯'){
     b(red,4,19,31,24,40,5,62,19,92,9,84,39,98,63,69,63,85,88,52,70,16,78,21,55);
   }else{
     f(k==='💬'?sea:teal,'M33 13H65Q95 13 95 42T65 71H58Q45 84 18 87L27 70Q5 65 5 42Q5 13 33 13');
   }
   for(let j=0;j<3;j++)dot(32+18*j,42-4*Math.sin(t*tau-j),5.6,white);
   return true;
 }
 if('💨🌀♨〰➰'.includes(k)){
   if(k==='♨'){
     s(red,6,'M22 67C-30 99 130 99 77 67');s(tangerine,4,'M29 69Q45 75 71 69');
     for(let x of [26,50,74])s(red,6,'M'+x+' '+(57+3*wave)+'q-7 -11 0 -24t0 -24');
   }else if(k==='💨'){
     at(50+5*wave,50,.92,0,()=>{
       s(sea,7,'M8 43H53C79 43 70 8 50 17Q44 20 43 27');
       s(sky,7,'M27 56H82Q99 56 94 42');s(teal,6,'M11 70H55Q75 70 64 85');
     })
   }else if(k==='🌀'){
     at(50,50,.95,t*tau*.6,()=>s(sea,7,'M45 46C40 27 75 27 65 54C51 85 12 58 25 29C43 -8 109 20 85 68Q61 108 14 77'))
   }else if(k==='➰')s(teal,7,'M7 77C112 32 50 -7 35 42Q29 67 92 77');
   else s(sea,8,'M7 61Q24 23 48 49T93 41');
   return true;
 }
 if('🔊🔈🔇'.includes(k)){
   r(6,34,28,32,sea,6);b(navy,26,37,53,14,53,86,26,63);
   if(k==='🔇'){l(red,7,66,35,90,65);l(red,7,90,35,66,65)}
   else for(let i=0;i<(k==='🔈'?1:3);i++){
     const y=10+i*9;s(teal,5,'M'+(62+i*10)+' '+(50-y)+'q'+(7+5*peak)+' '+y+' 0 '+2*y)
   }
   return true;
 }
 if(k==='💢'){at(50,50,.9+.14*peak,0,anger);return true}
 if(k==='🎭'){
   for(let i of [-1,1])at(50+18*i,50+11*i,.59,.2*i,()=>{
     f(i===1?red:teal,'M6 8Q50 23 94 8Q94 81 50 96Q6 85 6 8');o(28,40,10,6,cream);o(72,40,10,6,cream);
     s(cream,7,i===1?'M30 69Q50 44 70 69':'M30 59Q50 85 70 59');
   })
   return true;
 }
 if('📈📉📊📶'.includes(k)){
   const up=k!=='📉';
   for(let j=0;j<4;j++){
     const v=(20+16*(up?j:3-j))*(.65+.35*t);
     r(13+20*j,84-v,15,v,k==='📶'?teal:[sky,sea,teal,leaf][j],3);
   }
   l(ink,4,8,8,8,85,94,85);
   if(k==='📈'||k==='📉')at(50,50,1,0,()=>{
     l(berry,5,18,60,41,32,54,41,87,10);l(berry,5,70,11,88,9,88,26);
   },up?1:-1)
   return true;
 }
 if(k==='⚖'){
   l(ink,6,50,16,50,84);l(ink,9,30,87,70,87);
   at(50,27,1,.13*wave,()=>{
     for(let x of [21,79]){
       l(sea,3,x-15,82,x,50,x+15,82);f(gold,'M'+(x-18)+' 82q18 27 36 0Z');
     }
     l(ink,5,16,49,84,49);dot(50,49,7,gold)
   })
   return true;
 }
 if(k==='🕳'){
   o(50,55,46,26,tan);o(50,50,42,21,brown);o(50,54,39,17,ink);
   for(let x of [16,38,70,81])dot(x,77+Math.sin(x)*9,4,tan);
   return true;
 }
 if(k==='⚛'||k==='☣'||k==='♻'){
   if(k==='☣')dot(50,50,46,gold);
   for(let i=0;i<3;i++)at(50,50,.97,i*tau/3+.38*t,()=>{
     if(k==='⚛'){s(sea,3,'M8 50A42 15 0 1 0 92 50A42 15 0 1 0 8 50');dot(11,45,5,teal)}
     else if(k==='♻'){s(leaf,10,'M17 59L39 19Q50 1 60 17L67 29');b(leaf,51,33,78,17,79,45)}
     else s(ink,7,'M38 14A18 18 0 1 0 62 14');
   });
   if(k!=='♻')dot(50,50,7,k==='☣'?ink:red);
   return true;
 }
 if(k==='👻'||k==='👽'||k==='👾'||k==='🤖'||k==='☠'){
   if(k==='👻'){
     at(50,51-5*peak,.98,0,()=>{
       f('#c7dce6','M7 87Q1 4 45 7Q87 1 95 91L74 80L62 95L42 82L27 94Z');
       f(white,'M12 79Q6 11 46 12Q81 7 89 78L72 72L62 87L42 75L27 87Z');
       for(let x of [33,66])o(x,44,5,9,ink);o(48,60,9,10,brown);
     })
   }else if(k==='☠'){
     l(ink,8,14,78,89,19);l(ink,8,10,18,85,79);dot(50,44,35,'#dae5ed');r(30,57,40,26,'#dae5ed',6);
     dot(37,44,10,ink);dot(63,44,10,ink);l(ink,4,43,75,43,83);l(ink,4,56,75,56,83);
   }else if(k==='🤖'){
     r(9,24,82,62,sea,14);l(ink,4,50,10,50,23);dot(50,10,7,red);
     for(let x of [31,69])dot(x,47,10,cream);l(cream,6,31,68,69,68);
   }else{
     f(leaf,'M5 44C3 -7 95 -7 95 44Q83 77 50 94Q14 77 5 44');o(33,44,9,14,ink);o(67,44,9,14,ink);o(50,71,9,3,ink);
   }
   return true;
 }
 if(ticks.includes(k)||k==='➕'){
   if('✅☑✔'.includes(k)){
     if(k==='☑'){r(10,12,76,76,sea,9);r(16,18,64,64,cream,5)}
     if(k==='✅')dot(49,52,40,'#d5edc1');
     l(teal,11,16,55,39,76,86,21);if(k==='✅'&&peak>.35)rays(66,75)
   }else if(k==='❌'||k==='✖'){
     const c=k==='❌'?red:ink;l(c,12,18,22,81,81);l(c,12,80,21,21,80);
   }else if(k==='⭕'||k==='🚫'){
     s(red,9,'M50 11A39 39 0 1 0 50 89A39 39 0 1 0 50 11');
     if(k==='🚫')l(red,9,22,23,79,77);
   }else if(k==='🛑'){
     b(red,31,5,69,5,95,31,95,69,69,95,31,95,5,69,5,31);
     at(50,50,.73,0,()=>palm(.15,navy))
   }else if('➕➖➗'.includes(k)){
     l(teal,12,16,50,84,50);
     if(k==='➕')l(teal,12,50,16,50,84);
     if(k==='➗'){dot(50,24,7,teal);dot(50,76,7,teal)}
   }else if(k==='❔'||k==='❓'){
     at(50,50,.95,wave*.12,()=>{
       const c=k==='❔'?sea:red;
       s(c,12,'M25 32C27 5 75 5 75 31Q75 47 59 52Q49 55 49 66');dot(49,85,7,c)
     })
   }else{
     if(k==='⚠')b(gold,50,5,96,89,4,89);
     const c=k==='⚠'?ink:red;
     l(c,11,50,k==='⚠'?36:12,50,58);dot(50,k==='⚠'?75:80,6,c)
   }
   return true;
 }
 if(arrows.includes(k)||'↘↩🔃'.includes(k)){
   if('🔄🔃🔁'.includes(k)){
     for(let j=0;j<2;j++)at(50,50,1,j*Math.PI+(k==='🔁'?0:.35*t),()=>{
       const c=j===0?sea:teal;
       if(k==='🔁'){s(c,8,'M11 41Q11 26 27 26H80');l(c,8,69,13,83,26,69,39)}
       else{s(c,8,'M17 40Q31 -3 73 27');l(c,8,74,12,78,31,57,32)}
     },k==='🔄'?-1:1)
   }else if(k==='🔀'){
     for(let i of [-1,1])at(50,50,1,0,()=>{
       const c=i===1?teal:tangerine;s(c,8,'M9 74C50 74 48 25 84 25');l(c,7,75,12,89,25,76,39)
     },i);
   }else if('↪↩'.includes(k)){
     at(50,50,k==='↪'?1:-1,0,()=>{
       s(teal,9,'M76 28H33C3 28 3 72 33 72H84');l(teal,9,68,55,87,72,68,89)
     },1)
   }else{
     const angle={'↕':2,'⬆':-2,'⬇':2,'↗':-1,'↖':-3,'↘':1,'↙':3,'⬅':4,'🔙':4}[k]||0;
     at(50,50,.98,angle*Math.PI/4,()=>{
       l(teal,9,10,50,89,50);l(teal,9,67,26,89,50,67,74);
       if('↔↕'.includes(k))l(teal,9,32,26,10,50,32,74);
       if(k==='🔙')l(ink,7,8,27,8,74)
     })
   }
   return true;
 }
 if('⏸⏩▶⏪'.includes(k)){
   if(k==='⏸'){r(24,16,18,68,sea,5);r(58,16,18,68,sea,5)}
   else if(k==='▶')b(teal,25,11,86,50,25,89);
   else at(50,50,k==='⏪'?-1:1,0,()=>{for(let x of [10,50])b(teal,x,18,x+43,50,x,82)},1)
   return true;
 }
 if(shapes[k]||'▫◼⚪◻🟡⬛'.includes(k)){
   const c=shapes[k]||('▫⚪◻'.includes(k)?white:k==='🟡'?gold:ink);
   if('🔷🔹'.includes(k)){
     b(c,50,8,92,50,50,92,8,50);b('#ffffff44',50,8,50,92,8,50);
   }else if(k==='🔺')b(c,50,10,94,84,6,84);
   else if('🟫🟧🟦🟪⬜▫◼◻⬛'.includes(k)){
     r(12,12,76,76,k==='⬜'?'#c9d1d4':ink,6);r(12,10,76,73,c,6);l('#ffffff33',5,20,20,77,20)
   }else {
     dot(50,50,40,c);o(37,31,11,6,'#ffffff77');
     if(k==='🔘'){dot(50,50,30,white);dot(50,50,16,teal)}
   }
   return true;
 }
 if('♀♂⚧'.includes(k)){
   const c=k==='♀'?red:k==='♂'?sea:violet;
   s(c,7,'M40 24A25 25 0 1 0 40 74A25 25 0 1 0 40 24');
   if(k!=='♂'){l(c,6,40,74,40,96);l(c,6,30,85,50,85)}
   if(k!=='♀'){l(c,6,58,30,83,7);l(c,6,62,7,83,7,83,28)}
   return true;
 }
 if(k==='⚕'){l(teal,8,50,12,50,91);s(sea,6,'M75 27C22 -8 8 35 53 44Q95 56 46 66T43 87');dot(74,26,7,sea);return true}

 if(k==='💤'){
   for(const [x,y,d] of [[13,65,23],[35,38,22],[61,9,29]])l(sea,6,x,y,x+d,y,x,y+d,x+d,y+d);
   return true;
 }
 // Lettering is part of the picture. Draw a childlike hand instead of
 // relying on the host device's keyboard pictographs or font support.
 const word=labels[k];
 if(word){
   if(k==='💯'){s(red,4,'M14 76L84 66M23 86L80 79')}
   else if(k==='🆔'){r(4,14,92,72,teal,7);r(7,24,86,58,cream,5);portrait(29,53,.45,'','🙂',sea)}
   else if(k!=='🔤'&&k!=='🔠'&&k!=='🔢'&&k!=='🔣'){r(6,15,88,70,k==='🆘'?red:sea,9)}
   const id=k==='🆔',reward=k==='💯',tiles='🔤🔠🔢🔣'.includes(k);
   const d=id?21:Math.min(88/word.length,50);
   for(let j=0;j<word.length;j++){
     const x=(id?70:50)+(j-(word.length-1)*.5)*d;
     at(x,reward?40:50,d/32,tiles?(j-1)*.12:reward?-.16:0,()=>{
       if(tiles)r(34,25,32,50,[red,teal,gold][j],5);
       s(id?ink:reward?red:cream,4.5,letters[word[j]])
     })
   }
   return true;
 }
 return false;
}
const labels={'🔤':'abc','🔠':'ABC','🔢':'123','🔣':'+?!','🆔':'ID','🆓':'FREE','🅿':'P','🆘':'SOS','🆕':'NEW','💯':'100','🏧':'ATM','ℹ':'i'};
const letters={
 '0':'M50 35C37 35 37 65 50 65C63 65 63 35 50 35',
 '1':'M42 42L50 35V65M43 65H57','2':'M41 43C43 27 75 34 41 65H59','3':'M40 36H58L46 48C65 44 63 70 42 63',
 '+':'M40 50H60M50 39V61','!':'M50 36V53M50 62V64','?':'M41 43C41 31 62 30 58 44L50 53V55M50 63V64',
 a:'M59 44V63M59 54C59 40 41 40 41 54S59 68 59 54',
 b:'M41 36V63M41 54C41 40 59 40 59 54S41 68 41 54',c:'M58 46C37 34 35 75 58 62',
 A:'M39 65L50 35L61 65M44 55H56',B:'M42 65V35H50C62 35 62 50 50 50H42H50C64 50 64 65 50 65Z',C:'M60 38C36 24 36 76 60 62',
 D:'M42 65V35Q60 33 60 50T42 65Z',E:'M59 35H41V65H59M41 50H55',F:'M59 35H41V65M41 50H55',
 I:'M42 35H58M50 35V65M42 65H58',i:'M50 35V36M50 46V65',
 M:'M40 65V35L50 52L60 35V65',N:'M41 65V35L59 65V35',O:'M50 35C36 35 36 65 50 65C64 65 64 35 50 35',
 P:'M42 65V35H50C64 35 64 53 50 53H42',R:'M42 65V35H50C64 35 64 53 50 53H42M49 53L60 65',
 S:'M59 38C41 27 34 45 49 49S62 69 40 62',T:'M39 35H61M50 35V65',W:'M38 35L44 65L50 49L56 65L62 35'
};
