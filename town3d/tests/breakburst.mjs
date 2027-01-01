// node tests/breakburst.mjs
import assert from 'node:assert/strict';
import {startAim, moveAim, readAim, stepAngle, perPixel, degree} from '../src/apps/gamebox/burst/aim.js';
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
// A finger lift drops the unrendered samples, preserving the angle on screen.
assert.equal(stepAngle,degree*.05);
assert.equal(perPixel,degree*.01);
for (const fine of [false,true]) {
  const track=startAim(100,180,0,fine);
  moveAim(track,120,180,15);
  assert.equal(readAim(track,20).x,120);
  moveAim(track,125,179,28);
  assert.equal(readAim(track,46),null); // quick lift
  assert.equal(readAim(track,65).x,125);
  moveAim(track,131,182,200);
  assert.equal(readAim(track,255),null); // lift after resting
  moveAim(track,125,180,256);
  assert.equal(readAim(track,370),null); // movement back inside the dead zone
  moveAim(track,131,180,400);
  moveAim(track,133,180,439);
  assert.equal(readAim(track,485).x,133); // resume at the latest position
}
const wheel=startAim(120,200,0,true);
moveAim(wheel,120,219,5);
assert.equal(readAim(wheel,50),null);
moveAim(wheel,121,205,60);
assert.equal(readAim(wheel,100).x,121);
console.log('Break Burst OK');
