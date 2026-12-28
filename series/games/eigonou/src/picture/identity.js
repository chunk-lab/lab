// The four point-of-view characters keep their original appearance. Other
// actors are dressed from the words that refer to them, never the lesson ID.
import {rig} from './rig.js';
import {pens} from './paper.js';

const jobs=[
 ['teacher',/teachers?|tutors?|professors?|principals?|instructors?/],
 ['pupil',/students?|pupils?|classmates?|school(?:girl|boy)s?|graduates?/],
 ['artist',/artists?|painters?|designers?|poets?|illustrators?|photographers?|tailors?/],
 ['driver',/drivers?|conductors?|taxi drivers?|porters?/],
 ['farmer',/farmers?|gardeners?|beekeeper|ranchers?/],
 ['builder',/builders?|engineers?|mechanics?|carpenters?|workers?|plumbers?|electricians?/],
 ['suit',/colleagues?|co-workers?|coworkers?|managers?|leaders?|directors?|chairm[ea]n|presidents?|ministers?|governors?|politicians?|salesm[ea]n|agents?|business(?:m[ea]n|wom[ea]n|people)|clerks?|staff|editors?|inspectors?|owners?|secretar(?:y|ies)|employees?|reporters?|speakers?/],
 ['coach',/coaches|coach|trainers?|referees?/],
 ['player',/players?|pitchers?|champions?|athletes?|cyclists?|skaters?|runners?|boxers?|golfers?/],
 ['waiter',/waiters?|waitress(?:es)?|stewards?|servers?|butlers?|hosts?|cashiers?|clerks?/],
 ['cook',/cooks?|chefs?|bakers?/],
 ['scientist',/scientists?|researchers?|chemists?|inventors?/],
 ['doctor',/doctors?|dentists?|physicians?|surgeons?|vets?/],
 ['nurse',/nurses?|midwives?/],
 ['uniform',/police(?: offic(?:ers?)|woman|man)?|officers?|guards?|captains?|pilots?|soldiers?|firefighters?|sailors?/],
 ['guide',/guides?|tour guides?/],
 ['travel',/hikers?|climbers?|travelers?|travellers?|passengers?|tourists?|visitors?|campers?/],
 ['dancer',/dancers?|ballerinas?/],
 ['music',/musicians?|singers?|composers?|violinists?|pianists?|actors?|actresses|performers?/]
].map(([job,rx])=>[job,new RegExp('\\b(?:'+rx.source+')$')]);
const palettes=[
 ['#1c7f88','#1b596a','#46526a','#263954','#7485a3','#794632'],
 ['#cd4f41','#a7362d','#304979','#213968','#5578a0','#823d34'],
 ['#5c8141','#375f39','#99653e','#805130','#c08f59','#7d4230'],
 ['#ffb328','#c57022','#214c73','#203357','#4d7499','#b93e36'],
 ['#7658a5','#513e79','#374b5e','#273544','#698498','#805832'],
 ['#3173b1','#235286','#c18949','#956238','#e6b978','#633927'],
 ['#d77337','#9d492e','#314957','#25384d','#657e8c','#7e4227'],
 ['#ca5279','#a13363','#384063','#202d4d','#637293','#a13957'],
 ['#faf1d9','#d6ccb8','#294365','#203654','#547999','#663e2f'],
 ['#293d69','#1e2f50','#2b3f60','#1a2a41','#384e73','#583e34'],
 ['#7ab1c8','#4f83a3','#385271','#233a5c','#698894','#a76241']
];
const careerColors={pupil:[9,9],dancer:[7,5],teacher:[4,6],suit:[9,4],artist:[8,10],cook:[8,8],waiter:[8,8],uniform:[9,5],doctor:[8,8],scientist:[8,8],nurse:[10,0],builder:[5,0],coach:[1,0],guide:[4,0],farmer:[3,2],driver:[10,5],music:[4,1]};
const hair=['#422c2c','#883f24','#593228','#25243a','#b2542b','#392f27'];
const ash='#9c998e',gold='#ffb735',dark='#253759',green='#146873',milk='#fff9e6',red='#d34049';
export function profile(label,i=0){
 if(!label)return;
 const n=label.toLowerCase().replace(/^(?:the|a|an|my|your|our|his|her|their|some|the two) /,'').split(/\b(?:of|from|with|in|on|at|who|near)\b/)[0].trim();
 if(!n||/^(?:i|you|we|he|she|they|me|us|him|it|them|myself|yourself|yourselves|himself|herself|themselves|ourselves|each other|everyone|both|everybody)$/.test(n))return;
 const job=jobs.find(([,rx])=>rx.test(n))?.[0]||'';
 const adult=/\b(?:parents?|couple|mother|father|mum|mom|dad|papa|mama|uncle|aunt|grandma|grandpa|grandparents?|grandmother|grandfather|wife|husband|man|woman|men|women|lad(?:y|ies)|gentlem[ae]n|elderly|adults?)$/.test(n);
 const elder=/\b(?:grandpa|grandma|grandparents?|grandmother|grandfather|elderly|old (?:man|woman|lady)|seniors?)\b/.test(n);
 const baby=/\b(?:bab(?:y|ies)|infants?|toddlers?)$/.test(n);
 const small=baby||/\b(?:child(?:ren)?|kids?|little (?:boy|girl|brother|sister)|toddlers?)$/.test(n);
 const young=small||job==='pupil'||/\b(?:boys?|girls?|sons?|daughters?|teenagers?|sisters?|brothers?|mika|ken|cousins?|friends?)$/.test(n);
 const dad=/\b(?:dad|papa|father)$/.test(n)||n==='parents'&&!i;
 const mom=/\b(?:mum|mom|mama|mother)$/.test(n)||n==='parents'&&!!i;
 let seed=i*5;
 for(const c of n)seed=(seed*31+c.charCodeAt(0))%1777;
 const woman=mom||/\b(?:women|woman|lad(?:y|ies)|girls?|aunts?|sisters?|grandm(?:other|a)|daughters?|wives|wife|mika|bride)$/.test(n)||(!dad&&!/\b(?:grandpa|grandfather|boys?|sons?|uncles?|man|men|brothers?|ken|husband|groom)$/.test(n)&&(/parents$|couple|children|child$/.test(n)?!!i:seed%2===0));
 const style=dad?'part':mom?'bun':baby?'baby':elder?woman?'bun':'bald':(job==='music'||job==='dancer')&&woman?'bun':small?woman?'tails':'crop':woman?['bob','bun','tails'][seed%3]:['part','curl','crop'][seed%3];
 const tone=dad?0:mom?1:baby?7:elder?woman?4:2:small?woman?7:3:careerColors[job]?.[i%2]??seed%8;
 const spec={job,style,palette:palettes[tone],hair:elder?ash:dad?hair[0]:mom?hair[2]:small?hair[2]:hair[seed%6],
    elder,small,young,baby,dad,mom,woman,adult,glasses:elder||dad||job==='scientist'||job==='teacher'&&!i||job==='suit'&&i===1,
    size:baby?.54:small?.725:young?.90:elder?.94:1,
    head:baby?1.22:small?1.1:young?.99:elder?.93:.87};
 return spec;
}
export function wardrobe(s){
 function list(label,actor,n){
   if(!n||actor?.animal||actor?.thing||actor?.pron||label==='?')return [];
   return Array.from({length:n},(_,i)=>profile(actor?.en||label,i));
 }
 const [a,b,c]=s.actors,subj=list(s.subj,a,s.cast.length);
 // A noun typed through the dictionary can be a person despite having
 // no people ID. Restrict that fallback to unambiguous head nouns.
 const n=s.obj?.toLowerCase().replace(/^(?:(?:a|an|the|my|his|her|your|our|their|little|young|old|two|three|some|these|those) )+/,'')||'';
 const human=!b?.p&&!b?.animal&&/^(?:men|women|children|people|babies|(?:baby|kid|child|girl|boy|student|brother|sister|wife|husband|son|daughter|man|woman|aunt|uncle|parent|mom|dad|mother|father|grandpa|grandma|grandfather|grandmother|friend|colleague|coworker|doctor|nurse|teacher|artist|scientist|chef|farmer|pilot|dancer|singer)s?)$/.test(n);
 const objectPeople=human&&!s.state?(/(?:s|ren|men|people)$/.test(n)?['he','she']:['he']):[];
 const obj=objectPeople.length?list(s.obj,null,objectPeople.length):list(s.obj,b,b?.p&&!s.state?b.pl?2:1:0);
 const iobj=list(s.iobj,c,s.receivers.length);
 if(s.state&&s.word==='be'&&s.cast.length&&!s.neg){
   const occupation=profile(s.obj);
   if(occupation?.job)for(let i=0;i<s.cast.length;i++)subj[i]={...(subj[i]||{head:1,size:1,ownFace:true}),job:occupation.job,palette:occupation.palette};
 }
 return {subj,obj,iobj,objectPeople,place:list(s.place,s.location,s.locationCast.length),related:list(s.sobj,s.related,s.relatedCast.length),against:list(s.comparison,null,s.against.length)};
}

export function paintPerson(g,name,pose,layer,spec){
 if(!spec){rig.person(g,name.replace('Peer',''),pose,layer,name.endsWith('Peer'));return}
 rig.person(g,spec.ownFace?name.replace('Peer',''):'i',{...pose,elder:false,outfit:spec,headArt,coatArt},layer,false);
}
// Anchor the new face at the same neck joint. Eyes, blinking, feelings,
// tilt and gaze still follow the articulation of the original rig.
function headArt(g,s,t,gaze,mood,expression){
 g.save();
 const {oval:o,rect:r,path:f,stroke:l,line:h}=pens(g),hair=s.hair;
 g.scale(s.head,s.head);
 const skin='#ffc68c',eclipse=s.elder?'#c7c3b6':'#ffffff21',ear='#ee975b';
 const side=s.style==='bob'||s.style==='bun'||s.style==='tails';
 if(s.style==='bob'){
   f(hair,'M-59 6Q-43 -10 -48 -44Q-38 -102 17 -92Q55 -88 54 -14L60 -1Q48 7 31 7L29 -13L24 5Q-10 17 -59 6');
 }else if(s.style==='tails'){
   for(const x of [-46,42]){
     o(x,-40,16,16,hair);o(x+(x>0?4:-8),-22,13,12,hair);
     o(x,-49,6,6,red);
   }
 }else if(s.style==='bun'){
   o(-35,-81,24,22,hair);o(-40,-87,14,9,eclipse);o(-29,-69,20,5,s.elder?green:red,.35);
 }
 if(s.style!=='baby')f(hair,'M-27 -10Q-66 -49 -36 -79Q-16 -98 16 -88Q44 -81 46 -48L34 -30Z');
 if(s.elder||s.dad)f(skin,'M-29 -56Q-23 -82 12 -76Q43 -72 44 -37L42 -20Q39 6 7 -1Q-20 -3 -28 -25Z');
 else f(skin,'M-31 -50C-20 -89 36 -87 42 -48Q44 -38 46 -28C49 9 -23 10 -31 -30Z');
 o(-27,-28,11,10,skin);l(ear,1.8,'M-33 -26Q-30 -33 -25 -27');
 if(s.style==='part'){
   f(hair,'M-44 -37Q-59 -68 -45 -85L-43 -75Q-28 -101 2 -91Q31 -89 33 -78Q51 -80 47 -48L36 -61L32 -69Q18 -50 -10 -51L-2 -59L-21 -50L-20 -30Q-25 -40 -36 -35Z');
   f(eclipse,'M-34 -65Q-14 -88 13 -81Q-15 -77 -34 -65');
 }else if(s.style==='bald'){
   f(skin,'M-25 -45Q-28 -86 5 -87Q37 -87 42 -61L41 -31Z');
   f(hair,'M-41 -34Q-63 -55 -40 -76Q-35 -87 -17 -85Q-36 -60 -18 -58L-17 -27Q-26 -43 -41 -34');
   l(ash,3,'M-5 -83Q6 -96 20 -87M-2 -80Q10 -89 20 -85');
 }else if(s.style==='baby'){
   l(hair,5,'M-9 -72Q1 -95 14 -82Q20 -73 9 -69Q4 -68 4 -73');
 }else if(s.style==='curl'){
   for(const [x,y,k] of [[-35,-53,17],[-32,-68,20],[-17,-79,17],[0,-76,20],[17,-80,17],[34,-66,14]])o(x,y,k,k,hair);
   o(-18,-83,14,5,eclipse,-.32);
 }else if(side){
   f(hair,'M-38 -38Q-60 -78 -12 -91Q36 -100 44 -58L42 -48Q33 -53 29 -67Q11 -47 -2 -50L10 -64Q-6 -53 -20 -51L-20 -27Q-28 -39 -38 -38');
   f(eclipse,'M-37 -56Q-29 -85 7 -82Q-11 -82 -37 -56');
   if(s.style==='bob'){r(-31,-59,13,4,gold,2);o(-27,-20,3,4,milk)}
   if(s.style==='bun')o(-27,-19,3.6,4,milk);
 }else{
   f(hair,'M-46 -37Q-59 -77 -29 -85L-38 -91L-17 -89Q10 -106 31 -84Q54 -74 44 -46L25 -60L26 -49L5 -60L5 -49L-14 -57L-20 -29Q-29 -41 -46 -37');
   f(eclipse,'M-34 -73Q-15 -88 2 -82Q-11 -81 -34 -73');
 }
 if(mood)expression(mood,3,-34,27);
 else {
   const blink=Math.min(1,Math.abs(t-.29)*42,Math.abs(t-.86)*48);
   for(let j=0;j<2;j++){
     const x=3+27*j+gaze,y=-34-j+(s.small?4:0)+gaze;
     if(blink<.45)l(dark,2.4,'M'+(x-5)+' '+y+'q4 3 10 0');
     else{o(x,y,s.small?4.5:3.6,(s.young?7.5:6.1)*blink,'#33201e',-.05);o(x-.8,y-3,1,1.4,milk)}
     l(hair,2.3,'M'+(x-6)+' '+(y-11)+'q5 -5 11 -1');
   }
   for(let j=0;j<3;j++)h('#e97047',1.7,-13+j*4,-18,-11+j*4,-23);
   if(s.young){
     f('#b83724','M8 -18Q18 -16 27 -20Q27 -5 18 -6Q10 -6 8 -18');
     f('#f97b52','M12 -10Q17 -15 24 -13Q19 -2 12 -10');
   }else l('#a63824',2.8,'M9 -16Q18 -7 28 -17');
 }
 if(s.glasses){
   for(const x of [3,30]){
     g.beginPath();g.ellipse(x,-34,11,10,0,0,2*Math.PI);g.lineWidth=2.4;g.strokeStyle=dark;g.stroke();
   }
   h(dark,2.4,14,-34,19,-34);h(dark,2.4,-7,-36,-24,-34);
 }
 if(s.elder){h('#cc7942',1.4,-11,-31,-16,-27);h('#cc7942',1.4,-10,-28,-14,-24)}
 if(s.job==='dancer'){
   for(let i=0;i<5;i++)o(-25+9*Math.cos(i*1.257),-81+9*Math.sin(i*1.257),7,7,red);
   o(-25,-81,6,6,gold);
 }else if(s.job==='artist'){
   o(-7,-84,47,15,red,.19);r(-9,-105,7,12,dark,2);l('#ae2b39',5,'M-42 -80L24 -71');
 }else if(s.job==='cook'){
   f('#c7d6da','M-37 -80L-39 -92C-61 -99 -44 -125 -20 -117Q-2 -143 18 -118C48 -123 58 -102 37 -93L35 -80Z');
   r(-35,-102,69,24,milk,6);for(const x of [-27,0,25])o(x,x?-102:-108,17,13,milk);
   r(-39,-87,74,9,'#dfcfad',3);
 }else if(s.job==='builder'){
   f(gold,'M-47 -67Q-42 -104 -6 -104Q35 -106 42 -66Z');
   r(-52,-72,109,11,'#f39422',5);r(-7,-108,11,35,'#f49926',4);
   r(-40,-83,47,7,milk,3);
 }else if(s.job==='farmer'||s.job==='travel'){
   const straw=s.job==='farmer';r(-34,-104,66,41,straw?'#eab24c':'#829a52',11);
   r(-34,-85,66,12,straw?red:green,2);o(-1,-71,64,8,straw?'#ffd477':'#607844');
 }else if(s.job==='uniform'||s.job==='driver'){
   f(dark,'M-42 -69L-50 -87Q-6 -115 42 -91L37 -68Z');
   f('#12264c','M-42 -69L39 -74L58 -66Q45 -57 3 -64Z');o(15,-82,7,8,gold);
   h(gold,2,-40,-73,37,-77);
 }else if(s.job==='coach'||s.job==='player'||s.job==='guide'){
   const clr=s.job==='coach'?red:s.job==='player'?dark:gold;
   f(clr,'M-49 -64Q-47 -100 -8 -101Q33 -99 41 -69L62 -65Q61 -52 7 -62Z');
   f('#ffffff63','M-49 -65L40 -69L62 -65Q61 -52 7 -62Z');o(21,-80,7,7,milk);
 }
 g.restore();
}

function coatArt(g,s){
 const {rect:r,oval:o,path:f,line:l,stroke:h}=pens(g),[color,edge,trouser]=s.palette;
 const job=s.job;
 r(-8,-91,17,22,'#ef9b5b',4);o(0,0,25,14,trouser);
 f(color,'M-30 -56Q-31 -76 -9 -77Q1 -69 9 -77Q31 -77 29 -57L31 -2Q2 6 -31 0Z');
 if(job==='dancer'){
   f(edge,'M-27 -35Q-4 -23 25 -41L30 -4Q1 6 -29 1Z');
   f(milk,'M-22 -74Q2 -45 24 -74Q4 -31 -22 -74');
   f(gold,'M-29 -19Q6 -8 28 -24L29 -17Q18 -5 -29 -11Z');
   f(color,'M21 -14Q43 -3 52 17Q30 3 20 -7M22 -12Q36 6 33 24Q18 1 16 -13');
   o(16,-18,5,5,gold);
 }else if(s.small){
   f(milk,'M-28 -52L27 -52V-41H-28ZM-28 -33L28 -33V-22H-28Z');
   r(-28,-9,58,11,edge,4);
 }else if(job==='farmer'||job==='artist'||job==='cook'||job==='waiter'){
   const bib=job==='farmer'?dark:job==='waiter'?'#373c55':job==='cook'?red:green;
   f(bib,'M-21 -74L-13 -75L-10 -53H13L17 -75L24 -72L26 -44L38 29H-32L-25 -44Z');
   r(-5,-34,24,18,'#ffffff33',5);
   if(job==='artist')for(let i=0;i<3;i++)o(-5+i*6,-14+i*5,5,5,[red,milk,gold][i]);
   if(job==='waiter')f(red,'M-10 -75L3 -68L15 -75V-60L4 -67L-10 -60Z');
 }else if(job==='player'||job==='coach'||job==='guide'){
   r(-25,-10,52,8,milk,2);h(milk,5,'M-10 -75Q1 -57 11 -75');
   if(job==='player'){l(milk,5,-3,-46,4,-51,4,-27);r(12,-50,4,24,milk,2)}
   else {l(dark,2.5,-9,-77,3,-44,12,-77);r(-6,-44,19,18,milk,3);r(-3,-39,13,4,dark)}
 }else if(job==='builder'){
   r(-25,-72,10,74,gold,2);r(15,-72,10,74,gold,2);r(-26,-41,54,9,milk);r(-26,-26,54,9,gold);
 }else{
   if(s.elder||s.mom||job==='teacher'||job==='music'||job==='suit'||job==='uniform'){
     f(milk,'M-14 -76L17 -75L2 -39Z');
     if(job==='suit'||job==='uniform'||job==='teacher')f(red,'M-3 -73H7L4 -65L9 -48L2 -39L-4 -49L0 -65Z');
     f(edge,'M-24 -74L-14 -78L3 -38L14 -78L26 -69L14 -65L19 -58L2 -35L-17 -58L-11 -65Z');
   }else{
     f(edge,'M-12 -77L0 -68L11 -77L16 -69L10 -61L1 -67L-10 -61L-16 -69Z');
   }
   l(edge,2,1,-51,1,-1);for(const y of [-39,-24,-9])o(5,y,2,2,s.elder?gold:milk);
   if(job==='uniform'||job==='teacher'||job==='scientist'||job==='nurse'||job==='doctor'){
     r(10,-54,16,13,job==='nurse'?milk:gold,2);r(12,-52,12,5,dark,1);
   }
   if(job==='doctor'||job==='nurse'){
     h(dark,3.5,'M-16 -73Q-37 -42 -12 -44Q2 -48 -6 -71M-14 -44Q-17 -12 11 -26');o(13,-28,6,6,green);o(13,-28,3,3,milk);
   }
   if(job==='pupil'){
     f(milk,'M-18 -75L2 -61L17 -74L21 -68L2 -49L-21 -68Z');f(red,'M-9 -63L12 -63L2 -45Z');
     r(-41,-60,18,52,'#a13d2e',6);h('#ae4e36',5,'M-38 -48Q-32 -80 -15 -69L-10 -22L-33 -21');
   }
   if(s.dad||s.mom)r(11,-54,15,16,edge,3);
 }
}
