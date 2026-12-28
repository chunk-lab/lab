import {locationPin} from './links.js';
// The launch, flight and contact times are shared by the pose, shadow,
// moving scenery and water. Use the same clock for a held playback frame.
const clamp=x=>Math.max(0,Math.min(1,x));
function ease(a,b,x){const p=clamp((x-a)/(b-a));return p*p*(3-2*p)}
export function clock(move,time){
 const n=move==='skip'?3:move==='hop'||move==='dance'?2:1;
 const step=Math.min(n-1,Math.floor(clamp(time)*n));
 const t=clamp(time*n-step),a=.253,b=.737,u=clamp((t-a)/(b-a));
 const flight=4*u*(1-u),load=ease(0,.155,t)*(1-ease(.155,a,t)),land=ease(b,.834,t)*(1-ease(.834,1,t));
 const reach=ease(.14,.41,t)*(1-ease(.53,.814,t));
 return {n,step,t,u,flight,load,land,reach,advance:(step+u)/n};
}

// Forward kinematics for the arms. A wrist target crossing the shoulder
// used to flip the elbow. In the side view forearms may only flex forward.
// Use the rig's own segment lengths and two-joint leg solver.
export function jumpPose(pose,move,time,{L,H,m,k,w,sole}){
 const {step,t,flight,load,land,reach}=clock(move,time);
 const skip=move==='skip',leap=move==='leap',one=skip||move==='hop',dance=move==='dance';
 const lift=(leap?99:one?40:dance?42:74)*flight,wind=load*.9+land*.72;
 const bend=wind*(one?24:39);
 const roll=ease(.19,.257,t)*(1-ease(.74,.808,t));
 const lean=.025+wind*.38+reach*(leap?.125:.035);
 pose.hip=[-bend*.62,-124+bend-6*roll-lift];
 pose.lean=lean;pose.head=.02+wind*.18-.15*flight;
 pose.gaze=.07+land*.27-.3*flight;
 const local=(x,y)=>m(pose.hip,k([x,y],lean));
 pose.neck=local(0,-L.spine-L.neck);
 pose.legs=pose.legs.map((_,i)=>{
   const side=i?-1:1,lead=one&&step%2?-side:side;
   const spread=leap?83:one?44:39;
   const angle=.34*roll+flight*(lead===1?-.5:.38);
   const x=side*16+8*roll+lead*spread*flight;
   const y=-sole(angle)-lift-flight*(leap?49:one?29:lead===1?22:13);
   const root=m(pose.hip,[side*5,0]);
   return {p:H(root,[x,y],L.thigh,L.shin,-1),a:angle};
 });
 pose.arms=pose.arms.map((_,i)=>{
   const side=i?-1:1;
   const shoulder=local(side*16,-L.spine);
   const back=i?-.37:.15;
   const high=i?(leap?-1.65:-1.27):(leap?1.72:1.96);
   const upper=back+(high-back)*reach-(i?.98:1.42)*load+(i?.38:.61)*land;
   const flex=(i?.35:.17)+.09*wind+(leap?.03:.17)*flight;
   const elbow=m(shoulder,w(upper,L.upper)),wrist=m(elbow,w(upper+flex,L.fore));
   return {p:[shoulder,elbow,wrist],rot:Math.PI/2-upper-flex,kind:reach>.35?'open':'loose'};
 });
 return pose;
}

// Keep the actual jumper and destination in the same space. The timeline,
// grammatical markers, speaker, word sequence and edit handles belong to paint.
export function jumpAction(g,s,scene){
 const {rig,paintPerson,w,top,area,floor,tall,phase,visible,mark,pill,icon,disk,line,box,placeInTime,atTime,focus}=scene;
 const v=s.word;
 const who=s.subj==='?'&&s.tokens.some(t=>/^who$/i.test(t.en));
 if(!/^(jump|hop|leap|skip)$/.test(v)||s.type.icon!=='jump'||s.state||s.passive||
    !visible('verb')||!visible(who?'wh':'subj')||s.form==='exist'||!s.subj||s.subj==='?'&&!who)return false;
 const animal=(/\b(cat|kitten|frog|dolphin|bird)s?\b/i.exec(s.subj)||[])[1]?.toLowerCase();
 if(!s.cast.length&&!animal&&!who||s.iobj||s.obj&&!(animal&&/\btable\b/.test(s.obj)))return false;
 const place=(s.obj?visible('obj')&&s.obj:visible('place')&&s.place)||'';
 const pool=/pool|pond|water|sea|river/i.test(place),garden=/garden|park|field/i.test(place);
 const t=s.neg?0:phase,{u,advance,flight,land}=rig.sample?rig.sample(v,t).air:clock(v,t);
 const center=w*atTime(.37,.5,.63),shadow=(x,y,r)=>{
   disk(x,y+1,r*(1-.34*flight),flight>.3?'#74421922':'#64380f35',r*.123);
 };
 function splash(x,y,d,at){
   const p=clamp((t-at)/.28),lift=4*p*(1-p);
   if(p<=0||p>=1)return;
   disk(x,y,d*(.5+p),'#e6fffb',d*(.12+.11*p));
   disk(x,y,d*(.36+p),'#6cc6dc',d*(.09+.08*p));
   for(let j=0;j<12;j++){
     const sign=j%2?1:-1,drift=sign*(.24+p*(.23+j*.068));
     const yy=y-lift*d*(.33+.15*(j*5%7));
     disk(x+drift*d,yy,d*(.022+.009*(j%4)),j%3?'#33a9d1':'#ffffff',d*.058);
   }
 }
 const tag=()=>{
   if(tall){
     const cx=place?.244:.5;
     const subject=who?'Who':/^we$/i.test(s.subj)?'We · 自分も':/^they$/i.test(s.subj)?'They · 自分以外':s.subj;
     pill(subject,w*cx,floor+8,'#245698',w*(place?.46:.78),focus==='subj');
     mark(who?'wh':'subj',w*cx,floor+8,w*.22,12);
     if(place)pill(place,w*.744,floor+8,'#077b74',w*.47,focus==='place'||focus==='obj');
   }
   mark('verb',w*.24,top*.5,w*.215,14);
   if(place)mark(s.obj?'obj':'place',w*.747,tall?floor+8:floor-area*.1,w*.225,13);
 };
 if(animal){
   const bird=animal==='bird',fish=animal==='dolphin',cat=animal==='cat'||animal==='kitten';
   const bed=/\bbed\b/i.test(place),table=/table/i.test(place),carton=/box/i.test(place);
   if(place&&!pool&&!bed&&!table&&!carton&&!bird&&!garden)return false;
   const d=Math.min(w*.362,area*(table||bed?.388:.44)),size=bird?d*.76:d;
   const ground=floor-area*.086,water=floor-area*.24,bar=ground-.54*d;
   const start=w*.216,end=w*.733;
   const x=place?start+(end-start)*advance:center;
   const surface=pool?water:ground;
   const base=surface-(table?(1-u):bed?u:0)*(ground-bar);
   const drop=pool?size*(fish?.45:.416)*(ease(.66,.85,t)-.27*ease(.85,1,t)):carton?-.087*size*u:cat?-.04*size:0;
   const y=base-size*(bird?.316:fish?.193:.4)+drop-(bird?.18:table||bed?.266:.385)*area*flight+
     (fish?size*(1-ease(.15,.32,t))*.345:0);
   if(pool){
     box(0,water,w,floor-water,'#79cadd',0);
     for(let j=0;j<5;j++)disk((j+.57)*w/5,water+area*(.073+.062*(j%2)),w*.049,'#9ee5ea',2);
     if(!fish){disk(start,water,d*.51,'#418868',d*.105);disk(start,water-3,d*.51,'#7ebb66',d*.1)}
   }else{
     box(0,ground,w,floor-ground,bird?'#bedf8e':'#f3dab0',0);
     if(bird){
       line([[0,ground],[w,ground]],'#d39e58',Math.max(5,area*.074));
       for(let j=0;j<5;j++)disk((j+.23)*w/5,ground-6,d*.045,'#9bc47a',d*.08);
     }
     if(table){
       for(let side of [-1,1])box(start+side*d*.415-d*.04,bar,d*.08,ground-bar,'#ad6237',1);
       box(start-d*.55,bar,d*1.1,d*.093,'#c57b42',3);
     }
     if(bed){
       box(end-d*.62,bar,d*1.24,ground-bar-.054*d,'#68aebf',3);
       box(end-d*.63,bar,d*1.25,d*.108,'#fffbee',4);
       box(end-d*.63,ground-.144*d,d*1.26,.094*d,'#955338',2);
       for(let side of [-1,1])box(end+side*d*.585-d*.042,bar-d*(side>0?.23:.046),.084*d,ground-bar+d*(side>0?.23:.046),'#b6744d',3);
       disk(end+d*.36,bar-d*.038,d*.174,'#ffe185',d*.06);
     }
     if(carton){
       box(end-d*.573,bar,d*1.146,.54*d,'#9e5827',2);
       line([[end-d*.55,bar],[end-d*.637,bar+d*.127]],'#e9a34d',.091*d);
       line([[end+d*.55,bar],[end+d*.647,bar+d*.138]],'#e9a34d',.091*d);
     }
     shadow(x,base,d*.34);
   }
   const image=bird?'🐦':fish?'🐬':cat?'🐈':'🐸';
   g.save();
   if(pool||carton){g.beginPath();g.rect(0,top,w,(pool?water+2:ground)-top);g.clip()}
   g.translate(x,y);g.rotate(flight*(u-.5)*(fish?2.7:1.22));
   if(cat&&!s.neg)g.translate(0,Math.sin(Math.PI*ease(.07,.89,t))*size*.13);
   icon(image,0,0,size);
   g.restore();
   if(pool){
     splash(x,water,d*.68,.697);
     if(fish)splash(start,water,d*.41,.17);
   }
   if(carton){
     box(end-d*.573,ground-.452*d,1.146*d,.452*d,'#e29843',2);
     box(end-.07*d,ground-.452*d,.14*d,.19*d,'#ffda96',1);
   }
   mark('subj',x,y,d*.43,d*.42);mark('verb',x,y+d*.32,d*.4,d*.17);
   if(place)mark(s.obj?'obj':'place',table?start:end,bar+.25*d,d*.51,d*.24);
   placeInTime(x);tag();return true;
 }
 const count=who?1:s.cast.length,pair=count>1,skip=v==='skip',leap=v==='leap';
 const crossing=skip||leap||/^(over|across|along|toward|to|into|onto|off|from)$/.test(s.preposition)&&!!place;
 const across=crossing&&!pool,step=242;
 const height=leap?470:skip?415:448;
 const scale=Math.min(w/(step*count+(across?pair?172:232:pool?148:84)),area/(pool?638:height));
 const half=((count-1)*step*.5+128)*scale;
 const cx=pool?w*(.417+.166*u):across?half+(w-2*half)*advance:
   Math.max(half,Math.min(w-half,center));
 const base=pool?top+area*.719:floor-Math.max(3,area*.043);
 const level=base+area*.106;
 const ready=pool?ease(.578,.832,t):0;
 const submerge=pool?(level-base)*ready+scale*(211*ease(.633,.833,t)-57*ease(.833,1,t)):0;
 if(pool){
   box(0,base-7,w,14,'#87d1dc',0);
   for(let j=0;j<w;j+=25)box(j,base-5,23,8,'#438eb7',1);
   box(0,base+6,w,floor-base-6,'#7ad6ef',0);
   if(tall&&/pool/i.test(place)){
     const a=Math.min(w*.07,area*.084),x=w*.857,y=base+area*.034;
     for(let k=0;k<2;k++){
       const dx=x+k*a;
       g.beginPath();g.moveTo(dx+a*.33,base);g.lineTo(dx+a*.33,base-a*1.04);
       g.bezierCurveTo(dx+a*.33,base-a*1.69,dx,base-a*1.69,dx,base-a*.99);
       g.lineTo(dx,y+a*.44);g.lineWidth=Math.max(2,a*.139);g.strokeStyle='#265e88';g.stroke();
     }
     for(let i=0;i<3;i++)line([[x,y-.82*a+i*.54*a],[x+a,y-.82*a+i*.54*a]],'#32769b',a*.118);
   }
   for(let j=0;j<10;j++){
     const y=base+area*(.063+.039*(j%3));line([[j*w*.1,y],[j*w*.1+w*.06,y]],'#d9fafb',1.76);
   }
 }else if(garden){
   for(let i of [0,1,2,7,8,9])icon('🌼',w*(i+.47)/10,base-22*scale-(i%2)*14*scale,43*scale);
 }else if(!place||leap){
   line([[Math.max(0,cx-(116+117*(count-1))*scale),base],[Math.min(w,cx+(116+117*(count-1))*scale),base]],'#946c432a',2);
 }else if(/^(here|there)$/i.test(place)){
   const near=place.toLowerCase()==='here',x=near?cx:w*.852;
   const r=Math.min(w*.058,scale*(near?27:19));
   disk(x,base+2,2.34*r,'#62af8050',r*.53);
   if(!near)line([[cx,base],[x,base]],'#568d69',2,[2,5]);
   locationPin(g,near?cx+scale*75:x,base,r);
 }else if(place)icon(s.art?.place||scene.art(s.place,s.location),w*.88,base-41*scale,88*scale);
 if(place)mark('place',w*.806,pool?level:base,w*.18,area*.105);
 placeInTime(cx);
 for(let i=0;i<count;i++){
   const member=s.cast[i],x=cx+(i-(count-1)*.5)*step*scale;
   const y=base+submerge;
   const pose=rig.motion(s.type,t,s.expression);
   if(!pool||t<.592)shadow(x,base,61*scale);
   g.save();
   if(pool){g.beginPath();g.rect(0,top,w,level-top);g.clip()}
   g.translate(x,y);g.scale(scale,scale);
   if(who){
     // A question leaves the actor unknown. Keep the same joint positions
     // as the named characters, without giving the answer away.
     const dark='#315b88',blue='#5185b9',light='#72a8d3';
     pose.legs.forEach(({p,a},j)=>{
       line(p,j?blue:dark,30);
       g.save();g.translate(...p[2]);g.rotate(a);
       box(-15,-2,48,18,j?blue:dark,6);g.restore();
     });
     line(pose.arms[0].p,blue,22);
     line([pose.hip,pose.neck],blue,56);
     line(pose.arms[1].p,light,22);
     for(const arm of pose.arms)disk(...arm.p[2],13,light);
     const [hx,hy]=pose.neck;
     disk(hx,hy-43,55,blue,53);
     g.save();g.translate(hx,hy-43);
     g.beginPath();g.moveTo(-17,-13);g.bezierCurveTo(-18,-38,22,-36,17,-14);
     g.bezierCurveTo(16,-5,0,-4,0,9);g.strokeStyle='#fff';g.lineWidth=11;g.stroke();
     disk(0,26,6,'#fff');g.restore();
   }else for(const layer of ['back','front'])paintPerson(g,member,pose,layer,s.wardrobe?.subj[i]);
   g.restore();
   if(pool&&ready){
     disk(x,level,74*scale,'#4ab8da',6*scale);
     disk(x,level,53*scale,'#beeef4',3*scale);
     if(t>.85){
       for(let j of [1,-1])for(let k=0;k<2;k++){
         const dx=(63+k*22)*scale+5*t;
         disk(x+j*dx,level+8*k*scale,(16+3*k)*scale,'#eeffff',3*scale);
       }
     }
     splash(x,level,136*scale,.691);
   }
   if(!pool){
     // A jump must still read after playback ends or motion is disabled.
     // Leave a short fading trail at the side, clear of faces and hands.
     if(!across&&!pair&&t>.67&&tall){
       const dir=cx>w*.5?-1:1;
       const rise=clamp((t-.67)/.27);
       for(let j=0;j<5;j++){
         const bx=x+dir*(103+14*Math.sin(j*.63))*scale,by=base-(30+j*23)*scale;
         disk(bx,by,(3+j*.52)*scale*rise,'#d39436b0');
       }
       const ex=x+dir*102*scale,ey=base-146*scale;
       line([[ex-10*scale,ey+15*scale],[ex,ey],[ex+10*scale,ey+15*scale]],'#da9838',5*scale*rise);
     }
     if(flight>.18){
       for(let j of [-1,1]){
         const tx=x+j*69*scale,from=base-30*flight*scale;
         line([[tx,from],[tx+j*9*scale,from-29*flight*scale]],'#e6a943',3*scale);
       }
     }
     if(land>.03)for(let j of [-1,1])disk(x+j*(55+54*land)*scale,base-17*land*scale,7*scale,'#d69945',5*scale);
   }
   const neck=Math.min(pool?level:base,y+pose.neck[1]*scale);
   mark(who?'wh':'subj',x,neck-44*scale,70*scale,69*scale);
   mark('verb',x,Math.min(base,y-119*scale),71*scale,56*scale);
 }
 tag();return true;
}
