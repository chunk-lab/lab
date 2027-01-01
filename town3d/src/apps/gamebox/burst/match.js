import * as P from '../games/billiards/phys.js';
const {R,W2,L2,POCKETS}=P;
export const cast=[
 {id:'sora',name:'そら',en:'SORA',color:'#39ecff',shade:'#1765ff',skill:'雷光ブレイク',kanji:'雷',move:'THUNDER BOLT',desc:'手球が３球まで貫通。１球につき追加６ダメージ！'},
 {id:'hana',name:'はな',en:'HANA',color:'#ff91cb',shade:'#ff1666',skill:'桜花連弾',kanji:'花',move:'PETAL STORM',desc:'花が３球に連鎖！ 近くの球も弾き、１球につき５ダメージ。'},
 {id:'luna',name:'ルナ',en:'LUNA',color:'#c99aff',shade:'#813bff',skill:'月蝕グラビティ',kanji:'月',move:'ECLIPSE',desc:'動いた的球を穴に引き寄せ、落ちた球ごとに追加８ダメージ。'},
 {id:'hikari_idol',name:'ヒカリ',en:'HIKARI',color:'#ffe956',shade:'#ff6740',skill:'スターアンコール',kanji:'星',move:'ENCORE!',desc:'３拍のライブ攻撃で１５ダメージ。的球がビートで再加速！'}
];
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const dist=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z);
export const angle=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
export const gap=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export const stepTime=1/90;
export function rack(){
 // The first two long diagonals give a new player a choice of opening shot.
 return [[0,-.78],[-.316,-.39],[.37,-.33],[.14,.13],[-.42,.78],[.47,.84],[-.29,.38],[.28,.48],[.015,.78],[-.46,-.91],[.39,-.98],[.03,1.06]].map(([x,z],i)=>P.mkBall(i,x,z));
}
export function respot(balls){
 const c=balls[0];
 if(!c.on || Math.abs(c.x)>W2-R || Math.abs(c.z)>L2-R){
  for(let i=0;i<50;i++){
   const z=-.78+.04*i;
   if(P.freeAt(balls,0,z,c)){Object.assign(c,P.mkBall(0,0,z));break}
  }
 }
 if(balls.filter(b=>b.on).length<4){
  const layout=rack();
  for(const b of balls.slice(1))if(!b.on){
   const spot=layout.slice(1).find(p=>P.freeAt(balls,p.x,p.z,b));
   if(spot)Object.assign(b,P.mkBall(b.n,spot.x,spot.z));
  }
 }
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
export function damage(pots){
 const multi=pots.length>=2?2:1;
 return pots.reduce((t,p)=>t+(10+5*Math.min(2,p.rails))*(p.chain?2:1)*multi,0);
}
// Run once on release. The cinematic, CPU and aim preview use exactly the same event stream.
export function shoot(input,{a,p=.57,x=0,y=0,skill=-1},preview=false){
 const balls=P.clone(input),c=balls[0],events=[],pots=[],frames=[],paths=balls.map(()=>({rails:0,chain:false,from:-1})),pierced=new Set();
 let first=-1,bonus=0,scratch=false,last=0,pulse=0,nextBeat=0,acc=0;
 const pack=()=>balls.map(b=>[b.x,b.z,b.on,b.wx,b.wy,b.wz]);
 const emit=(kind,b,extra={})=>events.push({kind,t:acc,n:b.n,x:b.x,z:b.z,...extra});
 const push=(b,dx,dz)=>{b.vx+=dx;b.vz+=dz;const k=Math.min(1,5.7/(speed(b)||1));b.vx*=k;b.vz*=k};
 P.strike(c,a,power(p)*(skill===0?1.32:1),x,y);
 const max=preview?235:860;
 frames.push(pack());
 for(let i=1;i<=max;i++){
  acc=i*stepTime;
  if(skill===2&&first>=0&&acc<4){
   for(const b of balls.slice(1)){
    if(!b.on||speed(b)<.035)continue;
    let near=.54,pk=null;
    for(const pt of POCKETS){const d=dist(b,pt);if(d<near){near=d;pk=pt}}
    if(pk){
     const amp=(1-near/.54)*7.5*stepTime/near;
     push(b,(pk.aimx-b.x)*amp,(pk.aimz-b.z)*amp);
    }
   }
  }
  if(skill===3&&pulse>0&&acc>=nextBeat){
   const b=balls[first];
   for(const q of balls)if(q.on&&q.n&&speed(q)>.02)push(q,.58*q.vx/speed(q),.58*q.vz/speed(q));
   emit('beat',b,{count:4-pulse});bonus+=5;pulse--;nextBeat=acc+.34;
  }
  const ev=[],vx=c.vx,vz=c.vz;
  P.advance(balls,stepTime,ev);
  for(const e of ev){
   if(e.t==='hit'){
    const b=balls[e.b],h=balls[e.a];
    if(e.v<.035)continue;
    if(!e.a&&first===-1){
     first=b.n;
     if(skill===1){
      const near=balls.filter(q=>q.on&&q.n&&q!==b).sort((r,s)=>dist(r,b)-dist(s,b)).slice(0,2);
      emit('flower',b,{targets:near.map(q=>({n:q.n,x:q.x,z:q.z}))});
      bonus+=5*(near.length+1);
      for(const q of near){
       const d=dist(q,b);
       push(q,1.75*(q.x-b.x)/d,1.75*(q.z-b.z)/d);
       paths[q.n].from=b.n;
      }
     }
     if(skill===3){pulse=3;nextBeat=acc}
    }
    if(!e.a&&skill===0&&pierced.size<3&&!pierced.has(e.b)){
     pierced.add(e.b);bonus+=6;
     c.vx=vx*.94;c.vz=vz*.94;
     emit('bolt',b,{count:pierced.size});
    }
    // Transfer credit only along the actual contact route, never between unrelated balls.
    const [src,dst]=!e.a||speed(b)>=speed(h)?[h,b]:[b,h];
    if(paths[dst.n].from<0||speed(dst)>speed(src)){
     const old=paths[src.n];
     paths[dst.n]={rails:old.rails,chain:old.chain||src.n!==0,from:src.n};
    }
    emit('hit',b,{other:h.n,v:e.v});
   }else if(e.t==='rail'){
    const b=balls[e.n],route=paths[e.n];
    if(e.v>.06&&acc-(route.prev??-1)>.045){
     route.prev=acc;route.rails=Math.min(2,route.rails+1);
     emit('rail',b,{level:route.rails,v:e.v});
    }
   }else{
    const b=balls[e.n],info={...paths[e.n],n:e.n,p:e.p};
    if(!e.n)scratch=true;else{pots.push(info);if(skill===2)bonus+=8}
    emit('pot',b,info);
   }
  }
  frames.push(pack());
  if(!pulse&&!balls.some(b=>b.on&&speed(b)>.028)&&i>3)break;
 }
 for(const b of balls)b.vx=b.vz=b.wx=b.wy=b.wz=0;
 last=acc;
 return {balls,frames,events,pots,first,scratch,bonus,hit:damage(pots)+bonus,last,skill};
}
// Evaluate a bounded number of real shots. Easy AI sometimes leaves a cut too thick.
export function cpu(balls,skill,hard=false){
 const choices=options(balls);
 let best=-Infinity,shot=null;
 for(let i=0;i<(hard?12:4);i++){
  const o=choices[i%Math.max(choices.length,1)];
  const a=o?o.a:angle(balls[0],balls.slice(1).find(b=>b.on));
  const plan={a:a+(Math.random()-.5)*(hard?.004:.017),p:.39+Math.random()*.38,skill};
  const r=shoot(balls,plan,true),val=r.hit-(r.scratch?14:0)+(r.first>0?2:0)+Math.random()*(hard?1:12);
  if(val>best){best=val;shot=plan}
 }
 return shot;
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
