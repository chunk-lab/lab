// Run with node tests/breakburst.mjs
import assert from 'node:assert/strict';
import {cast, CROWN, pocket, canPlace, skillFor, empty, rack, respot, shoot, options, planCPU, stepTime, angle, bankAngle} from '../src/apps/gamebox/burst/match.js';
import {startAim, moveAim, readAim, stepAngle, perPixel, degree} from '../src/apps/gamebox/burst/aim.js';
import {mkBall, strike, clone, R} from '../src/apps/gamebox/games/billiards/phys.js';
const fixed=()=>.5;
const setup=(...rows)=>{
 const b=rack(fixed); for(const q of b)q.on=false;
 for(const [n,x,z] of rows)b[n]=mkBall(n,x,z);
 return b;
};
const a=Math.PI/2,red=empty(),blue=empty();red[5]=1;blue[5]=0;
const lane=setup([0,-.3,0],[1,.18,0],[8,-.2,.77]);
const clear=setup([0,-.3,0],[8,.25,0]);
const aligned=setup([0,-.3,0],[1,0,0],[8,.25,0]);
const run=(skill,input=lane,extra={})=>shoot(input,{a,owners:red,skill,...extra});
assert.equal(cast.length,17);
for(const prop of ['id','skill','move'])assert.equal(new Set(cast.map(c=>c[prop])).size,cast.length);
assert.equal(run(-1).owners[5],0);
assert.equal(run(-1,clear).winner,1); // own goal
assert.equal(run(-1,clear,{owners:blue}).winner,0);
const neutral=run(-1,clear,{owners:empty()});
assert.equal(neutral.winner,-1);
assert(!neutral.balls[CROWN].on);
respot(neutral.balls);
assert(neutral.balls[CROWN].on&&Math.abs(neutral.balls[CROWN].z)<.1);
// Reproduce a rolling finish. Each ball arrives at the same side pocket in turn.
for(const early of [1,8]){
 const b=setup([0,-.42,-.87],[early,.48,0],[9-early,.22,0]);
 for(const i of [1,8])strike(b[i],a,1.8,0,0);
 const r=run(-1,b,{p:.13});
 assert.equal(r.winner,early===1?0:1);
 assert.deepEqual(r.pots.map(p=>p.n),early===1?[1,8]:[8]);
}
const game=rack(fixed),original=clone(game),base=options(game)[0];
for(const [i,c] of cast.entries()){
 const cfg={a:base.a,skill:i,owners:blue};
 const r=shoot(game,cfg),pre=shoot(game,cfg,true);
 assert.deepEqual(r.frames.slice(0,pre.frames.length),pre.frames,c.name);
 assert.equal(r.frames.length,Math.round(r.last/stepTime)+1);
 assert(r.frames.every(row=>row.every(b=>b.every(x=>typeof x==='boolean'||Number.isFinite(x)))),c.name);
 assert.equal(r.balls.length,12);assert.deepEqual(game,original);
}
assert.equal(red[5],1);
assert(run(0).events.some(e=>e.tag==='貫通'));
const through=run(0,setup([0,-.47,.32],[1,-.21,.32],[2,.14,.32],[8,.5,.32]),{p:.82});
assert.equal(through.events.filter(e=>e.tag==="貫通").length,2);
assert(through.frames.some(f=>f[0][0]>f[2][0]&&f[0][0]<.47));
assert(run(1,game,{a:base.a}).events.some(e=>e.tag==='桜花'&&e.targets.length===3));
assert.notDeepEqual(run(2).frames[24],run(-1).frames[24]);
assert(!run(3).encore);
const lead=[1,-1,-1,-1,-1,1];
assert(run(3,lane,{owners:lead}).encore);
assert(!run(3,lane,{owners:lead,shield:1}).encore);
assert(!run(3,lane,{owners:empty()}).extra);
assert(!run(3,lane,{shield:1}).extra);
assert(run(4).events.some(e=>e.tag==='花丸'));
const rewind=run(5,clear);
assert(rewind.undo&&rewind.extra&&rewind.winner===-1);
assert.deepEqual(rewind.balls,clear);
assert(!run(5).extra);
assert(run(6).frames[10][0][1]*run(6,lane,{x:-.5}).frames[10][0][1]<0);
assert.equal(run(7).owners[4],0);
assert(run(8,game,{a:base.a}).pots.length>1);
assert.equal(run(9).shield,0);
assert.equal(run(-1,lane,{shield:1}).owners[5],1);
assert.equal(run(10,clear).owners[5],-1);
assert.equal(run(10,clear,{shield:1}).winner,1);
assert.equal(run(11).frames[0].length,14);
const cloud={owners:red.slice(),skill:11,player:0,shield:-1};
assert.equal(pocket(cloud,12,5).type,'echo'); // cannot steal
assert.equal(cloud.owners[5],1);
assert.equal(pocket(cloud,12,2).type,'claim');
assert.equal(pocket(cloud,13,3).type,'echo'); // only one neutral pocket
assert.equal(cloud.owners[2],0);
assert.equal(cloud.owners[3],-1);
const triple=run(11,game,{a:0,owners:empty()});
const capture=triple.events.find(e=>e.kind==="pot"&&e.type==="claim"&&e.n>=12);
assert(capture&&triple.owners[capture.p]===0);
assert(run(12).events.some(e=>e.tag==='二段オチ！'));
assert.equal(run(13,lane,{owners:blue}).winner,-1); // too far
const near=setup([0,-.3,0],[1,.18,0],[8,.2,.23]);
assert.equal(run(13,near,{owners:blue}).winner,0);
assert.equal(run(13,near,{owners:blue,opening:true}).skill,-1);
assert.equal(run(-1,clear,{owners:blue,opening:true}).winner,-1);
assert.equal(skillFor(1,false,13),-1);
assert.equal(skillFor(2,false,13),-1);
assert.equal(skillFor(3,false,13),13);
assert.equal(skillFor(4,true,13),-1);
assert(!canPlace(game,game[1]));
assert(!canPlace(game,{x:2,z:0}));
assert(!canPlace(game,null));
assert(canPlace(game,{x:.18,z:-.78}));
assert(!canPlace(game,{x:.53,z:-.78}));
const moved=[{...game[0],x:.31},...game.slice(1)];
assert(!canPlace(moved,{x:.53,z:-.78},game[0])); // repeat drags cannot chain
for(const first of [true,false]){
 const cpu=planCPU(game,red,7,-1,true,fixed,first,!first);
 let q;do q=cpu.next();while(!q.done);
 assert.equal(q.value.skill,-1);
 if(first)assert.equal(q.value.place,undefined);
 else if(q.value.place)assert(canPlace(game,q.value.place));
}
assert(run(5,lane,{owners:empty()}).bookmark);
assert(!run(3,lane,{owners:[0,-1,-1,-1,-1,1]}).extra);
assert(run(10,lane,{owners:[1,-1,-1,-1,-1,-1]}).owners[0]===-1);
assert.notEqual(run(14).frames[38][8][0],lane[8].x);
assert.equal(run(15,aligned).first,8);
assert(run(16,clear,{a:1}).events.some(e=>e.tag==='急旋回'));
const bank=options(game).find(o=>o.bank);
assert(Number.isFinite(bankAngle(game,bank,{p:.57,x:0,y:0},-1)));
const ai=planCPU(clear,red,0,-1,true,fixed);
let next;do next=ai.next();while(!next.done);
assert.equal(shoot(clear,{...next.value,owners:red,player:1}).winner,1);
for(let i=0;i<40;i++){
 const b=rack();
 for(const x of b)if(x.n%3!==1||x.n>6)x.on=false;
 respot(b);
 assert(b.every(x=>x.on&&b.every(y=>x===y||Math.hypot(x.x-y.x,x.z-y.z)>=2*R)));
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
console.log('Crown Ball OK, 17 skills and precise controls');
