// node tests/breakburst.mjs
import assert from 'node:assert/strict';
import { cast, damage, rack, options, respot, shoot, bankAngle, stepTime } from '../src/apps/gamebox/burst/match.js';
import { mkBall, clone, R, POCKETS } from '../src/apps/gamebox/games/billiards/phys.js';
const game = rack(), initial = clone(game);
const {a} = options(game).find(o => o.n === 10 && !o.bank);
const normal = shoot(game, {a});
assert.equal(normal.hit,10);
assert.equal(normal.scratch,false);
assert.equal(damage([{rails:1}]),15);
assert.equal(damage([{rails:2,chain:true}]),40);
assert.equal(damage([{rails:3,chain:true},{rails:0}]),100);
for(const [id, role] of cast.entries()){
  const cfg={a,skill:id}, r=shoot(game,cfg), pre=shoot(game,cfg,true);
  assert.deepEqual(r.frames.slice(0,pre.frames.length),pre.frames,role.name);
  assert.ok(r.hit>normal.hit && !r.scratch,role.name);
  assert.ok(r.pots.length>=1);
  assert.equal(r.frames.length,Math.round(r.last / stepTime)+1);
  if(id===0)assert.ok(r.events.filter(e=>e.kind==='bolt').length>=2);
  if(id===1)assert.equal(r.events.find(e=>e.kind==='flower').targets.length,2);
  if(id===2)assert.notDeepEqual(r.frames[18],normal.frames[18]);
  if(id===3)assert.equal(r.events.filter(e=>e.kind==='beat').length,3);
}
assert.deepEqual(game,initial);
const o=options(game).find(o=>o.bank&&o.n===2&&o.k===4);
assert.ok(shoot(game,{a:bankAngle(game,o,{p:.57,x:0,y:0},-1)}).pots.some(p=>p.rails));
const foul=shoot([mkBall(0,0,0),mkBall(1,0,.9)],{a:Math.PI/2});
assert.ok(foul.scratch && !foul.hit);
const empty=rack();empty.forEach(x=>x.on=false);respot(empty);
assert.ok(empty.every(b=>b.on && empty.every(q=>b===q||Math.hypot(b.x-q.x,b.z-q.z)>=2*R)));
for(let i=0;i<20;i++){
  const r=shoot(game,{a:i*1.17,p:(i%8)/7,skill:(i%5)-1,x:.5,y:-.7});
  assert.ok(r.balls.every(b=>Number.isFinite(b.x+b.z)));
  assert.ok(r.pots.every(b=>POCKETS[b.p]));
}
console.log('Break Burst OK');
