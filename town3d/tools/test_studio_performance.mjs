import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {engine,empty,lengths} from '../assets/studio/animation.js';
import {hold,event,activeHold,passAt,orientMic} from "../assets/studio/performance.js";
import {hands,encode} from "../assets/studio/hands.js";
import {posePoint,laneIds,movePoint,pointsFor} from "../assets/studio/lanes.js";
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
const wrist=new T.Group(),mic=new T.Group(),mount={q:[0,0,0,1]};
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
const old=[{item:{...dance,step:-1,stack:[]},ids:laneIds('pose'),in:0,at:0,length:3,stamped:true}];
const migrated=pointsFor(old);
assert.deepEqual(migrated.map(x=>x.at),[0,1.5,2.55]);
for(let i=0;i<90;i++){
  const t=i/30;
  close(upper(e.sample({...basic,layers:{pose:migrated}},t)),upper(e.sample(dance,t)));
}
console.log('OK: insert, retime and delete between neighbouring poses, legacy annotations');
