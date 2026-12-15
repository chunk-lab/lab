import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {engine,empty,lengths} from '../assets/studio/animation.js';
import {replaceSpan,sliceRows,writeRows,splitLane,windowFor,toClip,toSong,laneIds,spanAt} from '../assets/studio/lanes.js';
const file=name=>readFileSync(new URL('../'+name,import.meta.url));
const json=name=>JSON.parse(file(name));
const floats=name=>new Float32Array(Uint8Array.from(file('assets/'+name+'.bin')).buffer);
const festival={catalog:json('assets/studio/catalog.json'),revue:floats('paid/revue'),poses:floats('studio/poses'),
  steps:new Float32Array([...floats('studio/steps'),...floats('studio/extra-steps')])};
const e=engine({T,festival,score:json('src/world/encore.json'),stand:json('src/world/stand_pose.json')},floats('paid/encore'));
e.cast(json('assets_gen/hips/paid_idol_hikari.json').t,'w');
const make=(key,step,n)=>({item:{...empty('combo',2.727),step,sequence:[n],spacing:2},ids:laneIds(key),in:0});
const base={...empty('short',lengths.short),revue:true};
const layers={pose:replaceSpan([],17,18,make('pose',-1,2)),step:replaceSpan([],17.25,19,make('step',24,92))};
const both={...base,layers};
const only=key=>({...base,layers:{[key]:layers[key]}});
const split={...base,layers:{...layers,step:splitLane(layers.step,17.9)}};
const upper=p=>[...p.slice(4,48),p[79]],lower=p=>[...p.slice(0,4),...p.slice(48,79)];
const take=e.bake({short:[],long:[]},{},{short:layers});
for(let i=480;i<600;i++){
  const t=i/30,p=e.sample(both,t);
  assert.deepEqual(upper(p),upper(e.sample(only('pose'),t)));
  assert.deepEqual(lower(p),lower(e.sample(only('step'),t)));
  const close=(v,k)=>Math.abs(p[k]-v)<1e-5;
  assert(e.sample(split,t).every(close));
  if(t>=17&&t<19){const off=take[1+i];assert(off>=8911);assert(take.slice(off,off+80).every(close));}
  else {assert.deepEqual(e.sample(base,t),p);assert.equal(take[1+i],0);}
}
const sliced=sliceRows(layers,16,20),back={};
writeRows(back,sliced,16,20);
assert.deepEqual(e.sample({...base,layers:back},17.6),e.sample(both,17.6));
const row=replaceSpan(layers.step,17.6,18,make('step',35,92));
assert.equal(row.length,3);assert.equal(row[2].in,.75);
assert.deepEqual(spanAt(.25,0,null,9,[],[0,.5,1,1.5,2],2),[.25,1.25]);
for(const song of ['short','long']){
 const w=windowFor('motion',{song,a:17,b:19},song,2);
 assert.equal(toSong(w,.5),17.5);assert.equal(toClip(w,18.4),18.4-17);
 assert.equal(toSong(windowFor('motion',{song,a:17,b:19},song,4),3),18.5);
}
console.log('OK: independent layers, split, region restore, 30fps export, song timing');
