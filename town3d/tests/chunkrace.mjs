// Run with Node 18+ from town3d. The race clock is fixed at 60 ticks/s.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {phrases} from '../src/apps/gamebox/chunkrace/language.js';
import {backend} from '../src/apps/gamebox/chunkrace/gl.js';
import {scene} from '../src/apps/gamebox/chunkrace/view.js';
import {DRIVERS} from '../src/apps/gamebox/chunkrace/tracks.js';
import {readKart} from '../src/apps/gamebox/chunkrace/geometry.js';
import {createRace,stepRace,snapshot,restore,LANES,nextGate,nextPit,pitLesson,gateQuestion,TANK} from '../src/apps/gamebox/chunkrace/engine.js';
import {raceSession} from '../src/apps/gamebox/chunkrace/session.js';

// No WebGL support: check the same camera and road meshes on a tiny pixel buffer.
{
 let frame;
 const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:f=>{frame=f.data;}};
 const api=backend({width:144,height:278,getContext:key=>key==='2d'?ctx:null});
 assert.equal(api.software,true);
 const view=scene(api);
 for(let course=0;course<3;course++){
  const r=createRace({course});view.render(r,420,840,false,0,true);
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
import {gasGesture} from '../src/apps/gamebox/chunkrace/gesture.js';
import {starts,blanks,words,byId,curriculum,tasks,catalogue} from '../src/apps/gamebox/chunkrace/lessons.js';
assert.equal(starts.length,24);assert.equal(words.length,120);assert.equal(blanks.length,48);
assert(fs.statSync(new URL('../assets/chunkrace/listen.mp3',import.meta.url)).size>100000);
assert.equal(new Set(catalogue.map(n=>n.id)).size,catalogue.length);
assert.equal(new Set(catalogue.map(n=>n.phrase)).size,catalogue.length);
for(const n of phrases){
 assert.equal(n.parts.join(' '),n.phrase);
 assert.equal(new Set(n.parts).size,n.parts.length);
 assert(n.ja&&(starts.includes(n)||tasks.includes(n)));
}
for(let seed=1;seed<=100;seed++){
 const m=curriculum(seed,2,seed%3);
 assert.deepEqual(m,curriculum(seed,2,seed%3));
 assert.equal(m.start.options[m.start.answer],starts[m.start.clip].id);
 assert.equal(new Set(m.start.options.map(id=>byId[id].ja)).size,3);
 assert.equal(new Set(m.gates.map(n=>n.id)).size,10);
 for(const q of m.gates){
  const n=byId[q.id];assert.equal(new Set(q.options).size,3);
  assert.equal(n.prompt.replace('_',n.choices[0]),n.phrase);
  assert(q.options.includes(n.choices[0]));
 }
 const fuel=new Set();
 for(const q of m.service){
  const n=byId[q.id],o=n.parts.map((_,i)=>i);
  assert.deepEqual([...q.chunks].sort(),o);assert.notDeepEqual(q.chunks,o);
  for(const u of q.fuel){
   assert.equal(new Set(u.options.map(id=>byId[id].ja)).size,4);
   assert(u.options.includes(u.id));fuel.add(u.id);
  }
 }
 assert.equal(fuel.size,20);
}
const all=[0,1,2,3,4,5], testRace=()=>createRace({humans:all});
function advance(r,ticks,input=[]){for(let i=0;i<ticks;i++)stepRace(r,input);}
function closePair(dir,d=2.65){
 const r=testRace(),[a,b]=r.cars;
 a.s=80;a.x=0;b.s=a.s+d*Math.cos(dir*Math.PI/4);b.x=d*Math.sin(dir*Math.PI/4);
 return r;
}
for(let j=0;j<8;j++){
 const g=gasGesture(),dx=37*Math.sin(j*Math.PI/4),dy=-37*Math.cos(j*Math.PI/4);
 g.down(1,0,0,5);assert.equal(g.move(1,dx,dy,63),undefined);g.up(1,100);
 g.down(2,0,0,190);g.up(2,235);g.down(3,0,0,310);
 assert.equal(g.armed,true);assert.equal(g.move(4,dx,dy,320),undefined);
 assert.equal(g.move(3,dx,dy,359),j);assert.equal(g.move(3,dx*2,dy*2,384),undefined);
 g.up(3,401);g.down(5,0,0,450);assert(!g.armed);g.up(5,481,true);
 g.down(1,0,0,490);assert(!g.armed);g.up(1,502);g.down(3,0,0,850);assert(!g.armed);
 g.up(3,871);g.down(4,0,0,930);assert.equal(g.move(4,dx,dy,1370),undefined);
 const r=closePair(j),[a,b]=r.cars;
 stepRace(r,[{attack:j}]);assert.equal(a.fuel,4);assert.equal(a.spike,j);assert.equal(b.hit,1);
 if(j===0)assert(a.v>=12);if(j===4)assert.equal(a.v,0);
 stepRace(r,[{attack:j,spill:true}]);assert.equal(a.fuel,4);assert.equal(r.items.length,0);
 advance(r,58);assert.equal(a.spike,j);assert.equal(a.hits,1);
 stepRace(r);assert.equal(a.spike,-1);assert.equal(r.tick,61);
 const miss=closePair(j);stepRace(miss,[{attack:(j+4)%8}]);
 assert.equal(miss.cars[1].hit,0);assert.equal(miss.cars[0].spent,1);
}
{
 const r=closePair(4),[a,b]=r.cars;
 b.armor=5;stepRace(r,[{attack:4}]);assert.equal(b.hit,0);assert.equal(b.immune,.7);
 const oil=closePair(4);stepRace(oil,[{spill:true}]);
 assert.equal(oil.cars[1].hit,1);assert(oil.cars[1].spin);assert.equal(oil.cars[0].fuel,4);
 const p=closePair(4);p.cars[1].grip=3;stepRace(p,[{spill:true}]);assert(!p.cars[1].hit);
 const g=testRace(),c=g.cars[0];advance(g,65,[{gas:true}]);assert(c.v>12);
 advance(g,46,[{gas:true,brake:true}]);assert.equal(c.v,0);
}
for(let spent=0;spent<=5;spent++){
 const r=testRace(),c=r.cars[0];
 for(let k=0;k<spent;k++){
  stepRace(r,[k%2?{spill:true}:{attack:4}]);advance(r,90);
 }
 assert.equal(c.fuel,TANK-spent);
 if(!c.fuel){stepRace(r,[{attack:0}]);assert.equal(c.spike,-1);assert.equal(c.fuel,0);assert.equal(c.spent,5);}
 for(let j=0;j<2;j++){
  advance(r,1,[{gas:true}]);
  while(!c.pit&&r.t<180)stepRace(r,[{gas:true}]);
  const p=c.pit,q=pitLesson(r,c),target=nextPit(r,c);
  assert(p);assert.equal(p.total,5+(j===0?spent:0));assert.equal(c.s,target);
  advance(r,60,[{gas:true,attack:4,spill:true}]);assert.equal(c.s,target);
  stepRace(r,[{chunk:1}]);assert.equal(p.chunk,0);assert.equal(p.errors,1);
  advance(r,25);
  while(p.chunk<q.chunks.length){
   stepRace(r,[{chunk:p.chunk}]);advance(r,19);
  }
  const n=q.fuel[0];stepRace(r,[{answer:n.options.find(k=>k!==n.id)}]);assert.equal(p.filled,0);
  advance(r,30);
  for(let k=0;k<p.total;k++){
   assert.equal(c.s,target);assert(c.pit);
   stepRace(r,[{answer:q.fuel[k].id}]);advance(r,10);
  }
  assert.equal(c.pit,null);assert.equal(c.stops,j+1);assert.equal(c.fuel,5);
 }
 assert.equal(c.refills,10+spent);
 assert(r.log.some(e=>e.stage==='pit'&&!e.ok));assert(r.log.some(e=>e.stage==='fuel'&&!e.ok));
}
for(let j=0;j<5;j++)for(const right of [true,false]){
 const r=testRace(),c=r.cars[0];
 c.gate=j;c.stops=j>=2?1:0;
 const q=gateQuestion(r,c);
 c.s=nextGate(r,c)-.05;c.v=23;c.x=LANES[q.options.findIndex(x=>(x===byId[q.id].choices[0])===right)];
 stepRace(r,[{gas:true}]);assert.equal(c.correct,Number(right));assert.equal(c.wrong,1-Number(right));
 assert.equal(!!c[['boost','shield','grip','armor','boost'][j]],right);
}
for(let course=0;course<3;course++){
 const r=createRace({course,level:course,humans:[0,1],seed:91,launch:[true,false]});
 advance(r,600,[{gas:true},{gas:true,turn:.1}]);const copy=restore(snapshot(r));
 for(let t=0;t<11500&&!r.cars.every(c=>c.finish);t++){
  const cmd=r.cars.slice(0,2).map(c=>{
   if(!c.pit)return t===30?{attack:c.i?4:0,gas:true}:{gas:true};
   const p=c.pit,q=pitLesson(r,c);
   return p.chunk<q.chunks.length?{chunk:p.chunk}:{answer:q.fuel[p.filled].id};
  });
  stepRace(r,cmd);stepRace(copy,cmd);
 }
 assert.equal(snapshot(r),snapshot(copy));assert.deepEqual(r.order.map(i=>r.cars[i].place),[1,2,3,4,5,6]);
 for(const c of r.cars)assert(c.stops===2&&c.gate===10&&c.finish>0&&Number.isFinite(c.finish));
}
{
 let gate,starts=0,ends=0,learned=0,save;
 const silent=()=>new Proxy({},{get:()=>()=>{}});
 const test=raceSession({gate:cb=>gate=cb,seed:33,start:()=>starts++,finish:()=>ends++,learn:()=>learned++,write:p=>save=structuredClone(p)},silent);
 const {a,menu,tick,action}=test;
 menu();action('course');action('start');assert.equal(a.screen,'help');action('helpDone');
 assert.equal(starts,0);gate();gate();assert.equal(starts,1);
 assert.equal(a.screen,'listen');action('choose:'+a.race.lesson.start.answer);assert(a.race.cars[0].launched);
 action('go');for(let i=0;i<240;i++)tick(1/60);
 const pause=()=>{action('pause');const stop=a.race.tick;tick(.1);assert.equal(a.race.tick,stop);action('resume');};
 pause();let pits=0;
 for(let i=0;i<130;i++)tick(1/60);
 action('attack4');tick(.55);assert.equal(a.race.cars[0].spike,4);
 tick(.51);assert.equal(a.race.cars[0].spike,-1);assert.equal(a.race.cars[0].fuel,4);
 for(let i=0;i<5500&&a.screen!=='result';i++){
  const c=a.race.cars[0];
  if(a.screen==='run')a.pressed.add('gas');
  if(a.screen==='pit'){
   if(c.stops===pits){
    pause();pits++;
    const q=pitLesson(a.race,c);
    // All taps arrive before the next animation frame, during pit entry.
    for(let k=0;k<q.chunks.length;k++){action('chunk:'+k);action('chunk:'+k);}
    for(let f=0;f<24;f++)tick(1/30);
    assert.equal(c.pit.chunk,q.chunks.length);assert.equal(c.pit.errors,0);
    action('fuel:'+q.fuel[0].id);action('fuel:'+q.fuel[0].id);
    tick(.2);assert.equal(c.pit.filled,1);
   }
   const p=c.pit,q=pitLesson(a.race,c);
   action(p.chunk<q.chunks.length?'chunk:'+p.chunk:'fuel:'+q.fuel[p.filled].id);
  }
  tick(1/30);
 }
 assert.equal(pits,2);assert.equal(a.screen,'result');assert.equal(ends,1);assert(learned>20);
 assert(save.best['pit-0-0']>0);assert(Object.keys(save.seen).length>20);
 action('review');assert(a.list.length);action('back');action('again');assert.equal(starts,1);
 test.destroy();gate();assert.equal(starts,1);
}
console.log('PASS portrait race: tracks, lessons, gas, brake, 8 spike directions, contact, 60 ticks, fuel, 2 mandatory stops, 2 seats, resume, review');
