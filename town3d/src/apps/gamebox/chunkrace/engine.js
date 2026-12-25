import {PADS,circuit,DRIVERS,clamp,gap,mix,mod} from './tracks.js';
import {wordProgress,wordPlan} from './vocabulary.js';
import {byId,curriculum} from './lessons.js';
export const STEP=1/60;
export const LANES=[-4.45,0,4.45];
export const PIT=.35;
export const TANK=5;
export const DIRECTIONS=['前','右前','右','右後ろ','後ろ','左後ろ','左','左前'];
export const prizes=['jet','giant','fly','chase','shock'];
const hash=v=>{v=Math.imul(v^(v>>>16),0x45d9f3b);v=Math.imul(v^(v>>>16),0x45d9f3b);return (v^(v>>>16))>>>0;};
const roll=(r,c,i)=>hash(r.seed+c.driver*41387+c.gate*3697+i*167)/4294967296;
export const lapAt=(r,c)=>clamp(1+Math.floor(c.s/r.track.L),1,r.laps);
export const nextPit=(r,c)=>c.stops>=r.laps?Infinity:(c.stops+PIT)*r.track.L;
export const nextGate=(r,c)=>r.gates[c.gate]??Infinity;
export const gateQuestion=(r,c)=>r.lesson.gates[c.gate];
export const pitLesson=(r,c)=>r.lesson.service[c.stops];
export function direction(dx,dy){return mod(Math.round(Math.atan2(dx,-dy)*4/Math.PI),8);}
function locations(track){
 const {L,point}=track;
 return [[.117,.143],[.263,.279],[.457,.475],[.634,.658],[.777,.793],[.936,.954]].map(([from,to])=>{
  let best=Infinity,pos=0;
  for(let s=Math.round(from*L);s<=to*L;s+=3){
   let curve=0;
   for(let j=-68;j<9;j+=4)curve+=Math.abs(point(s+j).bend)*(j>-25?2:1);
   if(curve<best){best=curve;pos=s;}
  }
  return pos;
 });
}
export function createRace({course=0,level=0,driver=0,seed=1107,laps=2,humans=[0],order,launch=[],vocab}={}){
 const track=circuit(course),g=locations(track);
 const plan=wordPlan(wordProgress(vocab),humans.length>1);
 const r={v:5,plan,pit:null,round:0,course,track,level,seed:seed>>>0,tick:0,t:0,laps,finish:track.L*laps,events:[],items:[],humans:[...humans],cars:[],order:[],log:[],
  gates:Array.from({length:laps},(_,i)=>g.map(v=>i*track.L+v)).flat(),lesson:curriculum(seed,laps,level,plan)};
 const grid=order||[driver,...DRIVERS.map((_,i)=>i).filter(v=>v!==driver).sort((a,b)=>hash(a+seed)-hash(b+seed))];
 r.cars=grid.map((id,i)=>({i,driver:id,s:-Math.floor(i/2)*4-4,x:i%2===0?-2.1:2.1,v:0,dx:0,turn:0,
  gate:0,boost:0,heat:0,slip:0,slowed:0,immune:0,shield:0,grip:0,armor:0,air:0,vy:0,streak:0,maxStreak:0,skid:0,water:false,
  place:0,finish:0,wall:0,correct:0,wrong:0,hit:0,hits:0,spent:0,fuel:TANK,aim:0,spike:-1,until:0,cool:0,launched:false,shove:0,spin:0,
  stops:0,pit:null,refills:0,gasGrace:0,giant:0,ghost:0,fly:0,fire:0,wave:0,jet:0,burst:0,trail:0,bank:0,driftLock:0,braking:false,drifts:0,prize:'',wins:0,passes:0,pads:0}));
 for(const c of r.cars){
  c.launched=humans.includes(c.i)?!!launch[c.i]:roll(r,c,91)<[.26,.47,.75][level];
  if(c.launched){c.boost=1.95;c.v=18;}
 }
 rank(r);return r;
}
function rank(r){
 r.order=r.cars.map(c=>c.i).sort((i,j)=>{
  const a=r.cars[i],b=r.cars[j];
  return a.finish||b.finish?(a.finish||1e9)-(b.finish||1e9)||i-j:b.s-a.s||i-j;
 });
 r.order.forEach((i,j)=>r.cars[i].place=j+1);
}
function emit(r,c,type,data={}){r.events.push({type,i:c.i,at:r.tick,...data});}
function record(r,c,id,ok,stage){
 if(!r.humans.includes(c.i))return;
 r.log.push({player:c.i,id,ok,stage});emit(r,c,'study',{id,ok,stage});
}
function boost(c,n){c.boost=Math.max(c.boost,n);}
function invoke(r,c,power,won=false){
 const extra=won?.72:0;
 boost(c,(power==='boost'?2.1:1.02)+extra);
 switch(power){
 case 'guard':c.shield=14;break;
 case 'ghost':c.ghost=4.3;boost(c,2.5);break;
 case 'ice':c.grip=6;boost(c,3);break;
 case 'fire':c.fire=2.4;boost(c,2.4);break;
 case 'jump':c.vy=10;boost(c,1.65);break;
 case 'giant':c.giant=3.55+extra;boost(c,2.6+extra);break;
 case 'fly':c.fly=3.3+extra;boost(c,3.3+extra);c.vy=0;break;
 case 'jet':c.jet=1.75+extra;boost(c,2.32+extra);break;
 case 'shock':
  c.wave=.68;
  for(const o of r.cars)if(o!==c&&Math.abs(o.s-c.s)<(won?25:17))hit(r,o,c,'wave',o.x<c.x?-1:1);
  break;
 case 'chase':{
  const target=r.cars[r.order[c.place-2]]||r.cars[r.order[1]];
  if(target&&!target.finish)r.items.push({s:c.s,x:c.x,owner:c.i,life:4,target:target.i});
  break;
 }
 }
}
function collect(r,c){
 const q=gateQuestion(r,c),n=byId[q.id],lane=clamp(Math.round(c.x/4.45)+1,0,2);
 const ok=q.options[lane]===n.choices[0];
 if(ok){
  c.correct++;c.maxStreak=Math.max(c.maxStreak,++c.streak);
  invoke(r,c,q.power);
 }else{c.wrong++;c.streak=0;}
 record(r,c,q.id,ok,'road');emit(r,c,'gate',{ok,id:q.id,power:q.power});c.gate++;
}
// All seats share a quiz clock. No world timers, positions or velocities advance.
// Fixed CPU answer times are compared virtually once all humans have locked in.
function roundStart(r){
 const p=r.pit;
 p.age=0;p.reveal=0;p.winner=-1;p.limit=p.index<0?900:600;
 p.reward=prizes[mod(p.index+r.seed+r.round*2,prizes.length)];
 for(const c of r.cars){
  const a=c.pit;
  a.answer=-1;a.at=0;a.bad=-1;a.unlock=0;
  if(r.humans.includes(c.i))continue;
  const key=r.round*83+p.index*2;
  a.at=Math.round(60*([3.75,3.05,2.55][r.level]+roll(r,c,145+key)*3.9));
  const ok=roll(r,c,146+key)<[.67,.8,.91][r.level];
  if(p.index<0){a.errors=ok?0:1;continue;}
  const q=pitLesson(r,c).fuel[p.index];
  a.answer=ok?q.id:q.options.find(id=>id!==q.id);
 }
}
function pitIn(r){
 r.pit={index:-1};
 for(const c of r.cars){
  c.aim=0;c.pit={chunk:0,errors:0,filled:0,won:'',fixed:false};
  emit(r,c,'pit');
 }
 roundStart(r);
}
function settle(r){
 const p=r.pit,q=pitLesson(r,r.cars[0]),task=q.fuel[p.index],fast=[];
 for(const c of r.cars){
  const a=c.pit;
  if(p.index<0){
   a.fixed=!!a.at;
   record(r,c,q.id,a.fixed&&!a.errors,'pit');
   if(a.fixed)emit(r,c,'fixed',{id:q.id});
   continue;
  }
  const ok=a.answer===task.id;
  if(ok){
   c.refills++;a.filled++;c.fuel=Math.min(TANK,c.fuel+1);
   if(!a.won)fast.push(c);
  }
  record(r,c,task.id,ok,'fuel');emit(r,c,ok?'fill':'wrong');
 }
 if(fast.length){
  // Share the same 0.15 s timing band, with track position breaking close ties.
  const t=Math.min(...fast.map(c=>c.pit.at));
  const winner=fast.filter(c=>c.pit.at-t<=9).sort((a,b)=>b.place-a.place)[0];
  p.winner=winner.i;winner.pit.won=p.reward;winner.wins++;
  emit(r,winner,'prize',{power:p.reward});
 }
 p.reveal=p.index<0?74:66;
}
function service(r,inputs){
 const p=r.pit;
 if(p.reveal){
  if(--p.reveal)return;
  if(++p.index<5){roundStart(r);return;}
  for(const c of r.cars){
   const kick=(c.pit.fixed?1.08:0)+c.pit.filled*.17;
   if(kick)boost(c,kick);
   c.prize=c.pit.won||c.prize;
   c.fuel=Math.max(1,c.fuel);
   c.stops++;c.pit=null;c.gasGrace=1.2;c.immune=Math.max(.82,c.immune);
   emit(r,c,'release');
  }
  r.round++;r.pit=null;return;
 }
 p.age++;
 for(const i of r.humans){
  const c=r.cars[i],a=c.pit,q=pitLesson(r,c),cmd=inputs[i]||{};
  if(a.at||p.age<a.unlock)continue;
  if(p.index<0){
   if(!q.chunks.includes(cmd.chunk)||cmd.chunk<a.chunk)continue;
   if(cmd.chunk!==a.chunk){
    a.errors++;a.bad=cmd.chunk;a.unlock=p.age+17;emit(r,c,'wrong');continue;
   }
   a.chunk++;a.bad=-1;a.unlock=p.age+4;emit(r,c,'bolt');
   if(a.chunk===q.chunks.length)a.at=p.age;
  }else if(q.fuel[p.index].options.includes(cmd.answer)){
   a.answer=cmd.answer;a.at=p.age;
  }
 }
 if(p.age>=p.limit||r.humans.every(i=>r.cars[i].pit.at))settle(r);
}
function hit(r,c,source,kind,x){
 if(c.finish||c.pit||c.immune||c.ghost||c.air>.55)return;
 if(c.giant||c.fire||c.shield||kind==='oil'&&c.grip||kind==='spike'&&c.armor){
  if(c.shield)c.shield=0;
  c.immune=.7;emit(r,c,'block');return;
 }
 c.aim=0;c.hit++;source.hits++;c.slowed=kind==='oil'?.83:.74;c.immune=2.9;c.boost=0;
 c.spin=kind==='oil'?.69:.44;c.v*=.58;c.shove=x*8.5;
 if(kind==='spike'){
  boost(source,1.32);source.jet=Math.max(source.jet,.65);
 }
 emit(r,c,'hit',{kind});emit(r,source,'strike',{target:c.driver,kind});
}
// A swipe keeps the pedal down. Pick a target only after every kart has
// moved, with exactly the same geometry as manual contact for this frame.
function inReach(dir,dx,dz,reach){
 const x=Math.sin(dir*Math.PI/4),z=Math.cos(dir*Math.PI/4),along=x*dx+z*dz;
 return along>.42&&along<reach&&Math.abs(dx*z-dz*x)<1.58;
}
const spikeReach=3.68;
export function spikeTarget(r,c){
 const reach=spikeReach;
 if(c.finish||c.pit||c.spin||c.air>.4||!c.fuel||r.tick<c.cool)return -1;
 let best=Infinity,dir=-1;
 for(const a of r.cars){
  if(a===c||a.finish||a.pit||a.immune||a.armor||a.shield||a.ghost||a.giant||a.fire||a.air>.55)continue;
  const dx=a.x-c.x,dz=gap(a.s,c.s,r.track.L),d=dx*dx+dz*dz;
  if(d>=best||d>reach*reach+2.5)continue;
  const j=direction(dx,-dz);
  if(inReach(j,dx,dz,reach)){best=d;dir=j;}
 }
 return dir;
}
function special(r,c,input){
 if(r.tick>=c.until)c.spike=-1;
 if(input.use&&c.prize&&!c.spin){
  invoke(r,c,c.prize,true);emit(r,c,'cast',{power:c.prize});c.prize='';
 }
 const j=input.attack,ram=Number.isInteger(j)&&j>=0&&j<8;
 if(!ram&&!input.spill&&!input.quick)return;
 if(!c.fuel||r.tick<c.cool||c.air>.4||c.spin>0){
  emit(r,c,'blocked',{empty:!c.fuel});return;
 }
 if(!ram&&!input.spill){c.aim=30;return;}
 c.aim=0;c.fuel--;c.spent++;
 if(ram){
  c.spike=j;c.until=r.tick+60;c.cool=r.tick+88;
  const f=Math.cos(j*Math.PI/4);
  if(f>.35){c.burst=.36;c.v=Math.max(c.v,Math.min(46,c.v+13*f));}
  if(!input.quick)c.shove+=Math.sin(j*Math.PI/4)*8.8;
  emit(r,c,'attack',{dir:j});
 }else{
  r.items.push({s:c.s-1.65,x:c.x,life:6.4,owner:c.i});
  c.cool=r.tick+65;emit(r,c,'spill');
 }
}
function contacts(r){
 for(const c of r.cars){
  if(c.aim>0){
   c.aim--;
   const j=spikeTarget(r,c);
   if(j>=0)special(r,c,{attack:j,quick:true});
  }
  if(c.finish||c.pit||c.spike<0)continue;
  const x=Math.sin(c.spike*Math.PI/4);
  for(const a of r.cars){
   if(a===c||a.pit||a.finish||Math.abs(a.air-c.air)>.7)continue;
   const dx=a.x-c.x,dz=gap(a.s,c.s,r.track.L);
   if(inReach(c.spike,dx,dz,spikeReach))
    hit(r,a,c,'spike',Math.abs(x)>.3?x:dx<0?-1:1);
  }
 }
 for(let i=0;i<r.cars.length;i++)for(let j=i+1;j<r.cars.length;j++){
  const a=r.cars[i],b=r.cars[j];
  if(a.finish||b.finish||a.ghost||b.ghost||a.pit||b.pit||Math.abs(a.air-b.air)>.8||Math.abs(gap(a.s,b.s,r.track.L))>2.22)continue;
  const dx=b.x-a.x;
  if(Math.abs(dx)>2.1+((a.giant||b.giant)?.8:0))continue;
  if(a.giant||a.fire)hit(r,b,a,'smash',dx>0?1:-1);
  if(b.giant||b.fire)hit(r,a,b,'smash',dx>0?-1:1);
  if(Math.abs(dx)>=2.1)continue;
  const d=(2.1-Math.abs(dx))*(dx<0?-1:1)*.31;
  a.x=clamp(a.x-d*(a.armor?.1:1),-6.45,6.45);
  b.x=clamp(b.x+d*(b.armor?.1:1),-6.45,6.45);
 }
 for(const o of r.items){
  o.life-=STEP;
  if(o.target!=null){
   const a=r.cars[o.target],dz=a.s-o.s;
   o.s+=clamp(dz,-1.15,1.34);o.x+=clamp(a.x-o.x,-.32,.32);
   if(Math.abs(dz)<1.62&&Math.abs(o.x-a.x)<1.75){
    hit(r,a,r.cars[o.owner],'snow',o.x>a.x?-1:1);o.life=0;
   }
   continue;
  }
  for(const c of r.cars)if(!c.pit&&!c.finish&&c.i!==o.owner&&c.air<.4&&Math.abs(gap(o.s,c.s,r.track.L))<1.62&&Math.abs(c.x-o.x)<2.04){
   hit(r,c,r.cars[o.owner],'oil',c.x<o.x?-1:1);o.life=0;break;
  }
 }
 r.items=r.items.filter(q=>q.life>0);
}
// Steering, corner warnings and CPU use the same horizon.
export function corner(r,c){
 let bend=0;
 for(let k=0;k<=36;k+=6){
  const b=r.track.rows[mod(Math.floor(c.s)+k,r.track.L)].bend;
  if(Math.abs(b)>Math.abs(bend))bend=b;
 }
 return Math.abs(bend)>=.013?Math.sign(bend):0;
}
export function aiInput(r,c){
 if(c.finish||c.pit)return {};
 const ds=nextGate(r,c)-c.s,pt=r.track.point(c.s+17);
 let target=clamp(pt.bend*160,-3.4,3.4)+(roll(r,c,92)-.5)*3;
 const pad=PADS.find(([f])=>{const d=f*r.track.L-mod(c.s,r.track.L);return d>0&&d<34;});
 if(pad&&roll(r,c,83)<[.15,.38,.62][r.level])target=pad[1];
 if(ds<56){
  const q=gateQuestion(r,c),yes=q.options.indexOf(byId[q.id].choices[0]);
  target=LANES[(yes+(roll(r,c,47)<[.46,.31,.15][r.level]?1:0))%3];
 }
 const water=mod(c.s,r.track.L)-r.track.river;
 if(water>-26&&water<52&&!c.grip&&!c.fly)target=3.1;
 const o=r.items.find(o=>o.target==null&&o.owner!==c.i&&o.s>c.s&&o.s-c.s<19&&Math.abs(o.x-c.x)<2);
 if(o&&r.level&&roll(r,c,396)<.55)target=o.x>0?-3.5:3.5;
 const cmd={gas:true,turn:clamp((target-c.x-.11*c.dx)*.47,-1,1)};
 if(!c.driftLock&&c.v>21&&corner(r,c)&&roll(r,c,313)<[.14,.4,.71][r.level])cmd.brake=true;
 if(c.prize&&r.tick%81===c.i&&(c.prize!=='shock'||r.cars.some(a=>a!==c&&Math.abs(a.s-c.s)<21)))cmd.use=true;
 if(c.fuel&&r.tick>=c.cool&&r.tick%45===c.i&&c.s>42&&roll(r,c,(r.tick-c.i)/45+512)<[.13,.2,.26][r.level]){
  const a=r.cars.find(a=>!a.finish&&!a.pit&&a!==c&&Math.abs(a.x-c.x)<3&&Math.abs(a.s-c.s)<9);
  if(a){
   if(a.s<c.s-3.2)cmd.spill=true;
   else cmd.attack=direction(a.x-c.x,c.s-a.s);
  }
 }
 return cmd;
}

const timers=['boost','immune','slowed','shield','grip','skid','wall','spin','gasGrace','driftLock','fire','giant','fly','ghost','wave','jet','burst','trail'];
function drive(r,c,input){
 if(c.finish)return;
 const stunned=c.slowed;
 for(const k of timers)if(c[k]>0)c[k]=Math.max(0,c[k]-STEP);
 if(stunned&&!c.slowed)boost(c,.66);
 special(r,c,input);
 const point=r.track.point(c.s),bend=clamp(point.bend*48,-1.25,1.25),local=mod(c.s,r.track.L);
 const turn=clamp(Number(input.turn)||0,-1,1);
 c.turn=mix(c.turn,turn,.32);
 const brake=!!(input.brake||input.drift),gas=!brake&&(input.gas||c.gasGrace>0);
 if(brake&&!c.braking&&!c.driftLock&&!c.air&&!c.slowed&&c.v>16){
  const side=corner(r,c);
  if(side){
   c.bank=side;c.skid=.72;c.driftLock=2.22;c.v=Math.min(c.v,30);
   emit(r,c,'slide');
  }
 }
 c.braking=brake;
 if(!c.skid&&c.bank){
  if(gas&&c.v>12){c.drifts++;boost(c,1.8);c.jet=Math.max(c.jet,1.06);emit(r,c,'drift');}
  c.bank=0;
 }
 const loose=!c.skid&&!c.grip&&c.air<.35&&!c.jet&&!c.fire;
 const force=loose?Math.max(0,Math.abs(bend)-.27)*Math.sign(bend)*5.5:0;
 const push=force*clamp((c.v/28)**2,0,1.65);
 // A soft shoulder guides a coasting kart back inside the outside lane.
 // Leave the centre and all three vocabulary choices entirely steerable.
 const edge=Math.abs(c.x)>4.68&&!turn&&Math.abs(c.shove)<.1;
 const guide=edge?-Math.sign(c.x)*clamp((Math.abs(c.x)-4.68)*7,0,7.6):0;
 const goal=(guide+c.turn*(c.slowed?7:c.skid?14:12.7)+c.bank*1.65)*Math.min(1,c.v/5)-push*(edge?.13:1);
 c.dx=mix(c.dx,goal,.21);
 c.x+=(c.dx+c.shove)*STEP;c.shove*=.94;
 if(Math.abs(c.x)>6.45){
  if(!c.wall&&Math.abs(c.dx)>3.2&&!c.giant&&!c.ghost){c.v*=.75;c.wall=.8;emit(r,c,'wall');}
  c.x=clamp(c.x,-6.45,6.45);c.dx=c.shove=0;
 }
 c.water=local>r.track.river&&local<r.track.waterEnd&&c.x<.2&&!c.grip&&c.air<.4;
 if(c.fly){c.air=mix(c.air,1.86+Math.sin(r.t*6)*.13,.105);c.vy=0;}
 else if(c.air>0||c.vy>0){
  c.air+=c.vy*STEP;c.vy-=18*STEP;
  if(c.air<=0){c.air=c.vy=0;boost(c,.76);emit(r,c,'land');}
 }
 const draft=r.cars.find(a=>!a.finish&&a.s-c.s>2&&a.s-c.s<25&&Math.abs(a.x-c.x)<2.34);
 c.slip=clamp(c.slip+STEP*(draft?1:-1.6),0,1);
 if(c.slip>.43&&draft)c.trail=draft.boost?.94:.48;
 const human=r.humans.includes(c.i);
 const pace=human?28.6:[25.82,27.2,28.55][r.level]+(c.driver%5-2)*.22;
 const deficit=r.cars[r.order[0]].s-c.s;
 // A tow, never a position change. It tapers to zero within striking distance.
 const tow=clamp((deficit-10)*.122,0,15.5);
 const badLine=loose?Math.max(0,Math.abs(bend)-.44)*(8.5-clamp(c.x*Math.sign(bend),-3,3)*1.4):0;
 const rescue=clamp((deficit-42)/80,0,1);
 const top=pace+tow+(c.boost?10.3:0)+(c.jet?7:0)+(c.trail?(draft?.boost?6.8:4.4):0)+(c.burst?13:0)
  -(badLine+(Math.abs(c.x)>5.96?6:0))*(1-rescue*.74)-(c.slowed?12:0)-(c.water?12:0);
 const target=brake?(c.skid&&c.skid>.4?23:0):gas||c.burst?clamp(top,5,56):0;
 c.v+=clamp(target-c.v,-(brake?44:gas?(c.water?40:24):12.6)*STEP,(c.boost||c.trail?36:20)*STEP);
 const prev=c.s;c.s+=c.v*STEP*(1+clamp(c.x*point.bend,-.085,.085));
 if(c.s>=nextGate(r,c))collect(r,c);
 for(const [f,x,ramp] of PADS){
  const at=f*r.track.L;
  if(local<at&&local+(c.s-prev)>=at&&Math.abs(c.x-x)<2.34&&c.air<.15){
   boost(c,1.28);c.pads++;if(ramp)c.vy=8.65;emit(r,c,ramp?'ramp':'pad');
  }
 }
 if(prev<r.track.L&&c.s>=r.track.L&&r.laps>1)emit(r,c,'lap');
 if(c.s>=r.finish&&c.stops===r.laps){
  c.finish=r.t-(c.s-r.finish)/(c.v||1);c.s=r.finish;emit(r,c,'finish');
 }
}
// One command per human seat and tick. No wall clock or presentation in this loop.
export function stepRace(r,inputs=[]){
 r.events.length=0;
 if(r.pit){service(r,inputs);return r.events;}
 r.tick++;r.t=r.tick*STEP;
 for(const c of r.cars)drive(r,c,r.humans.includes(c.i)?inputs[c.i]||{}:aiInput(r,c));
 contacts(r);
 const before=r.cars[0].place;rank(r);
 const me=r.cars[0];if(r.tick>120&&me.place<before)me.passes+=before-me.place;
 if(r.cars[r.order[0]].s>=nextPit(r,me))pitIn(r);
 return r.events;
}
export function snapshot(r){const {track,events,lesson,...state}=r;return JSON.stringify(state);}
export function restore(s){
 const r=JSON.parse(s);if(r.v!==5)throw Error('Race version');
 return {...r,track:circuit(r.course),lesson:curriculum(r.seed,r.laps,r.level,r.plan),events:[]};
}
