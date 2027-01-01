import * as P from '../games/billiards/phys.js';
export {cast} from './cast.js';
const {R,W2,L2,POCKETS}=P;
export const CROWN=8;
export const empty=()=>Array(6).fill(-1);
export const count=(owners,i)=>owners.filter(x=>x===i).length;
export const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const angle=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
export const gap=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export const stepTime=1/90;
const layout=[[0,-.78],[-.316,-.39],[.37,-.33],[.23,.20],[-.42,.78],[.47,.84],[-.29,.38],[.21,.57],[0,.035],[-.46,-.91],[.39,-.98],[.03,1.06]];
export function rack(rng=Math.random){
 const flip=rng()>.5?1:-1;
 return layout.map(([x,z],i)=>P.mkBall(i,i?flip*x+(rng()-.5)*.116:0,z+(i?(rng()-.5)*.14:0)));
}
function putBack(balls,b,x,z){
 const set=(x,z)=>{if(P.freeAt(balls,x,z,b)){Object.assign(b,P.mkBall(b.n,x,z));return true}};
 if(set(x,z))return;
 for(let i=1;i<280;i++){
  const r=.06*Math.sqrt(i);
  if(set(x+r*Math.sin(i*2.4),z+r*Math.cos(i*2.4)))return;
 }
}
export function respot(balls){
 for(const b of [balls[CROWN],balls[0]]){
  if(!b.on||Math.abs(b.x)>W2-R||Math.abs(b.z)>L2-R)putBack(balls,b,0,b.n?0:-.78);
 }
 const left=balls.filter(b=>b.on&&b.n&&b.n!==CROWN).length;
 if(left<3)for(const b of balls.slice(1))if(!b.on)putBack(balls,b,...layout[b.n]);
}
function clear(balls,from,to,skip){
 const dx=to.x-from.x,dz=to.z-from.z,d=dx*dx+dz*dz;
 if(!d)return false;
 return !balls.some(b=>{
  if(!b.on||!b.n||b===skip)return false;
  const u=clamp(((b.x-from.x)*dx+(b.z-from.z)*dz)/d);
  return Math.hypot(b.x-from.x-u*dx,b.z-from.z-u*dz)<R*2.005;
 });
}
const rails=[['x',W2-R],['x',-W2+R],['z',L2-R],['z',-L2+R]];
// Ghost-ball targets including a one-cushion kick. Account for the cushion restitution.
export function options(balls,only=0){
 const c=balls[0],out=[];
 for(const b of balls.slice(1)){
  if(!b.on||only&&only!==b.n)continue;
  for(let k=0;k<6;k++){
   const p=POCKETS[k],end={x:p.aimx,z:p.aimz};
   if(!clear(balls,b,end,b))continue;
   const d=dist(b,end),u=(end.x-b.x)/d,v=(end.z-b.z)/d;
   const ghost={x:b.x-2*R*u,z:b.z-2*R*v};
   if(Math.abs(ghost.x)>W2-R||Math.abs(ghost.z)>L2-R)continue;
   const add=(via,bank)=>{
    const cut=((ghost.x-via.x)*u+(ghost.z-via.z)*v)/dist(via,ghost);
    if(cut<.36)return;
    out.push({n:b.n,k,bank,a:angle(c,bank?via:ghost),score:cut*2.5-d*.54-dist(c,via)*.5-dist(via,ghost)*.7-(bank?.7:0),ghost});
   };
   if(clear(balls,c,ghost,b))add(c,false);
   for(const [axis,side] of rails){
    const other=axis==='x'?'z':'x',t=Math.abs(side-c[axis]),s=Math.abs(side-ghost[axis]);
    const via={[axis]:side,[other]:c[other]+(ghost[other]-c[other])*t/(t+s*1.05)};
    if(Math.abs(via[other])>(axis==='x'?L2:W2)-.1||axis==='x'&&Math.abs(via.z)<.08)continue;
    if(clear(balls,c,via,null)&&clear(balls,via,ghost,b))add(via,true);
   }
  }
 }
 return out.sort((a,b)=>b.score-a.score);
}
export const power=p=>.46+4.25*p;
const speed=b=>Math.hypot(b.vx,b.vz);
export const opposing=[3,2,1,0,5,4];
export const towards=(b,p)=>angle(b,{x:p.aimx,z:p.aimz});
export function nearby(b,filter=()=>true){
 return POCKETS.map((p,k)=>({k,d:dist(b,p)})).filter(q=>filter(q.k)).sort((a,b)=>a.d-b.d)[0];
}
// Intentional pocket shots are resolved in physical event order. Ownership
// freezes at the instant the Crown falls, even if another ball is rolling.
export function pocket(state,n,p){
 const {owners,player,skill,shield}=state,old=owners[p];
 if(n===0||n>=12)return {type:n?'echo':'cue'};
 if(n===CROWN){
  if(old!==-1)state.winner=old;
  return {type:old===-1?'neutral':'crown',old};
 }
 const flips=[];
 function claim(k){
  const prev=owners[k];
  if(prev===player||prev!==-1&&prev===shield)return;
  owners[k]=player;
  if(prev!==-1)state.stolen++;
  flips.push({k,prev});
 }
 claim(p);
 if(skill===7&&!state.mirrored){claim(opposing[p]);state.mirrored=true}
 return {type:flips.length?'claim':old===player?'keep':'blocked',flips,old};
}
const kick=(b,a,v)=>P.strike(b,a,v,0,0);
function boost(b,dx,dz){
 b.vx+=dx;b.vz+=dz;
 const k=Math.min(1,5.3/Math.max(speed(b),.01));b.vx*=k;b.vz*=k;
}
function ghosts(balls,a,p){
 const c=balls[0];
 for(const dir of [-1,1]){
  const b=P.mkBall(balls.length,c.x,c.z);
  let r=.068;
  for(let i=0;i<74;i++){
   const theta=a+dir*(Math.PI/2+i*.59);r=.068+.006*Math.floor(i/3);
   const x=c.x+Math.sin(theta)*r,z=c.z+Math.cos(theta)*r;
   if(P.freeAt(balls,x,z,b)){b.x=x;b.z=z;break}
  }
  kick(b,a+dir*.32,power(p)*.94);balls.push(b);
 }
}
// While passing through a ball the cue still hits the rail, but it must not
// collide again with the same ball on every substep. Use the shared table
// solver for each group and transfer the normal impulse once per target.
function lightning(balls,hits,ev){
 const [cue,...others]=balls,solo=[cue];
 const n=Math.max(2,Math.ceil(Math.max(...balls.map(speed))*stepTime/(R*.2)));
 for(let i=0;i<n;i++){
  const passing=others.some(b=>b.on&&hits.has(b.n)&&dist(b,cue)<2*R);
  if(!cue.on||hits.size>=2&&!passing){P.step(balls,stepTime/n,ev);continue}
  P.step(solo,stepTime/n,ev);P.step(others,stepTime/n,ev);
  if(!cue.on||hits.size>=2)continue;
  for(const b of others){
   if(!b.on||hits.has(b.n))continue;
   const d=dist(b,cue);if(d>=2*R||d<.00001)continue;
   const nx=(b.x-cue.x)/d,nz=(b.z-cue.z)/d;
   const v=(cue.vx-b.vx)*nx+(cue.vz-b.vz)*nz;
   if(v<.01)continue;
   hits.add(b.n);ev.push({t:'hit',a:0,b:b.n,v,bolt:true});
   boost(b,nx*v*.69,nz*v*.69);cue.vx*=.97;cue.vz*=.97;
   if(hits.size===2)break;
  }
 }
}
// A short aim forecast, full shot and CPU search use the same fixed-step rules.
// A CPU probe skips allocating film frames.
export function shoot(input,{a,p=.57,x=0,y=0,skill=-1,owners=empty(),player=0,shield=-1},preview=false){
 const balls=P.clone(input),c=balls[0],crown=balls[CROWN],events=[],pots=[],frames=[];
 const rule={owners:owners.slice(),player,shield,skill,winner:-1,stolen:0};
 const probing=preview==='cpu';
 let first=-1,scratch=false,now=0,second=0,purified=false,curved=false;
 const pierced=new Set(),railTimes=[];
 const pack=()=>{if(!probing)frames.push(balls.map(b=>[b.x,b.z,b.on,b.wx,b.wy,b.wz]))};
 const emit=(kind,b,extra={})=>events.push({kind,t:now,n:b.n,x:b.x,z:b.z,...extra});
 const magic=(b,tag,targets=[])=>emit('magic',b,{tag,targets:targets.map(q=>({x:q.x,z:q.z}))});
 P.strike(c,a,power(p)*(skill===0?1.24:1),x,y);
 if(skill===11){ghosts(balls,a,p);magic(c,'分身',balls.slice(12))}
 if(skill===9)magic(c,'鉄壁');
 if(skill===5)magic(c,'記録');
 if(skill===15)magic(c,'透過');
 const transparent=skill===15?balls.filter(b=>b.n&&b.n!==CROWN&&b.on):[];
 function contact(b){
  first=b.n;
  if(skill===1){
   const close=balls.filter(q=>q.n&&q.on&&q!==b).sort((u,v)=>dist(u,b)-dist(v,b)).slice(0,3);
   magic(b,'桜花',close);
   for(const q of close){
    const d=dist(q,b);boost(q,1.83*(q.x-b.x)/d,1.83*(q.z-b.z)/d);
   }
  }else if(skill===2)magic(b,'月蝕');
  else if(skill===4){
   const h=Math.atan2(b.vx,b.vz);
   const best=POCKETS.slice().sort((u,v)=>Math.abs(gap(towards(b,u),h))-Math.abs(gap(towards(b,v),h)))[0];
   magic(b,'花丸',[best]);kick(b,towards(b,best),Math.max(1.69,speed(b)));
  }else if(skill===8){
   const haul=balls.filter(q=>q.n&&q.on&&q.n!==CROWN)
    .map(q=>({q,...nearby(q)})).filter(v=>v.d<.46).sort((u,v)=>u.d-v.d).slice(0,2);
   magic(b,haul.length?'回収 ×'+haul.length:'範囲外',haul.map(v=>v.q));
   for(const {q,k} of haul)kick(q,towards(q,POCKETS[k]),1.72);
  }else if(skill===12)second=now+.62;
  else if(skill===13&&b.n!==CROWN){
   magic(b,'転移',[crown]);
   for(const key of ['x','z','vx','vz','wx','wy','wz','pk','on']){
    const tmp=b[key];b[key]=crown[key];crown[key]=tmp;
   }
  }else if(skill===14){
   magic(b,'大潮');
   for(const q of balls)if(q.n&&q.on)boost(q,Math.sin(a)*1.24,Math.cos(a)*1.24);
  }
 }
 pack();
 const max=probing?590:preview?223:850;
 for(let i=1;i<=max;i++){
  now=i*stepTime;
  if(skill===6&&first===-1&&c.on&&now<.8){
   const rad=stepTime*1.44*(x<0?1:-1),u=Math.sin(rad),v=Math.cos(rad);
   const rot=(m,n)=>[m*v+n*u,n*v-m*u];
   [c.vx,c.vz]=rot(c.vx,c.vz);[c.wx,c.wz]=rot(c.wx,c.wz);
  }
  if(skill===2&&first>=0&&now<3.7){
   for(const b of balls)if(b.on&&b.n&&speed(b)>.025){
    const {k,d}=nearby(b);if(d>.52)continue;
    const u=POCKETS[k],s=(1-d/.52)*11.5*stepTime/Math.max(d,.025);
    boost(b,(u.aimx-b.x)*s,(u.aimz-b.z)*s);
   }
  }
  if(second&&now>=second){
   if(c.on){kick(c,a,power(p)*.94);magic(c,'二段オチ！')}
   second=0;
  }
  const ev=[];
  if(first===-1)for(const q of transparent)q.on=false;
  if(skill===0)lightning(balls,pierced,ev);else P.advance(balls,stepTime,ev);
  if(first===-1)for(const q of transparent)q.on=true;
  for(const e of ev){
   if(e.t==='hit'){
    if(e.v<.035)continue;
    const b=balls[e.b];
    emit('hit',b,{other:e.a,v:e.v});
    if(e.a===0&&first===-1)contact(b);
    if(e.bolt)magic(b,'貫通');
    if(skill===10&&!purified&&e.a===0&&e.b===CROWN){
     const nearest=nearby(crown,k=>rule.owners[k]===1-player);
     if(nearest){
      purified=true;
      if(shield!==1-player)rule.owners[nearest.k]=-1;
      magic(b,shield===1-player?'鉄壁':'浄化',[POCKETS[nearest.k]]);
      emit('clear',b,{p:nearest.k,owners:rule.owners.slice()});
     }
    }
   }else if(e.t==='rail'){
    const b=balls[e.n];
    if(e.v>.08&&now-(railTimes[e.n]??-1)>.044){
     railTimes[e.n]=now;emit('rail',b,{v:e.v});
     if(skill===16&&e.n===0&&!curved&&crown.on){
      curved=true;magic(b,'急旋回',[crown]);kick(c,angle(c,crown),Math.max(speed(c)*1.14,2.84));
     }
    }
   }else if(e.t==='pot'){
    const b=balls[e.n],info=pocket(rule,e.n,e.p);
    if(!e.n)scratch=true;
    const note={p:e.p,...info,owners:rule.owners.slice()};
    if(e.n&&e.n<12)pots.push({n:e.n,...note});
    emit('pot',b,note);
    if(rule.winner!==-1)break;
   }
  }
  pack();
  if(rule.winner!==-1||(!second&&i>3&&!balls.some(b=>b.on&&speed(b)>.028)))break;
 }
 balls.length=input.length;
 for(const b of balls)b.vx=b.vz=b.wx=b.wy=b.wz=0;
 const gained=count(rule.owners,player)-count(owners,player);
 const undo=skill===5&&rule.winner!==player&&(rule.winner!==-1||!gained);
 const encore=skill===3&&rule.stolen>0&&rule.winner===-1;
 return {balls:undo?P.clone(input):balls,frames,events,pots,first,scratch,last:now,skill,
  owners:undo?owners.slice():rule.owners,winner:undo?-1:rule.winner,stolen:rule.stolen,
  undo,encore,extra:undo||encore,gained,shield:skill===9?player:-1};
}
// Solve the rebound with the actual spin and cushion friction. Walking the cue ball
// alone is cheaper than running a full rack for every adjustment to a bank.
export function bankAngle(balls,route,aim,skill){
 const goal=route.ghost;
 function deviation(a){
  const b={...balls[0]},solo=[b],ev=[];
  P.strike(b,a,power(aim.p)*(skill===0?1.32:1),aim.x,aim.y);
  let best=Infinity,off;
  for(let j=0;j<180&&b.on&&speed(b)>.06;j++){
   P.advance(solo,stepTime,ev);
   if(!ev.length)continue;
   if(ev.length>1||!b.on)break;
   const dx=goal.x-b.x,dz=goal.z-b.z,d=dx*dx+dz*dz;
   if(d>best)break;
   best=d;off=(dx*b.vz-dz*b.vx)/speed(b);
  }
  return best<.1?off:undefined;
 }
 let a=route.a;
 for(let k=0;k<3;k++){
  const d=deviation(a);
  if(d==null||Math.abs(d)<.00035)break;
  const slope=(deviation(a+.004)-d)/.004;
  if(!Number.isFinite(slope)||Math.abs(slope)<.15)break;
  a-=clamp(d/slope,-.044,.044);
 }
 return a;
}

// Evaluate a few real shots per animation frame while the opponent lines up.
// "Hard" sees additional banks. Both levels play for the Crown, including
// denying a direct win that the other player would inherit on the next turn.
export function* planCPU(balls,owners,skill=-1,shield=-1,hard=false,rng=Math.random){
 const all=options(balls);
 const value=o=>o.score+(o.n===CROWN?(owners[o.k]===1?28:-6):owners[o.k]===0?3.6:owners[o.k]===1?-2:1.9);
 const cmp=(a,b)=>value(b)-value(a);
 const list=all.slice().sort(cmp);
 const candidates=[],seen=new Set();
 function add(o,id=-1,p=.52){
  if(!o)return;
  const key=[o.n,o.k,o.bank,id].join();
  if(seen.has(key))return;
  seen.add(key);
  const err=(rng()-.5)*(hard?.003:.026);
  const a=(o.bank?bankAngle(balls,o,{p,x:0,y:0},id):o.a)+err;
  candidates.push({a,p,skill:id,x:0,y:0});
 }
 for(const o of list.slice(0,hard?10:5))add(o,-1,.4+.19*rng());
 if(skill!==-1){
  let special=list.slice();
  if(skill===13)special.sort((a,b)=>((owners[b.k]===1)-(owners[a.k]===1))*15+b.score-a.score);
  if(skill===15)special=options(balls.map(b=>({...b,on:b.on&&(b.n===0||b.n===CROWN)})),CROWN).sort(cmp);
  for(const o of special.slice(0,hard?6:3))add(o,skill,.53);
  if([10,15].includes(skill))add({n:CROWN,k:-1,a:angle(balls[0],balls[CROWN])},skill);
  if(skill===16)add({n:CROWN,k:-2,a:Math.PI*.51},skill);
 }
 // No clear pot: attack the crown from an angle, rather than repeatedly missing.
 const center=angle(balls[0],balls[CROWN]);
 candidates.push({a:center+(rng()-.5)*.064,p:.44+rng()*.24,skill:-1,x:0,y:0});
 if(!list.length)for(const b of balls.filter(b=>b.on&&b.n).slice(0,5))add({n:b.n,k:-1,a:angle(balls[0],b)});
 let best=-Infinity,shot=candidates[0];
 for(const s of candidates){
  const f=shoot(balls,{...s,player:1,owners,shield},'cpu');
  if(f.winner===1)return s;
  let score=f.gained*6+f.stolen*3+(f.encore?16:0)+(f.first>0?1.6:-1);
  if(f.winner===0)score=-999;
  else{
   respot(f.balls);
   const lanes=options(f.balls,CROWN);
   if(!f.extra&&lanes.some(o=>f.owners[o.k]===0&&!o.bank))score-=hard?14:7;
   if(f.extra&&lanes.some(o=>f.owners[o.k]===1))score+=20;
   if(s.skill===9&&count(f.owners,1)>1)score+=5;
   if(s.skill===6&&f.first===CROWN&&count(f.owners,1)>1)score+=2;
   if(s.skill===10&&count(f.owners,0)<count(owners,0))score+=6;
   if(s.skill===5&&f.undo)score-=4;
   if(f.first===CROWN&&count(owners,1)>=2)score+=2;
   score-=s.skill>=0?3:0;
   score-=f.scratch?2:0;
   score+=rng()*(hard?1:5);
  }
  if(score>best){shot=s;best=score}
  yield;
 }
 return shot;
}
