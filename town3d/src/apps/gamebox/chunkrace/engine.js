import {circuit,DRIVERS,clamp,gap,mix,mod} from './tracks.js';
import {byId,curriculum} from './lessons.js';
export const STEP=1/60;
export const LANES=[-4.45,0,4.45];
export const PIT=.466;
export const TANK=5;
export const DIRECTIONS=['前','右前','右','右後ろ','後ろ','左後ろ','左','左前'];
export const bonus=['ターボ','バリア','グリップ','車体強化','ターボ'];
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
 return [[.122,.169],[.298,.373],[.659,.709],[.764,.796],[.932,.96]].map(([from,to])=>{
  let best=Infinity,pos=0;
  for(let s=Math.round(from*L);s<=to*L;s+=3){
   let curve=0;
   for(let j=-68;j<9;j+=4)curve+=Math.abs(point(s+j).bend)*(j>-25?2:1);
   if(curve<best){best=curve;pos=s;}
  }
  return pos;
 });
}
export function createRace({course=0,level=0,driver=0,seed=1107,laps=2,humans=[0],order,launch=[]}={}){
 const track=circuit(course),g=locations(track);
 const r={v:3,course,track,level,seed:seed>>>0,tick:0,t:0,laps,finish:track.L*laps,events:[],items:[],humans:[...humans],cars:[],order:[],log:[],
  gates:Array.from({length:laps},(_,i)=>g.map(v=>i*track.L+v)).flat(),lesson:curriculum(seed,laps,level)};
 const grid=order||[driver,...DRIVERS.map((_,i)=>i).filter(v=>v!==driver).sort((a,b)=>hash(a+seed)-hash(b+seed))];
 r.cars=grid.map((id,i)=>({i,driver:id,s:-Math.floor(i/2)*4-4,x:i%2===0?-2.1:2.1,v:0,dx:0,turn:0,
  gate:0,boost:0,heat:0,slip:0,slowed:0,immune:0,shield:0,grip:0,armor:0,air:0,vy:0,streak:0,maxStreak:0,skid:0,water:false,
  place:0,finish:0,wall:0,correct:0,wrong:0,hit:0,hits:0,spent:0,fuel:TANK,spike:-1,until:0,cool:0,launched:false,shove:0,spin:0,
  stops:0,pit:null,refills:0,serviceTime:0,gasGrace:0}));
 for(const c of r.cars){
  c.launched=humans.includes(c.i)?!!launch[c.i]:roll(r,c,91)<[.26,.47,.75][level];
  if(c.launched){c.boost=2.4;c.v=10;}
 }
 rank(r);return r;
}
function rank(r){
 r.order=r.cars.map(c=>c.i).sort((i,j)=>{
  const a=r.cars[i],b=r.cars[j];
  return a.finish||b.finish?(a.finish||1e9)-(b.finish||1e9)||i-j:b.s-a.s||a.stops-b.stops||(a.pit?.at||0)-(b.pit?.at||0)||i-j;
 });
 r.order.forEach((i,j)=>r.cars[i].place=j+1);
}
function emit(r,c,type,data={}){r.events.push({type,i:c.i,at:r.tick,...data});}
function record(r,c,id,ok,stage){
 if(!r.humans.includes(c.i))return;
 r.log.push({player:c.i,id,ok,stage});emit(r,c,'study',{id,ok,stage});
}
function boost(c,n){c.boost=Math.max(c.boost,n);}
function collect(r,c){
 const q=gateQuestion(r,c),n=byId[q.id],lane=clamp(Math.round(c.x/4.45)+1,0,2);
 const ok=q.options[lane]===n.choices[0],b=c.gate%5;
 if(ok){
  c.correct++;c.maxStreak=Math.max(c.maxStreak,++c.streak);
  if(b===1)c.shield=18;
  if(b===2)c.grip=13;
  if(b===3)c.armor=12;
  boost(c,b===0||b===4?2.9:1.1);
 }else{c.wrong++;c.streak=0;}
 record(r,c,q.id,ok,'road');emit(r,c,'gate',{ok,id:q.id,b});c.gate++;
}
function service(r,c,input){
 const p=c.pit,q=pitLesson(r,c),sentence=byId[q.id];
 if(r.tick<p.unlock)return;
 if(p.chunk<sentence.parts.length){
  if(!q.chunks.includes(input.chunk)||input.chunk<p.chunk)return;
  if(input.chunk!==p.chunk){
   p.errors++;p.bad=input.chunk;p.unlock=r.tick+21;emit(r,c,'wrong');return;
  }
  p.chunk++;p.bad=-1;p.unlock=r.tick+5;emit(r,c,'bolt');
  if(p.chunk===sentence.parts.length){
   record(r,c,q.id,!p.errors,'pit');p.errors=0;p.unlock=r.tick+18;emit(r,c,'fixed',{id:q.id});
  }
  return;
 }
 const pump=q.fuel[p.filled];
 if(!pump.options.includes(input.answer))return;
 if(input.answer!==pump.id){
  p.errors++;p.bad=input.answer;p.unlock=r.tick+25;emit(r,c,'wrong');return;
 }
 record(r,c,pump.id,!p.errors,'fuel');p.errors=0;p.bad=-1;
 c.refills++;p.filled++;p.unlock=r.tick+9;emit(r,c,'fill');
 if(p.filled===p.total){
  c.serviceTime+=(r.tick-p.at)*STEP;c.stops++;c.fuel=TANK;c.pit=null;c.immune=1.9;c.v=13;c.gasGrace=.92;
  c.x=-4.2;c.s+=.08;emit(r,c,'release');
 }
}
function pitIn(r,c){
 c.s=nextPit(r,c);c.x=-5.15;c.dx=c.turn=c.v=c.heat=c.air=c.vy=c.boost=c.slip=c.shove=0;
 c.spike=-1;c.until=c.cool=0;c.slowed=c.spin=0;
 c.pit={at:r.tick,chunk:0,filled:0,total:TANK+(TANK-c.fuel),unlock:r.tick+15,bad:-1,errors:0};
 emit(r,c,'pit');
}
function hit(r,c,source,kind,x){
 if(c.finish||c.pit||c.immune||c.air>.55)return;
 if(c.shield||kind==='oil'&&c.grip||kind==='spike'&&c.armor){
  if(c.shield)c.shield=0;
  c.immune=.7;emit(r,c,'block');return;
 }
 c.hit++;source.hits++;c.slowed=kind==='oil'?1.2:1.48;c.immune=2.65;c.boost=0;
 c.spin=kind==='oil'?.76:.43;c.v*=.52;c.shove=x*10;
 emit(r,c,'hit',{kind});emit(r,source,'strike',{target:c.driver});
}
function special(r,c,input){
 if(r.tick>=c.until)c.spike=-1;
 const j=input.attack,ram=Number.isInteger(j)&&j>=0&&j<8;
 if(!ram&&!input.spill)return;
 if(!c.fuel||r.tick<c.cool||c.air>.4||c.spin>0||nextPit(r,c)-c.s<(ram?46:12)){
  emit(r,c,'blocked',{empty:!c.fuel});return;
 }
 c.fuel--;c.spent++;
 if(ram){
  c.spike=j;c.until=r.tick+60;c.cool=r.tick+88;
  const f=Math.cos(j*Math.PI/4);
  if(f>.35)c.v=Math.min(40,c.v+12*f);
  c.shove+=Math.sin(j*Math.PI/4)*8.8;
  emit(r,c,'attack',{dir:j});
 }else{
  r.items.push({s:c.s-1.65,x:c.x,life:6.4,owner:c.i});
  c.cool=r.tick+65;emit(r,c,'spill');
 }
}
function contacts(r){
 for(const c of r.cars){
  if(c.finish||c.pit||c.spike<0)continue;
  const x=Math.sin(c.spike*Math.PI/4),z=Math.cos(c.spike*Math.PI/4);
  for(const a of r.cars){
   if(a===c||a.pit||a.finish||Math.abs(a.air-c.air)>.7)continue;
   const dx=a.x-c.x,dz=gap(a.s,c.s,r.track.L),along=x*dx+z*dz;
   if(along>.42&&along<3.68&&Math.abs(dx*z-dz*x)<1.58)
    hit(r,a,c,'spike',Math.abs(x)>.3?x:dx<0?-1:1);
  }
 }
 for(let i=0;i<r.cars.length;i++)for(let j=i+1;j<r.cars.length;j++){
  const a=r.cars[i],b=r.cars[j];
  if(a.finish||b.finish||a.pit||b.pit||Math.abs(a.air-b.air)>.8||Math.abs(gap(a.s,b.s,r.track.L))>2.22)continue;
  const dx=b.x-a.x;
  if(Math.abs(dx)>=2.1)continue;
  const d=(2.1-Math.abs(dx))*(dx<0?-1:1)*.31;
  a.x=clamp(a.x-d*(a.armor?.1:1),-6.45,6.45);
  b.x=clamp(b.x+d*(b.armor?.1:1),-6.45,6.45);
 }
 for(const o of r.items){
  o.life-=STEP;
  for(const c of r.cars)if(!c.pit&&!c.finish&&c.i!==o.owner&&c.air<.4&&Math.abs(gap(o.s,c.s,r.track.L))<1.62&&Math.abs(c.x-o.x)<2.04){
   hit(r,c,r.cars[o.owner],'oil',c.x<o.x?-1:1);o.life=0;break;
  }
 }
 r.items=r.items.filter(q=>q.life>0);
}
export function aiInput(r,c){
 if(c.finish)return {};
 if(c.pit){
  const p=c.pit,q=pitLesson(r,c),i=p.chunk,n=byId[q.id],stage=i<n.parts.length;
  const speed=[1.34,1,.78][r.level]*(.92+.09*(c.driver%4)),j=stage?i:10+p.filled;
  if(r.tick-p.unlock<Math.round((stage?41:58)*speed*(.78+roll(r,c,j+232)*.52)))return {};
  if(!p.errors&&roll(r,c,j+332)<[.16,.09,.04][r.level]){
   if(!stage)return {answer:q.fuel[p.filled].options.find(x=>x!==q.fuel[p.filled].id)};
   if(i+1<n.parts.length)return {chunk:i+1};
  }
  return stage?{chunk:i}:{answer:q.fuel[p.filled].id};
 }
 const ds=nextGate(r,c)-c.s,pt=r.track.point(c.s+8);
 let target=clamp(pt.bend*100,-3.3,3.3)+(roll(r,c,92)-.5)*3;
 if(ds<76){
  const q=gateQuestion(r,c),yes=q.options.indexOf(byId[q.id].choices[0]);
  target=LANES[(yes+(roll(r,c,47)<[.42,.27,.12][r.level]?1:0))%3];
 }
 const water=mod(c.s,r.track.L)-r.track.river;
 if(water>-30&&water<52)target=3.1;
 const o=r.items.find(o=>o.owner!==c.i&&o.s>c.s&&o.s-c.s<19&&Math.abs(o.x-c.x)<2);
 if(o&&r.level&&roll(r,c,396)<.55)target=o.x>0?-3.5:3.5;
 const cmd={gas:true,turn:clamp((target-c.x-.11*c.dx)*.53,-1,1),drift:Math.abs(pt.bend)>.018&&r.level>0};
 if(c.fuel&&r.tick>=c.cool&&r.tick%45===c.i&&c.s>42&&roll(r,c,(r.tick-c.i)/45+512)<[.09,.14,.2][r.level]){
  const a=r.cars.find(a=>!a.finish&&!a.pit&&a!==c&&Math.abs(a.x-c.x)<3&&Math.abs(a.s-c.s)<9);
  if(a){
   if(a.s<c.s-3.2)cmd.spill=true;
   else cmd.attack=direction(a.x-c.x,c.s-a.s);
  }
 }
 return cmd;
}

const timers=['boost','immune','slowed','shield','grip','armor','skid','wall','spin','gasGrace'];
function drive(r,c,input){
 if(c.finish)return;
 if(c.pit){service(r,c,input);return;}
 for(const k of timers)if(c[k]>0)c[k]=Math.max(0,c[k]-STEP);
 special(r,c,input);
 const point=r.track.point(c.s),bend=clamp(point.bend*34,-1,1),local=mod(c.s,r.track.L);
 const turn=clamp(Number(input.turn)||0,-1,1);
 c.turn=mix(c.turn,turn,.25);
 const brake=!!input.brake,gas=!brake&&(input.gas||c.gasGrace>0);
 const drift=(input.drift||brake&&Math.abs(turn)>.25)&&Math.abs(bend)>.2&&!c.air&&!c.slowed&&c.v>12;
 if(drift){
  c.skid=.12;c.heat=Math.min(1.8,c.heat+STEP*(.93+.78*Math.abs(bend)));
 }else if(c.heat>0&&!c.skid){
  if(c.heat>=.36){boost(c,.53+c.heat);emit(r,c,'drift');}c.heat=0;
 }
 const push=bend*(c.grip||drift?.3:r.level?1.8:1)*(c.v/23)**2;
 const goal=c.turn*(c.slowed?6:11.8)*(drift?1.19:1)*Math.min(1,c.v/5)-push;
 c.dx=mix(c.dx,goal,.183);
 c.x+=(c.dx+c.shove)*STEP;c.shove*=.946;
 if(Math.abs(c.x)>6.45){
  if(!c.wall&&Math.abs(c.dx)>4&&!c.armor){c.v*=.79;c.wall=.87;emit(r,c,'wall');}
  c.x=clamp(c.x,-6.45,6.45);c.dx=c.shove=0;
 }
 c.water=local>r.track.river&&local<r.track.waterEnd&&c.x<.2&&!c.grip&&c.air<.4;
 if(c.air>0||c.vy>0){
  c.air+=c.vy*STEP;c.vy-=18*STEP;
  if(c.air<=0){c.air=c.vy=0;boost(c,.7);emit(r,c,'land');}
 }
 const drafting=r.cars.some(a=>!a.pit&&!a.finish&&a.s-c.s>2&&a.s-c.s<14&&Math.abs(a.x-c.x)<1.88);
 c.slip=clamp(c.slip+STEP*(drafting?1:-1.2),0,1.5);
 const human=r.humans.includes(c.i);
 const pace=human?23.6:[21.35,22.62,23.34][r.level]+(c.driver%5-2)*.22;
 const dash=c.spike>=0?Math.max(0,Math.cos(c.spike*Math.PI/4)):0;
 const top=pace+(c.boost?6.4:0)+(c.slip>.6?2.35:0)+dash*11
   -(drift?1:Math.abs(bend)*2.6)-(c.slowed?8:0)-(c.water?8:0)-(Math.abs(c.x)>5.93?4.1:0);
 const target=brake?(drift?16:0):gas?Math.max(5,top):dash?top:0;
 c.v+=clamp(target-c.v,-(brake?32:gas||dash?23:8.4)*STEP,(c.boost?22:15)*STEP);
 const prev=c.s;c.s+=c.v*STEP*(1+clamp(c.x*point.bend,-.09,.09));
 if(c.s>=nextGate(r,c))collect(r,c);
 if(c.s>=nextPit(r,c)){pitIn(r,c);return;}
 for(let j=0;j<3;j++){
  const at=[.194,.404,.826][j]*r.track.L;
  if(local<at&&local+(c.s-prev)>=at&&Math.abs(c.x-[-3.8,3.8,0][j])<2.3&&!c.air){
   boost(c,1.4);if(j===2)c.vy=7;emit(r,c,j===2?'ramp':'pad');
  }
 }
 if(prev<r.track.L&&c.s>=r.track.L&&r.laps>1)emit(r,c,'lap');
 if(c.s>=r.finish&&c.stops===r.laps){
  c.finish=r.t-(c.s-r.finish)/(c.v||1);c.s=r.finish;emit(r,c,'finish');
 }
}
// One command per human seat and tick. No wall clock or presentation in this loop.
export function stepRace(r,inputs=[]){
 r.events.length=0;r.tick++;r.t=r.tick*STEP;
 for(const c of r.cars)drive(r,c,r.humans.includes(c.i)?inputs[c.i]||{}:aiInput(r,c));
 contacts(r);rank(r);return r.events;
}
export function snapshot(r){const {track,events,lesson,...state}=r;return JSON.stringify(state);}
export function restore(s){
 const r=JSON.parse(s);if(r.v!==3)throw Error('Race version');
 return {...r,track:circuit(r.course),lesson:curriculum(r.seed,r.laps,r.level),events:[]};
}
