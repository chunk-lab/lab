import {hands,encode} from './hands.js';
const smooth=x=>{const u=Math.max(0,Math.min(1,x));return u*u*(3-2*u);};
export const defaultMic=[1,0,0,0,0]; // auto, pitch, yaw, roll, grip in both hands
export const latest=(list,t)=>list?.findLast(k=>k.at<=t+.000001);
export function event(list,key){
  const i=list.findIndex(k=>Math.abs(k.at-key.at)<.0005);
  if(i>=0)list[i]=key;else list.push(key);
  list.sort((a,b)=>a.at-b.at);
}
export function activeHold(c,j,t){
  const h=latest(c.holds?.[j],t);
  return h&&(h.end==null||t<h.end)?h:null;
}
export function hold(c,j,t,value,end){
  const row=(c.holds??={})[j]??=[];
  event(row,{at:t,value:value.slice(),end:end!=null&&end>t?end:null});
}
export function performanceTimes(c){
  return [...Object.values(c.holds||{}).flat(),...c.micKeys||[],...c.passes||[]].flatMap(k=>k.end==null?[k.at]:[k.at,k.end]);
}
export function applyPerformance(c,t,p,mixer){
  for(const j of Object.keys(c.holds||{})){
    const h=activeHold(c,j,t);
    if(!h)continue;
    if(+j<19)p.splice(4*j,h.value.length,...h.value);
    else{
      const side=+j===19?'l':'r',state=hands(p[79]),held=hands(h.value[0]);
      state[side]=held[side];
      if(+j===19&&activeHold(c,20,t)?.at===h.at)state.swap=held.swap;
      p[79]=encode(state);
    }
  }
  const key=latest(c.micKeys,t);
  if(key)p.mic=key.value.slice();
  const pass=latest(c.passes,t);
  if(!pass||!mixer||pass.end!=null&&t>=pass.end)return p;
  const u=pass.length?Math.min(1,(t-pass.at)/pass.length):1;
  const contact=mixer.pose(90);
  const swap=u<.5?pass.left:pass.to;
  const src=pass.start;
  const target=pass.both?contact:pass.finish;
  // 受け渡しの中央に両手が同じ位置・軸を共有する区間を作る。
  const arms=u<.45?mixer.blend(src,contact,smooth(u/.45)):u<=.55?contact:
    mixer.blend(contact,target,smooth((u-.55)/.45));
  for(let j=6;j<12;j++){
    const newer=activeHold(c,j,t);
    if(u===1&&newer&&newer.at>pass.at)continue;
    for(let k=0;k<4;k++)p[4*j+k]=arms[4*j+k];
  }
  const h=hands(p[79]);
  if(swap!==h.swap){
    const free=swap?'r':'l',held=swap?'l':'r';
    if(!activeHold(c,swap?20:19,t))h[free]=h[held]===18?0:h[held];
  }
  p[79]=encode({...h,swap});
  p.mic=[...(p.mic||defaultMic)];
  p.mic[4]=pass.length?Math.max(pass.wasBoth?1-smooth((u-.54)/.14):0,Math.min(smooth((u-.32)/.13),pass.both?1:1-smooth((u-.55)/.13))):Number(pass.both);
  // The two mounts have different wrist roll. Fade the wrist offset safely through contact.
  if(!pass.both&&u<1){
    const factor=1-Math.min(smooth((u-.15)/.3),smooth((.85-u)/.3));
    for(let i=1;i<=3;i++)p.mic[i]*=factor;
  }
  return p;
}
export function passAt(c,t,length,both,start,mixer){
  const left=hands(start[79]).swap,to=both?left:!left;
  const finish=mixer.pose(to?80:0);
  // 片方を口元に、空いた腕を自然に下ろす。
  const relaxed=mixer.pose(to?45:23);
  const j=to?24:36;
  finish.splice(j,12,...relaxed.slice(j,j+12));
  event(c.passes??=[],{at:t,length,both,left,to,start:Array.from(start),finish,wasBoth:!!start.mic?.[4]});
}
// The editor and live show use exactly the same wrist-relative mount and world-up correction.
export function orientMic(T,mic,mount,settings=defaultMic){
  const [auto,x,y,z]=settings;
  const q=mic.quaternion.fromArray(mount.q),v=()=>new T.Vector3(),Q=()=>new T.Quaternion();
  if(auto){
    const wrist=mic.parent.getWorldQuaternion(Q());
    const axis=v().set(0,1,0).applyQuaternion(wrist.clone().multiply(q));
    if(axis.y<.16){
      const up=axis.clone();up.y=.16+Math.abs(Math.min(0,axis.y));up.normalize();
      const correction=Q().setFromUnitVectors(axis,up);
      q.premultiply(wrist.clone().invert().multiply(correction).multiply(wrist));
    }
  }
  for(const [angle,axis] of [[x,[1,0,0]],[z,[0,0,1]],[y,[0,1,0]]]){
    if(angle)q.multiply(Q().setFromAxisAngle(v().set(...axis),angle*Math.PI/180));
  }
}
