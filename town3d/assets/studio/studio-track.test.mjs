import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {engine,empty} from './animation.js';
import {trackPlayer,joins,weight,sourceTime} from './studio-track.js';
import {encode,hands} from './hands.js';
import {orientMic} from './performance.js';

function pose(angle){
  const p=Array(80).fill(0);
  for(let j=0;j<18;j++)new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),angle).toArray(p,j*4);
  p[79]=encode({l:1,r:3,swap:false});return p;
}
const rot=(p,j)=>new T.Quaternion().fromArray(p,j*4).angleTo(new T.Quaternion());
const near=(x,y)=>assert.ok(Math.abs(x-y)<.0001,x+' != '+y);
const part={at:1,length:2,type:'pose',ids:[6,7,8,20],enter:.2,leave:.3,p:pose(1)};
const scene=()=>{
  const binary=new Float32Array(100);binary.set(pose(.1));
  const catalog={acts:[],schedule:{short:[0],long:[0]}};
  const revue=new Float32Array(17900);revue.set(pose(.1),17820);
  const anim=engine({T,score:{short:[80,1],long:[80,1]},festival:{catalog,revue}},binary);
  anim.cast({idle:[[0],[.0155744,-.000038455,.438662]]},'w');
  return anim;
};
test('copy captures only the specified interval and pastes right arm and fingers without changing left, legs or mic hand',()=>{
  const anim=scene(),p=pose(.9);p[79]=encode({l:9,r:7,swap:true});
  const source={...empty('gap',4),still:p},item=anim.capture(source,.25,1.75);
  const clip={...empty('gap',6),still:pose(.22),studioMix:[{...part,p:undefined,type:'move',item:structuredClone(item)}]};
  const out=anim.sample(clip,2);
  for(let i=0;i<18;i++)near(rot(out,i),[6,7,8].includes(i)?.9:.22);
  assert.deepEqual(hands(out[79]),{r:7,l:1,swap:false});
  near(rot(anim.sample(clip,1),6),.22);near(rot(anim.sample(clip,3.1),6),.22);
  near(rot(anim.sample(clip,1.1),6),.56);
});
test('additive arm clip keeps base, independent clocks and outside fades',()=>{
  const play=trackPlayer(T),p=pose(.3);
  play(p,1.7,[{...part,ref:pose(.8)}],{});near(rot(p,6),.5);
  const v={...part,item:{duration:1.5}};
  near(sourceTime(v,2),.75);near(sourceTime({...v,fit:'repeat'},2.7),.2);
  near(sourceTime({...v,fit:'raw',reverse:true},1.3),1.2);
  near(weight({...v,outside:true},.9),.5);near(weight(v,.9),0);
});
test('automatic joins follow current layers, vanish with a deleted layer and preserve unrelated channels',()=>{
  const anim=scene(),first={...part,at:0,length:1},second={...part,at:1,p:pose(2)};
  const repair={type:'repair',at:0,length:3,ids:[6],enter:.3,leave:.3};
  const base={...empty('gap',4),still:pose(.1)};
  assert.deepEqual(joins([first,second],repair,6),[[.7,1.3]]);
  const result=anim.sample({...base,studioMix:[first,second,repair]},1);
  near(rot(result,6),1.5);near(rot(result,7),.1);
  near(rot(anim.sample({...base,studioMix:[repair]},1),6),.1);
  near(rot(anim.sample({...base,studioMix:[{...first,p:pose(.6)},second,repair]},1),6),1.3);
});
test('forearm mode follows both arms without moving wrists and preserves fine adjustment',()=>{
  const mount={p:[0,0,0],q:[0,0,0,1]};
  for(const sign of [-1,1]){
    const arm=new T.Bone(),wrist=new T.Bone(),mic=new T.Group();
    arm.add(wrist);wrist.add(mic);arm.rotation.set(.8,-.2,.4);wrist.position.set(sign*.2,.1,.03);
    wrist.rotation.set(.5,.1,-2);const before=wrist.quaternion.clone();
    const direction=wrist.getWorldPosition(new T.Vector3()).normalize();
    for(const pitch of [0,15]){
      orientMic(T,mic,mount,[2,pitch,0,0,0]);
      near(new T.Vector3(0,1,0).applyQuaternion(mic.getWorldQuaternion(new T.Quaternion())).angleTo(direction),pitch*Math.PI/180);
      near(wrist.quaternion.angleTo(before),0);
    }
  }
});
test('baking includes studio-only ranges and microphone channel',()=>{
  const anim=scene(),mic={...part,ids:[],type:'mic',mic:[2,4,0,0,0]};
  const data=anim.bake({short:[],long:[]},{},{},{short:{tracks:{},studioMix:[part,mic]}});
  assert.equal(data[0],2);assert.equal(data[1],0);
  const i=data[61];assert.ok(i>=8911);near(rot(data.subarray(i),6),1);assert.equal(data[i+80],2);
});
test('contact relief rotates only upper arm and forearm within limits, keeping local wrist intact',async()=>{
  const {floorRig}=await import('./floor.js');
  const model=new T.Group(),bones=Array.from({length:18},()=>new T.Bone());
  const parents=[-1,0,1,2,3,4,3,6,7,3,9,10,0,12,13,0,15,16];
  bones.forEach((bone,i)=>{bone.name='joint'+i;(bones[parents[i]]||model).add(bone);});
  bones[6].position.set(-.27,-.09,.06);
  bones[7].position.set(.14,.04,.025);
  bones[8].position.set(.09,.11,.03);
  const rig=floorRig(T,model,bones,{}),p=pose(0),start=p.slice();
  rig.guardMic(p,{p:[0,0,0],q:[0,0,0,1]},false);
  assert.ok(rot(p,6)+rot(p,7)>.01);
  assert.ok(rot(p,6)<=.45001&&rot(p,7)<=.32001);
  assert.deepEqual(p.slice(32),start.slice(32));
  assert.deepEqual(p.slice(0,24),start.slice(0,24));
});
