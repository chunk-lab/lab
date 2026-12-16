import test from 'node:test';
import assert from 'node:assert/strict';
import {engine,empty} from './animation.js';
import {bodyEdit} from './live.js';
import {scaleView} from './timeline.js';
import {all} from './parts.js';

// Rotations about a common axis let the test check every joint without WebGL.
class Rotation {
  fromArray(a,i){this.angle=Math.atan2(a[i],a[i+3]);return this;}
  slerp(b,u){this.angle+=(b.angle-this.angle)*u;return this;}
  normalize(){return this;}
  toArray(a,i){a.splice(i,4,Math.sin(this.angle),0,0,Math.cos(this.angle));return a;}
}
const pose=x=>{
  const p=Array(80).fill(0);
  for(let i=0;i<18;i++)new Rotation().fromArray([Math.sin(x),0,0,Math.cos(x)],0).toArray(p,i*4);
  p[72]=p[75]=p[76]=p[77]=p[78]=x;return p;
};
function scene(){
  const src=new Float32Array(100);
  src.set(pose(-.8));
  const anim=engine({T:{Quaternion:Rotation},score:{short:[80,1],long:[80,1]}},src);
  anim.cast({idle:[[0],[.0155744,-.000038455,.438662]]},'w');
  const c={...empty('short',4),curve:'linear',layers:{}};
  const sample=t=>anim.sample(c,t);
  function edit(at,options){
    const {row,holds}=bodyEdit(c,at,sample,options);
    c.layers.pose=row;c.holds=holds;
  }
  return {c,anim,sample,edit};
}
function check(p,x){
  for(let j=0;j<18;j++)assert.ok(Math.abs(p[j*4]-Math.sin(x))<1e-6,'joint '+j);
  for(const j of [72,75,76,77,78])assert.ok(Math.abs(p[j]-x)<1e-6,'position '+j);
}

test('A–C becomes A–B and B–C on insertion, replacement, retiming and deletion',()=>{
  const {edit,sample,c,anim}=scene();
  edit(0,{pose:pose(0)});edit(2,{pose:pose(.4)});
  check(sample(1),.2);
  edit(1,{pose:pose(.8)});
  check(sample(.5),.4);check(sample(.999),.7992);
  check(sample(1),.8);check(sample(1.001),.7996);check(sample(1.5),.6);
  edit(1,{pose:pose(.6)});check(sample(.5),.3);check(sample(1.5),.5);
  const saved=JSON.parse(JSON.stringify(c));
  check(anim.sample(saved,1.5),.5);
  const take=anim.bake({short:[],long:[]},{},{short:c.layers},{short:{tracks:{},curve:'linear'}});
  for(const i of [15,29,30,31,45])check(take.slice(take[1+i],take[1+i]+80),i<=30?i*.02:.6-(i-30)/150);
  const data=Buffer.from(anim.capture(c,0,2).data,'base64');
  assert.ok(Math.abs(data.readFloatLE((45*80+75)*4)-.5)<1e-6);
  edit(1,{to:1.5});check(sample(.75),.3);check(sample(1.75),.5);
  edit(1.5,{to:null});check(sample(1),.2);
});

test('An edited joint becomes a full pose even with an older dance and mixed legacy points',()=>{
  const {edit,sample,c}=scene();
  c.holds={};
  for(const j of all){
    const key=x=>j===18?pose(x).slice(72,79):j>=19?[0]:pose(x).slice(j*4,j*4+4);
    c.holds[j]=[{at:0,value:key(-.7)},{at:.5,value:key(0)},{at:2.5,value:key(.4)}];
  }
  const b=pose(.2);
  b.splice(24,4,...pose(.9).slice(24,28));
  edit(1.5,{pose:b});
  assert.equal(c.layers.pose.length,3);
  for(const [t,angle,other] of [[1,.45,.1],[1.5,.9,.2],[2,.65,.3]]){
    assert.ok(Math.abs(sample(t)[24]-Math.sin(angle))<1e-6);
    assert.ok(Math.abs(sample(t)[48]-Math.sin(other))<1e-6);
  }
  edit(1.5,{to:null});check(sample(1.5),.2);
});
test('Horizontal pinch follows the focal time and clamps to 100 ms or the whole song',()=>{
  const start={a:12,span:8};
  const v=scaleView(start,60,.25,.4,4);
  assert.equal(v.a+v.span*.4,14);assert.equal(v.span,2);
  assert.deepEqual(scaleView(v,60,.4,.4,.01),{a:0,span:60});
  assert.equal(scaleView(v,60,.4,.4,300).span,.1);
  assert.deepEqual(scaleView(start,60,.5,.5,1),start);
});
