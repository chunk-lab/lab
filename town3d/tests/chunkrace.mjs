// Run with Node 18+ from town3d. The race clock is fixed at 60 ticks/s.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {nodes,phrases,actions} from '../src/apps/gamebox/chunkrace/language.js';
import {backend} from '../src/apps/gamebox/chunkrace/gl.js';
import {scene} from '../src/apps/gamebox/chunkrace/view.js';
import {DRIVERS} from '../src/apps/gamebox/chunkrace/tracks.js';
import {readKart} from '../src/apps/gamebox/chunkrace/geometry.js';
import {createRace,stepRace,snapshot,restore,choose,LANES,nextGate} from '../src/apps/gamebox/chunkrace/engine.js';
import {raceSession} from '../src/apps/gamebox/chunkrace/session.js';

// No WebGL support: check the same camera and road meshes on a tiny pixel buffer.
{
 let frame;
 const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:f=>{frame=f.data;}};
 const api=backend({width:256,height:144,getContext:key=>key==='2d'?ctx:null});
 assert.equal(api.software,true);
 const view=scene(api);
 for(let course=0;course<3;course++){
  const r=createRace({course});view.render(r,960,540,false,0,true);
  assert(new Set(new Uint32Array(frame.buffer)).size>50);
  assert(frame.every((n,j)=>j%4!==3||n===255));
 }
 view.dispose();
}
for(const [id] of DRIVERS){
 const f=fs.readFileSync(new URL('../assets/chunkrace/'+id+'.kart',import.meta.url));
 const m=readKart(f.buffer.slice(f.byteOffset,f.byteOffset+f.byteLength));
 assert.equal(new TextDecoder().decode(m.image.slice(8,12)),'WEBP');
 assert.equal(m.i.length%3,0);assert(m.i.every(i=>i<m.v.length/8));
}
assert.equal(new Set(phrases.map(n=>n.phrase)).size,phrases.length);
assert.deepEqual(new Set(phrases.map(n=>n.power)),new Set(Object.keys(actions)));
const parents=new Map();
for(const p of nodes)for(const e of p.edges)parents.set(e,p);
function cross(r,c,word){
 let goal;
 for(let tries=0;tries<512&&!goal;tries++){
  r.seed+=3;c.choices=choose(r,c);goal=c.choices.find(e=>e&&(word?e.token===word:e.id===-1));
 }
 assert(goal,'unreachable '+word);
 c.x=LANES[goal.lane];c.dx=0;c.s=nextGate(r,c)-.06;c.v=21;
 return stepRace(r,[{pick:true}]).find(e=>e.i===c.i&&e.type===(word?'word':'wrong'));
}
for(const p of phrases){
 const r=createRace(),c=r.cars[0],path=[];
 for(let n=p;n.id;n=parents.get(n))path.unshift(n);
 for(const part of path)assert.equal(cross(r,c,part.token)?.id,part.id,p.phrase);
 assert(p.ja);assert.equal(c.complete,1);
 const e=stepRace(r,[{fire:true}]).find(e=>e.type==='action'&&e.i===0);
 assert.equal(e?.p,p.power);assert.equal(c.node,0);assert(c.boost>0);
 assert.equal(r.log[0].id,p.id);
}
{
 const r=createRace({level:2}),c=r.cars[0];
 cross(r,c,'I can');const stem=c.node,wrong=cross(r,c,null);
 assert.equal(c.wrong,1);assert.equal(c.streak,0);assert.equal(c.node,stem);
 assert(!!nodes[stem].edges.find(e=>e.token===wrong.good));
 assert.equal(r.log[0].mistake,wrong.bad);
}
{
 // A chosen answer is stable even when another kart blocks the requested lane.
 for(let lane=0;lane<3;lane++){
  const r=createRace({level:2}),c=r.cars[0];
  cross(r,c,'I can');const item=c.choices[lane];
  c.s=nextGate(r,c)-.04;c.x=lane===2?-5:5;c.v=15;c.magnet=1;
  const events=stepRace(r,[{pick:true,lane}]).filter(q=>q.i===0);
  if(item.id===-1)assert(events.some(e=>e.type==='wrong'&&e.bad===item.token));
  else assert(events.some(e=>e.type==='word'&&e.id===item.id));
  assert.equal(c.intent,-1);
 }
}
{
 const r=createRace({humans:[0,1]}),[a,b]=r.cars;
 a.s=70;b.s=62;a.x=b.x=0;
 a.node=phrases.find(n=>n.phrase==='I can fly higher').id;
 stepRace(r,[{fire:true}]);assert(b.copy);
 stepRace(r,[{turn:-1},{turn:1,copy:true}]);assert(b.fly>0);assert(!b.copy);assert(a.altitude>b.altitude);
 assert(a.dx<0&&b.dx>0);
 const twin=restore(snapshot(r));
 for(let t=0;t<2200;t++){
  const commands=[{turn:Math.sin(t/48),fire:t%50===0,drift:t%70<42},{turn:Math.cos(t/60),fire:t%110===0}];
  stepRace(r,commands);stepRace(twin,commands);
 }
 assert.equal(snapshot(r),snapshot(twin));
}
{
 const r=createRace({humans:[0,1]}),[a,b]=r.cars;
 a.s=r.track.river+8;a.x=-3;b.x=1;stepRace(r);assert(a.water);
 b.node=phrases.find(n=>n.phrase==="I'll freeze the river").id;
 stepRace(r,[{},{fire:true}]);stepRace(r);
 assert(r.ice>0&&!a.water&&a.boost>0);
}
for(let course=0;course<3;course++){
 const r=createRace({course,level:course,driver:5});
 while(!r.cars.every(c=>c.finish)&&r.t<175)stepRace(r);
 assert.equal(r.cars[0].complete,0);
 assert.equal(r.cars[0].collected,0);
 assert.deepEqual(r.order.map(i=>r.cars[i].place),[1,2,3,4,5,6]);
 assert(r.cars.every(c=>Number.isFinite(c.finish)&&c.finish>0&&Math.abs(c.x)<6.5));
}
{
 let gate,starts=0,ends=0,learned=0,save;
 const silent=()=>new Proxy({},{get:()=>()=>{}});
 const test=raceSession({gate:cb=>gate=cb,seed:33,start:()=>starts++,finish:()=>ends++,learn:()=>learned++,write:p=>save=structuredClone(p)},silent);
 const {a,menu,tick,action}=test;
 menu();action('course');action('start');assert.equal(a.screen,'help');action('helpDone');
 assert.equal(starts,0);gate();gate();assert.equal(starts,1);
 for(let i=0;i<240;i++)tick(1/60);
 action('pause');const stop=a.race.tick;tick(.1);assert.equal(a.race.tick,stop);
 action('resume');let lastGate=-1;
 for(let i=0;i<5500&&a.screen!=='result';i++){
  const c=a.race.cars[0];
  if(a.screen==='run'){
   if(c.gate!==lastGate&&c.choices.length){action('pick'+c.choices.find(e=>e&&e.id>0).lane);lastGate=c.gate;}
   if(nodes[c.node].power&&c.ready>.6)action('fire');
  }
  tick(1/30);
 }
 assert.equal(a.screen,'result');assert.equal(ends,1);assert(learned>6);
 assert(save.best['0-0']>0);assert(Object.keys(save.seen).length>4);
 action('review');assert(a.list.length);action('back');action('again');assert.equal(starts,1);
 test.destroy();gate();assert.equal(starts,1);
}
console.log('PASS',phrases.length,'sentences,',Object.keys(actions).length,'skills, errors, two seats, replay, items, circuits, gate, pause and review');
