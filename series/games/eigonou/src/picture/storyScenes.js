import {objectSetting} from './qualified.js';
import {paintPerson} from './identity.js';
// Portrait composition. Keep the compact semantic diagram when editing on a
// very short screen. Each object retains its own hit area on the main stage.
import {rig} from './rig.js';
import {art} from './property.js';
import {pens} from './paper.js';
import {quantity} from './context.js';
const tau=Math.PI*2;
const cap=n=>Math.max(0,Math.min(n,1));
const green='#1e8178',ink='#263d59',sky='#8ad5ec',yellow='#ffc052',paper='#fffdef';
const moods={smile:'happy',laugh:'happy',grin:'happy',cry:'sad',weep:'sad',worry:'afraid',celebrate:'excited',regret:'sad'};
function kindOf(s){
 const {word:v,obj:o,subj}=s;
 if(v==='swim'||v==='splash'&&/pool|water/.test(s.place))return 'swim';
 if(v==='sleep'&&(!s.place||/in a tent/.test(s.place)))return 'sleep';
 if(v==='share'&&/sandwich/.test(o)&&s.cast.length===2)return 'share';
 if(v==='sing')return 'sing';
 if(moods[v]&&!o)return 'mood';
 if(!o||o==='?')return '';
 if(v==='visit'&&!s.actors[1]?.p)return 'visit';
 if((v==='see'||v==='watch'||v==='spot'||v==='notice')&&!s.actors[1]?.p&&
    !/\b(method|point|idea|reason|meaning|problem|way|case|increase|spike|change|improvement)\b/i.test(o))return 'observe';
 if(/^(buy|sell|purchase)$/.test(v)&&!s.actors[1]?.p)return 'market';
 if(v==='wash'||v==='wipe'||v==='scrub')return 'wash';
 if(v==='show'&&s.iobj&&s.receivers.length)return 'present';
 if(v==='send'&&/\b(card|email|letter|document|message|invitation|application|inquiry|package|parcel)\b/i.test(o))return 'send';
 if(v==='tell'&&s.receivers.length&&s.iobj)return 'talk';
 if(/^(study|learn)$/.test(v)&&!s.actors[1]?.p)return 'study';
 if(/^(want|wish|imagine|dream)$/.test(v)&&!s.actors[1]?.p)return 'dream';
 if(v==='listen'&&/teacher|friend|parent|mother|father/i.test(o))return 'listen';
 return '';
}
export function storyScene(g,s,{w,area,top,tall,floor,phase,visible,atTime,mark,icon,pill,disk,placeInTime,focus,members}){
 if(!tall||s.state||s.passive||s.neg||s.layout||s.emerge||!s.cast.length||s.art?.subj||
   !visible('subj')||!visible('verb')||!visible('obj')||!visible('iobj')||s.form==='exist')return false;
 const k=kindOf(s);if(!k||s.wardrobe?.objectPeople.length&&k!=='listen')return false;
 const v=s.word,o=s.obj.toLowerCase(),p=phase,peak=Math.sin(Math.PI*p),pulse=Math.sin(tau*p);
 const target=s.art?.obj||art(o,s.actors[1]);
 if(!['swim','mood','sing','listen','sleep','share'].includes(k)&&!target)return false;
 const {rect:r,oval:e,line:l,poly:f,path:a}=pens(g);
 const mid=top+area*.5,large=k==='mood'||k==='sing',pair=s.cast.length>1;
 const scale=Math.min(w/(pair?large?544:624:large?360:452),area/(large?425:390));
 const y=mid+scale*147;
 const move=k==='visit'?(p-.7)*.17:0;
 const team=pair?(large?217:152)*scale:0;
 const x=Math.max(team*.5+(large?146:117)*scale,w*((large?atTime(.32,.45,.52):atTime(.249,.31,.398))+move));
 const right=x+team*.5,b=w*(large?.846:.766);
 const size=Math.min(w*.34,area*.54),ry=mid+size*.06;
 const at=(x,y,u,fn)=>{g.save();g.translate(x,y);g.scale(u,u);fn();g.restore()};
 const ground=y+2;
 function showObject(cx,cy,d){
   const n=quantity(o)||(/^(some|many|several) |^(?:birds|apples|bubbles|mountains|signs|stars|flowers|students)$/.test(o)?3:1);
   mark('obj',cx,cy,d*.51,d*.53);
   if(!s.attached?.post&&objectSetting(g,o,cx,cy,d,icon,p))return;
   if(n>=2&&n<=4&&!s.nominal?.obj){
     for(let j=0;j<n;j++)icon(target,cx+d*(j===2&&n===3?0:j%2?.245:-.245),cy+d*(n===2?0:j>1?.229:-.229),d*.495);
   }else icon(target,cx,cy,target==='flower'?d*.63:d);
 }
 if(k==='sleep'){
   const tent=s.place&&visible('place'),cx=w*atTime(.45,.5,.55);
   const u=Math.min(w/400,area/364),bed=mid+u*104;
   r(0,top,w,area,'#263f6c');
   for(let j=0;j<19;j++)e(w*(.053+j*.31% .92),top+area*(.061+.067*(j%6)),1.4+Math.sin(j+p*tau)*.7,1.8,paper);
   e(w*.83,top+area*.154,27*u,27*u,yellow);e(w*.83+10*u,top+area*.154-7*u,24*u,24*u,'#263f6c');
   if(tent){
     e(cx,bed+5*u,184*u,18*u,'#447877');
     f('#ffb348',cx-174*u,bed,cx,mid-131*u,cx+174*u,bed);
     f('#844948',cx-145*u,bed,cx,mid-115*u,cx+145*u,bed);
     l('#ed7e42',6*u,cx-174*u,bed,cx,mid-131*u,cx+174*u,bed);
     mark('place',cx,mid-u*81,62*u,35*u);
   }else r(cx-134*u,bed-u*48,268*u,60*u,'#bf824e',12);
   s.cast.forEach((name,i)=>{
     const x=cx+(i-(s.cast.length-1)*.5)*95*u,cy=mid+44*u;
     e(x,cy+12*u,55*u,29*u,'#ffdfaa');
     at(x,cy,.64*u,()=>{
       g.rotate(i?.31:-.33);paintPerson(g,name,{mood:'tired'},'head',s.wardrobe?.subj[i]);
     });
     const h=(45+4*Math.sin(tau*p+i))*u;
     r(x-u*52,bed-h,104*u,h,i?'#db6b4d':'#4c99cb',19*u);
     r(x-u*48,bed-h,96*u,11*u,paper,6);
     mark('subj',x,cy-18*u,46*u,42*u);
   });
   placeInTime(cx);mark('verb',cx,bed-15*u,86*u,26*u);
 }else if(k==='share'){
   const u=Math.min(w/533,area/425),base=mid+155*u,cx=w*atTime(.464,.5,.536);
   for(let j=0;j<2;j++){
     const side=j===0?-1:1,who=s.cast[j].replace('Peer',''),xx=cx+side*145*u;
     at(xx,base,u,()=>{g.scale(-side,1);const pose=rig.pose('hold',p,'book');
       for(const layer of ['back','front'])paintPerson(g,who,pose,layer,s.wardrobe?.subj[j])});
     mark('subj',xx,mid,68*u,128*u);
   }
   const span=66*u,cy=base-147*u;
   for(const side of [-1,1]){
     const q=cx+side*57*u*cap((p-.17)*1.5);
     g.save();g.beginPath();g.rect(q+(side<0?-span:0),cy-span,span,span*2);g.clip();
     icon('🥪',q,cy-peak*11*u,span*1.73);g.restore();
   }
   placeInTime(cx);mark('obj',cx,cy,90*u,54*u);mark('verb',cx,mid-65*u,50*u,30*u);
 }else if(k==='swim'){
   const pool=/pool/.test(s.place)&&visible('place'),level=mid+area*.064;
   if(pool){
     r(0,level-26,w,28,'#bbe1df');
     for(let i=0;i<w;i+=24)r(i,level-25,22,23,i%48?'#66b9ce':'#8bd1df');
   }else{
     e(w*.8,top+area*.22,23,23,'#ffce52');
     for(let j=0;j<3;j++)e(w*.2+j*15,top+area*.19-j%2*6,19,9,paper);
   }
   const u=Math.min(scale,w/(pair?676:440)),dx=w*(pair?.16:.33);
   const cx=w*.5+(p-.48)*dx;
   r(0,level,w,floor-level,sky);
   for(let i=0;i<s.cast.length;i++){
     const name=s.cast[i],xx=cx+(i-.5*(s.cast.length-1))*268*u,yy=level+(i?31:0);
     const pose=rig.motion(s.type,p+.2*i);
     g.save();g.beginPath();g.rect(0,0,w,yy+8);g.clip();
     at(xx,yy,u,()=>{
       g.translate(0,-36);g.rotate(1.19);g.translate(0,181);
       for(const layer of ['back','front'])paintPerson(g,name,pose,layer,s.wardrobe?.subj[i]);
     });
     g.restore();
     for(let j=0;j<4;j++)e(xx+(50-j*47)*u,yy+(16+j%2*8)*u,56*u,18*u,j===1?paper:'#4bafce');
     for(let j=0;j<6;j++)e(xx+(j*28-92)*u,yy-18*u-((j+2*p)%3)*15*u,3,4,paper);
     if(v==='splash')for(let j=0;j<8;j++)e(w*.36+j*13,level-52*Math.sin(Math.PI*j/8)*peak,3,5,'#38a8df');
     mark('subj',xx+40*u,yy-31*u,68*u,50*u);
   }
   for(let j=0;j<11;j++)l(j%2?'#50b1cb':paper,3,w*(j*.09+.018),level+area*(.18+.04*(j%3)),w*(j*.09+.077)+5*pulse,level+area*(.18+.04*(j%3)));
   placeInTime(cx);mark('verb',cx,level+area*.18,w*.33,28);
   if(s.obj)mark('obj',cx+53*u,level,32,28);
   if(s.place&&visible('place'))mark('place',w*.8,level+area*.23,w*.17,23);
 }else{
   placeInTime(x);
   if(k==='market'){
     const roof=mid-scale*185;
     for(let j=0;j<7;j++){
       const tx=w*.545+j*w*.066,tc=j%2?paper:'#ee7660';
       r(tx,roof,w*.066+.4,26,tc);e(tx+w*.033,roof+26,w*.033,9,tc);
     }
     r(w*.583,roof+33,5,ground-roof-33,'#b87842');
     r(w*.962,roof+33,5,ground-roof-33,'#b87842');
     r(w*.54,y-83*scale,.47*w,83*scale,'#db9a5b',5);
     r(w*.54,y-87*scale,.47*w,10,'#ae5d36',4);
   }
   const listening=k==='listen';
   for(let i=s.cast.length-1;i>=0;i--){
     const name=s.cast[i],cx=right-i*(pair?team:0);
     const pose=k==='visit'?rig.pose('walk',(p+i*.23)%1):k==='mood'?rig.mood(moods[v],p):
       rig.motion({...s.type,icon:k==='study'?'pen':k==='wash'?'clean':s.type.icon},p,s.expression);
     if(k==='sing'){pose.head-=.13*peak;pose.mood='happy'}
     if(k==='observe')pose.head-=.12*peak;
     if(k==='study')pose.head+=.08;
     e(cx,ground,52*scale,7*scale,'#74512530');
     at(cx,y,scale,()=>{
       for(const layer of ['back','front'])paintPerson(g,name,pose,layer,s.wardrobe?.subj[i]);
     });
     if(name==='i'&&pair)pill('I',cx,ground+1,'#245698',20,true,10);
     mark('subj',cx,y-237*scale,66*scale,65*scale);
     mark('verb',cx,y-136*scale,75*scale,55*scale);
   }
   if(k==='mood'||k==='sing'){
     if(k==='sing')for(let j=0;j<4;j++){
       const f=(p+j*.23)%1;
       icon('🎵',right+scale*(72+46*f),y-scale*(231+102*f+12*pulse),scale*(43-f*9));
     }
     if(s.obj&&target)showObject(b,mid+.14*area,size*.57);
     if(s.place&&visible('place')){
       const place=s.art?.place||art(s.place,s.location);
       if(s.locationCast?.length)members(s.locationCast,b,mid+area*.18,w*.078);
       else if(place)icon(place,b,mid+area*.18,size*.57);
       mark('place',b,mid+area*.18,size*.3,size*.3);
     }
   }else if(k==='observe'){
     const bird=/\bbirds?\b/.test(o)&&!o.endsWith(' window'),rise=/rocket|balloon/.test(o),sun=/sunset|sky/.test(o);
     const cx=b+(bird?-.045*w*pulse:0),cy=mid-area*(rise?.48*p-.22:bird?.159+.054*peak:.081);
     if(sun){
       const sunset=mid+area*.03;
       r(w*.56,mid-area*.29,w*.42,area*.34,'#ffcf8d',24);
       e(b,sunset-43*(1-p),size*.29,size*.29,'#fa7744');
       r(w*.56,sunset,w*.42,35,'#5aaabc',6);l('#fff5d5',4,b-16,sunset+9,b+17,sunset+9);
       mark('obj',b,cy,size*.56,size*.54);
     }else showObject(cx,cy,size*(.77+.16*p));
     const eye=right+scale*57;
     if(cx-eye>size*.43)for(let j=0;j<5;j++){
       const u=(j+p)/5;
       if(u<=.8)e(eye+(cx-eye)*u,y-246*scale+(cy-y+246*scale)*u,2.2,2.2,'#198a88');
     }
     if(bird){
       const lake=/lake|water|river/.test(s.place)&&visible('place');
       if(lake)for(let j=0;j<3;j++)l('#55b3cb',4,b-40+j*8,mid+28+j*9,b+36-j*9,mid+28+j*9);
       else icon('🌿',b,mid+size*.51,size*.63);
     }
   }else if(k==='market'){
     const dist=v==='sell'?p:1-p;
     const from=right+65*scale;
     showObject(from+(b-from)*dist,y-137*scale-peak*size*.25,Math.min(size*.8,94*scale));
     icon('🪙',b+(from-b)*dist,mid-size*.67,Math.min(32,size*.28));
   }else if(k==='wash'){
     showObject(b,mid,size*.85);
     for(let j=0;j<8;j++){
       const u=(p+j*.121)%1;
       e(b+size*(.32*Math.sin(3*j)+.05*wave(j)),mid+size*(.5-u),size*.068,size*.068,'#69cce9b0');
       e(b+size*(.32*Math.sin(3*j)+.05*wave(j)-.021),mid+size*(.477-u),2,2,paper);
     }
     function wave(j){return Math.cos(j+tau*p)}
     if(v!=='wash'||/car|table|window/.test(o))icon('🧽',b+size*.19*pulse,mid+15*peak,size*.4);
   }else if(k==='visit'){
     e(b,ground,size*.59,10,'#98c974');showObject(b,ground-.49*size,size);
     for(let j=0;j<5;j++)e(b-size*.19-j*12,ground+6+j%2*6,3.5,2.6,'#c1864b');
   }else if(k==='study'||k==='dream'){
     const u=cap(p*2),d=size*(.78+.14*u);
     if(k==='dream'){
       for(let j=0;j<3;j++)e(right+scale*49+j*9,y-245*scale-j*14,4+j*2,4+j*2,paper);
       e(b,mid-area*.16,d*.69,d*.62,paper);
     }else icon('📖',right+scale*64,y-138*scale,scale*104);
     showObject(b,mid-area*.16,d*.87);
   }else if(listening){
     at(b,y,scale,()=>{
       const q=rig.motion({move:'talk',icon:'chat'},p);
       g.scale(-1,1);for(const z of ['back','front'])paintPerson(g,'he',q,z,s.wardrobe?.obj[0]);
     });
     for(let j=0;j<3;j++)if(p*4>j)l(green,3,b-scale*(72+j*13),y-260*scale,b-scale*(77+j*13),y-245*scale,b-scale*(72+j*13),y-230*scale);
     mark('obj',b,mid,size*.45,size*.82);
   }else{
     const tx=k==='send'?right+(b-right)*p:b,ty=mid-(k==='send'?size*.66*peak:size*.41);
     if(k==='send')l('#d99a57',2,right,mid,tx,ty);
     if(k==='talk'||k==='present'){
       r(b-size*.55,ty-size*.51,size*1.1,size*1.01,paper,12);
       f(paper,b-size*.44,ty,b-size*.68,ty+18,b-size*.44,ty+19);
     }
     showObject(tx,ty,size*(k==='send'?.62:.85));
     if(s.receivers.length){members(s.receivers,b,mid+size*.57,size*.25);mark('iobj',b,mid+size*.57,size*.44,size*.28)}
   }
 }
 pill(s.subj,w*.24,floor+8,'#245698',w*.46,focus==='subj');
 const second=s.obj||(visible('place')&&s.place);
 if(second)pill(second,w*.74,floor+8,green,w*.47,focus===(s.obj?'obj':'place'));
 if(s.obj)mark('obj',w*.74,floor+8,w*.23,11);
 return true;
}
