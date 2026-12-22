import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {blankEdits,applyEdits,carry,selection,connect,freeze,movePoint,put,point,affected,seams} from './edit-points.js';
import {changedParts} from './studio-adjust.js';
const right=[6,7,8,20],left=[9,10,11,19];
const pose=x=>{
  const a=Array(80).fill(0);
  for(let j=0;j<18;j++)a[4*j+3]=1;
  for(const j of [6,9])new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),x).toArray(a,4*j);
  return a;
};
function setup(){
  const d=blankEdits();
  const sample=t=>{const p=pose(0);carry(p,d,t);applyEdits(p,d,t,[0,0,0]);return p;};
  const env={T,neutral:p=>p,profile:{anchor:()=>({})},sample};
  for(let i=0;i<5;i++)put(d,point(pose(i/2),right.concat(left),{at:i,id:i}));
  return {d,sample,env};
}
test('placing sequential keys holds the latest pose and never fills later beats',()=>{
  const {d,sample}=setup();
  for(let i=0;i<5;i++)assert.deepEqual(sample(i+.7),pose(i/2));
  assert.equal(d.links.length,0);
  assert.deepEqual(selection(d,[3,1,2]),[1,2,3]);
  assert.deepEqual(selection(d,[],[.5,2.5]),[.5,1,2,2.5]);
});
test('reapplying the right arm keeps both the left arm and previously fixed samples unchanged',()=>{
  const {d,sample,env}=setup();
  connect(d,[0,1,2,3,4],right.concat(left),env);
  const before=Array.from({length:121},(_,i)=>sample(i/30));
  freeze(d,{at:1,end:2,ids:right},env);
  connect(d,[0,1,2,3,4],right,env,{style:'sharp'});
  before.forEach((p,i)=>{
    const f=sample(i/30);assert.deepEqual(f.slice(36,48),p.slice(36,48));
    if(i>=30&&i<=60)assert.deepEqual(f,p);
  });
  assert.notDeepEqual(sample(2.25),before[68]);
  assert.throws(()=>movePoint(d,d.points[1],1.5));
  assert.throws(()=>put(d,point(pose(1),right,{at:1.7,id:8})));
  connect(d,[2,3,4],right,env,{remove:true});
  assert.deepEqual(sample(2.25).slice(24,36),pose(1).slice(24,36));
});
test('a fixed point splits a previous segment without stretching it when the continuation is replaced',()=>{
  const {d,sample,env}=setup();
  connect(d,[0,4],right,env);
  const before=Array.from({length:46},(_,i)=>sample(i/30));
  freeze(d,{at:1.5,end:1.5,ids:right},env);
  connect(d,[1.5,2,3],right,env,{style:'linear'});
  put(d,point(pose(.2),right,{at:2.25,id:10}));
  before.forEach((p,i)=>assert.deepEqual(sample(i/30),p));
  assert.throws(()=>movePoint(d,d.points[2],.7));
});
test('arm-only edits do not copy rest toes or unrelated moving feet',()=>{
  const a=pose(0),b=pose(0),rest=[[0,0,0,1],[0,0,0,1]];
  b.toes=structuredClone(rest);b.splice(24,4,...pose(.7).slice(24,28));
  assert.deepEqual(affected(a,b,changedParts,rest),right);
});

test('boundary repair replaces stale joins but preserves step interiors and other channels',()=>{
  const {d,sample,env}=setup();
  const cuts=seams([{at:0,length:2,type:'step',ids:right},{at:1,length:1,type:'motion',ids:left}],0,4,right);
  assert.deepEqual(cuts,[{at:1.88,end:2.12,ids:right}]);
  const before=sample(1.6);
  connect(d,[0,4],right,env);
  assert.notDeepEqual(sample(1.6),before);
  connect(d,[0,4],right,env,{cuts});
  assert.deepEqual(sample(1.6),before);
  assert.notDeepEqual(sample(1.99),before);
  assert.deepEqual(sample(1.99).slice(36,48),before.slice(36,48));
});
