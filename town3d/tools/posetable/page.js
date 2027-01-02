// 表を作る時だけ動く計算(ゲームには入らない)。腕・指・足の角度をここで1回だけ計算して、骨ごとの数字にする
import * as T from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js';
const V=(...a)=>new T.Vector3(...a), PI=Math.PI, load=u=>new GLTFLoader().loadAsync(u), r4=v=>Math.round(v*1e4)/1e4;
// ===== クラウンボール: キューの構え。impact=突きの強さ(0〜1)、t=時刻 =====
function fighter(scene,id){
 const root=new T.Group();root.add(scene);const bones={};
 scene.traverse(o=>{if(o.isBone)bones[o.name.replace(/^mixamorig:?/,'')]=o});
 if(!bones.Head)throw Error('rig');
 root.updateMatrixWorld(true);
 const pos=b=>bones[b].getWorldPosition(V());
 const size=(pos('Head').y-pos('LeftFoot').y)/.65;
 if(!size)throw Error('height');
 const center=pos('Hips');
 // Keep the body centred at the hip even for characters with a rotated armature.
 const anchor=new T.Group();anchor.add(root);root.scale.setScalar(1/size);root.position.copy(center).multiplyScalar(-1/size);
 const cue=new T.Group();anchor.add(cue);
 anchor.updateMatrixWorld(true);
 const rest=Object.values(bones).map(b=>[b,b.quaternion.clone()]);
 const orient=(b,q)=>{
  const parent=b.parent.getWorldQuaternion(new T.Quaternion());
  b.quaternion.premultiply(parent.clone().invert().multiply(q).multiply(parent));b.updateWorldMatrix(false,true);
 };
 const turn=(b,x,y,z)=>orient(bones[b],new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ')));
 const aim=(a,b,dir)=>orient(bones[a],new T.Quaternion().setFromUnitVectors(pos(b).sub(pos(a)).normalize(),dir.normalize()));
 function arm(side,dir,bend){
  const a=side+'Arm',b=side+'ForeArm',h=side+'Hand';
  aim(a,b,dir);aim(b,h,bend);
  const grip=side==='Right';
  aim(h,h+'Middle1',grip?V(.08,-.87,.6):bend);
  const across=pos(h+'Index1').sub(pos(h+'Pinky1')).normalize();
  const palm=pos(h+'Middle1').sub(pos(h)).normalize();
  if(grip){
   const axis=V(.72,-.2,.60);
   axis.addScaledVector(palm,-axis.dot(palm)).normalize();
   orient(bones[h],new T.Quaternion().setFromUnitVectors(across,axis));across.copy(axis);
  }
  for(const finger of ['Index','Middle','Ring','Pinky']){
   for(let j=1;j<=3;j++){
    const bone=bones[h+finger+j];
    if(bone)orient(bone,new T.Quaternion().setFromAxisAngle(across,grip?[0,.86,1.14,.74][j]:-.12));
   }
  }
  const point=pos(h).lerp(pos(h+'Middle1'),grip?.87:.8);
  if(grip)point.addScaledVector(across.clone().cross(palm),.026);
  else point.y+=.016;
  return point;
 }
 function pose(t,impact){
  for(const [o,q]of rest)o.quaternion.copy(q);
  anchor.rotation.set(0,0,0);anchor.position.set(0,0,0);
  anchor.updateMatrixWorld(true);
  const breath=.016*Math.sin(t*3);
  turn('Spine',.24+impact*.12,-.18-impact*(id%3)*.08,-.08);
  turn('Head',-.15+breath-impact*.08,.30+Math.cos(t*2)*.045,.045);
  const right=arm('Right',V(-.81,.39,-.19+impact*.58),V(.21,-.55,.84));
  const left=arm('Left',V(.13,-.38,.82),V(-.32,-.024,.9));
  const dir=left.clone().sub(right).normalize();
  cue.position.copy(right).lerp(left,.68);cue.quaternion.setFromUnitVectors(V(0,0,1),dir);
 }
 return {anchor,pose,cue,bones,size:1/size,at:root.position.toArray()};
}
const box=async url=>{const g=await load(url),b=new T.Box3().setFromObject(g.scene),size=.77/b.getSize(V()).x;return {size,at:b.getCenter(V()).multiplyScalar(-size).toArray()}};
const near=(a,b)=>Math.abs(a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3])>1-2e-8;
// 全員で使う1つの表(self_mio で作る)。set=読んだ時に1回だけ当てる骨、arm=突きの強さごと、head=突きの強さ×時刻
window.crownTable=async(url,IM,HT)=>{
 const f=fighter((await load(url)).scene,1),names=Object.keys(f.bones).filter(n=>n!=='Head'),rest={},rows=[];
 for(const n of names)rest[n]=f.bones[n].quaternion.toArray();
 const head=[];
 for(let i=0;i<IM;i++){
  f.pose(0,i/(IM-1));rows.push(Object.fromEntries(names.map(n=>[n,f.bones[n].quaternion.toArray()])));
  for(let k=0;k<HT;k++){f.pose(k/HT*2*PI,i/(IM-1));head.push(...f.bones.Head.quaternion.toArray())}
 }
 const moves=names.filter(n=>rows.some(r=>!near(r[n],rows[0][n]))),set=names.filter(n=>!moves.includes(n)&&!near(rows[0][n],rest[n]));
 return {bones:moves,arm:rows.flatMap(r=>moves.flatMap(n=>r[n])),head,set:Object.fromEntries(set.map(n=>[n,rows[0][n].map(r4)]))};
};
// キャラごとに変わるのは、体の大きさ・置く所と、両手の位置で決まるキューの位置だけ
window.crownBody=async(url,tb,IM)=>{
 if(/chunkkun/.test(url)){
  const b=await box(url),cue=[];
  for(let i=0;i<IM;i++){const m=i/(IM-1),q=new T.Quaternion().setFromEuler(new T.Euler(.36,-1.06+.3*m,0));cue.push(.015,-.17,.31+.16*m,...q.toArray())}
  return {size:b.size,at:b.at,cue};
 }
 const f=fighter((await load(url)).scene,1),B=f.bones,pos=b=>B[b].getWorldPosition(V()),miss=[...tb.bones,...Object.keys(tb.set),'Head'].filter(n=>!B[n]&&!/4$|_End$/.test(n));if(miss.length)throw Error('骨がない '+miss);
 for(const n in tb.set)B[n]?.quaternion.fromArray(tb.set[n]);
 const hand=side=>{const h=side+'Hand',grip=side==='Right',across=pos(h+'Index1').sub(pos(h+'Pinky1')).normalize(),palm=pos(h+'Middle1').sub(pos(h)).normalize(),p=pos(h).lerp(pos(h+'Middle1'),grip?.87:.8);if(grip)p.addScaledVector(across.cross(palm),.026);else p.y+=.016;return p};
 const cue=[],N=tb.bones.length;
 for(let i=0;i<IM;i++){
  tb.bones.forEach((n,k)=>B[n]?.quaternion.fromArray(tb.arm,(i*N+k)*4));f.anchor.rotation.set(0,0,0);f.anchor.position.set(0,0,0);f.anchor.updateMatrixWorld(true);
  const r=hand('Right'),l=hand('Left'),q=new T.Quaternion().setFromUnitVectors(V(0,0,1),l.clone().sub(r).normalize());cue.push(...r.clone().lerp(l,.68).toArray(),...q.toArray());
 }
 return {size:f.size,at:f.at,cue};
};
// ===== タウンチェイスのハンター: 走る速さ(UN段)×足の運び(CN こま)。set=手錠を持つ手など、読んだ時に1回だけ =====
window.hunterTable=async(url,UN,CN,HN)=>{
 const g=await load(url),body=clone(g.scene),bones={};body.scale.setScalar(1.85);body.traverse(o=>{if(o.isBone)bones[o.name.replace(/^mixamorig:?/,'')]=o});
 const rest0=Object.fromEntries(Object.entries(bones).map(([n,b])=>[n,b.quaternion.toArray()]));
 const mixer=new T.AnimationMixer(body);mixer.clipAction(g.animations[0]).play();mixer.setTime(.93);body.updateMatrixWorld(true);
 const rest=new Map(Object.values(bones).map(b=>[b,{local:b.quaternion.clone(),inv:b.parent.getWorldQuaternion(new T.Quaternion()).invert()}])),X=V(1,0,0),Y=V(0,1,0);
 const turn=(key,angle,axis=X)=>{const b=bones[key];if(!b)return;const {local,inv}=rest.get(b);b.quaternion.copy(local).premultiply(new T.Quaternion().setFromAxisAngle(axis.clone().applyQuaternion(inv),angle))};
 const names=['Spine',...['Left','Right'].flatMap(s=>['UpLeg','Leg','Foot','Arm','ForeArm'].map(n=>s+n))],run=[],up=[],head=[];
 for(let i=0;i<UN;i++)for(let j=0;j<CN;j++){
  const u=i/(UN-1),c=j/CN*2*PI,a=Math.sin(c),b=Math.cos(c);
  for(const [side,k] of [['Left',1],['Right',-1]]){turn(side+'UpLeg',-k*a*u*.76-.14*u);turn(side+'Leg',u*(.15+Math.max(0,k*b)*.95));turn(side+'Foot',-.11*u);turn(side+'Arm',k*a*u*.59+.12*u);turn(side+'ForeArm',-.08-u*.84)}
  turn('Spine',u*.19);for(const n of names)run.push(...bones[n].quaternion.toArray());up.push(r4(.045*Math.abs(a)*u));
 }
 for(let k=0;k<HN;k++){turn('Head',.08*Math.sin(k/HN*2*PI),Y);head.push(...bones.Head.quaternion.toArray())}
 const set={};for(const [n,b] of Object.entries(bones)){if(names.includes(n)||n==='Head')continue;const q=rest.get(b).local.toArray();if(!near(q,rest0[n]))set[n]=q.map(r4)}
 const hips=bones.Hips.position.toArray();
 return {bones:names,run,up,head,set,hips:hips.map(v=>Math.round(v*1e6)/1e6)};
};
