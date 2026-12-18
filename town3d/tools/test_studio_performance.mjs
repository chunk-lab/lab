import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {engine,empty,lengths} from '../assets/studio/animation.js';
import {hold,event,activeHold,passAt,orientMic} from "../assets/studio/performance.js";
import {hands,encode} from "../assets/studio/hands.js";
import {posePoint,laneIds,movePoint,pointsFor,finish,sliceRows,writeRows,pointPose} from "../assets/studio/lanes.js";
const file=name=>readFileSync(new URL('../'+name,import.meta.url));
const json=name=>JSON.parse(file(name));
const floats=name=>new Float32Array(Uint8Array.from(file('assets/'+name+'.bin')).buffer);
const festival={catalog:json('assets/studio/catalog.json'),revue:floats('paid/revue'),poses:floats('studio/poses'),
  steps:new Float32Array([...floats('studio/steps'),...floats('studio/extra-steps')])};
const e=engine({T,festival,score:json('src/world/encore.json'),stand:json('src/world/stand_pose.json')},floats('paid/encore'));
e.cast(json('assets_gen/hips/paid_idol_hikari.json').t,'w');
const basic={...empty('combo',3),step:9,sequence:[0],spacing:2};
const motion=structuredClone(basic);
const at=t=>e.sample(motion,t);
const hand=n=>encode({l:n,r:4,swap:false});
hold(motion,7,.2,[0,0,0,1]);
hold(motion,7,.9,[1,0,0,0],1.55);
hold(motion,19,.2,[hand(7)]);
hold(motion,20,.35,[hand(5)],1.6);
assert.equal(activeHold(motion,7,.19),null);
assert.ok(Math.abs(at(.55)[28]-Math.SQRT1_2)<1e-6);
assert.deepEqual(at(1.5).slice(28,32),[1,0,0,0]);
assert.deepEqual(at(1.55).slice(28,32),e.sample(basic,1.55).slice(28,32));
assert.deepEqual(hands(at(.87)[79]),{l:7,r:4,swap:false});
assert.equal(hands(at(1.7)[79]).r,hands(e.sample(basic,1.7)[79]).r);
const fx=kind=>({kind,speed:1,repeat:1,start:0,amount:1});
const dance={...basic,stack:[fx('spin')],marks:[{at:0,p:2},{at:.5,p:9},{at:.85,p:21}]};
for(const [t,n] of [[0,2],[1.5,9],[2.9,21]]){
  const p=e.sample(dance,t);
  assert.deepEqual(p.slice(4,48),e.danceMix.pose(n).slice(4,48));
  assert.deepEqual(p.slice(48,78),e.sample(basic,t).slice(48,78));
}
assert.ok(Math.abs(e.sample(dance,1.5)[78]-e.sample(basic,1.5)[78]-Math.PI)<.00001);
const stack=['half','sway','circle','bend','hop','orbit','side','forward'].map(fx);
for(let i=0;i<=90;i++)assert.ok(e.sample({...basic,stack},i/30).every(Number.isFinite));
const micClip=structuredClone(basic);
const sample=t=>e.sample(micClip,t);
const controls=[1,-14,9,15,0];
event(micClip.micKeys=[],{at:0,value:controls});
for(const [start,both] of [[.2,false],[1,false],[2,true]]){
  const left=hands(sample(start)[79]).swap;
  passAt(micClip,start,.5,both,sample(start),e.danceMix);
  for(let i=0;i<=60;i++){
    const t=start+i/120,p=sample(t),q=e.sample(basic,t);
    assert.deepEqual(p.slice(0,24),q.slice(0,24));
    assert.deepEqual(p.slice(48,79),q.slice(48,79));
    assert.equal(hands(p[79]).swap,both||i<30?left:!left);
    if(i===29||i===31){
      assert.deepEqual(p.slice(24,48),e.danceMix.pose(90).slice(24,48));
      assert.equal(p.mic[4],1);
    }
  }
}
assert.equal(sample(2.9).mic[4],1);
const wrist=new T.Group(),mic=new T.Group(),mount={p:[0,0,0],q:[0,0,0,1]};
wrist.add(mic);wrist.rotation.z=Math.PI;
const up=()=>new T.Vector3(0,1,0).applyQuaternion(mic.getWorldQuaternion(new T.Quaternion())).y;
orientMic(T,mic,mount);assert.ok(up()>.99);
orientMic(T,mic,mount,[1,180,0,0,0]);assert.ok(up()<-.99);
const show={short:[{at:0,length:3,item:micClip,in:0}],long:[]};
const data=e.bake(JSON.parse(JSON.stringify(show)));
assert.equal(data[0],2);
assert.equal((data.length-8911)%85,0);
for(let i=0;i<90;i++){
  const p=e.sample({...empty('short',lengths.short),parts:show.short,revue:true,crossfade:true},i/30),off=data[1+i];
  assert.ok(off>=8911);
  const q=[...p,...p.mic];
  assert.ok(q.every((x,j)=>Math.abs(data[off+j]-x)<.0001));
}
assert.equal(e.bake({short:[{...show.short[0],item:dance}],long:[]})[0],1);
console.log('OK: joint holds, separate fingers, layers, pose times, mic contact, handoffs, v1/v2 export');

// Over an animated source, the unedited legs keep moving and the new shoulders follow only A and B.
const demo={...basic,step:24},neutral=e.danceMix.pose(2),next=e.danceMix.pose(9);
for(let j=1;j<12;j++){
  hold(demo,j,.25,neutral.slice(4*j,4*j+4));
  hold(demo,j,2.25,next.slice(4*j,4*j+4));
}
const upper=p=>p.slice(4,48);
const close=(a,b)=>assert.ok(a.every((x,i)=>Math.abs(x-b[i])<1e-5));
close(upper(e.sample(demo,1.25)),upper(e.danceMix.join(neutral,next,.5)));
close(upper(e.sample(demo,2.8)),upper(next));
const entry=n=>({item:{...basic,step:-1,sequence:[n]},ids:laneIds('pose'),in:0});
let row=posePoint([],.25,3,entry(2));
row=posePoint(row,2.25,3,entry(9));
const track={...basic,layers:{pose:row}};
for(let i=0;i<=60;i++){
  const t=.25+i/30,p=e.sample(track,t);
  close(upper(p),upper(e.danceMix.join(neutral,next,i/60)));
  close(p.slice(48,79),e.sample(basic,t).slice(48,79));
}
row=posePoint(row,1.25,2.25,entry(5));
close(upper(e.sample({...basic,layers:{pose:row}},1.25)),upper(e.danceMix.pose(5)));
const stacked=(step,over)=>({...basic,step,stack:[{...fx('step'),step:over}]});
for(const [step,over] of [[9,15],[15,9],[24,15],[15,24]]){
  for(let i=0;i<=90;i++){
    const t=i/30,u=i/90,p=e.sample(stacked(step,over),t);
    const reference=e.sample({...basic,step:step===15?over:step},t);
    close(p.slice(48,78),reference.slice(48,78));
    assert.ok(Math.abs(p[78]-2*Math.PI*u*u*(3-2*u))<1e-5);
  }
}
for(let step=0;step<festival.catalog.steps.length;step++)
  for(let n=0;n<12;n++)assert(e.sample(stacked(9,step),n/4).every(Number.isFinite));
const swapped=encode({l:2,r:4,swap:true});
const reset={...basic};
for(const j of [19,20])hold(reset,j,.1,[swapped]);
hold(reset,19,1,[swapped]);
assert.equal(hands(e.sample(reset,1.1)[79]).swap,true);
const angle={...basic,micKeys:[{at:.3,value:[1,0,0,0,0]},{at:1.3,value:[1,50,0,-30,0]}]};
close(e.sample(angle,.8).mic,[1,25,0,-15,0]);
console.log('OK: smooth pose keys and lanes, both spin/heel orders, all overlay presets, microphone reset');

// A → B becomes A → C → B. Changing C's time or deleting C must not expose the source.
const three=row;
const shifted=movePoint(three,1.25,1.65);
const restored=movePoint(shifted,1.65,null);
assert.deepEqual(shifted.map(p=>p.at),[.25,1.65,2.25]);
assert.deepEqual(restored.map(p=>p.at),[.25,2.25]);
assert.throws(()=>movePoint(three,1.25,2.25));
const cPose=e.danceMix.pose(5);
for(let i=0;i<=60;i++){
  const t=.25+i/30;
  const sampleRow=row=>e.sample({...basic,layers:{pose:row}},t);
  const expect=t<1.65?e.danceMix.join(neutral,cPose,(t-.25)/1.4):e.danceMix.join(cPose,next,(t-1.65)/.6);
  close(upper(sampleRow(shifted)),upper(expect));
  close(upper(sampleRow(restored)),upper(e.danceMix.join(neutral,next,i/60)));
  close(sampleRow(shifted).slice(48,79),e.sample(basic,t).slice(48,79));
}
close(upper(e.sample({...basic,layers:{pose:restored}},2.99)),upper(next));
const old=[{item:{...dance,step:-1,stack:[]},ids:laneIds('pose'),in:0,at:0,length:3,stamped:true,fadeIn:false,fadeOut:false}];
const migrated=pointsFor(old);
assert.deepEqual(migrated.map(x=>x.at),[0,1.5,2.55]);
for(let i=0;i<90;i++){
  const t=i/30;
  close(upper(e.sample({...basic,layers:{pose:migrated}},t)),upper(e.sample(dance,t)));
}
console.log('OK: insert, retime and delete between neighbouring poses, legacy annotations');

// Legacy annotations retain their original source clock even when the last mark is hidden.
const legacyItem={...empty('combo',4),step:-1,sequence:[2],marks:[
  {at:0,p:2,name:'A'},{at:.5,p:9,name:'B'},{at:.85,p:21,name:'C'}
]};
const legacy=(props={})=>[{at:0,length:4,in:0,item:structuredClone(legacyItem),
  ids:laneIds('pose'),stamped:true,...props}];
const previewClip=(row,duration)=>({...basic,duration,layers:{pose:row}});
function sameFrame(a,b,label){
  assert.equal(a.length,b.length,label);
  a.forEach((x,j)=>assert.ok(Math.abs(x-b[j])<1e-5,
    label+' channel '+j+': '+x+' != '+b[j]));
}
function compareMigration(source,expectedPoints){
  const snapshot=JSON.parse(JSON.stringify(source)),converted=pointsFor(source);
  const end=finish(source[0]),clip=previewClip(source,end),convertedClip=previewClip(converted,end);
  assert.deepEqual(converted.filter(p=>p.point).map(p=>p.at),expectedPoints);
  assert.deepEqual(source,snapshot,'migration modified the saved draft');
  assert.deepEqual(pointsFor(converted),converted,'migration is not idempotent');
  // Dense sub-frame preview + the exact cut boundary.
  for(let i=0;i<=Math.ceil(end*120);i++){
    const t=Math.min(end,i/120);
    sameFrame(e.sample(convertedClip,t),e.sample(clip,t),'preview '+t);
  }
  const restored=JSON.parse(JSON.stringify(converted));
  for(const t of [source[0].at,end-.001,end])
    sameFrame(e.sample(previewClip(restored,end),t),e.sample(clip,t),'reload '+t);
  // The actual show exporter (overlay lanes, rather than an isolated pose item).
  const bake=row=>e.bake({short:[],long:[]},{},{short:{pose:row}});
  const a=bake(source),b=bake(restored);
  assert.equal(a[0],b[0]);
  for(let i=0;i<Math.ceil(end*30);i++){
    const x=a[1+i],y=b[1+i];
    assert.equal(!!x,!!y,'export coverage '+i);
    if(x){
      assert.ok(x>=8911&&y>=8911);
      sameFrame(a.slice(x,x+80),b.slice(y,y+80),'export '+i);
    }
  }
  return converted;
}
const cropped=compareMigration(legacy({length:3,fadeIn:false,fadeOut:false}),[0,2]);
compareMigration(legacy(),[0,2,3.4]);
assert.deepEqual(cropped.map(pointPose),[2,9]);
close(upper(e.sample(previewClip(cropped,3),2.7)),upper(e.danceMix.join(e.danceMix.pose(9),e.danceMix.pose(21),.5)));
compareMigration(legacy({length:3}),[0,2]); // default legacy fades
compareMigration(legacy({length:3.4}),[0,2]); // mark exactly at the exclusive end
compareMigration(legacy({length:3.41}),[0,2,3.4]); // fade across a very short final interval
compareMigration(legacy({in:2.3,length:1.5}),[1.1]);
compareMigration(legacy({in:2.3,length:.5}),[]); // no visible mark
compareMigration(legacy({in:3.6,length:.4}),[]);
compareMigration(legacy({length:5,once:true}),[0,2,3.4]); // after last mark
compareMigration(legacy({at:.4,in:.7,rate:1.5,length:1.5}),[1.267]);
for(const rate of [.5,1.5,2]){
  compareMigration(legacy({rate,length:Math.round(3000/rate)/1000,fadeIn:false,fadeOut:false}),
    [0,Math.round(2000/rate)/1000]);
}
const early=legacy({length:3});
early[0].item.marks[0].at=.2;
compareMigration(early,[.8,2]); // the original pose before the first mark
assert.deepEqual(pointsFor(legacy({length:5})),legacy({length:5}),'looping legacy source is not destructively converted');

// The hidden C at 3.4 s remains the target when moving/deleting visible B.
const A=e.danceMix.pose(2),B=e.danceMix.pose(9),C=e.danceMix.pose(21);
const movedCrop=movePoint(cropped,2,1.5),deletedCrop=movePoint(cropped,2,null);
assert.deepEqual(movedCrop.map(p=>p.at),[0,1.5]);
assert.deepEqual(deletedCrop.map(p=>p.at),[0]);
assert.equal(movePoint(cropped,2,2),cropped);
assert.throws(()=>movePoint(cropped,2,3));
for(let i=0;i<=360;i++){
  const t=i/120;
  const moved=e.sample(previewClip(movedCrop,3),t),deleted=e.sample(previewClip(deletedCrop,3),t);
  close(upper(moved),upper(t<1.5?e.danceMix.join(A,B,t/1.5):e.danceMix.join(B,C,(t-1.5)/1.9)));
  close(upper(deleted),upper(e.danceMix.join(A,C,t/3.4)));
  close(moved.slice(48,79),e.sample({...basic,duration:3},t).slice(48,79));
  close(deleted.slice(48,79),e.sample({...basic,duration:3},t).slice(48,79));
}
// Retiming with a hidden preceding anchor must not expose the source in the prefix.
const partial=pointsFor(legacy({in:1,length:2,fadeIn:false,fadeOut:false}));
assert.deepEqual(partial.map(p=>[p.at,p.point]),[[0,false],[1,true]]);
const partialMoved=movePoint(partial,1,.5),partialDeleted=movePoint(partial,1,null);
for(let i=0;i<=240;i++){
  const t=i/120;
  close(upper(e.sample(previewClip(partialMoved,2),t)),
    upper(t<.5?e.danceMix.join(A,B,(t+1)/1.5):e.danceMix.join(B,C,(t-.5)/1.9)));
  close(upper(e.sample(previewClip(partialDeleted,2),t)),upper(e.danceMix.join(A,C,(t+1)/3.4)));
}
// Moving or deleting after JSON persistence must use the same edit/preview/export path.
for(const edited of [movedCrop,deletedCrop,partialMoved,partialDeleted]){
  const restored=JSON.parse(JSON.stringify(edited));
  const show={short:[],long:[]},layers={short:{pose:restored}};
  const data=e.bake(show,{},layers);
  const timeline={...empty('short',lengths.short),revue:true,crossfade:true,layers:layers.short};
  for(let i=0;i<Math.ceil(finish(edited.at(-1))*30);i++){
    const f=data[i+1];
    assert.ok(f>=8911);
    sameFrame(Array.from(data.slice(f,f+80)),e.sample(timeline,i/30),'edited export '+i);
  }
}
// Cropping already-converted data retains the same source motion, too.
const original=legacy({fadeIn:false,fadeOut:false});
const cutOriginal=sliceRows({pose:original},1,3).pose;
const cutConverted=sliceRows({pose:pointsFor(original)},1,3).pose;
for(let i=0;i<=240;i++)sameFrame(e.sample(previewClip(cutOriginal,2),i/120),
  e.sample(previewClip(cutConverted,2),i/120),'slice after migration '+i);
const pasted={};writeRows(pasted,{pose:cutConverted},.5,2.5);
const pastedOriginal={};writeRows(pastedOriginal,{pose:cutOriginal},.5,2.5);
for(let i=0;i<=300;i++)sameFrame(e.sample(previewClip(pasted.pose,2.5),i/120),
  e.sample(previewClip(pastedOriginal.pose,2.5),i/120),'paste after migration '+i);
const inserted=posePoint(cropped,2.5,3,entry(5));
assert.deepEqual(inserted.map(pointPose),[2,9,5]);
close(upper(e.sample(previewClip(inserted,3),2.95)),upper(e.danceMix.join(cPose,C,.5)));
const replaced=posePoint(cropped,2,3,entry(5));
close(upper(e.sample(previewClip(replaced,3),2.7)),upper(e.danceMix.join(cPose,C,.5)));
console.log('OK: legacy crop, offset, speed, hidden anchors, edits, preview, JSON and export');

import {songData,setSongData} from '../assets/studio/easy.js';
const equipmentKeys=[];
for(const [at,mode] of [[3,'hand'],[1,'headset'],[2,'none']])event(equipmentKeys,{at,mode});
const savedBook={};
setSongData(savedBook,'short',JSON.parse(JSON.stringify(songData({keys:{short:{tracks:{},equipmentKeys}}},'short'))));
const left=e.danceMix.pose(2),right=left.slice();
left[79]=encode({l:5,r:5,swap:false});right[79]=encode({l:5,r:5,swap:true});
const nested={...basic,step:-1,marks:[{at:0,p:left},{at:1,p:right}]};
const bothShows={short:[{at:0,length:3,item:nested,in:0}],long:[]};
const timeline={...empty('short',lengths.short),revue:true,parts:bothShows.short,...savedBook.keys.short};
close(upper(e.sample(timeline,1.5)),upper(left));
close(upper(e.sample({...timeline,equipmentKeys:[]},1.5)),upper(e.danceMix.pose(90)));
for(const mode of ['headset','none']){
  close(upper(e.sample(nested,1.5,false,mode)),upper(left));
  close(upper(e.sample({...micClip,equipment:mode},2.9)),upper(e.sample({...micClip,passes:[]},2.9)));
}
const take=e.bake(bothShows,{},{},savedBook.keys);
assert.equal(take[0],3);
assert.equal((take.length-8911)%86,0);
for(let i=0;i<Math.ceil(lengths.short*30);i++){
  const offset=take[i+1];
  assert.ok(offset>=8911);
  assert.equal(take[offset+85],i<30||i>=90?0:i<60?1:2);
}
console.log('OK: equipment JSON, nested and solo handoffs, all short v3 frames');
