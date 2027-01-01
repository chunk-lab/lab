// node tests/crown-balance.mjs [first layout=0] [exclusive end=4] [workers=4]
// Balanced round robin. Each pairing shares the same layout and character-specific
// random sequences across both seats. Layouts 4–7 are a separate validation set.
import {skillFor,cast,rack,shoot,empty,planCPU,respot} from '../src/apps/gamebox/burst/match.js';
import assert from 'node:assert/strict';
import {Worker,workerData,parentPort} from 'node:worker_threads';
const [rep0=0,rep1=4,n=4]=process.argv.slice(2).map(Number);
assert([rep0,rep1,n].every(Number.isSafeInteger)&&rep0>=0&&rep1>rep0&&n>0);
const seed=r=>()=>((r=r*48271%2147483647)/2147483647);
const master=seed(20270102);
const nextSeed=()=>Math.floor(master()*2147483646)+1;
const flip=(v,p)=>p===1||v===-1?v:1-v;
function play(layout,chars,seeds,hard){
 let b=structuredClone(layout),owner=empty(),shield=-1,p=0;
 const rolls=seeds.map(seed),used=[0,0];
 for(let step=1;step<=250;step++){
  const plan=planCPU(b,owner.map(v=>flip(v,p)),skillFor(step,used[p],chars[p]),flip(shield,p),hard,rolls[p],step===1,step===2);
  let choice;do{choice=plan.next()}while(!choice.done);
  const a=choice.value;
  assert(Number.isFinite(a.a));
  if(a.skill!==-1){assert(!used[p]);assert.equal(a.skill,chars[p]);used[p]=step}
  const r=shoot(b,{...a,owners:owner,player:p,shield,opening:step===1});
  b=r.balls;owner=r.owners;
  assert(b.every(x=>Number.isFinite(x.x+x.z))&&owner.length===6);
  if(r.winner!==-1)return r.winner;
  if(!r.undo){shield=r.shield;respot(b)}
  if(!r.extra)p=1-p;
 }
 throw Error('No winner after 250 shots: '+chars+' '+seeds);
}
if(parentPort){
 let k=0;
 const out=[];
 for(let rep=0;rep<rep1;rep++){
  for(let a=0;a<cast.length;a++)for(let b=a+1;b<cast.length;b++){
   const sid=nextSeed(),seeds=[nextSeed(),nextSeed()];
   const id=k++;
   if(rep<rep0||id%n!==workerData)continue;
   const layout=rack(seed(sid));
   for(let h=0;h<2;h++){
    const w=play(layout,[a,b],seeds,!!h);
    const v=play(layout,[b,a],[...seeds].reverse(),!!h);
    out.push([id,h,a,b,w,v]);
   }
  }
 }
 parentPort.postMessage(out);
}else{
 const rows=await Promise.all(Array.from({length:n},(_,workerData)=>new Promise((resolve,reject)=>{
  const w=new Worker(new URL(import.meta.url),{workerData,argv:process.argv.slice(2)});
  w.on('message',resolve).on('error',reject);
 })));
 const stats=Array.from({length:cast.length+1},()=>[0,0,0,0]);
 for(const [,h,a,b,w,v] of rows.flat()){
  for(const [first,second,win] of [[a,b,w],[b,a,v]]){
   stats[win?second:first][h]++;
   stats[first][h+2]++;
   stats[second][h+2]++;
   stats.at(-1)[h]+=1-win;
   stats.at(-1)[h+2]++;
  }
 }
 const rate=(x,total)=>(100*x/total).toFixed(1)+'%';
 console.table(stats.map(([u,v,x,y],i)=>({
  name:cast[i]?.name??'先手',wins:u+v,games:x+y,normal:rate(u,x),hard:rate(v,y),total:rate(u+v,x+y)
 })));
}
