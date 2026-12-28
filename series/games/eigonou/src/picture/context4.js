import {inkText} from './paper.js';
// Sense, participant and object-dependent illustrations. The subject, clause
// roles and tense remain the ones supplied by the sentence builder. The
// predicate and any illustrated detail share its playback phase and bounds.
const ink='#213d60',sky='#50afce',red='#de5241',gold='#ffa92d',leaf='#71964a',sea='#078982',wood='#ba7549',paper='#fffdf7';
const pi=Math.PI,cap=t=>Math.max(0,Math.min(1,t));
function card(draw){
 return (g,x,y,size,p,flip)=>{
   g.translate(x,y);g.scale(size/64,size/64);
   g.lineCap=g.lineJoin='round';
   const dot=(x,y,r,c,h=r)=>{
     g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,h,0,0,2*pi);g.fill();
   };
   const bar=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
   const line=(x,y,a,b,c=ink,w=3)=>{
     g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke();
   };
   const stamp=(ch,x=0,y=0,z=32,r=0,c=ink)=>{
     if(!ch||z<1)return;
     g.save();g.translate(x,y);if(r)g.rotate(r);
     g.font='bold '+z+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;
     inkText(g,ch,0,1,z,z*1.26,p);g.restore();
   };
   draw({g,dot,bar,line,stamp,p,flip,wave:Math.sin(p*2*pi),peak:Math.sin(p*pi)});
 };
}
const glyph=(v,x=0,y=0,size=46,theta=0)=>card(({stamp})=>stamp(v,x,y,size,theta));
const zoom=(v,badge)=>card(({stamp,p,peak})=>{
 stamp(v,0,badge?6:0,28+12*p+5*peak);
 if(badge)stamp(badge,15-2*p,-15,15+8*p);
});
const rotate=v=>card(({stamp,p})=>stamp(v,0,0,38,2*pi*p));
function slide(v,dx=38,dy=0,bend=0){
 return card(({stamp,p,peak,line})=>{
   line(-dx*.5,-dy*.5+7,dx*.5,dy*.5+7,'#70a7ac',2);
   stamp(v,(p-.5)*dx,(p-.5)*dy-peak*bend,27);
 });
}
function meet(a,b){
 return card(({stamp,p,peak})=>{
   stamp(a,-20+12*p,2,25,peak*.15);stamp(b,20-12*p,2,25,-peak*.15);
   if(p>.56)stamp('✨',1,-14,21);
 });
}
function exchange(a,b){
 return card(({stamp,p,peak,line})=>{
   line(-21,0,21,0,sea);line(-17,-4,-21,0,sea);line(17,4,21,0,sea);
   stamp(a,-17+34*p,-6-peak*8,25);
   stamp(b,17-34*p,6+peak*8,25);
 });
}
const spill=(c,fromTop=true)=>card(({dot,p,stamp})=>{
 if(fromTop)stamp('💧',0,-12,22);
 for(let i=-2;i<=2;i++)dot(i*(2+9*p),-5+23*p-(i%2?38:24)*p*(1-p),3,c,4);
});
function split(v,three=false){
 return card(({stamp,p})=>{
   for(const k of (three?[-1,0,1]:[-1,1]))stamp(v,k*19*p,k===0?-18*p:9*p,27-6*p,-k*.22*p);
 });
}
const check=(v,mark='✓')=>card(({stamp,p})=>{
 stamp(v,-6,0,32);
 stamp(mark,10,10-7*p,12+20*p,0,sea);
});
const point=(v,reverse=false)=>card(({stamp,p,peak})=>{
 stamp(v,8,-7,34);stamp('👆',-12+15*peak*(reverse?-1:1),17-peak*13,24,.3);
});
function halfFruit(){
 return card(({g,stamp,p,line})=>{
   for(const k of [-1,1]){
    g.save();g.translate(10*p*k,0);g.rotate(p*k*.24);
    g.beginPath();g.rect(k===1?0:-24,-24,24,48);g.clip();stamp('🍎',0,0,35);g.restore();
   }
   if(p<.65)line(0,-20,0,p*51-15,paper,3);
 });
}
const pan=card(({dot,line})=>{
 line(8,2,28,-15,ink,8);dot(-6,3,23,ink,18);dot(-6,0,18,'#506171',13);
});
const cork=card(({dot,bar})=>{
 bar(-12,-18,24,36,wood);dot(0,-18,12,gold,5);dot(-3,6,2,ink);dot(6,-4,2,ink);
});
const specks=card(({dot})=>{
 for(const [x,y,d] of [[-14,-6,8],[5,12,7],[15,-11,4],[-15,11,4],[1,-6,3]])dot(x,y,d,wood);
});
const curtains=card(({line,bar})=>{
 bar(-25,-18,50,40,'#b4d9ec');line(-29,-22,29,-22,wood,4);
 for(let i of [-1,1])for(let j=0;j<3;j++)line(i*(24-6*j),-18,i*(24-4*j),22,[red,'#ec9878',red][j],6);
});
const cluster=(v,n)=>card(({stamp,p})=>{
  for(let j=0;j<n;j++){
     const y=(n===3?j===2?15:-13:0)+Math.sin(4*pi*p+j)*2;
     stamp(v,j===2?0:j===0?-17:17,y,n===3?33:35);
  }
});
const floor=card(({bar,line})=>{
 for(let i=0;i<4;i++)bar(-29,-19+i*10,58,9,i%2?'#db995c':'#eab272');
 for(const [i,y] of [[-8,-18],[17,-8],[-12,2],[8,12]])line(i,y,i,y+7,wood,1.5);
});
const bookcase=card(({bar})=>{
 bar(-28,-25,56,50,wood);bar(-24,-21,48,17,paper);bar(-24,1,48,19,paper);
 for(const y of [-20,4])for(let i=0;i<5;i++)bar(8*i-21,y,6,16,[red,sea,gold,ink,sky][i]);
});
const towel=card(({bar})=>{
 bar(-26,-21,52,42,'#55b8cd');bar(-24,-18,48,4,paper);bar(-24,14,48,4,paper);
});
const cardArt=card(({bar,stamp})=>{
 bar(-28,-22,56,44,'#f6a998');bar(-24,-18,48,36,paper);stamp('🎂',0,0,27);
});
const stairs=card(({bar})=>{
 for(let i=0;i<4;i++)bar(i*14-28,14-12*i,14,9+12*i,wood);
});
const post=card(({bar,line})=>{
 bar(-9,-27,18,54,wood);bar(-9,-27,5,54,'#da9854');line(-18,27,18,27,leaf);
});
const cloth=card(({stamp,p,dot})=>{
 for(let i=-2;i<=2;i++)if(p<(i+3)/6)dot(i*10,8,3,wood);
 stamp('🧽',-19+38*p,3,26);
 if(p>.35)stamp('✨',-16,-10,11+14*p);
});
const mark=card(({dot,line})=>{
 dot(0,0,25,paper);line(-16,-16,16,16,red,8);line(-16,16,16,-16,red,8);
});
const feather=card(({line})=>{
 line(-22,20,16,-25,wood,7);line(-11,8,24,12,wood,4);line(-2,-2,-5,-22,wood,4);
});
const groups=card(({bar,line})=>{
 bar(-9,-24,18,13,ink);line(0,-11,0,1,sea);line(-20,0,20,0,sea);
 for(const x of [-20,0,20]){line(x,0,x,10,sea);bar(x-8,9,16,14,sky)}
});
const roadGrid=card(({bar})=>{
 bar(-28,-28,56,56,'#80b27a');
 for(const x of [-14,10]){bar(x,-28,5,56,paper);bar(-28,x,56,5,paper)}
});
// One pattern for the body of an outer garment. Silhouette, sleeves,
// trim and layering vary while the downward action stays in the same place.
const clothing=(text,animate)=>card(({g,bar,line,dot,p})=>{
  const long=/cape|mantle|gown/.test(text),vest=/vest/.test(text);
  const jacket=/jacket/.test(text),cape=/cape|mantle/.test(text);
  const c=jacket?'#215ec1':vest?'#bf7c37':cape?'#bc493d':ink;
  if(animate){
    dot(0,-13,10,'#d59457');line(0,-4,0,17,'#dda36f',12);
    g.translate(0,-12+18*p);g.scale(.82,.82);
  }
  g.beginPath();g.moveTo(-14,-17);g.lineTo(14,-17);
  g.lineTo(long?26:16,long?23:16);g.lineTo(long?-26:-16,long?23:16);g.closePath();g.fillStyle=c;g.fill();
  for(const k of [-1,1]){
    if(!cape&&!vest)line(k*13,-12,k*24,jacket?8:2,c,9);
    line(k*9,-15,0,-5,paper,4);
  }
  if(cape)dot(0,-5,4,gold);
  else if(jacket)line(0,-7,0,15,sky,3);
  else if(!vest)line(0,-9,0,7,red,4);
});
const chips=card(({dot,bar})=>{
 bar(-19,-18,38,43,red);bar(-19,-15,38,7,gold);bar(-19,16,38,6,gold);
 for(const [x,y] of [[0,5],[8,1],[-8,-7],[9,-19],[-3,-24]])dot(x,y,7,'#ffe190',5);
});
const ghost=card(({g,dot,p})=>{
 const colors=['#f8faff','#c9e5ea','#8fd3e8'];g.globalAlpha=.78;
 for(let i=0;i<3;i++)dot(4*Math.sin(i+p*3),15-i*14-p*6,8+2*i,colors[2-i]);
});
const steps=(up,stairs=false)=>card(({line,stamp,p,peak})=>{
 for(let i=0;i<4;i++){
   const y=(1.5-i)*10*up+6,x=i*12-23;
   if(stairs){line(x,y,x+11,y,wood,4);if(i<3)line(x+12,y,x+12,y-10*up,wood,3)}
   else line(x,y,x+12,y-10*up,leaf,3);
 }
 stamp('👣',-18+36*p,up*(14-30*p)-10-4*peak,20,pi*.5-up*.6);
});
const around=card(({g,stamp,p})=>{
 g.strokeStyle=leaf;g.lineWidth=3;g.beginPath();g.ellipse(0,0,21,15,0,0,2*pi);g.stroke();
 stamp('👣',21*Math.cos(p*6),15*Math.sin(p*6),19,p*6+pi);
});
const lifting=(v,rise=true)=>card(({bar,stamp,p})=>{
 const y=(rise?1-p:p)*33-16;stamp(v,0,y,29);
 bar(-27,19,54,5,sea);
});
const standing=card(({line,bar,p})=>{
 bar(-26,18,52,5,leaf);line(0,17,0,4-p*24,sea,5);
 line(-8,11-p*24,0,3-p*24,sea,3);line(8,11-p*24,0,3-p*24,sea,3);
});
const board=card(({bar,line,p})=>{
 bar(-29,-22,58,44,wood);bar(-25,-18,50,36,'#26644c');
 line(-18,-8,-18+35*p,-8,paper,3);line(-18,2,-18+27*p,2,paper,3);line(-18,11,-18+21*p,11,paper,3);
});
const settings=card(({bar,line,dot,p})=>{
 for(const i of [-1,0,1]){
  const y=i*15;line(-23,y,23,y,ink);
  dot((i===0?1:-1)*(p*25-15),y,6,sea);
 }
});
const timeLine=card(({stamp,line,dot,p})=>{
 line(-24,12,24,12,ink);stamp('🗓️',-14+28*p,-6,29);dot(-24+48*p,12,5,gold);
});
const spark=card(({stamp,p,peak})=>{
 stamp('✨',0,0,26+13*peak,p*.42);stamp('✦',-20,-11,9+11*p,0,gold);
});
const parcel=card(({bar,line,p})=>{
 bar(-16,-13,32,28,gold);line(-20,-10,20,-10,wood,6);
 line(0,-15,0,-15+30*p,red,4);line(-19,2,-19+38*p,2,red,4);
});
const heat=card(({dot,p,line,stamp})=>{
 stamp('☀️',0,-13,21);for(let i=-1;i<=1;i++)line(i*8,0,i*14,5+12*p,gold,3);
 dot(0,20,22,leaf,3);
});
function hands(v){
 return card(({stamp,p,peak})=>{stamp('✋',-9+10*p,7,35,.25);stamp(v,12,-10+6*peak,24+.1*peak)});
}
// Lexical refinements depend on words or sense, never a lesson index.
export function context4(s){
 const v=s.word,m=s.type.move,o=s.obj.toLowerCase(),a=s.subj.toLowerCase(),l=s.place.toLowerCase(),t=s.signature.toLowerCase();
 const detail=(slot,val)=>{(s.art||(s.art={}))[slot]=val};
 const subject=val=>detail('subj',val),object=val=>detail('obj',val),place=val=>detail('place',val);
 const event=val=>{s.type.scene=val};
 if(/\btowel\b/.test(o))object(towel);
 if(/\b(?:wooden |kitchen )?floor\b/.test(o))object(floor);
 if(/\bfloor\b/.test(l))place(floor);
 if(/\b(?:stair|stairs|steps)\b/.test(l))place(stairs);
 if(/\b(?:corner)\b/.test(l))place(card(({line})=>{line(-18,-19,-18,18,ink,6);line(-18,18,20,18,ink,6)}));
 if(/\bshelf\b/.test(l))place(bookcase);
 if(/\b(?:order|orders)\b/.test(o)&&/lunch|purchase|online/.test(o))object('📝');
 if(/\b(?:languages?|english)\b/.test(o))object('🔤');
 if(/\bbirthday card\b/.test(o))object(cardArt);
 if(/\b(?:the |my )?baby\b/.test(a))subject('👶');
 if(/\bbaby\b/.test(o))object('👶');
 if(/\b(?:bar|piece|part) of .*cloth\b/.test(o))object(towel);
 switch(v){
 case 'remind':event(zoom('💭','💡'));break;
 case 'remove':{
   const item=/books?/.test(o)?'📚':/cork/.test(o)?'🟤':/message/.test(o)?'📃':/obstruction/.test(o)?'🚧':/oil/.test(o)?'💧':'🟤';
   if(/cork/.test(o))object(cork);
   if(/fluff/.test(o))object('☁️');
   if(/stains/.test(o))object(specks);
   if(/oil/.test(o)){object('💧');if(/pan/.test(l))place(pan)}
   event(card(({stamp,p,peak,bar,line})=>{
     bar(-20,13,44,5,wood);
     line(12,10,12,-6,'#a8c9c7',2);
     if(/cork/.test(o))bar(6-29*p,-7-p*15-peak*5,11,15,wood);
     else stamp(/fluff/.test(o)?'☁️':item,11-29*p,1-p*15-peak*5,24);
     if(p>.3)stamp('✓',13,2,18,0,sea);
   }));break;
 }
 case 'render':if(/unsafe|danger/.test(t))event(zoom('⚠️'));break;
 case 'renew':event(check('📄','↻'));break;
 case 'rent':event(exchange('🔑','🪙'));break;
 case 'repel':event(slide('🪲'));break;
 case 'repeat':if(/song/.test(o)&&/three|thrice/.test(t))event(card(({stamp,p})=>{
    for(let i=0;i<3;i++)if(p>=i/3)stamp('🎵',(i-1)*18,8-i*6,18);
 }));break;
 case 'replace':case 'substitute':{
   if(/panel/.test(o))object(floor);
   if(v==='substitute'&&/honey/.test(o))event(card(({stamp,p,bar})=>{
     stamp('🍯',17-34*p,-6,27);bar(-22+32*p,0,15,16,sky);bar(-20+32*p,2,12,10,paper);
   }));else event(exchange('🟦','🟧'));break;
 }
 case 'represent':if(/seasons/.test(o))object(card(({stamp})=>{
    for(const [ch,x,y] of [['🌸',-14,-14],['☀️',14,-14],['🍁',-14,14],['❄️',14,14]])stamp(ch,x,y,24);
 }));break;
 case 'require':event(check('📋','!'));break;
 case 'reserve':event(check('🪑'));break;
 case 'resign':case 'retire':event(slide('💼'));break;
 case 'resolve':case 'settle':case 'solve':event(check('❓'));break;
 case 'respond':if(/smile/.test(t))event(zoom('🙂'));break;
 case 'rest':case 'sit':
   if(/bird|raven|canary/.test(a)){
     const bird=/raven/.test(a)?'🐦‍⬛':/yellow/.test(a)?'🐤':'🐦';
     if(/yellow/.test(a))subject('🐤');
     if(/perch/.test(l))place(feather);
     event(card(({stamp,p,line})=>{line(-24,14,24,14,wood,5);stamp(bird,13-13*p,-15+16*p,27)}));
   }else if(v==='rest'&&/chin/.test(o)){
     object(card(({stamp,line})=>{stamp('👶',0,-4,42);line(-9,18,9,18,red,5)}));
     event(card(({stamp,p,bar})=>{bar(-26,14,52,6,wood);stamp('👶',0,-11+p*9,29)}));
   }else if(v==='rest')event(zoom('💤'));
   else if(/cat/.test(a)){
     if(/gr[ae]y/.test(a))subject(grayCat);
     event(/gr[ae]y/.test(a)?grayCat:lifting('🐈',false));
   }
   else if(/grass|ground/.test(l))event(lifting('🧘',false));
   if(/shade/.test(l))place('🌳');
   if(/bed/.test(l))place('🛏️');
   break;
 case 'return':
   if(/defaults/.test(o)){event(rotate('⚙️'));object(settings)}
   else if(/favour/.test(t))event(slide('🤝',-36));
   else if(o)event(slide(/pen/.test(o)?'🖊️':'📦',-36));
   break;
 case 'reverse':if(/car/.test(o))event(slide('🚗',-38));break;
 case 'ride':case 'take':{
   if(m==='ride')event(slide(/horse/.test(o)?'🏇':/bike|bicycle/.test(o)?'🚴':/train/.test(o)?'🚆':/bus/.test(o)?'🚌':'🚗'));
   if(m==='happen')event(/kingdom/.test(l)?zoom('📍'):timeLine);
   if(m==='carry'&&/cat|water|camera/.test(o))event(slide(/cat/.test(o)?'🐈':/water/.test(o)?'💧':'📷'));
   if(/exam/.test(a))subject('📝');
   if(m==='absorb'&&/oxygen/.test(o))event(meet('💨','🫁'));
   if(m==='receive'&&/words/.test(o))event(slide('💬',-35));
   break;
 }
 case 'rinse':case 'wash':
   if(/curtains/.test(o))object(curtains);
   if(m==='flow'){
     if(/wave/.test(a))subject('🌊');
     if(/rain/.test(a))event(card(({stamp,p,g})=>{
       stamp('💧',-18+36*p,1,22);g.globalAlpha*=1-p;stamp('👣',6,5,25);
     }));
   }
   else event(card(({stamp,dot,p,peak})=>{
      for(let i=-1;i<=1;i++)dot(i*10,(i===0?12:0)+30*p-23,3,sky,5);
      stamp('🫧',0,12,22+10*peak);
   }));break;
 case 'rise':
   if(/sun/.test(a))event(lifting('☀️'));
   else if(/smoke|plume/.test(a)){subject(ghost);event(ghost)}
   else if(/rocket/.test(a))event(lifting('🚀'));
   else if(/tide/.test(a))event(lifting('🌊'));
   else if(/bread/.test(a)||a==='it'&&/oven/.test(l)){subject('🍞');event(zoom('🍞'))}
   else event(standing);
   break;
 case 'roast':if(/chicken/.test(o))object('🍗');break;
 case 'roll':case 'rotate':
   if(/hoop/.test(o)){object('⭕');event(slide('⭕'))}
   else if(/dog/.test(a))event(rotate('🐕'));
   else if(/earth/.test(a))event(rotate('🌍'));
   else if(/paper/.test(o))event(rotate('📜'));
   break;
 case 'rub':case 'wipe':case 'scrub':case 'wax':event(cloth);
   if(/dust/.test(o))object(specks);
   if(/sink/.test(o))object(card(({bar,dot,line})=>{
      bar(-28,1,56,21,sky);dot(0,1,26,paper,9);dot(0,2,4,ink);
      line(13,-9,13,-22,ink,5);line(13,-22,0,-22,ink,5);line(0,-22,0,-14,ink,5);
   }));break;
 case 'run':case 'walk':case 'wander':
   if(s.rig)break;
   if(/three pigs/.test(a))subject(cluster('🐖',3));
   if(/rabbits/.test(a))subject(cluster('🐇',2));
   if(/dogs/.test(a))subject(cluster('🐕',2));
   if(/steps|stairs/.test(o))object(stairs);
   if(/track/.test(o))object(around);
   if(/hills?|steps|stairs/.test(o)&&/up|down/.test(s.particle))event(steps(s.particle==='down'?-1:1,/steps|stairs/.test(o)));
   else if(/around/.test(s.particle))event(around);
   else if(/back/.test(s.particle))event(slide('👣',-38));
   else if(/horse/.test(a)&&!l)event(slide('🐎'));
   else if(/gutter/.test(o))object(card(({bar,dot,p})=>{
     bar(-13,-27,26,45,ink);bar(-10,-27,20,45,sky);
     for(let i=-1;i<=1;i++)dot(7*i,-22+45*p-i*6,3,'#c9f2ff',5);
     bar(-13,15,38,10,sky);bar(-13,23,38,4,ink);
   }));
   else if(/home/.test(s.particle))event(meet('👣','🏠'));
   break;
 case 'rush':if(/home/.test(t))event(meet('💨','🏠'));break;
 case 'salute':event(zoom('🫡'));break;
 case 'salvage':if(/parts/.test(o))object('⚙️');break;
 case 'save':if(/cake/.test(o))object('🍰');if(/time/.test(o))event(check('⏱️'));break;
 case 'savor':if(/cake/.test(o)){object('🍰');event(zoom('😋'))}break;
 case 'say':if(/funny/.test(o))object('😆');break;
 case 'scatter':case 'sprinkle':event(spill(/seeds/.test(o)?wood:sky,false));break;
 case 'scold':event(zoom('😠','!'));break;
 case 'scorch':if(/iron/.test(a))subject('♨️');event(zoom('🔥'));break;
 case 'score':if(/goal/.test(o))event(meet('⚽','🥅'));break;
 case 'scrape':case 'scratch':event(slide(v==='scratch'?'✏️':'🪛'));break;
 case 'seal':case 'wrap':event(parcel);if(/cord/.test(o))object('🪢');break;
 case 'see':
   if(/spike/.test(o))object('📈');
   if(/cases/.test(o))object('📋');
   if(/gap/.test(o))object(card(({bar})=>{bar(-23,-25,46,33,wood);bar(-28,22,56,6,wood);bar(-16,10,32,10,gold)}));
   if(/notch/.test(o))object(card(({bar})=>{bar(-28,-10,56,20,wood);bar(-3,-10,6,11,paper)}));
   if(/red mark/.test(o))object(mark);
   if(/wooden post/.test(o))object(post);
   if(/signs/.test(o))object('🚸');
   if(/throne/.test(o))object(card(({stamp})=>{stamp('🪑',0,8,41);stamp('👑',0,-16,24)}));
   if(/types of birds/.test(o))object(card(({stamp})=>{stamp('🐦',-14,3,27);stamp('🐤',14,-2,27)}));
   break;
 case 'sell':
   if(/accessories.*bicycle/.test(o))object(zoom('🚲','⚙️'));
   if(/books in/.test(o))object(zoom('📚','🔤'));
   if(/kinds of bread/.test(o))object('🍞');
   if(/kinds of .*fruit/.test(o))object('🍎');
   if(/sorts of tea/.test(o))object('🍵');
   break;
 case 'send':
   if(/radiation/.test(o))event(slide('☀️'));
   else if(/letter|document|application|message|inquiry|card/.test(o))event(slide('✉️',36,-8,5));
   if(/\bcard\b/.test(o))object(cardArt);break;
 case 'separate':event(split(/apples/.test(o)?'🍎':'🔹'));break;
 case 'set':
   if(/sun/.test(a))event(lifting('☀️',false));
   if(/table/.test(s.particle))event(meet('🍴','🍽️'));
   if(/cup/.test(o))event(lifting('☕',false));break;
 case 'sew':case 'weave':event(card(({stamp,p,line})=>{
   for(let i=-2;i<=2;i++)line(i*8,-18,i*8,18,'#eab272',5);
   for(let i=0;i<4;i++)line(-20,i*9-15,-20+40*cap(p*4-i),i*9-15,sea);
   stamp('🪡',-19+38*p,13*p,23);
 }));break;
 case 'shake':if(/hands/.test(t))event(zoom('🤝'));break;
 case 'share':
   if(m==='share'){
     if(/bag of chips/.test(o))object(chips);
     event(split(/sandwich/.test(o)?'🥪':/wealth/.test(o)?'🪙':/troph|glory|triumph/.test(o)?'🏆':/toys/.test(o)?'🧸':'🟠'));
   }break;
 case 'sharpen':event(meet('✏️','🌀'));break;
 case 'shave':event(zoom('🪒'));break;
 case 'shed':event(slide('🐍'));if(/skin/.test(o))object('〰️');break;
 case 'shine':case 'sparkle':event(spark);break;
 case 'show':
   if(m==='guide')event(meet('👣','📍'));
   if(/statue/.test(o))object('🗿');
   else if(/regard/.test(o))object(/little/.test(o)?check('📋','×'):'📋');
   else if(/mankind.*tools/.test(o))object('🛠️');
   else if(/vein.*arm/.test(o))object(card(({line})=>{
      line(-24,14,23,-14,'#f7b77c',23);line(-21,13,22,-12,'#5368ad',4);
      line(-3,2,8,2,'#5368ad',3);line(8,2,18,-5,'#5368ad',3);
   }));
   else if(/wooden weapon/.test(o))object('🏹');
   else if(/caves/.test(o))object(card(({dot,bar})=>{dot(0,-1,27,'#91795e');dot(0,9,15,ink,23);bar(-27,19,54,11,leaf)}));
   else if(/grid.*streets/.test(o))object(roadGrid);
   else if(/(?:growth|increase|trend)/.test(o))object('📈');
   else if(/subordination/.test(o))object(groups);
   else if(/vacuum/.test(o))object(card(({bar,dot,p})=>{
     bar(-24,-20,48,40,sky);bar(-20,-16,40,32,paper);
     for(let j=0;j<6;j++)if(p<j/6)dot(-13+j*5,(j%2?7:-6)-p*9,2,ink);
   }));
   else if(/violence/.test(o))object('🚫');
   else if(/artists/.test(a)&&/work/.test(o))object('🖼️');
   else if(/belly/.test(o)&&/dog/.test(a)){object(glyph('🐕',0,0,42,pi));event(rotate('🐕'))}
   else if(/bias/.test(o))object(glyph('⚖️',0,0,45,.44));
   else if(/decay/.test(o))object(card(({line})=>{
     for(let i=-1;i<=1;i++)line(i*14,-17,i*14-8*i,22,wood,9);
     line(-20,-5,22,6,ink);line(4,0,-8,14,ink);
   }));
   else if(/distress/.test(o))object('😟');
   else if(/dance/.test(o))object('💃');
   else if(/variants.*word/.test(o))object('🔤');
   else if(/rib\b/.test(o))object('🦴');
   if(/projection/.test(a))subject('📈');
   if(/model/.test(a))subject('📐');
   break;
 case 'shrink':if(/water/.test(l))place('♨️');break;
 case 'shut':if(/book/.test(o))event(card(({bar,line,p})=>{
   bar(0,-17,20,34,sea);bar(-20+40*p,-17,20-40*p,34,sea);
   bar(-16+36*p,-14,16-32*p,28,paper);
   line(0,-16,0,16,ink,2);
 }));break;
 case 'sing':
   if(/yellow|canary/.test(a))subject('🐤');
   if(/class/.test(a))subject('👥');
   if(/solo|song/.test(o))object('🎵');
   if(/shower/.test(l))place('🚿');
   if(/cage/.test(l))place(card(({line,bar})=>{
    bar(-27,-18,54,5,wood);bar(-27,19,54,5,wood);
    for(let i=-3;i<=3;i++)line(i*8,-16,i*8,20,ink,2);
   }));
   break;
 case 'sink':event(lifting(/boat/.test(a)?'⛵':'📦',false));break;
 case 'skid':event(slide('🚗',35,16));break;
 case 'skim':if(/cream|milk/.test(t))event(card(({dot,bar,p})=>{
   bar(-23,2,46,12,'#77beda');dot(0,0,23,paper,5);dot(-17+35*p,-4-p*9,10,ink,3);dot(-17+35*p,-6-p*9,8,'#ffe9b4',3)
 }));break;
 case 'slap':case 'slam':case 'thrust':case 'toss':case 'sling':{
   if(/towel/.test(o)){
     const fling=v==='sling';
     event(card(({bar,p,peak})=>{
       const x=fling?p*34-16:0,y=fling?-peak*19:p*30-16;
       if(!fling)bar(-27,19,54,4,sea);
       bar(x-14,y-8,28,18,sky);bar(x-12,y+4,24,2,paper);
     }));break;
   }
   const image=/book/.test(o)?'📕':/keys/.test(o)?'🔑':/box/.test(o)?'📦':'✋';
   event(v==='slap'||v==='slam'?lifting(image,false):slide(image,33,0,v==='thrust'?0:13));break;
 }
 case 'sleep':
   if(/baby|dog|cat|pet/.test(a))event(zoom('💤','🌙'));
   if(/bosom/.test(l))place('🤱');
   if(/black cat/.test(a))subject('🐈‍⬛');
   break;
 case 'slice':if(/apple/.test(o))event(halfFruit());break;
 case 'speak':if(/clean water/.test(o))object(zoom('💧','✨'));break;
 case 'slide':event(slide('🟠',34,34));break;
 case 'smother':event(card(({stamp,bar,p})=>{stamp('🌱');bar(-24,18-p*36,48,40*p,wood)}));break;
 case 'sneeze':if(/twice/.test(t))event(card(({stamp,p})=>stamp('🤧',0,0,36,-.3*Math.sin(p*4*pi))));break;
 case 'soar':if(/bird/.test(a))event(slide('🐦',30,-32));break;
 case 'soften':event(card(({dot,bar,p})=>{bar(-16,-14+18*p,32,28-17*p,wood);dot(0,11,15+10*p,gold,2+7*p)}));break;
 case 'specialize':event(zoom('🏅'));break;
 case 'specify':event(point('📝'));break;
 case 'split':event(split(/group/.test(t)?'👥':'🔷',/three/.test(t)));break;
 case 'spread':case 'smear':
   event(card(({bar,dot,p,stamp})=>{
     const c=/chocolate|oil/.test(t)?'#815635':/butter/.test(t)?'#ffcc35':/blanket/.test(t)?sky:/straw/.test(t)?gold:paper;
     bar(-23,-5,46,20,/bread|cake/.test(t)?wood:/pond/.test(t)?sky:leaf);dot(-17+30*p,1,7+6*p,c,8);
     bar(-17,-7,6+p*38,14,c);
     if(!/oil slick/.test(a))stamp('✋',-20+39*p,-11,19,.45);
   }));
   if(/cream/.test(o))object('🥛');
   if(/blanket/.test(o))object(towel);
   if(/surface of the pond/.test(l))place('🌊');
   break;
 case 'stab':event(slide('✏️',16,23));break;
 case 'stack':event(card(({dot,p})=>{
   for(let j=0;j<3;j++){const y=j===2?-22+20*p:15-j*8;
     dot(0,y,23,sky,6);dot(0,y-2,21,paper,5)}
 }));break;
 case 'stagger':event(card(({stamp,p,wave})=>stamp('👣',p*30-15,wave*8,25,1.55+wave*.66)));break;
 case 'stand':
   if(/mound/.test(a))subject('🟤');
   if(/tree/.test(a)&&/naked|bare/.test(t))subject(card(({line})=>{
      line(0,27,0,-21,wood,8);
      for(const k of [-1,1]){line(0,7,23*k,-13,wood,6);line(14*k,-4,13*k,-18,wood,4)}
   }));
   if(/line|rows/.test(l))place(card(({dot})=>{
     const count=/three/.test(l)?3:1;
     for(let x=-1;x<=1;x++)for(let y=0;y<count;y++)dot(x*20,(y-(count-1)*.5)*15,6,ink);
   }));
   if(/tear/.test(l)){event(zoom('🥹'));place('💧')}
   else if(m==='line')event(card(({dot,p})=>{
     const n=/three/.test(t)?3:1;
     for(let k=0;k<n;k++)for(let i=-1;i<=1;i++)dot(i*18,(k-(n-1)/2)*14+6*(1-p)*(i?1:-1),6,[ink,red,sea][k]);
   }));
   else if(/toes|foot/.test(t))event(lifting('🦶'));
   else if(!s.cast.length||m==='stay')event(standing);
   if(/temple/.test(a))subject('🛕');
   if(/blue flag/.test(a))subject(card(({line,bar})=>{line(-17,-24,-17,26,ink);bar(-16,-24,37,25,'#336bd2')}));
   if(/prime location.*beach/.test(l))place('🏖️');
   if(/middle of|cent(re|er) of/.test(l))place(/room/.test(l)?'🛋️':/park/.test(l)?'🌳':'🌿');
   if(/front of the class/.test(l))place('👥');
   if(/wooden legs/.test(l))place(post);
   if(/pole|pillar/.test(a))subject(post);
   break;
 case 'start':
   if(/interest.*music/.test(a))subject('🎶');
   if(/school pickup/.test(a))subject('🚌');
   if(/走り出/.test(s.gloss))event(card(({line,stamp,p})=>{
     const ch=/\bbus$/i.test(s.refSubject||a)?'🚌':/\bcar$/i.test(s.refSubject||a)?'🚗':'👣';
     line(-32,17,31,17,ink,2);
     stamp(ch,19-38*p*p,0,27);
   }));
   if(/scheme/.test(o))object('📝');
   break;
 case 'starve':event(zoom('🍽️','❌'));break;
 case 'stay':if(/home/.test(s.particle))event(zoom('🏠'));break;
 case 'steer':if(/boat/.test(o))event(card(({stamp,p})=>stamp('⛵',-16+p*32,14-p*24,28,-.7*p)));break;
 case 'stick':case 'tack':if(/photo/.test(o))event(meet('📌','🖼️'));break;
 case 'stimulate':if(/interest/.test(o))object('💡');break;
 case 'sting':event(meet('🐝','✋'));break;
 case 'stir':case 'whisk':event(card(({dot,line,p})=>{
   dot(0,4,25,sky,13);dot(0,0,23,'#f3cd88',10);
   const dx=Math.cos(2*pi*p)*14;line(dx,Math.sin(2*pi*p)*5,9+dx,-23,wood,5);
 }));break;
 case 'stoop':event(card(({dot,line,p})=>{
   line(-11,20,-11,4,ink,4);line(-11,4,-11+17*p,-11+8*p,sea,6);dot(-11+p*22,-20+15*p,7,gold);
   line(18,20,18,-14,wood,5);line(18,-14,28,-14,wood,5);
 }));break;
 case 'stop':
   if(/signal/.test(l))place('🚦');
   if(/private information/.test(o))object(zoom('📄','🔒'));
   if(/bus|train|truck|van/.test(a))event(card(({stamp,p})=>{
     stamp(/bus/.test(a)?'🚌':/train/.test(a)?'🚆':'🚚',-19+19*cap(p*1.75),3,25);stamp('🛑',18,-10,18);
   }));break;
 case 'store':if(/disk/.test(l))event(check('💾'));break;
 case 'straighten':event(card(({stamp,p})=>{
   for(let i=1;i>=-1;i--)stamp('📄',8*i*(1-p),4*i,29,i*.5*(1-p));
 }));break;
 case 'strangle':event(meet('🌿','🌱'));break;
 case 'stray':event(slide('💬',26,-24));break;
 case 'stretch':event(card(({dot,line,p})=>{line(-7-17*p,0,7+17*p,0,sky,7);
   for(let k of [-1,1])dot((7+17*p)*k,0,6,sea)
 }));break;
 case 'strike':if(/thought/.test(a))event(zoom('💡','!'));break;
 case 'struggle':if(/plant/.test(a))event(card(({stamp,p,wave})=>stamp('🌱',0,9-8*p,24+10*p,wave*.35)));break;
 case 'stunt':if(/lack of water/.test(a))subject(zoom('💧','✕'));break;
 case 'study':
   if(/matter/.test(o))object('⚛️');
   if(/flower/.test(o))object('🌸');
   if(/abroad/.test(t))event(zoom('📖','✈️'));break;
 case 'stumble':event(card(({stamp,p,bar})=>{bar(2,10,18,12,wood);stamp('👣',-13+20*p,-7,26,1.3+p)}));break;
 case 'sublimate':event(card(({stamp,p,dot})=>{
   stamp('🧊',0,13,27-16*p);for(const i of [-1,0,1])dot(i*16*p,6-p*(i?20:28),3+4*p,sky);
 }));break;
 case 'submit':event(slide('📝',32,-4));if(/work/.test(o))object('📄');break;
 case 'suck':if(/juice/.test(o))event(zoom('🧃'));break;
 case 'supply':event(slide(/water/.test(o)?'💧':'📦'));break;
 case 'support':event(card(({stamp,line,p})=>{
  line(-21,15-8*p,21,15-8*p,sea,5);
  stamp('🙌',0,8-6*p,28);stamp('🔷',0,-5-10*p,24);
 }));break;
 case 'surge':event(zoom('📈'));break;
 case 'surprise':event(zoom('😮','!'));
   if(/swim/.test(a))subject('🏊');
   if(/village/.test(a))subject('🏘️');
   if(/absence/.test(a))subject('🚫');
   break;
 case 'survive':event(check('💪'));if(/winter/.test(o))object('❄️');break;
 case 'suspend':if(/lamp/.test(o))event(card(({stamp,p,line})=>{line(0,-25,0,12-20*p,ink);stamp('💡',0,15-20*p,28)}));break;
 case 'sustain':event(check('🎵'));break;
 case 'sway':event(card(({stamp,wave})=>stamp('💃',12*wave,0,34,wave*.3)));break;
 case 'swell':if(/bread/.test(a))event(zoom('🍞'));break;
 case 'swim':
   if(/duck|fish/.test(a))event(slide(/duck/.test(a)?'🦆':'🐟',-33,0,8));
   break;
 case 'swing':event(card(({bar,line,p})=>{
  let x=16*Math.cos(p*pi),y=x*x/42+11;
  for(let i of [-8,8])line(i,-22,x+i,y,ink,2);bar(x-12,y,24,5,wood);
 }));if(/swing/.test(l))place(swingSet);break;
 case 'switch':if(/seats/.test(t))event(exchange('🪑','🪑'));break;
 case 'synchronize':if(/steps/.test(o))object('👣');event(meet('👣','🎶'));break;
 case 'tame':event(meet('✋','🐴'));break;
 case 'tap':event(point('🪟'));break;
 case 'taper':event(card(({line,p})=>{for(const k of [-1,1])line(k*14,-20,k*(14-10*p),20,wood,6)}));subject(post);break;
 case 'taste':if(/cheese/.test(o)){object('🧀');event(zoom('😋'))}break;
 case 'teach':if(/mercy/.test(o))object('🤲');break;
 case 'tease':event(zoom('😜'));break;
 case 'tell':if(/kings/.test(t))event(zoom('💬','👑'));if(/why she is happy/.test(o))object('😊');break;
 case 'tempt':if(/bread/.test(a))subject('🍞');event(zoom('😋'));break;
 case 'thump':if(/drum/.test(o))event(meet('✋','🥁'));break;
 case 'tickle':event(card(({stamp,p,wave})=>{stamp('✋',10,4,30);stamp('🪶',-14+14*p,-9,25,wave*.55)}));break;
 case 'tie':event(zoom('🪢'));if(/blue ribbon/.test(o))object(card(({line})=>{
   for(const k of [-1,1]){line(0,0,20*k,-14,ink,7);line(k*20,-14,k*21,0,ink,7);line(k*21,0,0,0,ink,7);line(0,0,13*k,21,ink,7)}
 }));break;
 case 'tighten':event(rotate('🔧'));break;
 case 'tilt':if(/head/.test(o)){object('🙂');event(card(({stamp,p})=>stamp('🙂',0,0,37,.55*p)))}break;
 case 'touch':if(/glass/.test(o))object('🥛');if(/soul|heart/.test(o))event(zoom('❤️'));else event(point(/glass/.test(o)?'🥛':/toy/.test(o)?'🧸':'🟡'));break;
 case 'trade':if(/seat/.test(o))event(exchange('💺','💺'));break;
 case 'transfer':if(/train/.test(t))event(exchange('🚆','🚆'));break;
 case 'transform':if(/room/.test(o))object('🛋️');break;
 case 'translate':event(exchange('あ','A'));break;
 case 'transplant':if(/seedling|plant/.test(o))event(meet('🌱','🪴'));break;
 case 'transpose':event(slide('🎶',26,/lower/.test(t)?27:-27));break;
 case 'travel':if(/train/.test(t))event(slide('🚆'));else if(/bicycle/.test(t))event(slide('🚴'));else if(/whale/.test(a))event(slide('🐋',-35,4,6));break;
 case 'treat':event(zoom(/fair/.test(t)?'⚖️':'🤝'));break;
 case 'treble':case 'triple':event(split('🔷',true));if(/orders/.test(a))subject('🛒');break;
 case 'trust':event(zoom('🤝'));break;
 case 'try':case 'tackle':event(check('🎯','↻'));if(/song/.test(o))object('🎶');break;
 case 'tuck':event(meet('📝','📖'));if(/note/.test(o))object('📝');break;
 case 'tumble':if(/book/.test(a))event(lifting('📚',false));break;
 case 'turn':
   if(m==='recolor'){
      const end=/brown/.test(t)?[176,91,39]:[252,194,20],start=/sky/.test(a)?[91,182,224]:[91,158,67];
      const shape=card(({g,dot,line,p})=>{
       const tone='rgb('+start.map((c,i)=>Math.round((1-p)*c+p*end[i])).join(',')+')';
       if(/sky/.test(a)){dot(0,0,25,tone);dot(0,5+9*p,10,paper);line(-23,16,23,16,sea)}
       else{g.rotate(-.75);dot(0,0,24,tone,14);line(-28,0,19,0,wood,2);for(let i=-1;i<=1;i++)line(-4,i*1,7,i*10,wood,1.5)}
      });
      subject(shape);event(shape);
   }else if(/left|right/.test(s.particle))event(zoom(s.particle==='left'?'↰':'↱'));
   else if(/head/.test(o))object('🙂');
   else if(/axis/.test(l))place('↕');
   else if(/radio/.test(o)&&m==='dark')event(card(({stamp,p})=>stamp(p>.55?'🔇':'🔊',0,0,29+8*p)));
   else if(/fan/.test(a)){subject(fan);event(fan)}
   break;
 case 'tweak':event(settings);break;
 case 'twist':if(/wire/.test(o)){
   const wire=card(({g,p})=>{
     g.strokeStyle=ink;g.lineWidth=5;g.beginPath();g.moveTo(-24,0);
     g.bezierCurveTo(-12,-46*p,12,46*p,24,0);g.stroke();
   });object(wire);event(wire);
 }break;
 case 'understand':event(zoom('💡','✓'));break;
 case 'unlock':event(card(({stamp,p})=>stamp(p>.42?'🔓':'🔒',0,0,30+5*p)));break;
 case 'upload':event(slide('📸',0,-36));break;
 case 'use':{
   // Make the chosen tool do its work, including non-hand tools.
   if(/computer|device|accounting/.test(t))event(point('💻'));
   else if(/fuel/.test(o))event(zoom('⛽','💧'));
   else if(/gas.*electricity/.test(o))event(meet('⛽','⚡'));
   else if(/battery/.test(o))event(zoom('🔋','⚡'));
   else if(/\bcoal\b/.test(o))event(zoom('⚫','⚡'));
   else if(/bleach/.test(o))event(zoom('🧴','✨'));
   else if(/vegetables/.test(o))event(meet('🥕','🥗'));
   else if(/material/.test(o))event(meet('🧵','🪡'));
   else if(/cups/.test(o))event(hands('🥤'));
   else if(/roller/.test(o)){object(roller);event(roller)}
   else if(/pump/.test(o)){object(pump);event(pump)}
   else if(/tongue/.test(o))event(meet('👅','🐜'));
   else if(/axe|plough/.test(o))event(slide(/axe/.test(o)?'🪓':'🚜',17,21));
   else if(/paint|colou?r|charcoal|art/.test(t))event(slide('🖌️',22,12));
   else if(/dictionary|library/.test(o))event(point('📖'));
   else if(/roads?|routes?|trucks?/.test(o))event(slide(/bus/.test(a)?'🚌':/truck/.test(o)?'🚚':'🚗'));
   else if(/voice/.test(o))event(zoom('🗣️'));
   else if(/pictures|praise/.test(o))event(zoom('💬'));
   else if(/room/.test(o))event(meet('👤','🚪'));
   else event(hands('⚙️'));
   if(/throwaway cups/.test(o))object('🥤');
   if(/settings/.test(o))object('🏞️');
   if(/material/.test(o))object('🧵');
   if(/vegetables/.test(o))object('🥕');
   break;
 }
 case 'vanish':event(card(({stamp,p})=>stamp(/cloud/.test(a)?'☁️':'🔹',0,0,40-38*p)));break;
 case 'ventilate':event(slide('💨'));break;
 case 'vex':event(zoom('😣'));break;
 case 'vote':event(check('🗳️',/against/.test(t)?'✕':'✓'));break;
 case 'wait':
   if(/vessels/.test(a))subject(cluster('🚢',2));
   if(/port$/.test(l))place('⚓');break;
 case 'warm':if(/sun/.test(a)){subject('☀️');event(heat)}break;
 case 'want':if(/representation of .*members/.test(o))object(meet('👥','💬'));break;
 case 'warn':event(zoom('⚠️'));if(/sign/.test(a))subject('🚸');break;
 case 'warp':event(card(({g,p})=>{g.beginPath();g.moveTo(-22,7);g.quadraticCurveTo(0,7-30*p,22,7);g.lineWidth=9;g.strokeStyle=wood;g.stroke()}));break;
 case 'waste':if(/food/.test(o))event(meet('🍽️','🗑️'));break;
 case 'watch':if(/approach.*boat|boat.*approach/.test(o))object('⛵');
   if(/screen/.test(o))object('📺');
   if(/videos/.test(o))object('🎬');break;
 case 'weaken':if(/soil/.test(o))object('🟤');event(zoom('📉'));break;
 case 'wear':
   if(/sock/.test(o))event(lifting('🧦',false));
   if(/gown|jacket|vest|uniform|cape|mantle/.test(o)){
     object(clothing(o,false));event(clothing(o,true));break;
   }
   if(/veil/.test(o))event(zoom('👰'));
   if(/dress|shirt|costume/.test(o)){
     event(zoom(/dress/.test(o)?'👗':/costume/.test(o)?'🎭':'👕','↓'));
   }
   if(/brown hat/.test(o)){
     event(card(({bar,dot,p})=>{
       dot(0,9,15,'#e59246');bar(-21,-19+18*p,42,5,wood);bar(-14,-29+18*p,28,11,wood);
     }));
     object(card(({bar,dot})=>{dot(0,9,27,wood,7);bar(-16,-13,32,21,wood);bar(-16,2,32,5,ink)}));
   }break;
 case 'win':event(lifting('🏆'));if(/final game/.test(o))object('🏟️');break;
 case 'withdraw':if(/money/.test(o))event(slide('💴',-36));break;
 case 'work':{
   if(/camera|machine|brake/.test(a))event(rotate('⚙️'));
   else if(/plan/.test(a))event(check('📋'));
   else if(/doctor|hospital|medical/.test(t)){event(zoom('🩺'));if(/medical/.test(l))place('🏥')}
   else if(/with|together/.test(t))event(zoom('🤝'));
   else if(/teach|school|education|student|class/.test(t)){
     event(board);if(/education/.test(l))place('🏫');
   }else if(/lawyer|law firm/.test(t)){event(zoom('⚖️'));if(/lawyer/.test(o))object('⚖️')}
   else if(/scien/.test(t)){event(zoom('🔬'));if(/scientist/.test(o))object('🔬')}
   else if(/garden/.test(t))event(zoom('🌱'));
   else if(/factory/.test(t))event(rotate('⚙️'));
   else if(/athlete/.test(a))event(zoom('💪'));
   else if(/finance|sales/.test(t))event(zoom('📈'));
   else event(card(({stamp,p})=>{
      stamp('💼',0,8,33);stamp('⚙️',11,-11,23,pi*p);
   }));break;
 }
 case 'worry':event(zoom('😟'));if(/trifle/.test(o))object('🔹');if(/phone/.test(a))subject('📱');break;
 case 'wrench':if(/drawer/.test(o))event(drawer);break;
 case 'wring':event(card(({g,bar,p,dot})=>{
    g.save();g.rotate(.7-.95*p);
    bar(-24,-10+4*p,48,20-8*p,sky);g.restore();
    for(const k of [-1,1])dot(k*6,6+17*p,3,sea,4);
   }));break;
 case 'write':if(/blackboard|chalk|on the board/.test(t))event(board);
   if(/lunch order/.test(o))object('📝');break;
 case 'yawn':event(zoom('🥱'));break;
 case 'yield':if(/trees/.test(a)){subject('🌳');event(lifting('🍎',false))}break;
 case 'zip':event(card(({bar,line,p})=>{
    for(let i=0;i<9;i++){
      let y=19-5*i;
      for(let k of [-1,1])line(k*(4+Math.max(0,i-p*8)),y,k*(7+Math.max(0,i-p*8)),y,ink,3);
    }
    bar(-6,14-34*p,12,10,gold);bar(-2,21-34*p,4,7,wood);
   }));break;
 case 'zoom':event(card(({stamp,p})=>{stamp('🖼️',0,0,15+31*p);stamp('🔍',13,12,22)}));break;
 }
}
const swingSet=card(({line,bar})=>{
 line(-24,-24,-24,22,wood);line(24,-24,24,22,wood);line(-26,-24,26,-24,wood);
 for(const x of [-12,12])line(x,-24,x,8,ink,2);bar(-15,8,30,7,red);
});
const fan=card(({g,p,dot})=>{
 g.rotate(3*pi*p);for(let i=0;i<3;i++){dot(15,0,12,sky,7);g.rotate(2*pi/3)}dot(0,0,6,ink);
});
const roller=card(({bar,line,p})=>{
 bar(-17,-20,34,28*p,sky);line(0,4+17*p,0,13+17*p,wood,6);
 line(0,5+17*p,20,5+17*p,ink,2);line(20,5+17*p,20,-15+28*p,ink,2);
 bar(-17,-21+28*p,37,11,sea);
});
const pump=card(({bar,line,p})=>{
 bar(-7,-1,14,21,sky);line(-12,20,12,20,ink);line(0,-1,0,-22+18*p,ink);
 line(-12,-22+18*p,12,-22+18*p,ink,5);
});
const drawer=card(({bar,p})=>{
 bar(-24,-20,48,40,wood);bar(-20,-16,40,19,ink);
 bar(-20,-16+16*p,40,19,'#e0a469');bar(-6,-9+p*16,12,5,wood);
});

const grayCat=card(({dot,line,p})=>{
 const fur='#86878b';
 line(8,8+5*p,25,-9,fur,5);dot(0,9+5*p,13,fur,11);
 dot(-5,-6+5*p,15,fur,13);
 for(let k of [-1,1]){
   line(k*9-5,-12+p*5,k*11-5,-20+p*5,fur,7);
   dot(k*5-5,-7+5*p,2.4,ink);
   line(k*8,10+5*p,k*8,21,fur,6);
 }
 dot(-5,-2+5*p,2,paper);
});
