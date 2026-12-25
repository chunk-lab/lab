import assert from 'node:assert/strict';
import {events,field,rival} from '../src/apps/gamebox/games/arcade/events.js';
assert.equal(Object.keys(events).length,8);
for(const id of Object.keys(events)){
 let scores=[0,0,0],zeros=0;
 for(let seed=1;seed<=15;seed++){
  let u=seed;const random=()=>((u=Math.imul(1664525,u)+1013904223>>>0)/4294967296);
  const f=field(id,seed%2),repeat=field(id,seed%2);
  const bots=[rival(2,random),rival(2,random)];
  for(let i=0;i<4600&&f.a.end===null;i++){
   if(i%2===0){
    const v=f.view();assert(!v.aim);assert.notEqual(v.p[0],f.a.p[0]);
    for(const s of [0,1]){
     const w=s?v:{...v,tiles:v.tiles?.map(i=>i<0?-1:1-i),p:[v.p[1],v.p[0]],turn:1-v.turn,ball:{...v.ball,owner:v.ball.owner<0?-1:1-v.ball.owner}};
     for(const [k,x,y] of bots[s](1/30,w)){
      assert(i>=6);for(const board of [f,repeat])board.input(s,k,id==='cannon'&&!s?320-x:x,y);
     }
    }
   }
   for(let n=0;n<2;n++){f.update(1/120);repeat.update(1/120);}
  }
  assert([0,1,-1].includes(f.a.end));assert.deepEqual(f.a,repeat.a);
  assert(f.a.p.every(v=>Number.isFinite(v.x+v.y)));scores[f.a.end+1]++;
  if(f.a.score.every(n=>!n))zeros++;
 }
 console.log(id,scores,'zero',zeros)
}
