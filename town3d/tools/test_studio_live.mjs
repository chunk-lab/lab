import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {engine,empty,lengths} from '../assets/studio/animation.js';
import {clearKeys,cycle,stepWindow,writeJoint,direct,resume} from '../assets/studio/live.js';
import {posePoint,laneIds,finish} from '../assets/studio/lanes.js';

const file=name=>readFileSync(new URL('../'+name,import.meta.url));
const json=name=>JSON.parse(file(name));
const floats=name=>new Float32Array(Uint8Array.from(file('assets/'+name+'.bin')).buffer);
const festival={catalog:json('assets/studio/catalog.json'),revue:floats('paid/revue'),poses:floats('studio/poses'),
  steps:new Float32Array([...floats('studio/steps'),...floats('studio/extra-steps')])};
const e=engine({T,festival,score:json('src/world/encore.json'),stand:json('src/world/stand_pose.json')},floats('paid/encore'));
const cast=json('assets/studio/cast.json');
const hips=k=>json('assets_gen/hips/'+cast[k].key+'.json').t;
const idol='paid:idol_hikari';
e.cast(hips(idol),'w');
const show={...empty('short',lengths.short),revue:true};
const close=(a,b,eps=.00001)=>assert.ok(a.length===b.length&&a.every((x,i)=>Math.abs(x-b[i])<eps));
const make=step=>({...empty('combo',Math.round(cycle(step).beats*60000/176)/1000),single:true,...cycle(step),step,sequence:[92]});
const layer=(item,repeat=false)=>({...stepWindow(item,2,6,repeat),in:0,item,ids:laneIds('step')});
const sample=(p,t)=>e.sample({...show,layers:{step:[p]}},t);
for(let k=0;k<festival.catalog.steps.length;k++){
  const p=layer(make(k));
  assert.equal(p.count,1);
  for(let i=0;i<=60;i++)assert(sample(p,2+i*p.length/60).every(Number.isFinite));
  close(sample(p,finish(p)),e.sample(show,finish(p)));
}
for(const k of [13,14,16,21,40]){
  for(const repeat of [false,true]){
    const p=layer(make(k),repeat);
    let airborne=false,jumps=0,maxYaw=0;
    for(let i=0;i<400;i++){
      const frame=sample(p,2+p.length*i/400);
      const up=frame[76]>.09;
      if(up&&!airborne)jumps++;
      airborne=up;maxYaw=Math.max(maxYaw,frame[78]);
    }
    assert.equal(jumps,p.count,'step '+k);
    if(k===16)assert(maxYaw>6);
    if(k===40){
      assert(maxYaw>3);
      if(!repeat)assert(maxYaw<3.2);
      else{
        const boundary=2+p.length/p.count;
        assert(Math.abs(sample(p,boundary-.001)[78]-sample(p,boundary+.001)[78])<.01);
      }
    }
    if(repeat)assert.equal(finish(p),6);
    close(sample(p,finish(p)),e.sample(show,finish(p)));
  }
}
const entry=n=>({item:{...make(-1),sequence:[n]},ids:laneIds('pose'),in:0});
const pose=posePoint(posePoint([],1,7,entry(2)),5,7,entry(8));
const book={layers:{short:{pose,step:[layer(make(14))]}},shows:{short:[],long:[]}};
const clip=()=>({...show,layers:book.layers.short,...book.keys?.short});
const base=t=>e.relative(e.sample(clip(),t));
const value=[0,0,0,1];
writeJoint(book,'short',3,7,value,null,base(3));
assert.deepEqual(book.layers.short.pose.map(p=>p.at),[1,3,5]);
close(base(3).slice(28,32),value);
for(const t of [2.9999,3.0001])close(base(t).slice(28,32),value);
writeJoint(book,'short',2.6,13,value,null,base(2.6));
close(base(2.6).slice(52,56),value);
close(base(3.5).slice(52,56),e.relative(e.sample(show,3.5)).slice(52,56));
const landing=finish(book.layers.short.step[0]);
close(base(landing-.00001).slice(52,56),base(landing).slice(52,56),.001);
const manual={tracks:{},holds:{7:[{at:0,value,end:null}]}};
clearKeys(manual,1,5,[7]);
const transition=x=>e.sample({...show,...manual,layers:book.layers.short},x).slice(28,32);
close(transition(0),value);
close(transition(.9999),transition(1),.001);
direct(book,'short').micKeys=[{at:2.5,value:[1,-30,0,0,0],end:4}];
const data=e.bake(book.shows,{},book.layers,book.keys);
assert.equal(data[0],2);
const pos=data[1+3*30];
close(Array.from(data.slice(pos,pos+80)),e.sample(clip(),3));
assert.equal(data[pos+81],-30);
const isolated={short:{tracks:{},holds:{7:[{at:1,value,end:2}]}}};
const keyed=e.bake(book.shows,{}, {},isolated);
assert.equal(keyed[0],1);assert(keyed[31]>0);assert.equal(keyed[61],0);close(Array.from(keyed.slice(keyed[31]+28,keyed[31]+32)),value);
const capture=JSON.parse(JSON.stringify(e.capture({...clip(),route:[{at:0,yaw:90,x:1,z:.5}]},2,4)));
const ref=base(3);
assert(!capture.route&&!capture.actor&&!capture.song);
for(const k of Object.keys(cast)){
  e.cast(hips(k),cast[k].sex);
  const p=e.relative(e.sample(capture,1));
  close(p,ref);close(p.mic,[1,-30,0,0,0]);
}
const legacy={mode:'motion',song:'short',motion:empty(),from:{song:'long'},routine:empty(),book};
resume(legacy);resume(legacy);
assert.equal(legacy.song,'long');assert.equal(legacy.mode,'live');assert.equal(legacy.recovered.length,1);
assert.equal(book.shows.long.length,0);
console.log('OK: step periods and landings, bounded repetition, live pose/leg edits, portable ranges on',Object.keys(cast).length,'rig profiles, export, migration');
