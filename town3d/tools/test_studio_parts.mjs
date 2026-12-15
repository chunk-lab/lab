import assert from 'node:assert/strict';
import * as T from 'three';
import fs from 'node:fs';
import {engine,empty,trim,addKey} from '../assets/studio/animation.js';
import {hands,encode,easeHands} from '../assets/studio/hands.js';
import {combine,lower} from '../assets/studio/parts.js';
const read=path=>fs.readFileSync(new URL('../'+path,import.meta.url));
const json=p=>JSON.parse(read(p)), floats=p=>new Float32Array(Uint8Array.from(read('assets/'+p)).buffer);
const steps=new Float32Array([...floats('studio/steps.bin'),...floats('studio/extra-steps.bin')]);
const festival={steps,poses:floats('studio/poses.bin'),catalog:json('assets/studio/catalog.json'),revue:floats('paid/revue.bin')};
const e=engine({T,score:json('src/world/encore.json'),stand:json('src/world/stand_pose.json'),festival},floats('paid/encore.bin'));
e.cast(json('assets_gen/hips/paid_idol_hikari.json').t,'w');e.setMotions(json('assets/models/motions_all.json'));
const combo=(step,n=1)=>({...empty('combo',2.727),sequence:[n],step,spacing:2});
assert.equal(festival.catalog.steps.length*7680,steps.length);
for(let step=0;step<festival.catalog.steps.length;step++){
  for(let i=0;i<100;i++){
    const c=combo(step,i);
    for(let n=0;n<96;n+=i===0?1:19){
      const p=e.sample(c,n*2.727/96);
      assert.equal(p.length,80);assert(p.every(Number.isFinite));
      for(let j=0;j<18;j++)assert(Math.abs(Math.hypot(...p.slice(4*j,4*j+4))-1)<.002);
    }
  }
}
const layer={...empty('stand',2.727),layer:{base:combo(0),offset:0,over:combo(36,3),ids:lower}};
const custom={...combo(-1),customStep:layer};
for(let t=0;t<2.7;t+=.01){
  const p=e.sample(layer,t),orig=e.sample(combo(0),t),add=e.sample(combo(36,3),t);
  assert.deepEqual(p,combine(orig,add,lower));
  assert.deepEqual(e.sample(custom,t).slice(48,79),p.slice(48,79));
}
for(let l=0;l<19;l++)for(let r=0;r<19;r++)for(let swap of [true,false]){
  const n=encode({l,r,swap});assert.deepEqual(hands(n),{l,r,swap});
  for(let i=0;i<17;i++){const a=easeHands(n,encode({l:18,r:18,swap}),i/16);assert.equal(Math.fround(a),a);assert.equal(hands(a).swap,swap);}
}
addKey(layer,19,0,[encode({l:5,r:1,swap:false})]);addKey(layer,19,1,[encode({l:12,r:1,swap:false})]);
const take=e.bake({short:[trim(layer,0,layer.duration)],long:[]});
for(let i=0;i<81;i++)assert.equal(take[take[1+i]+79],e.sample(layer,i/30)[79]);
console.log('PASS steps, masks, custom, signs, bake');
