import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {hands,encode} from '../assets/studio/hands.js';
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

// Give every lane distinct rotations and independent left/right finger shapes.
function gesture(key,n,a,b,locked=[]){
  const item=empty('stand',4);
  for(let j=6;j<=11;j++){
    const angle=(n+j)/20;
    item.tracks[j]=[[0,[Math.sin(angle),0,0,Math.cos(angle)]]];
  }
  item.tracks[19]=[[0,[encode({l:n,r:n+1,swap:false})]]];
  return replaceSpan([],a,b,{item,in:0,ids:laneIds(key).filter(j=>!locked.includes(j))});
}
const reverse=rows=>Object.fromEntries(Object.entries(rows).reverse());
const joint=(p,j)=>p.slice(4*j,4*j+4);
for(const song of ['short','long']){
  const live={...empty(song,lengths[song]),revue:true,crossfade:true};
  const preview=(rows,t)=>e.sample({...live,layers:rows},t);
  const rows={
    両腕:gesture('両腕',1,16,20),右腕:gesture('右腕',3,16,20),左腕:gesture('左腕',5,16,20),
    手のみ:gesture('手のみ',7,17,19),右手:gesture('右手',9,17.5,18.5),左手:gesture('左手',11,17.5,18.5)
  };
  const source=k=>e.sample(rows[k][0].item,0);
  for(const [arm,hand,wrist,side] of [['右腕','右手',8,'r'],['左腕','左手',11,'l']]){
    const pair={手のみ:rows.手のみ,[arm]:rows[arm]};
    for(const order of [pair,reverse(pair),rows,reverse(rows)]){
      const p=preview(order,18),winner=source(order[hand]?hand:'手のみ');
      for(const j of [wrist-2,wrist-1])assert.deepEqual(joint(p,j),joint(source(arm),j));
      assert.deepEqual(joint(p,wrist),joint(winner,wrist),song+' '+arm+' wrist');
      assert.equal(hands(p[79])[side],hands(winner[79])[side],song+' '+arm+' fingers');
    }
  }
  // Registration excludes locked ids. Leave one wrist and the opposite fingers untouched.
  const lock=[8,19],masked={手のみ:gesture('手のみ',7,17,19,lock),
    右腕:gesture('右腕',3,16,20,lock),左腕:gesture('左腕',5,16,20,lock)};
  const original=e.sample(live,18),p=preview(masked,18);
  assert.deepEqual(joint(p,8),joint(original,8));
  assert.equal(hands(p[79]).l,hands(original[79]).l);
  assert.deepEqual(joint(p,11),joint(source('手のみ'),11));
  assert.equal(hands(p[79]).r,8);
  const arms={右腕:rows.右腕,左腕:rows.左腕};
  for(const t of [16.999,17,19,19.001]){
    assert.deepEqual(preview(rows,t),preview(arms,t),song+' hand boundary '+t);
  }
  for(const variant of [rows,masked]){
    const reversed=reverse(variant);
    const exports=[variant,reversed].map(v=>e.bake({short:[],long:[]},{},{[song]:v}));
    for(let i=479;i<=601;i++){
      const t=i/30,pose=preview(variant,t),label=song+' frame '+i;
      assert.deepEqual(preview(reversed,t),pose,label);
      if(t<16||t>=20)assert.deepEqual(pose,e.sample(live,t),label);
      for(const data of exports){
        const off=data[(song==='short'?1:1861)+i];
        if(t<16||t>=20){assert.equal(off,0,label);continue;}
        assert(off>=8911&&off+80<=data.length,label);
        assert(data.slice(off,off+80).every((v,j)=>Math.abs(v-pose[j])<1e-5),label);
      }
    }
  }
}
console.log('OK: arm and hand priority, locks, fades, short/long preview and 30fps export');
