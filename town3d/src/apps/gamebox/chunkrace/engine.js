import {circuit,DRIVERS,clamp,gap,mix,mod} from './tracks.js';
import {root,nodes,actions,distractors} from './language.js';
export const STEP=1/60;
export const LANES=[-4.45,0,4.45];
export const EMPTY={turn:0,drift:false,fire:false,copy:false};
const hash=(v)=>{v=Math.imul(v^(v>>>16),0x45d9f3b);v=Math.imul(v^(v>>>16),0x45d9f3b);return (v^(v>>>16))>>>0;};
const roll=(r,c,i)=>hash(r.seed+c.driver*41387+c.gate*3697+i*167)/4294967296;
export const lapAt=(r,c)=>Math.max(1,Math.min(r.laps,1+Math.floor(c.s/r.track.L)));
export function choose(r,c){
 const p=nodes[c.node], list=p.edges.slice();
 if(!list.length)return [];
 const toRiver=mod(r.track.river-nextGate(r,c),r.track.L);
 let pick=0;
 const shuffle=a=>{for(let i=a.length-1;i>0;i--){let j=Math.floor(roll(r,c,++pick)*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
 shuffle(list);
 const prefer=xs=>{const m=list.findIndex(x=>xs.includes(x.token));if(m>=0)list.unshift(list.splice(m,1)[0]);};
 if(!c.node){
  if(c.gate===0)prefer(['I can']);else if(toRiver<185)prefer(["I'll"]);
 } else if(c.gate===1&&p.token==='I can')prefer(['jump']);
 else if(toRiver<132&&toRiver>15)prefer(['freeze','fly','flying']);
 else if(c.s<r.finish&&r.finish-c.s<175)prefer(['speed up','late','go','use']);
 let sel=list.slice(0,3);
 if(r.level>0&&distractors[p.phrase]&&!(c.gate===1&&r.level===1)){
  const a=distractors[p.phrase];sel[2]={id:-1,token:a[Math.floor(roll(r,c,31)*a.length)]};
 }
 if(c.gate===0){sel=[list[1],list[0],list[2]];}
 else if(sel.length===3)shuffle(sel);
 else if(sel.length===2)sel=[sel[0],null,sel[1]];
 else sel=[null,sel[0],null];
 return sel.map((e,i)=>e?{id:e.id,token:e.token,lane:i}:null);
}
export const nextGate=(r,c)=>r.stepGate*(c.gate+1);
function newOptions(r,c){
 c.choices=choose(r,c);
 c.aim=-1;c.intent=-1;
}
function setNode(r,c,id){c.node=id;c.ready=0;newOptions(r,c);}
export function createRace({course=0,level=0,driver=0,seed=1107,laps=2,humans=[0],order}={}){
 const track=circuit(course),n=Math.round(track.L/47);
 const r={v:1,course,track,level,seed:seed>>>0,tick:0,t:0,laps,finish:track.L*laps,stepGate:track.L/(n+.65),ice:0,rain:0,
  events:[],items:[],humans:[...humans],cars:[],order:[],serial:1,log:[]};
 const grid=order||[driver,...DRIVERS.map((_,i)=>i).filter(v=>v!==driver).sort((a,b)=>hash(a+seed)-hash(b+seed))];
 r.cars=grid.map((id,i)=>({i,driver:id,s:-Math.floor(i/2)*4-4,x:i%2===0?-2.1:2.1,v:0,dx:0,turn:0,
  node:0,gate:0,choices:[],lastInput:-360,aim:-1,ready:0,boost:0,heat:0,slip:0,slowed:0,immune:0,fog:0,giant:0,ghost:0,
  shield:0,reflect:0,fly:0,air:0,vy:0,bounce:0,magnet:0,eat:0,fire:0,copy:null,streak:0,maxStreak:0,
  collected:0,complete:0,missed:0,wrong:0,hit:0,place:0,finish:0,skid:0,oil:0,active:'',activeT:0,used:0,ramp:-100,water:false,bank:0}));
 for(const c of r.cars)newOptions(r,c);
 ranking(r);return r;
}
function ranking(r){
 r.order=r.cars.map(c=>c.i).sort((i,j)=>{
  let a=r.cars[i],b=r.cars[j];
  return a.finish||b.finish?(a.finish||1e9)-(b.finish||1e9)||i-j:b.s-a.s||Math.abs(a.x)-Math.abs(b.x)||i-j;
 });
 r.order.forEach((i,j)=>r.cars[i].place=j+1);
}
function emit(r,c,type,data={}){r.events.push({type,i:c.i,at:r.tick,...data});}
function grant(c,n){c.boost=Math.min(4.8,Math.max(c.boost,n)+Math.min(n,c.boost)*.3);}
export function targetLane(c){
 // Tapping calls that token to the kart. Contact cannot swap a language answer.
 const called=c.choices[c.intent];
 if(called)return called;
 let best=null,dist=99;
 for(const e of c.choices)if(e){
  const dx=Math.abs(c.x-LANES[e.lane]);if(dx<dist){best=e;dist=dx;}
 }
 if(c.magnet>0&&best?.id===-1)best=c.choices.find(e=>e&&e.id!==-1);
 return dist<2.32||c.magnet>0?best:null;
}
function collect(r,c){
 const e=targetLane(c),p=nodes[c.node];
 c.gate++;
 // Coasting is allowed, but unattended laps must not generate learning records.
 if(r.humans.includes(c.i)&&!c.magnet&&r.tick-c.lastInput>210){
  c.streak=0;newOptions(r,c);return;
 }
 if(e&&e.id>0){
  const n=nodes[e.id];
  c.collected++;c.maxStreak=Math.max(c.maxStreak,++c.streak);grant(c,.37+Math.min(.3,c.streak*.035));
  if(!p.power&&n.power)c.complete++;
  c.node=n.id;c.ready=0;
  if(r.humans.includes(c.i))emit(r,c,'word',{id:n.id,token:n.token,rank:n.rank});
 }else if(c.choices.length){
  c.streak=0;
  if(e?.id===-1){
   c.wrong++;const ok=c.choices.find(k=>k&&k.id>0);emit(r,c,'wrong',{bad:e.token,good:ok.token,id:ok.id,stem:p.phrase});
   if(r.humans.includes(c.i))r.log.push({player:c.i,mistake:e.token,id:ok.id,stem:p.phrase});
  }else{c.missed++;emit(r,c,'miss');}
 }
 newOptions(r,c);
}
function hit(r,c,attacker,kind){
 if(!c||c.finish||c.immune||c.ghost||c.fire||c.giant||c.fly||c.air>.85)return;
 if(c.eat){grant(c,1.9);emit(r,c,'eat');return;}
 if(c.shield>0){
  c.shield=0;grant(c,.65);emit(r,c,'block');
  if(c.reflect&&attacker&&attacker!==c){c.reflect=0;hit(r,attacker,null,'shot');}
  return;
 }
 if(kind==='bomb')c.fog=2.3;
 c.slowed=kind==='bomb'?.7:1.05;c.immune=2.95;c.v*=.68;c.hit++;
 emit(r,c,'hit',{by:attacker?.driver,kind});
}
function fire(r,c,copy){
 let n=nodes[c.node];if(copy){if(!c.copy)return;n=nodes[c.copy.id];}
 if(!n.power)return;
 const k=copy?1:n.rank,p=n.power,d=2.1+k*.83;
 const t=r.cars[r.order[0]===c.i?r.order[1]:r.order[0]], max=30+12*k;
 if(copy)c.copy=null;
 else {
  if(nextGate(r,c)-c.s<18)c.gate++;
  setNode(r,c,0);c.used++;
  if(r.humans.includes(c.i))r.log.push({player:c.i,id:n.id});
 }
 c.active=p;c.activeT=d;grant(c,.55+.13*k);c.slowed=0;
 switch(p){
 case 'boost':case 'jet':grant(c,d*(p==='boost'?.88:1.2));break;
 case 'draft':grant(c,d);c.magnet=d;break;
 case 'dash':grant(c,Math.min(4.8,1.8+.48*c.place+.35*k));break;
 case 'jump':c.vy=k>1?10:8.1;c.bounce=n.token==='twice'?1:0;grant(c,1.4*k);break;
 case 'fly':c.fly=d;c.altitude=2.52+.46*(k-1);c.vy=0;c.bounce=0;grant(c,d*.85);break;
 case 'ghost':c.ghost=d+1;grant(c,d*.79);break;
 case 'giant':c.giant=d;grant(c,d*.86);break;
 case 'guard':case 'shield':c.shield=d+4;c.reflect=p==='shield'?c.shield:0;break;
 case 'fire':c.fire=d;grant(c,d);break;
 case 'magnet':c.magnet=d+4;grant(c,d*.75);break;
 case 'ice':r.ice=10+2*k;grant(c,d*.92);break;
 case 'storm':r.rain=4+k;c.immune=5+k;grant(c,d*.65);break;
 case 'clear':r.rain=0;r.items=[];c.fog=0;grant(c,d);break;
 case 'eat':c.eat=d+2;c.magnet=d+2;grant(c,d*.72);break;
 case 'shock':for(const a of r.cars)if(a!==c&&Math.abs(a.s-c.s)<max)hit(r,a,c,p);grant(c,1.4);break;
 default:{
  const drop=n.phrase.includes('drop'),leader=n.phrase.includes('the leader');
  const nearest=r.cars.filter(a=>!a.finish&&a.s>c.s).sort((a,b)=>a.s-b.s)[0];
  const target=leader?t:nearest;
  const multi=p==='triple'||n.phrase.includes('three snowballs');
  for(let j=0;j<(multi?3:1);j++){
   const rear=drop||!target||target.s<c.s;
   const aim=p==='chase'||n.phrase.includes(' at ');
   r.items.push({num:r.serial++,type:p,owner:c.i,s:c.s+(rear?-1:1)*(1.9+j*1.3),x:clamp(c.x+(multi?j-1:0)*1.85,-6,6),vx:0,
    speed:drop?0:rear?-18:aim?48:42,life:drop?8:aim?6:3.1,target:aim&&target?target.i:-1});
  }
 }
 }
 emit(r,c,'action',{id:n.id,p,copy});
 if(!copy&&['fly','jump','boost','jet','ghost','fire','giant','draft','magnet'].includes(p)){
  for(const a of r.cars)if(a!==c&&c.s-a.s>0&&c.s-a.s<33&&Math.abs(c.x-a.x)<3.35)a.copy={id:n.id,t:2.4,by:c.driver};
 }
}
function updateItems(r){
 for(const o of r.items){
  o.life-=STEP;const target=r.cars[o.target];
  if(target){o.x+=clamp(target.x-o.x,-11*STEP,11*STEP);o.speed=target.s>=o.s?48:-26;}
  o.s+=o.speed*STEP;
  for(const a of r.cars){
   if(a.i===o.owner||a.finish||a.air>.9||a.ghost)continue;
   if(Math.abs(a.s-o.s)<1.6&&Math.abs(a.x-o.x)<(o.type==='bomb'?2.4:1.45)){
    hit(r,a,r.cars[o.owner],o.type);o.life=-1;break;
   }
  }
 }
 r.items=r.items.filter(o=>o.life>0).slice(-24);
}
export function aiInput(r,c){
 if(c.finish)return EMPTY;
 if(c.aim===-1){
  let valid=c.choices.filter(e=>e&&e.id>0);
  const u=roll(r,c,40),fail=roll(r,c,46)<[.26,.14,.06][r.level];
  c.aim=fail?Math.floor(roll(r,c,231)*3):valid[Math.floor(u*valid.length)]?.lane??1;
 }
 let target=LANES[c.aim]+(roll(r,c,42)-.5)*1.7;
 let river=mod(c.s,r.track.L)-r.track.river;
 if(river> -24&&river<54&&!r.ice&&!c.fly)target=2.9;
 const p=nodes[c.node],ds=nextGate(r,c)-c.s;
 let use=p.power&&c.ready>.43&&(!p.edges.length||c.ready>2.8||roll(r,c,47)<.56||r.finish-c.s<65);
 return {turn:clamp((target-c.x-.13*c.dx)*.58,-1,1),drift:Math.abs(r.track.point(c.s).bend)>.015&&ds>14&&r.level>0,fire:!!use,copy:c.copy&&c.copy.t<1.3&&roll(r,c,48)<.28};
}
const timers=['boost','immune','slowed','fly','magnet','ghost','giant','fire','shield','reflect','eat','fog','activeT','skid','oil'];
function drive(r,c,input){
 if(c.finish)return;
 for(const key of timers)if(c[key]>0)c[key]=Math.max(0,c[key]-STEP);
 c.ready+=STEP;
 if(c.copy&&(c.copy.t-=STEP)<=0)c.copy=null;
 c.intent=input.pick&&Number.isInteger(input.lane)&&c.choices[input.lane]?input.lane:-1;
 if(input.copy&&c.copy)fire(r,c,true);else if(input.fire)fire(r,c,false);
 if(input.turn||input.pick||input.fire||input.copy)c.lastInput=r.tick;
 const turn=clamp(Number(input.turn)||0,-1,1),steer=turn*(input.drift?1.17:1);
 c.turn=mix(c.turn,steer,.22);
 const pos=r.track.point(c.s),curve=clamp(pos.bend*40,-1,1),local=mod(c.s,r.track.L);
 const drift=input.drift&&(Math.abs(turn)>.19||Math.abs(curve)>.29)&&!c.air&&!c.slowed&&c.v>12;
 if(drift){c.skid=.12;c.heat=Math.min(1.8,c.heat+STEP*(.68+.7*Math.abs(curve)));}
 else if(c.heat>0&&!c.skid){
  if(c.heat>=.45){grant(c,c.heat*.94);emit(r,c,'drift');}
  c.heat=0;
 }
 const safe=c.ghost||c.fly||c.fire||c.giant;
 const wet=r.rain>0&&!safe&&!c.immune&&!c.shield;
 const onRiver=local>r.track.river&&local<r.track.waterEnd;
 c.water=!!(onRiver&&!r.ice&&c.x<.2&&!safe&&c.air<.4);
 if(onRiver&&r.ice&&c.x<.2)grant(c,.42);
 const human=r.humans.includes(c.i);
 const push=curve*(r.level?1.35:.64)*(c.v/23)**2;
 const goal=c.turn*(c.slowed?6:11.5)-push*(drift?.4:1);
 c.dx=mix(c.dx,goal,wet?.093:.147);
 c.x+=c.dx*STEP;
 if(Math.abs(c.x)>6.46){
  if(!safe&&c.oil<=0&&Math.abs(c.dx)>5){c.v*=.86;c.oil=.8;emit(r,c,'wall');}
  c.x=clamp(c.x,-6.46,6.46);c.dx=0;
 }
 if(c.fly)c.air=mix(c.air,c.altitude,.074);
 else if(c.air>0||c.vy>0){
  c.air+=c.vy*STEP;c.vy-=18*STEP;
  if(c.air<=0){c.air=0;c.vy=c.bounce?8:0;c.bounce=0;grant(c,.69);emit(r,c,'land');}
 }
 const drafting=r.cars.some(a=>a!==c&&a.s-c.s>2&&a.s-c.s<13&&Math.abs(a.x-c.x)<1.75&&!a.finish);
 c.slip=clamp(c.slip+STEP*(drafting?1:-1.2),0,1.45);
 const pace=human?21.9:[20.55,21.17,21.73][r.level]+(c.driver%5-2)*.27;
 const tar=pace+(c.boost>0?6.2:0)+(c.slip>.6?2:0)+(c.fly?1.4:0)+(c.fire?1.2:0)
   -(drift?.82:Math.abs(curve)*1.6)-(c.slowed?9:0)-(c.water?9:0)-(wet?1.2:0)
   -(!safe&&Math.abs(c.x)>5.98?3.65:0);
 c.v+=clamp(tar-c.v,-21*STEP,13*STEP);
 const prev=c.s;
 c.s+=c.v*STEP*(1+clamp(c.x*pos.bend,-.09,.09));
 const ds=nextGate(r,c);
 if(c.s>=ds&&ds<r.finish-8)collect(r,c);
 if(nodes[c.node].power&&((!human&&c.ready>3.9)||(human&&r.level===0&&(c.ready>(c.choices.length?2.7:0.77)||r.finish-c.s<20))))fire(r,c,false);
 for(let j=0;j<3;j++){
  const at=[.194,.404,.826][j]*r.track.L;
  if(local<at&&local+(c.s-prev)>=at&&Math.abs(c.x-[-3.8,3.8,0][j])<2.3&&!c.air){
   grant(c,1.22);if(j===2)c.vy=7;emit(r,c,j===2?'ramp':'pad');
  }
 }
 if(prev<r.track.L&&c.s>=r.track.L&&r.laps>1)emit(r,c,'lap');
 if(c.s>=r.finish){
  c.finish=r.t-(c.s-r.finish)/(c.v||1);c.s=r.finish;emit(r,c,'finish');
 }
}
// No wall clock, RNG state, presentation or network calls in the simulation.
// Record commands as {tick, slot, turn, pick, lane, drift, fire, copy}; missing human input is neutral.
export function stepRace(r,inputs=[]){
 r.events.length=0;r.tick++;r.t=r.tick*STEP;
 r.ice=Math.max(0,r.ice-STEP);r.rain=Math.max(0,r.rain-STEP);
 for(const c of r.cars)drive(r,c,r.humans.includes(c.i)?inputs[c.i]||EMPTY:aiInput(r,c));
 for(let i=0;i<r.cars.length;i++)for(let j=i+1;j<r.cars.length;j++){
  const a=r.cars[i],b=r.cars[j];
  if(a.finish||b.finish||a.ghost||b.ghost||Math.abs(a.air-b.air)>.8||Math.abs(a.s-b.s)>2.1)continue;
  const radius=a.giant||b.giant?2.62:2.02,dx=b.x-a.x;
  if(Math.abs(dx)>=radius)continue;
  if(a.giant||a.fire)hit(r,b,a,'ram');if(b.giant||b.fire)hit(r,a,b,'ram');
  const d=(radius-Math.abs(dx))*(dx<0?-1:1)*.23;
  a.x=clamp(a.x-d,-6.45,6.45);b.x=clamp(b.x+d,-6.45,6.45);
 }
 updateItems(r);ranking(r);return r.events;
}
export function snapshot(r){const {track,events,...state}=r;return JSON.stringify(state);}
export function restore(s){
 const r=JSON.parse(s);if(r.v!==1)throw Error('Race version');
 return {...r,track:circuit(r.course),events:[]};
}

