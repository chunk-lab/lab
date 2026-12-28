import {COREMOTION} from '../../../../core/coremotion_data.js';
// All maps use the same 112 x 64 field in the chooser and the sentence.
// Warm = subject / moving part. Cool = reference or existing situation.
const tea='#117965',sky='#ceebdf',sun='#df6322',ink='#254568',red='#c24445',paper='#fffdf5';
function field(g,x,y,d,paint){
 g.save();g.translate(x,y);g.scale(d/112,d/112);g.translate(-56,-32);
 g.lineJoin=g.lineCap='round';
 function dot(x,y,r,c=sun,b=r){g.beginPath();g.ellipse(x,y,r,b,0,0,7);g.fillStyle=c;g.fill()}
 function box(x,y,w,h,c=tea,r=3){g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);g.fillStyle=c;g.fill()}
 function line(a,b,x,y,c=ink,w=3){g.beginPath();g.moveTo(a,b);g.lineTo(x,y);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 function arrow(a,b,x,y,c=sun){
   const z=Math.atan2(y-b,x-a);line(a,b,x,y,c);
   for(const t of [z+.6,z-.6])line(x,y,x-7*Math.cos(t),y-7*Math.sin(t),c)
 }
 function ring(x,y,r,c=tea,h=r){g.beginPath();g.ellipse(x,y,r,h,0,0,7);g.strokeStyle=c;g.lineWidth=3;g.stroke()}
 function check(x,y,c=tea){line(x-9,y,x-3,y+6,c,4);line(x-3,y+6,x+9,y-7,c,4)}
 function cross(x,y){line(x-7,y-7,x+7,y+7,red);line(x-7,y+7,x+7,y-7,red)}
 function face(x,y){dot(x,y,11,'#ffd29e');dot(x-2,y-7,10,ink,6);dot(x+6,y,1.6,ink);box(x-10,y+10,20,14,tea,6)}
 try{paint({dot,box,line,arrow,ring,check,cross,face})}finally{g.restore()}
}
const aliases={inside:'in',within:'in',upon:'on','on top of':'on',beneath:'under',underneath:'under',round:'around',towards:'toward',till:'until','along with':'with','in spite of':'despite','next to':'beside','close to':'near',opposite:'across from',out:'out of','away from':'from'};
export function relation(g,p,x,y,d,t=1){
 p=aliases[p]||p;
 const u=Math.min(1,Math.max(0,t)),v=10+90*u;
 field(g,x,y,d,({dot,box,line,arrow,ring,check,cross,face})=>{
 const wall=()=>{box(34,13,44,40,tea);box(37,16,38,34,sky)};
 const point=(a,b)=>{dot(a,b,9,paper);dot(a,b,7)};
 const road=()=>{box(38,1,36,62,'#94b8ba');for(let j=6;j<62;j+=14)line(56,j,56,j+6,paper,2)};
 switch(p){
 case 'at':line(10,48,101,48,tea);line(57,38,57,57,tea);ring(57,20,11);dot(57,20,5);arrow(57,31,57,45);dot(57,48,4);break;
 case 'in':case 'outside':case 'into':case 'out of':wall();
 if(p==='into')arrow(7,32,56,32);if(p==='out of')arrow(56,32,104,32);
 point(p==='in'?56:p==='outside'?96:p==='into'?7+49*u:56+48*u,32);break;
 case 'on':case 'above':case 'under':case 'below':case 'onto':case 'off':{
 const low=p==='under'||p==='below',h=low?19:43;
 if(p==='off'){box(5,26,44,6);arrow(29,16,94,49);point(29+65*u,16+33*u-15*Math.sin(Math.PI*u));break}
 box(32,h,59,6);if(p==='under'){box(32,h,5,33);box(86,h,5,33)}
 if(p==='below'||p==='above'){line(12,h+3,100,h+3,tea,2);dot(59,low?48:12,8)}
 else if(p==='onto'){arrow(9,15,56,35);dot(9+47*u,15+20*u-9*Math.sin(u*Math.PI),8)}
 else dot(60,low?39:35,8);break}
 case 'behind':case 'in front of':if(p==='behind')dot(42,23,17);box(34,19,51,36);box(38,23,43,28,'#74b79d');if(p!=='behind')dot(42,36,17);break;
 case 'through':box(24,9,65,47,tea,18);box(22,20,69,25,sky,10);arrow(6,32,105,32);point(v,32);break;
 case 'across':case 'across from':road();if(p==='across'){arrow(8,32,104,32);point(v,32)}else{dot(16,32,10);dot(96,32,10,tea);arrow(26,32,41,32);arrow(85,32,71,32,tea)}break;
 case 'along':road();arrow(23,58,23,6);point(23,54-44*u);break;
 case 'over':case 'around':{
 const angle=p==='over'?Math.PI:2*Math.PI;box(39,23,34,22);
 const pos=i=>[56-44*Math.cos(i*angle),32-24*Math.sin(i*angle)];
 for(let i=1;i<=36;i++)line(...pos((i-1)/36),...pos(i/36),sun,2);
 point(...pos(u));break}
 case 'between':dot(20,32,14,tea);dot(92,32,14,tea);point(56,32);break;
 case 'among':for(let j=0;j<6;j++)dot(56+34*Math.cos(j*1.047),32+23*Math.sin(j*1.047),8,tea);point(56,32);break;
 case 'beside':case 'near':case 'by':case 'far from':case 'beyond':case 'past':
 if(p==='near')dot(67,32,40,sky,29);if(p==='beyond')box(47,6,5,52);
 if(p==='past'){arrow(7,15,103,15);point(v,15)}
 dot(p==='beyond'?32:76,p==='past'?44:32,13,tea);
 if(p!=='past')point(({near:50,by:55,beside:52,'far from':10,beyond:87})[p],p==='near'?17:32);break;
 case 'up':case 'down':{let b=p==='up'?1:-1;line(11,32+22*b,99,32-22*b,tea,5);arrow(49,32+23*b,49,32-23*b);point(49,32+(22-44*u)*b);break}
 case 'against':box(77,6,9,52);arrow(10,32,66,32);point(10+57*u,32);break;
 case 'to':case 'from':case 'toward':{let f=p==='from',z=p==='toward'?58:90;ring(90,32,14);dot(90,32,4,tea);arrow(f?90:10,32,f?10:z,32);point(10+(z-10)*(f?1-u:u),32);break}
 case 'via':arrow(8,50,55,14);arrow(55,14,103,50);ring(55,14,8);dot(v,14+35*Math.abs(2*u-1));break;
 case 'of':dot(40,32,28,sky);ring(40,32,27);dot(51,25,9);line(59,21,82,15,sun,2);ring(92,15,10,sun);dot(92,15,6);break;
 case 'deadline':arrow(5,44,106,44,ink);line(84,9,84,51,tea,4);line(10,27,12+46*u,27,sun,5);check(18+48*u,27);break;
 case 'instant':arrow(6,49,107,49,ink);line(56,38,56,55,tea);ring(56,21,17);line(56,21,56,9);line(56,21,66,25);dot(56,49,6);break;
 case 'before':case 'after':case 'during':case 'since':case 'until':case 'throughout':case 'for':
 arrow(5,42,106,42,ink);box(35,17,42,16,sky);
 if(p==='before'||p==='after'){dot(p==='before'?18:91,26,8);line(56,16,56,48,tea)}
 else{const [a,b]=({during:[44,64],since:[35,99],until:[9,77],throughout:[35,77],for:[20,92]})[p];line(a,24,a+(b-a)*u,24,sun,7);for(const q of [a,b])line(q,16,q,34,sun);if(p==='since'||p==='until')line(p==='since'?a:b,10,p==='since'?a:b,50,tea)}
 break;
 case 'as':face(52,22);box(55,35,19,15,paper);line(64,38,64,47,red);line(59,43,69,43,red);break;
 case 'like':case 'unlike':dot(26,32,15);if(p==='like')dot(87,32,15,tea);else box(73,17,30,30);line(48,28,64,28);line(48,36,64,36);if(p==='unlike')line(49,42,63,22,red);break;
 case 'except':ring(44,32,36,tea,24);[26,44,62].forEach(i=>dot(i,32,6,tea));dot(97,32,8);break;
 case 'plus':case 'minus':case 'instead of':dot(28,32,13,tea);line(49,32,65,32);if(p==='plus')line(57,24,57,40);dot(88,32,13);if(p==='instead of'){cross(28,32);arrow(82,11,37,11);check(88,32,paper)}break;
 case 'because of':box(14,14,10,40);line(37,23,48,52,tea,9);line(55,29,76,52,sun,9);arrow(49,10,94,30);break;
 case 'despite':box(50,21,12,39,red);line(6,47,40,9,sun);line(40,9,75,9,sun);arrow(75,9,104,47);point(v,9+38*Math.max(0,(Math.abs(u-.5)-.17)/.33));break;
 case 'according to':box(9,9,34,46);for(let j=19;j<=43;j+=8)line(16,j,36,j,paper,2);arrow(46,30,70,30);face(90,26);break;
 case 'with':case 'without':face(32,24);face(80,24);if(p==='with')ring(56,32,51,tea,28);else cross(80,26);break;
 case 'about':dot(56,32,12,tea);ring(56,32,44,sun,23);point(56+44*Math.cos(6.28*u),32+23*Math.sin(6.28*u));break;
 }
 })
}
const groups={
 explain:'explain clarify demonstrate',describe:'describe depict define portray',say:'say utter speak pronounce',
 tell:'tell inform report notify communicate',chat:'chat discuss talk converse argue debate',advise:'advise suggest recommend propose',
 promise:'promise swear assure',warn:'warn caution',help:'help support assist aid',join:'join connect attach link tie unite',find:'find discover detect',
 build:'build make create construct',choose:'choose decide select pick',give:'give offer send pass provide deliver',take:'take receive accept get acquire obtain',
 start:'start begin',end:'end finish stop',grow:'grow improve rise increase expand',less:'shrink decrease decline reduce',fall:'drop fall descend',has:'have own possess',kind:'kind kindly kindness caring thoughtful generous helpful friendly',beauty:'beautiful beautifully lovely pretty gorgeous wonderful elegant',fun:'funny amusing hilarious',polite:'polite politely respectful respectfully',awake:'awake alert',exact:'exact exactly accurate accurately precise precisely',trueFact:'true truth factual',falseFact:'false untrue wrong incorrect',unique:'unique special rare unusual',regular:'ordinary normal usual typical common',fresh:'fresh new newly',old:'old ancient elderly',sweet:'sweet',comfort:'comfortable cozy cosy comfortably',embarrass:'embarrassed shy shyly',
 repair:'repair fix mend restore heal cure revive recover renew relieve rejuvenate regenerate rectify refresh salvage treat',
 rub:'rub scrape polish scratch smear',dig:'dig drill plow',mix:'whisk grind mix blend stir',
 safe:'safe safely protect secure guard',danger:'dangerous unsafe risky harmful terrible bad badly',
 active:'active actively busy',sleep:'sleep sleepy asleep tired',fear:'scared afraid frightened fearful',anger:'angry angrily mad furious',
 free:'free available',closed:'closed shut',open:'open',clean:'clean tidy neat',dirty:'dirty messy',wet:'wet damp',
 many:'many several numerous plenty',few:'few',time:'soon shortly',near:'close nearby near',far:'far away distant',equal:'same equal equally alike similar',
 difference:'different differently unlike',only:'only',maybe:'probably possibly perhaps maybe likely',important:'important necessary significant critical',
 degree:'very extremely really highly certainly totally absolutely especially quite rather slightly almost nearly barely partly mostly completely just',

 think:'think consider judge reason reckon reflect guess suppose assume infer rationalize',
 know:'know recognize aware certain sure',recall:'remember recall remind',
 believe:'believe trust confident',doubt:'doubt suspect unsure uncertain puzzle',
 imagine:'imagine dream pretend',forget:'forget ignore disregard overlook neglect',
 worry:'worry panic regret fret lament fuss anxious worried nervous',
 need:'need require necessary essential missing',want:'want desire wish',hope:'hope pray hopeful',
 plan:'plan prepare intend aim predict expect anticipate ready',
 understand:'understand comprehend realize',learn:'learn memorize study',
 cause:'cause affect influence trigger lead',use:'use apply harness',work:'work do perform conduct execute undertake',
 tryIt:'try attempt dare',keep:'keep maintain preserve remain continue still',
 include:'include contain comprise',change:'change become transform turn',
 fast:'quickly fast rapidly swift quick speedily',slow:'slow slowly gradually',
 quiet:'quiet quietly silent silently softly soft gentle gently calm calmly peaceful',
 loud:'loud loudly noisy noisily shout scream',together:'together jointly cooperate',
 apart:'alone apart separately lonely',repeat:'again repeatedly repeat',
 shine:'bright brightly sunny shine',dark:'dark dim darkness',clear:'clear clearly obvious obviously',
 focus:'careful carefully closely attentively',strong:'strong stronger strongly hard firmly powerful',
 easy:'easy easily smoothly smooth simple simply easier',hard:'difficult difficulty challenging tough',
 done:'complete completely entirely totally full fully finished',empty:'empty vacant',
 well:'well good better fine nice properly correct correctly right successful successfully perfect perfectly',
 hot:'hot warm warmly heat',cold:'cold cool chilly freezing',
 early:'early earlier',late:'late later finally',high:'high tall higher',low:'low short lower',
 big:'large big huge great enormous wide',small:'small tiny little narrow',long:'long',
 happy:'happy happily joyful glad pleased smile',sad:'sad sadly unhappy',
}
const lex=new Map();
for(const [name,list] of Object.entries(groups))for(const w of list.split(' '))lex.set(w,name);
const count={never:0,rarely:1,sometimes:2,often:4,usually:5,normally:5,always:6,regularly:3};
export function concept(g,word,x,y,d,t=1,target){
 const wordKey=String(word||'').toLowerCase().replace(/^(?:(?:very|too|so|really|quite|rather|extremely|much|more|most|unusually) )+/,'');
 const k=Object.hasOwn(count,wordKey)?'freq':lex.get(wordKey);
 if(!k)return false;
 const u=Math.min(1,Math.max(t,0)),wave=Math.sin(u*Math.PI),r=1-u;
 field(g,x,y,d,({box,dot,line,ring,check,cross,face,arrow})=>{
 function thing(a,b,size=26){if(target)target(a,b,size);else{box(a-size*.38,b-size*.38,size*.76,size*.76,sun,4);line(a-4,b-4,a+3,b-4,paper,2)}}
 function mind(){face(17,33);dot(32,22,3,tea);dot(40,17,4,tea);dot(74,27,35,sky,24)}
 function rays(x,y){for(let i=0;i<8;i++){let a=i*Math.PI/4;line(x+15*Math.cos(a),y+15*Math.sin(a),x+21*Math.cos(a),y+21*Math.sin(a),sun,2)}}
 function track(){line(8,47,104,47,'#9fbbb5',3)}
 switch(k){
 case 'explain':case 'describe':case 'say':case 'tell':case 'chat':case 'advise':case 'warn':case 'promise':{
   if(k==='describe'){thing(20,32,35);arrow(36,32,53,32);box(60,9,42,46,sky);for(let j=0;j<4*u;j++)line(67,18+j*9,94-4*(j%2),18+j*9,tea);break}
   if(k==='explain'){for(let i=0;i<3;i++){let a=20+i*36,b=42-i*11;dot(a,b,10,i===2?sun:tea);if(i<2&&u>.25*i)arrow(a+10,b-4,a+24,b-9)}break}
   face(16,31);if(k!=='say')face(95,31);
   if(k==='chat'){arrow(36,18,76,18);arrow(76,36,36,36,tea)}
   else if(k==='say'){for(let i=0;i<6;i++)dot(37+i*11,31,3,tea,4+12*Math.abs(Math.sin(8*u+i)))}
   else{arrow(34,43,78,43);if(k==='warn'){line(56,8,56,23,red,6);dot(56,31,3,red)}else if(k==='advise'){dot(55,18,11,'#ffbf35');line(50,33,60,33)}else if(k==='promise'){ring(56,21,15);check(56,21)}else thing(40+30*u,23,24)}break}
 case 'help':line(10,53,97,53,tea);box(72,28,26,25);face(34,26);arrow(43,38,67,16);thing(54+30*u,38-23*u,24);break;
 case 'join':case 'equal':case 'difference':dot(24,31,15,tea);if(k==='difference')box(73,17,29,29,sun);else dot(88,31,15,k==='equal'?tea:sun);
 if(k==='join')line(38,31,38+36*u,31,ink,6);else{line(46,26,66,26);line(46,36,66,36);if(k==='difference')line(50,42,62,20,red)}break;
 case 'find':thing(51,28,30);ring(23+28*u,28,21);line(39+28*u,43,56+28*u,58,ink,7);if(u>.7)check(87,14);break;
 case 'build':for(let j=0;j<6*u;j++)box(18+j%3*26,35-24*Math.floor(j/3),23,21,j>2?sun:tea);break;
 case 'choose':for(let j=0;j<3;j++)dot(23+j*33,29,13,j===1?sun:sky);check(56,52);break;
 case 'give':case 'take':face(14,30);face(98,30);thing(33+46*(k==='give'?u:r),22,24);if(k==='give')arrow(34,43,78,43);else arrow(78,43,34,43);break;
 case 'start':case 'end':line(k==='start'?18:94,10,k==='start'?18:94,54,tea,6);arrow(22,33,90,33);dot(22+67*u,33,7);break;
 case 'grow':case 'less':for(let i=0;i<4;i++){let h=8+10*(k==='grow'?i:3-i)*u;box(15+i*21,56-h,17,h,i===3?sun:tea)}if(k==='grow')arrow(18,34,88,6);else arrow(18,6,88,34);break;
 case 'repair':case 'safe':box(28,6,56,52,sky,17);if(k==='safe'){check(56,32);ring(56,32,25)}else{line(56,14,56,50,red,9);line(38,32,74,32,red,9)}break;
 case 'rub':case 'clean':case 'dirty':case 'wet':track();for(let i=0;i<6;i++)if(k==='dirty'||k==='wet'||i>u*5)dot(18+i*14,42,4,k==='wet'?'#4099ce':'#a17457');if(k==='clean'||k==='rub'){box(10+64*u,26,29,17,sun);rays(21,23)}break;
 case 'dig':box(15,27,83,28,'#ab7955');box(40,25,30,22*u,paper);line(72,4,55,32+10*u,ink,5);box(43,25+10*u,20,11);break;
 case 'mix':dot(56,32,42,sky,27);for(let i=0;i<8;i++)dot(56+29*Math.cos(u*6+i),32+15*Math.sin(u*6+i),5,i%2?tea:sun);break;
 case 'danger':line(55,13,55,33,red,7);dot(55,47,4,red);ring(55,31,28,red);break;
 case 'sleep':case 'anger':case 'fear':case 'active':face(49,31);if(k==='sleep'){line(50,30,58,30);g.font='bold 17px sans-serif';g.fillStyle=ink;g.fillText('z Z',67,22)}
 else if(k==='anger'){line(50,23,58,28,red);line(76,10,70,26,red);line(65,14,81,21,red)}
 else for(let i=0;i<3;i++){line(66+8*i,22,71+8*i,10+wave*6,k==='fear'?ink:sun)}break;
 case 'free':case 'closed':case 'open':box(32,7,49,52);box(36,11,41,48,sky);box(36,11,k==='closed'?41:41-32*u,48,'#bc8047');if(k!=='closed')arrow(51,33,95,33);break;
 case 'few':case 'many':case 'only':for(let i=0;i<15;i++)dot(20+i%5*18,14+18*Math.floor(i/5),7,(k==='only'?i===7:k==='few'?i<3:true)?sun:sky);break;
 case 'time':case 'near':case 'far':dot(k==='far'?12:51,32,10);dot(82,32,12,tea);if(k==='time')arrow(13,32,37,32);break;
 case 'maybe':line(10,32,44,32);arrow(44,32,89,12);arrow(44,32,89,51,'#94adba');break;
 case 'important':rays(56,32);dot(56,32,12,red);break;
 case 'degree':{const n=/slightly|barely/.test(wordKey)?1:/quite|rather|partly/.test(wordKey)?3:/nearly|mostly|almost/.test(wordKey)?4:5;for(let i=0;i<5;i++)box(10+i*19,43-8*i,15,9+8*i,i<n&&i<5*u?sun:sky);break}
 case 'think':mind();for(let i=0;i<3;i++)dot(74+18*Math.cos(i*2.094+u*4),27+13*Math.sin(i*2.094+u*4),6,[tea,sun,ink][i]);break;
 case 'know':mind();thing(69,26);check(91,38);break;
 case 'recall':case 'forget':{mind();const f=k==='forget'?r:u;g.globalAlpha*=.28+.72*f;thing(75,26+25*(1-f),25);g.globalAlpha=1;
 arrow(...(k==='forget'?[97,33,101,56]:[48,57,60,35]));break}
 case 'believe':case 'doubt':{mind();let b=k==='believe';thing(74+(b?0:5*Math.sin(12*u)),24);if(b){line(53,37,95,37,tea,4);check(91,40)}else{line(54,39,67,34,red);line(81,42,94,37,red);line(94,12,99,7,red)}break}
 case 'imagine':mind();for(let i=0;i<8;i++){let a=i*2.4;dot(74+24*Math.cos(a)*u,27+17*Math.sin(a)*u,2+i%3,'#f8a523')}thing(74,27,19);break;
 case 'worry':mind();for(let i=0;i<5;i++)ring(74+7*Math.sin(i*2+u*5),26+4*Math.cos(i),13+i,red,7+i);break;
 case 'need':box(17,15,78,41);box(43,13,26,32,paper,1);thing(56,12+19*u,29);break;
 case 'want':case 'hope':face(19,29);line(21,41,43+10*u,33,sun,6);if(k==='hope'){rays(83,25);dot(83,25,11,'#ffbd37')}else{arrow(44,25,62,25);thing(86,25,36)}break;
 case 'plan':box(22,6,67,53);box(25,14,61,42,paper);for(let i=0;i<3;i++){line(48,21+14*i,78,21+14*i,ink);if(i<3*u)check(36,20+14*i)}break;
 case 'understand':box(18,19,32,26);box(50,25,9,12);box(51+30*r,19,33,26,sun);box(49+30*r,25,10,12,tea);if(u>.8)check(92,14);break;
 case 'learn':face(90,30);box(7,30,34,23);line(24,30,24,53,paper);arrow(32,23,66,16);thing(33+33*u,23-7*u,17);break;
 case 'cause':box(9,12,9,40);for(let i=1;i<=3;i++){let a=Math.max(0,Math.min(1,u*4-i+1));line(i*24,49,i*24+25*a,15+25*a,i===3?sun:tea,8)}arrow(49,9,89,15);break;
 case 'use':face(16,27);line(23,42,45,35,sun,5);thing(54,33,29);arrow(70,32,85,32);if(u>.5)check(97,32);break;
 case 'work':box(14,4,55,56,sky);for(let i=0;i<3;i++){line(40,15+i*17,60,15+i*17);if(i<3*u)check(27,14+i*17)}line(66,14+32*u,90,5+32*u,sun,7);break;
 case 'tryIt':face(19,35);box(70,23,14,34);arrow(40,41,64,21);dot(40+22*u,41-17*u-9*wave,6);break;
 case 'keep':track();for(let i=0;i<3;i++){g.globalAlpha=i===2?1:.38;thing(22+34*i,29,24)}line(16,46,16+80*u,46,tea,5);break;
 case 'include':ring(56,32,46,tea,26);dot(33,32,9,tea);dot(54,32,9,tea);thing(98-21*u,32,23);break;
 case 'change':dot(20,32,13,tea);arrow(39,32,69,32);box(76,19,26,26,sun,13*r);break;
 case 'freq':for(let i=0;i<6;i++)box(5+i*17,21,14,22,(wordKey==='regularly'?i%2===0:i<count[wordKey])&&i<6*u?tea:'#d9dfdc');if(wordKey==='never')cross(55,32);break;
 case 'fast':case 'slow':track();for(let i=0;i<3;i++)line(7,21+i*8,12+(k==='fast'?48:6)*u,21+i*8,tea,2);dot(29+(k==='fast'?65:15)*u,32,12);break;
 case 'quiet':case 'loud':face(17,29);for(let i=0;i<7;i++){let b=(k==='quiet'?4:22)*(1+.24*Math.sin(9*u+i))*(i%2?1:.62);line(39+9*i,30-b,39+9*i,30+b,i%2?tea:sun,5)}break;
 case 'apart':case 'together':{let a=k==='apart'?r:u;face(15+25*a,29);face(96-25*a,29);if(k==='together')ring(56,34,48,tea,28);break}
 case 'repeat':ring(56,32,26);arrow(68,8,82,20);dot(56+26*Math.cos(u*6.28),32+26*Math.sin(u*6.28),7);break;
 case 'shine':case 'dark':if(k==='dark'){box(17,6,78,52,ink);dot(54,30,16,paper);dot(62,25,16,ink)}else{rays(56,32);dot(56,32,9+5*u,'#ffb220')}break;
 case 'focus':case 'clear':ring(48,26,21);line(63,41,81,57,ink,8);thing(48,26,16+14*u);break;
 case 'strong':box(20,9,72,21,ink);for(let a of [35,77])line(a,52,a,34,sun,9);break;
 case 'easy':case 'hard':track();if(k==='hard'){box(44,9,22,39);dot(12+23*u,38,8)}else{arrow(20,34,98,34);dot(14+77*u,34,8)}break;
 case 'fall':line(7,15,44,15,tea,6);thing(33+34*Math.min(1,u*3),7+42*u*u,18);arrow(87,10,87,54);break;
 case 'has':face(25,24);ring(54,32,47,tea,29);line(30,39,54,36,sun,6);thing(76-10*u,29,37);break;
 case 'kind':face(12,29);face(98,29);line(18,39,42,30,sun,5);{const a=44+28*u;dot(a-6,21,8,red);dot(a+6,21,8,red);for(let i=0;i<12;i++)line(a-11+i,26+i,a+11-i,26+i,red,3)}break;
 case 'beauty':for(let i=0;i<7;i++){let a=i*.898;dot(56+15*Math.cos(a),32+15*Math.sin(a),10,'#e56e81')}dot(56,32,10,'#ffcc54');for(let x of [16,96]){let y=18+wave*20;line(x-6,y,x+6,y,sun);line(x,y-7,x,y+7,sun)}break;
 case 'polite':face(90,29);line(23,55,23+12*wave,32,tea,14);dot(24+21*wave,16+7*wave,11,'#ffd29e');dot(23+25*wave,10+6*wave,10,ink,6);break;
 case 'awake':dot(56,32,29,paper,5+14*u);ring(56,32,29,tea,5+14*u);dot(56,32,4+8*u,ink);for(let i=-1;i<=1;i++)line(56+i*16,9,56+i*20,3,sun);break;
 case 'exact':for(let n of [24,16,7])ring(67,32,n,tea);arrow(9+28*u,5+11*u,22+45*u,12+20*u);break;
 case 'trueFact':case 'falseFact':box(7,9,35,45,sky);for(let i=0;i<3;i++)line(14,20+i*11,34,20+i*11);ring(78,32,22);if(k==='trueFact')check(78,32);else cross(78,32);break;
 case 'unique':case 'regular':for(let i=0;i<5;i++){if(i===2&&k==='unique'){box(47,20-8*wave,18,18,sun);continue}dot(12+i*22,34,9,tea)}break;
 case 'fresh':case 'old':line(54,55,54,45-30*u,tea,4);dot(39,38-13*u,16,tea,8);dot(69,k==='old'?46:32-15*u,16,k==='old'?'#a06738':tea,9);if(k==='fresh')rays(56,25);break;
 case 'sweet':for(let j=0;j<3;j++){let x=20+34*j;box(x-13,20,26,26,'#efb7b1');box(x-11,20,21,21,paper);for(let a=0;a<5;a++)dot(x-7+4*a,23+(a*7)%15,1.5,sun)}break;
 case 'comfort':box(19,28,74,29,tea,10);box(24,12,64,35,sky,12);dot(56,28+6*u,14,'#ffce92');line(46,29+6*u,51,30+6*u);line(60,30+6*u,65,29+6*u);break;
 case 'done':case 'empty':box(28,8,56,49);box(32,9,48,44,paper);if(k==='done')box(32,53-44*u,48,44*u,sun);break;
 case 'well':ring(56,32,24);check(56,32);break;
 case 'hot':case 'cold':if(k==='hot'){for(let j=0;j<3;j++)for(let i=1;i<=16;i++){const a=i=>34+j*21+4*Math.sin(i*.5+6*u);line(a(i-1),8+3*i,a(i),11+3*i,red)}}else for(let i=0;i<6;i++){let a=i*Math.PI/3;line(56,32,56+24*Math.cos(a),32+24*Math.sin(a),'#388ac3',4)}break;
 case 'early':case 'late':relation(g,k==='early'?'before':'after',56,32,107,u);break;
 case 'high':case 'low':track();box(24,20,20,27,tea);box(66,k==='high'?4:35,20,k==='high'?43:12,sun);break;
 case 'big':case 'small':case 'long':dot(23,32,13,tea);if(k==='long')box(42,26,64,12,sun);else dot(76,32,k==='big'?24:6);break;
 case 'fun':case 'embarrass':case 'happy':case 'sad':dot(56,31,25,'#ffcf80');for(let a of [47,65])dot(a,25,2,ink);g.beginPath();if(k==='fun')dot(56,42,10,red,5+wave*5);if(k==='embarrass'){dot(40,34,6,'#ea8676',4);dot(72,34,6,'#ea8676',4)}g.beginPath();g.moveTo(45,40);g.quadraticCurveTo(56,k==='sad'?28:k==='embarrass'?42:55,67,40);g.strokeStyle=ink;g.lineWidth=3;g.stroke();break;
 }
 });return true
}
const prefixes='in front of|on top of|across from|along with|instead of|in spite of|because of|according to|out of|next to|far from|close to|away from|off|on|at|in|to|for|of|by|with|from|around|below|above|under|over|near|against|past|behind|beside|beyond|between|within|among|after|before|during|throughout|until|till|since|via|despite|like|unlike|without|about|through|across|into|onto|along|towards?|inside|outside|up|down|as|except|opposite|underneath|beneath|round|upon|minus|plus';
const adjectives=new Set('quiet loud fast slow gentle happy sad kind beauty polite fun awake sweet comfort embarrass unique regular exact fresh old high low big small long strong bright shine dark easy important different difference equal soft hot cold clean dirty empty safe dangerous danger clear near far'.split(' '));
const start=new RegExp('^('+prefixes+')\\b','i');
const inside=new RegExp('\\s('+prefixes+')\\s','i');
// 前置詞・副詞は、全アプリ共通の動くコアイメージ(core/coremotion.js)の言葉に直す。ない言葉(near / behind など)は空
export function coreWord(pre,phrase=''){
 const k=String(pre||'').toLowerCase();
 if(k==='for'&&/^for (?:me|us)\b/i.test(phrase))return 'for me';
 const w=({onto:'on','out of':'out',out:'out',round:'around',towards:'toward','away from':'away',throughout:'through'})[k]||(Object.hasOwn(aliases,k)?aliases[k]:k);
 return Object.hasOwn(COREMOTION,w)?w:'';
}
export function descriptor(s,opts){
 const parts=s.tokens.filter(a=>!opts.hidden?.has(a.role));
 const candidates=[...parts].reverse();
 const active=opts.sequence?.[opts.step]||parts.find(p=>p.role===s.focus);
 if(active&&(opts.sequence||active.role!=='verb'))candidates.unshift(active);
 for(const p of candidates){
   const en=p.en.toLowerCase().replace(/[.,!?]+$/,'');
   // pleased with… / good at… は、形容詞は人や物の絵に出ているので、下の段には前置詞のコアを出す
   if(p.role==='state'&&!start.test(en)){const pre=inside.exec(en)?.[1],core=coreWord(pre,en);if(core&&pre!=='of')return {p,en,pre,core,phrase:en}}
   if(['state','manner','freq','intens'].includes(p.role)&&
     (lex.has(en.replace(/^(?:very|too|so|really|quite|rather|extremely|much|more|most|unusually) /,''))||Object.hasOwn(count,en)))return {p,en};
   if(/^(subj|obj|thing|state|manner|freq|intens)$/.test(p.role)){
     const words=en.split(/\s+/);
     for(let i=0;i<words.length;i++){
       const v=words[i],kind=lex.get(v);
       if(i&&/^(at|from|to|for|of|on|in|with|by)$/.test(v))break;
       if(!kind||!adjectives.has(kind))continue;
       if(i===words.length-1&&p.role!=='state'&&p.role!=='manner')continue;
       if(v==='little'&&words[i-1]==='a'||v==='kind'&&words[i+1]==='of'||v==='close'&&words[i+1]==='to')continue;
       const prev=words[i-1],emph=/^(very|so|too|quite|really|extremely|rather|slightly|almost|unusually)$/.test(prev);
       return {p,en:v,emph:emph?prev:null};
     }
   }
   const first=['place','time','sobj','with','by','manner','scope'].includes(p.role);
   let pre=(first||p.role==='state'&&start.test(en)?start:/^(subj|obj|thing|state)$/.test(p.role)?inside:null)?.exec(en)?.[1];
   if(!pre&&p.role==='verb'&&s.verb==='phrase'&&/^(jump|walk|run|climb|fall|fly|swim|go|come|move|ride|travel|step|drive|turn|flow|roll)$/.test(s.word))pre=en.match(/\b(across|through|past|off|onto|into|out of|along|around|towards?)$/)?.[1];
   if(!pre)continue;
   const core=coreWord(pre,en);
   const duration=/\b(years?|months?|days?|minutes?|hours?|weeks?|seconds?|a long time|a while)\b/.test(en);
   const time=p.role==='time'||duration||/^(at (night|noon|dawn|midnight)|on (sun|mon|tue|wed|thu|fri|sat)|in (the (morning|evening|afternoon)|\d{4}))/.test(en);
   if(pre==='for'&&duration)pre='span';
   if(pre==='for'&&!time)pre='benefit';
   if(time&&pre==='in')pre='during';
   if(time&&pre==='on')pre='date';
   if(pre==='by'&&time)pre='deadline';
   if(pre==='at'&&time)pre='instant';
   if(pre==='by'&&p.role==='manner'||pre==='with'&&/\b(hands?|tool|knife|pen|spoon|pencil|scissors|brush)\b/.test(en))return {p,en:'use',core,phrase:en};
   if(pre==='of'&&/\bmade of\b/.test(en))return {p,en:'build',core,phrase:en};
   if(pre==='from'&&/\b(clay|wood|milk|wheat|metal|paper|flour|cotton)\b/.test(en))return {p,en:'change',core,phrase:en};
   return {p,en,pre,time,core,phrase:en};
 }
}
export function detail(g,a,x,y,d,t){
 if(!a.pre){
   const degree=a.emph||a.en.match(/^(very|so|too|really|quite|rather|extremely|unusually) /)?.[1];
   if(!degree)return concept(g,a.en,x,y,d,t);
   concept(g,a.en.split(' ').pop(),x-d*.12,y,d*.76,t);
   const n=/slightly/.test(degree)?1:/quite|rather/.test(degree)?2:/extremely|too/.test(degree)?4:3;
   field(g,x,y,d,({box})=>{for(let i=0;i<4;i++)box(85,48-12*i,20,9,i<n&&i<4*t?sun:sky)});
   return;
 }
 if(a.pre==='span'){
   field(g,x,y,d,({line,box,dot})=>{const n=a.en.split(' ')[1],len=Math.min(10,Number(n)||({one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10})[n]||1);line(8,47,104,47,tea);for(let i=0;i<len;i++){const l=94/len;box(9+i*l,14,l-2,24,i<t*len?sun:sky);line(8+i*l,42,8+i*l,52,tea)}line(104,42,104,52,tea)});
 }else if(a.pre==='benefit'||a.pre==='date'){
   field(g,x,y,d,({face,line,box,arrow,dot})=>{
     if(a.pre==='benefit'){face(89,26);arrow(16,45,63,45);box(7+35*t,9,24,23,sun);line(19+35*t,9,19+35*t,32,paper)}
     else{box(22,4,68,56);box(25,15,62,42,paper);for(let i=0;i<12;i++)dot(34+i%4*14,23+13*Math.floor(i/4),i===6?6:3,i===6?sun:tea)}
   });
 }else relation(g,a.pre,x,y,d,t);
}
