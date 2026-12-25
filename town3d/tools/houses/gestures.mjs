// Build time only. Sample the one unified rig, never solve a pose on the phone.
// Each cue is [seconds, left upper/forearm axes, right upper/forearm axes,
// head pitch, head turn, chest pitch, chest turn], all in the actor's frame.
import fs from 'node:fs';
import { Object3D, Vector3, Quaternion, Euler, Matrix4 } from 'three';
const read = p => fs.readFileSync(new URL('../../'+p,import.meta.url));
const stand = JSON.parse(read('src/world/stand_pose.json')).w;
const glb = read('assets_gen/lite/self_mio.glb');
const nodes = JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)).toString()).nodes;
const rig={}, objects=nodes.map(n=>{
  const o=new Object3D();
  if(n.matrix)o.applyMatrix4(new Matrix4().fromArray(n.matrix));
  else {if(n.rotation)o.quaternion.fromArray(n.rotation); if(n.translation)o.position.fromArray(n.translation);}
  o.name=n.name?.replace(':',''); rig[o.name]=o;return o;
});
nodes.forEach((n,i)=>n.children?.forEach(c=>objects[i].add(objects[c])));
const V=(...a)=>new Vector3(...a), Q=()=>new Quaternion();
function turn(b,rot){
  const p=b.parent.getWorldQuaternion(Q());
  b.quaternion.premultiply(p.clone().invert().multiply(rot).multiply(p));
}
function aim(side,axis,child,dir){
  const a=rig['mixamorig'+side+axis],b=rig['mixamorig'+side+child];
  const from=b.getWorldPosition(V()).sub(a.getWorldPosition(V())).normalize();
  turn(a,Q().setFromUnitVectors(from,V(...dir).normalize()));
}
const rest=[.24,-1,.05,.22,-1,.12],offer=[.32,-.9,.2,-.26,.35,1],high=[.8,.1,.52,-.08,1,.42];
const hold=[.24,-.9,.32,-.52,.56,.9],chest=[.32,-.93,.22,-.52,1,.38];
const reach=[.12,-.64,.77,-.12,-.1,1],stretch=[.82,.6,.15,.69,.77,.2],low=[.22,-.9,.37,-.22,-.4,1];
const sweep=[1,-.35,.22,.95,.3,.46],ponder=[.24,-1,.13,-.45,1,.55],point=[.38,.12,1,.36,.57,.86];
const extend=[.1,-.38,1,-.08,.09,1],touch=[.09,-.7,1,-.06,-.51,1];
const petal=[.08,-.16,1,-.12,.34,1];
const cues={
  flower:[[0,rest,hold,.12],[.78,rest,petal,.04],[1.32,rest,petal,.07,.11,.04,.09],[2.22,rest,hold,.12]],
  arrange:[[0,rest,hold,.25],[.65,rest,touch,.26,0,.38],[1,rest,touch,.28,0,.38],[1.7,rest,hold,.2],[2.3,rest,hold,.25]],
  tend:[[0,rest,hold,.1],[.78,rest,extend,.07,0,.07],[1.33,rest,extend,.1,.12,.07,.11],[2.1,rest,hold,.1]],
  bowl:[[0,rest,hold,.36],[.84,rest,touch,.34,0,.61],[1.48,rest,touch,.26,.08,.61],[2.54,rest,hold,.36]],
  glass:[[0,rest,hold,.16],[.82,rest,reach,.14,0,.14],[1.84,rest,reach,.28,0,.14],[2.75,rest,hold,.16]],
  // Each loop closes on the first key. Left/right are anatomical.
  controller:[[0,hold,hold,.16],[.28,offer,hold,.08,-.16,0,-.11],[.6,hold,offer,.1,.12,0,.13],[.86,hold,hold,.21,0,.1],[1.6,hold,hold,.16]],
  race:[[0,reach,reach,.2],[.19,reach,low,.19,-.1,.1],[.4,low,reach,.13,.05,.13],[.59,reach,low,.19,-.05,.14],[.79,low,reach,.12],[1.2,reach,reach,.2]],
  celebrate:[[0,offer,offer,.02],[.4,high,stretch,-.12,-.14],[.76,stretch,high,-.1,.12],[1.2,high,high,-.08],[1.8,offer,offer,.02]],
  fold:[[0,hold,hold,.25],[.7,hold,reach,.2,-.25,.09],[1.5,reach,hold,.23,.17,.07],[2.2,hold,hold,.25]],
  wish:[[0,chest,chest,.02],[1,chest,chest,.27,0,.2],[1.6,chest,chest,.24,0,.2],[2.3,chest,chest,.02],[3.2,chest,chest,.02]],
  stars:[[0,rest,point,-.2,-.23],[1.3,rest,stretch,-.31,-.48],[2.6,offer,high,-.2,-.02],[3.5,rest,point,-.2,-.23]],
  think:[[0,rest,ponder,.13,-.32],[1.6,rest,ponder,-.05,.31],[2.6,offer,ponder,.03,.4],[4,rest,ponder,.13,-.32]],
  weigh:[[0,offer,offer,.04],[.9,high,low,-.07,.43],[1.6,offer,offer,.14],[2.4,low,high,-.03,-.43],[3.4,offer,offer,.04]],
  spin:[[0,offer,high,0,-.16],[.58,sweep,sweep,-.11,0,0,.24],[1.12,stretch,chest,.06,.14,0,-.1],[1.7,chest,stretch,.02,-.17,0,.12],[2.32,offer,high,0,-.16]],
  read:[[0,hold,hold,.27,.21],[1.4,hold,hold,.27,-.18],[1.8,hold,offer,.22,-.13],[2.15,hold,chest,.18,.07],[2.8,hold,hold,.27,.21]],
  serve:[[0,hold,hold,.09],[.84,reach,reach,.19,0,.11],[1.42,reach,reach,.11,0,.09],[2.08,hold,hold,.09]],
  measure:[[0,hold,reach,.24,-.22,.1],[.8,sweep,reach,.11,.4,.08],[1.7,sweep,reach,.12,-.3,.1],[2.5,hold,reach,.24,-.22,.1]],
  hammer:[[0,reach,offer,.22,0,.09],[.3,reach,chest,.16,0,.02],[.49,reach,reach,.27,0,.14],[.83,reach,offer,.22,0,.09]],
  boast:[[0,chest,offer,0],[.65,sweep,sweep,-.12,.17,0,-.1],[1.6,sweep,high,-.16,-.2],[2.6,chest,offer,0]],
  deal:[[0,hold,hold,.2],[.45,hold,reach,.2,-.18,.06,-.12],[.72,hold,low,.21,-.05,.08],[1.17,hold,hold,.2]],
  joke:[[0,hold,offer,.03],[.48,hold,high,-.08,-.28],[.96,hold,sweep,.1,-.2,.09],[1.26,hold,sweep,.12,.23,.12],[2.15,hold,offer,.03]],
  photo:[[0,hold,hold,.06],[.53,chest,chest,.08,.18],[1.4,chest,chest,.04,.16],[1.75,hold,hold,.16],[2.7,hold,hold,.06]],
  search:[[0,rest,low,.25,.35,.11],[1,rest,reach,.33,-.21,.19],[1.72,rest,hold,.18,-.19,.02],[2.7,rest,low,.25,.35,.11]],
  wind:[[0,rest,rest,-.08,-.21],[1.9,sweep,sweep,-.22,.18],[3.7,rest,rest,-.08,-.21]]
};
export function gesture(name){
  const frames=cues[name]; if(!frames)throw Error('Unknown motion: '+name);
  const tracks={};
  for(const [t,l,r,p=0,y=0,b=0,z=0] of frames){
    for(const [key,q] of Object.entries(stand))rig[key]?.quaternion.fromArray(q);
    turn(rig.mixamorigSpine2,Q().setFromEuler(new Euler(b,z,0)));
    turn(rig.mixamorigHead,Q().setFromEuler(new Euler(p,y,0)));
    for(const [s,dirs,a] of [['Left',l,1],['Right',r,-1]]){
      const [u,v,w,i,j,k]=dirs;
      aim(s,'Arm','ForeArm',[u*a,v,w]);aim(s,'ForeArm','Hand',[i*a,j,k]);
    }
    for(const key of ['Head','Spine2','LeftArm','RightArm','LeftForeArm','RightForeArm']){
      const n='mixamorig'+key, track=tracks[n]??={t:[],v:[]};
      const q=rig[n].quaternion.clone();
      if(track.v.length&&q.dot(Q().fromArray(track.v,track.v.length-4))<0)q.set(-q.x,-q.y,-q.z,-q.w);
      track.t.push(t);track.v.push(...q.toArray().map(x=>+x.toFixed(6)));
    }
  }
  return {dur:frames.at(-1)[0], tracks};
}
