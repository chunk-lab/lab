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
import {bank,wordProgress,wordPlan,fuelQuestions,remember,notebookWord,posNames} from '../src/apps/gamebox/chunkrace/vocabulary.js';
import {spikeTarget} from '../src/apps/gamebox/chunkrace/engine.js';
import {gasGesture} from '../src/apps/gamebox/chunkrace/gesture.js';
import {starts,blanks,words,byId,curriculum,tasks,catalogue} from '../src/apps/gamebox/chunkrace/lessons.js';
import {clips} from '../src/apps/gamebox/chunkrace/voice.js';
assert(starts.length>=338);assert.equal(starts.length,clips.length);
for(const [pack,start,len] of clips){
 const bytes=fs.statSync(new URL('../assets/chunkrace/listen'+(pack||'')+'.mp3',import.meta.url)).size;
 assert(start>=0&&len>.1&&len<3.8&&bytes>4000*(start+len));
}
assert.equal(words.length,120);assert.equal(blanks.length,48);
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
 assert.equal(new Set(m.gates.map(n=>n.id)).size,12);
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
 assert.equal(fuel.size,10);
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
// Two humans can study at different speeds. Positions, power timers and the
// race clock must be identical while they answer. Each prize is unique per stop.
for(let spent=0;spent<=TANK;spent++){
 const r=createRace({humans:[0,1],seed:47}),[c,d]=r.cars;
 for(let j=0;j<spent;j++){
  stepRace(r,[{spill:true}]);c.cool=0;
 }
 assert.equal(c.fuel,TANK-spent);
 if(!c.fuel){stepRace(r,[{attack:0}]);assert.equal(c.spike,-1);}
 c.s=nextPit(r,c)-.01;c.v=23;d.s=c.s-7;d.v=21;
 stepRace(r,[{gas:true},{gas:true}]);
 const q=pitLesson(r,c),tick=r.tick,pos=()=>r.cars.map(v=>[v.s,v.x,v.v,v.cool,v.place,v.air]);
 const saved=pos();
 assert(r.cars.every(v=>v.pit));assert.equal(q.fuel.length,5);
 stepRace(r,[{chunk:1}]);assert.equal(c.pit.errors,1);advance(r,45);
 for(let i=0;i<3;i++){stepRace(r,[{chunk:i},{chunk:i}]);advance(r,8);}
 assert(c.pit.fixed);assert(r.log.some(e=>e.stage==='pit'&&!e.ok));
 while(r.pit.reveal)stepRace(r);
 for(let j=0;j<5;j++){
  const pump=q.fuel[j];
  assert.equal(r.pit.index,j);advance(r,74);
  stepRace(r,[{answer:pump.id}]);assert(!r.pit.reveal);
  advance(r,j===3?360:35);
  assert.equal(r.tick,tick);assert.deepEqual(pos(),saved);
  const cmd=[{answer:-1},{answer:j===2?pump.options.find(n=>n!==pump.id):pump.id}];
  const restored=restore(snapshot(r));stepRace(restored,cmd);stepRace(r,cmd);
  assert.equal(snapshot(restored),snapshot(r));
  if(j===0)assert.equal(r.pit.winner,0);
  if(j===1)assert.equal(r.pit.winner,1);
  if(j===2)assert(r.log.some(x=>x.stage==='fuel'&&!x.ok));
  while(r.pit?.reveal)stepRace(r);
 }
 assert.equal(r.pit,null);assert.equal(r.tick,tick);assert.deepEqual(pos(),saved);
 assert.equal(c.refills,5);assert.equal(d.refills,4);assert.equal(c.wins,1);assert.equal(d.wins,1);
 assert.equal(c.fuel,5);assert(c.prize&&d.prize);assert.notEqual(c.prize,d.prize);
 stepRace(r,[{use:true}]);assert(!c.prize&&d.prize);
}
// Timeout cannot strand a disconnected seat or eat up race time.
{
 const r=createRace({humans:[0,1]}),c=r.cars[0];
 c.s=nextPit(r,c);c.fuel=0;stepRace(r);
 const at=r.tick;for(let j=0;j<4500&&r.pit;j++)stepRace(r);
 assert(!r.pit);assert.equal(r.tick,at);assert.equal(c.stops,1);assert.equal(c.fuel,1);assert(!c.prize);
}
{
 const r=testRace(),c=r.cars[0];c.s=205;c.v=29;
 stepRace(r,[{brake:true}]);assert(c.skid);
 advance(r,55,[{gas:true}]);assert(c.jet>0&&c.drifts===1);
}
for(let j=0;j<6;j++)for(const right of [true,false]){
 const r=testRace(),c=r.cars[0];
 c.gate=j;c.stops=j>=2?1:0;
 const q=gateQuestion(r,c);
 c.s=nextGate(r,c)-.05;c.v=23;c.x=LANES[q.options.findIndex(x=>(x===byId[q.id].choices[0])===right)];
 stepRace(r,[{gas:true}]);assert.equal(c.correct,Number(right));assert.equal(c.wrong,1-Number(right));
 assert.equal(!!c.boost,right);
}
for(let course=0;course<3;course++){
 const r=createRace({course,level:course,humans:[0,1],seed:91,launch:[true,false]});
 advance(r,600,[{gas:true},{gas:true,turn:.1}]);const copy=restore(snapshot(r));
 for(let t=0;t<11500&&!r.cars.every(c=>c.finish);t++){
  const cmd=r.cars.slice(0,2).map(c=>{
   if(!c.pit)return t===30?{attack:c.i?4:0,gas:true}:{gas:true};
   const p=c.pit,q=pitLesson(r,c);
   return r.pit.index<0?{chunk:p.chunk}:{answer:q.fuel[r.pit.index].id};
  });
  stepRace(r,cmd);stepRace(copy,cmd);
 }
 assert.equal(snapshot(r),snapshot(copy));assert.deepEqual(r.order.map(i=>r.cars[i].place),[1,2,3,4,5,6]);
 for(const c of r.cars)assert(c.stops===2&&c.gate===12&&c.finish>0&&Number.isFinite(c.finish));
}
{
 let gate,starts=0,ends=0,learned=0,save;
 const silent=()=>new Proxy({},{get:()=>()=>{}});
 const test=raceSession({gate:cb=>gate=cb,seed:33,start:()=>starts++,finish:()=>ends++,learn:()=>learned++,write:p=>save=structuredClone(p)},silent);
 const {a,menu,tick,action}=test;
 menu();action('course');action('start');assert.equal(a.screen,'help');action('helpDone');
 assert.equal(starts,0);gate();gate();assert.equal(starts,1);
 assert.equal(a.screen,'count');await Promise.resolve();tick(2);action('choose:'+a.race.lesson.start.answer);assert(a.race.cars[0].launched);
 for(let i=0;i<240;i++)tick(1/60);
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
    while(a.race.pit.index<0)tick(1/30);
    action('fuel:'+q.fuel[0].id);action('fuel:'+q.fuel[0].id);
    tick(.2);assert.equal(c.pit.filled,1);
   }
   const p=c.pit,q=pitLesson(a.race,c);
   action(a.race.pit.index<0?'chunk:'+p.chunk:'fuel:'+q.fuel[a.race.pit.index].id);
  }
  tick(1/30);
 }
 assert.equal(pits,2);assert.equal(a.screen,'result');assert.equal(ends,1);assert.equal(learned,a.race.log.filter(k=>k.ok).length);assert.equal(a.race.log.length,25);
 assert(save.best['rush-0-0']>0);assert(Object.keys(save.seen).length>=10);
 action('review');assert(a.list.length);action('back');action('again');assert.equal(starts,1);
 test.destroy();gate();assert.equal(starts,1);
}
// Exercise every town entry in the review slot, including small POS groups.
assert(bank.length>=4800);
assert.equal(new Set(bank.map(n=>n.key)).size,bank.length);
for(const n of bank){
 const [set]=fuelQuestions(n.id,1,{grade:n.grade,missed:[n.key]});
 const task=set[3];
 assert.equal(task.id,n.id);assert(task.review);assert(task.options.includes(n.id));assert.equal(task.options.length,4);
 const options=task.options.map(id=>byId[id]);
 assert(options.every(a=>a.pos===n.pos&&a.ja&&posNames[a.pos]));
 assert.equal(new Set(options.map(a=>a.ja)).size,4);
 assert.equal(new Set(options.map(a=>a.phrase)).size,4);
 assert.equal(notebookWord(n,{[n.phrase]:n.key}),n);
}
for(let grade=1;grade<=3;grade++){
 const p=wordProgress(null,grade);
 const recipe=wordPlan(p),sets=fuelQuestions(316,2,recipe);
 for(const set of sets)assert.deepEqual(set.map(n=>byId[n.id].grade),[grade,grade,grade,grade,Math.min(3,grade+1)]);
 for(const item of sets.flat())remember(p,byId[item.id],false);
 const next=fuelQuestions(317,2,wordPlan(p));
 assert.equal(new Set(next.flat().map(n=>byId[n.id].phrase)).size,10);
 for(const set of next){
  assert(set[3].review);assert(p.missed.includes(byId[set[3].id].key));
  assert(set.every(n=>n.review||!p.recent.includes(byId[n.id].phrase)));
  remember(p,byId[set[3].id],true);assert(!p.missed.includes(byId[set[3].id].key));
 }
 assert.equal(p.missed.length,8);
 const a=createRace({vocab:p,seed:317});assert.deepEqual(restore(snapshot(a)).lesson,a.lesson);
 const b=createRace({humans:[0,1],vocab:p}),other=createRace({humans:[0,1],vocab:{mode:grade}});
 assert.deepEqual(b.lesson,other.lesson);assert(!b.plan.auto);assert.equal(b.plan.missed.length+b.plan.recent.length,0);
 p.mode=grade;
 for(let level=0;level<3;level++){
  const r=createRace({level,vocab:p});
  for(const x of r.lesson.service)assert(x.fuel.every(n=>byId[n.id].grade===grade));
 }
 const old=structuredClone(p);
 for(let i=0;i<20;i++)remember(p,byId[sets[0][0].id],true);
 assert.equal(p.grade,old.grade);assert.deepEqual(p.scores,old.scores);
}
for(const [hits,grade] of [[10,1],[11,2],[17,2],[18,3]]){
 let p=wordProgress();
 for(let j=0;j<20;j++){assert.equal(p.grade,2);remember(p,bank[j],j<hits);p=wordProgress(p);}
 assert.equal(p.grade,grade);assert.equal(p.scores.length,0);
}
{
 const g=gasGesture();g.down(1,0,0,0);
 assert.equal(g.move(1,0,-20,780),undefined);
 assert.equal(g.move(1,0,-34,822),'quick');assert.equal(g.move(1,0,-55,855),undefined);
 g.move(1,0,0,955);assert.equal(g.move(1,0,-40,3000),'quick');
 for(let j=0;j<8;j++){
  const r=closePair(j),[a,b]=r.cars;
  assert.equal(spikeTarget(r,a),j);stepRace(r,[{gas:true,quick:true}]);
  assert.equal(a.spike,j);assert.equal(a.fuel,4);assert.equal(a.hits,1);assert.equal(a.shove,0);
  assert(a.jet>0&&a.boost>1&&b.slowed>0&&b.spin>0);
  stepRace(r,[{gas:true,quick:true}]);assert.equal(a.spent,1);
 }
 for(const state of [{s:100},{immune:1},{armor:1},{shield:2},{ghost:2},{giant:1},{fire:2},{fly:2,air:1.8}]){
  const r=closePair(4),[a,b]=r.cars;Object.assign(b,state);
  assert.equal(spikeTarget(r,a),-1);stepRace(r,[{quick:true}]);advance(r,32);
  assert.equal(a.spent,0);assert.equal(a.aim,0);assert.equal(a.fuel,TANK);
 }
 const r=closePair(4,6),[a,b]=r.cars;b.v=12;
 stepRace(r,[{quick:true}]);assert.equal(a.spent,0);advance(r,17);
 assert.equal(a.spent,1);assert.equal(a.spike,4);assert.equal(a.hits,1);
}
console.log('PASS',bank.length,'town vocabulary rows, grade and review, shared questions, swipe assist');
console.log('PASS portrait race: tracks, lessons, gas, brake, 8 spike directions, contact, 60 ticks, fuel, 2 mandatory stops, 2 seats, resume, review');
