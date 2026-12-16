import test from 'node:test';
import assert from 'node:assert/strict';
import {jumpKeys,heightAt} from './performance.js';
import {engine,empty,times} from './animation.js';
import {clearKeys} from './live.js';
import {lower} from './parts.js';

test('A jump is local, has a ballistic apex and does not override later choreography',()=>{
  const c={tracks:{},heightKeys:[]};
  assert.equal(jumpKeys(c.heightKeys,1,5),1.25);
  assert.deepEqual(times(c),[1,1.25,1.5]);
  assert.deepEqual([.99,1,1.25,1.5,1.51].map(t=>heightAt(c,t)),[undefined,0,.3,0,undefined]);
  assert.ok(Math.abs(heightAt(c,1.125)-.225)<1e-7);
  assert.throws(()=>jumpKeys(c.heightKeys,1.1,2));
  assert.throws(()=>jumpKeys(c.heightKeys,2,2.05));
  jumpKeys(c.heightKeys,2,2.3);
  assert.equal(heightAt(c,1.8),undefined);
  clearKeys(c,0,5,lower);
  assert.equal(heightAt(c,2.15),.3);
  clearKeys(c,0,5);
  assert.deepEqual(c.heightKeys,[]);
});

test('Independent height survives capture, casting, walk blending and export',()=>{
  const binary=new Float32Array(100);
  binary[75]=.15;binary[76]=.04;binary[77]=.26;binary[78]=.6;
  const api={T:{Quaternion:class{fromArray(){return this} slerp(){return this} normalize(){return this} toArray(){}}},score:{short:[80,1],long:[80,1],bones:[]},stand:{w:{}}};
  const anim=engine(api,binary);
  const idle=[[0],[0,0,0]];
  anim.cast({idle},'w');
  const edits={tracks:{},heightKeys:[]};
  jumpKeys(edits.heightKeys,0,1);
  const base=empty('short',2),clip={...base,...edits};
  const frame=anim.sample(base,.25);frame[76]=.3;
  assert.deepEqual(anim.sample(clip,.25),frame);
  assert.deepEqual(anim.sample(clip,.51),anim.sample(base,.51));
  const cap=anim.capture(clip,0,1);
  const bytes=Buffer.from(cap.data,'base64');
  assert.ok(Math.abs(bytes.readFloatLE((6*80+76)*4)-.288)<1e-6);
  const baked=anim.bake({short:[],long:[]},{},{},{short:edits});
  for(let i=0;i<=15;i++)assert.ok(Math.abs(baked[baked[1+i]+76]-anim.sample(clip,i/30)[76])<1e-6);
  assert.equal(baked[17],0);
  anim.cast({idle:[[0],[.1,.2,.3]]},'w');
  assert.equal(anim.sample(clip,.25)[76],.3);
  anim.setMotions({rot:{'Standard Walk':{}},dur:{'Standard Walk':1}});
  anim.cast({idle,walk:idle},'w');
  clip.route=[{at:.5,duration:.5,x:1,z:0,yaw:0,mode:'walk'}];
  assert.equal(anim.sample(clip,.25)[76],.3);
});
