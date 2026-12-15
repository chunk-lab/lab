import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {engine,empty,lengths} from '../assets/studio/animation.js';
import {hold,event,activeHold,passAt,orientMic} from "../assets/studio/performance.js";
import {hands,encode} from "../assets/studio/hands.js";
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
assert.deepEqual(at(.8).slice(28,32),[0,0,0,1]);
assert.deepEqual(at(1.5).slice(28,32),[1,0,0,0]);
assert.deepEqual(at(1.55).slice(28,32),e.sample(basic,1.55).slice(28,32));
assert.deepEqual(hands(at(.87)[79]),{l:7,r:4,swap:false});
assert.equal(hands(at(1.7)[79]).r,hands(e.sample(basic,1.7)[79]).r);
const fx=kind=>({kind,speed:1,repeat:1,start:0,amount:1});
const dance={...basic,stack:[fx('spin')],marks:[{at:0,p:2},{at:.5,p:9},{at:.85,p:21}]};
for(const [t,n] of [[.1,2],[1.5,9],[2.9,21]]){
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
