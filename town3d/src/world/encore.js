// ライブと広場の振付。encore.bin は衣装の骨で事前に作成した8拍×24フレーズと
// 客席の4拍×6フレーズ、照明、音源別の時刻表。各拍を16分割。音は解析しない。
import * as THREE from 'three';
import {prepareSkips} from '../../assets/studio/skip.js';
import {prepareRevue} from '../../assets/studio/gestures.js';
import {orientMic} from '../../assets/studio/performance.js';
import {handRig,validHand} from '../../assets/studio/hands.js';
import score from './encore.json';
import {readTake,shortFrames,frameCount} from '../../assets/studio/face-take.js';
import {headset,equipmentMode,takeStride} from '../../assets/studio/equipment.js';
import { microphone } from './live-mic.js';

const url=new URL('paid/encore.bin',document.currentScript?.src || document.baseURI).href;
let frames,loading,takes,draft;
// 30fps の索引と書き出し済みの80要素。編集コード・下書きは読み込まない。
export function setTake(data){ draft=readTake(data); }
let takeLoad,revue,revueLoad;
export function loadEncore(){
  if(!loading)loading=fetch(url).then(async r=>{
    if(!r.ok)throw Error('encore '+r.status);
    const data=new Float32Array(await r.arrayBuffer());
    if(data.length!==score.long[0]+score.long[1])throw Error('encore size');
    frames=data;
  }).catch(e=>{loading=null;console.warn('ライブの動き',e);});
  if(!takeLoad)takeLoad=fetch(new URL('take.bin',url),{cache:'no-cache'}).then(async r=>{
    if(!r.ok)return;
    const d=new Float32Array(await r.arrayBuffer());
    takes=readTake(d);
  }).catch(()=>{takeLoad=null;});
  // 事前に書き出した振付。先頭は曲時刻からフレームへの索引（60Hz）。
  if(!revueLoad)revueLoad=fetch(new URL('revue.bin',url),{cache:'no-cache'}).then(async r=>{
    if(!r.ok)throw Error('revue '+r.status);
    const data=new Float32Array(await r.arrayBuffer());
    if(data.length===489420){prepareSkips(THREE,data);revue=prepareRevue(THREE,data);}
  }).catch(()=>{revueLoad=null;});
  return Promise.all([loading,takeLoad,revueLoad]);
}

function bonesOf(ch,names){
  return names.map(n=>ch.root.getObjectByName('mixamorig'+n));
}
function copyPose(bones,at,data=frames){
  for(let i=0;i<bones.length;i++)bones[i]?.quaternion.fromArray(data,at+i*4);
}
function costume(ch){
  const bones=bonesOf(ch,score.bones);
  if(!bones[0]||!bones[8])return;
  const mic=microphone(bones[8],score.mount),earset=headset(THREE,bones[5]);
  mic.visible=false;
  const grip=bonesOf(ch,Object.keys(score.fingers));
  const hand=handRig(score,n=>ch.root.getObjectByName('mixamorig'+n));
  const fingerPose=Object.values(score.fingers);
  const joints=[...bones,...hand.bones],saved=joints.map(()=>new THREE.Quaternion());
  const hips=new THREE.Vector3();
  let active=false;
  return {
    start(){
      if(active)return;
      active=true;
      hips.copy(bones[0].position);
      joints.forEach((b,i)=>{if(b)saved[i].copy(b.quaternion);});
      mic.visible=true;
    },
    face:code=>ch.facePose?.(code),
    hold(){
      ch.facePose?.(0);
      earset.visible=false;mic.visible=true;
      delete bones[8].userData.heartGrip;
      if(mic.parent!==bones[8])bones[8].add(mic);
      orientMic(THREE,mic,score.mount);
      grip.forEach((b,i)=>b?.quaternion.fromArray(fingerPose[i]));
    },
    perform(at,data,control,mode='hand'){
      mic.visible=mode==='hand';earset.visible=mode==='headset';
      copyPose(bones,at,data);
      bones[0].position.fromArray(data,at+72);
      const swap=hand.apply(data[at+79],mode==='hand',control?.[4]),parent=bones[swap?11:8];
      if(mic.parent!==parent)parent.add(mic);
      if(mic.visible)orientMic(THREE,mic,score.mount,control);
    },
    blend(weight){
      joints.forEach((b,i)=>b?.quaternion.slerp(saved[i],1-weight));
      bones[0].position.lerp(hips,1-weight);
    },
    stop(){
      if(!active)return;
      ch.facePose?.(0);
      active=mic.visible=earset.visible=false;
      joints.forEach((b,i)=>b?.quaternion.copy(saved[i]));
      bones[0].position.copy(hips);
    }
  };
}

// 同じ時刻に、ライブと広場で同じ骨・手・機材を再生する。
function performFrame(solo,live,frame,at,track){
    const tick=Math.floor(live.t*30),valid=tick>=0&&tick<frameCount(live.kind);
    const i=(live.kind==='long'?shortFrames:0)+tick;
    const p=valid?track?.body[1+i]:0;
    const custom=p>=8911&&p+takeStride(track.version)<=track.body.length&&validHand(track.body[p+79]);
    const source=custom?track.body:revue||frames;
    solo.face(valid?track?.faces?.[i]||0:0);
    const offset=custom?p:revue?17820+revue[(live.kind==='long'?3720:0)+frame]*80:at;
    solo.perform(offset,source,custom&&track.version>=2?source.subarray(p+80,p+85):undefined,custom&&track.version===3?equipmentMode(source[p+85]):'hand');
    return {source,offset};
}

// 普段着には dance クリップがない。会話中のモーションを上書きしないよう、
// 直前の描画で付けた姿勢と移動量だけを、次の住人更新の前に戻す。
const plazaRigs=new WeakMap();
export function plazaDance(ch){
  if(!ch?.glb || !frames)return null;
  if(!plazaRigs.has(ch))plazaRigs.set(ch,costume(ch));
  const solo=plazaRigs.get(ch);
  if(!solo)return null;
  const root=ch.root,home=root.position.clone(),live={kind:'short',t:0};
  const [start,length]=score.short;
  let active=false,yaw=0;
  function restore(){
    if(!active)return;
    solo.stop();root.position.copy(home);root.rotation.y=yaw;
    active=false;
  }
  function pose(time,weight=1){
    restore();
    home.copy(root.position);yaw=root.rotation.y;active=true;
    live.t=Math.min((length-1)/60,Math.max(0,time));
    const frame=Math.floor(live.t*60);
    solo.start();
    const {source,offset}=performFrame(solo,live,frame,frames[start+frame]*80,takes);
    if(weight<1)solo.blend(weight);
    const dx=source[offset+75],dz=source[offset+77],c=Math.cos(yaw),s=Math.sin(yaw);
    root.position.x+=(dx*c+dz*s)*weight;
    root.position.y+=source[offset+76]*weight;
    root.position.z+=(dz*c-dx*s)*weight;
    root.rotation.y+=source[offset+78]*weight;
  }
  return {pose,restore};
}

// 客席の演技は通常の歩行・会話を上書きし続けないよう、次の更新の手前で戻す。
const audienceBones=score.bones.slice(3,12);
function fanRig(ch){
  const bones=bonesOf(ch,audienceBones);
  if(!bones[0])return;
  const saved=bones.map(()=>new THREE.Quaternion());
  let active=false,y,yaw;
  return {
    restore(){
      if(!active)return;
      active=false;
      for(let i=0;i<bones.length;i++)bones[i]?.quaternion.copy(saved[i]);
      ch.root.position.y=y;ch.root.rotation.y=yaw;
    },
    play(index,bounce,angle){
      if(active)return;
      active=true;
      for(let i=0;i<bones.length;i++)if(bones[i])saved[i].copy(bones[i].quaternion);
      y=ch.root.position.y;yaw=ch.root.rotation.y;
      copyPose(bones,score.fanOffset+index*36);
      ch.root.position.y=y+bounce;
      if(angle!=null)ch.root.rotation.y=angle;
    }
  };
}

export function createEncore(stage,x,y,z){
  const fans=new WeakMap(),active=[],lights=stage.lights;
  let solo,move='',viewing=false,phrase=-1,prior=-1,chorus=false;
  const wedges=lights.map(l=>l.rotation.z);
  const leds=new THREE.BufferGeometry();
  leds.setAttribute('position',new THREE.Float32BufferAttribute([
    -3,.81,1.59,-2.52,.81,1.59,-2.04,.81,1.59,-1.56,.81,1.59,-1.08,.81,1.59,
    1.08,.81,1.59,1.56,.81,1.59,2.04,.81,1.59,2.52,.81,1.59,3,.81,1.59,
    -3.34,1.43,-1.16,-3.34,2.07,-1.16,-3.34,2.71,-1.16,-3.34,3.35,-1.16,-3.34,3.99,-1.16,
    3.34,1.43,-1.16,3.34,2.07,-1.16,3.34,2.71,-1.16,3.34,3.35,-1.16,3.34,3.99,-1.16
  ],3));
  const level=new THREE.Vector4();
  const bulbs=new THREE.Points(leds,new THREE.ShaderMaterial({
    uniforms:{power:{value:level}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:`
      uniform vec4 power;
      varying vec3 light;
      void main(){
        int i=gl_VertexID%4;
        float b=power[i];
        light=(i==0?vec3(1.,.21,.63):i==1?vec3(.21,.98,1.):i==2?vec3(1.,.8,.26):vec3(.6,.34,1.))*(.4+2.8*b);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_PointSize=clamp((130.+610.*b)/gl_Position.w,2.,100.);
      }`,
    fragmentShader:`
      varying vec3 light;
      void main(){
        vec2 p=abs(gl_PointCoord*2.-1.);
        float d=max(0.,1.-length(p));
        gl_FragColor=vec4(light,d*d+.68*d*exp(-33.*p.x*p.y));
      }`
  }));
  bulbs.visible=false;bulbs.frustumCulled=false;stage.group.add(bulbs);
  function resetFans(){
    for(const rig of active)rig.restore();
    active.length=0;viewing=false;
  }
  function sing(ch){
    if(!solo&&ch.glb)solo=costume(ch);
    solo?.start();solo?.hold();
  }
  function play(ch,live,crowd,guest,player){
    if(!solo)sing(ch);
    solo?.start();
    if(!frames||!solo){ch.update(0.016,0);solo?.hold();return;}
    const [start,length]=score[live.kind];
    const frame=Math.min(length-1,Math.max(0,Math.floor(live.t*60)));
    const tick=frames[start+frame];
    if(frame<prior){phrase=-1;prior=-1;}
    for(let i=prior+1;i<=frame;i++)if(!i||(frames[start+i]>>7)!==(frames[start+i-1]>>7))phrase++;
    prior=frame;
    chorus=live.kind==='long'?(phrase>=21&&phrase<29||phrase>=47&&phrase<55||phrase>=68&&phrase<76):phrase>=15&&phrase<19;
    const at=tick*80,light=score.lightOffset+tick*8;
    move=score.moves[Math.floor(tick/128)];
    const {source,offset}=performFrame(solo,live,frame,at,draft||takes);
    ch.root.position.set(x+source[offset+75],y+source[offset+76],z+source[offset+77]);
    ch.root.rotation.y=source[offset+78];
    level.fromArray(frames,light+3);
    bulbs.visible=true;
    for(let i=0;i<lights.length;i++){
      const l=lights[i],power=frames[light+3+i];
      l.material.opacity=power;
      l.rotation.z=(i%2?1:-1)*(power-.14)*.71;
    }
    function join(who,seat,angle){
      if(!who?.glb||!who.root.visible)return;
      let rig=fans.get(who);
      if(!rig){rig=fanRig(who);if(!rig)return;fans.set(who,rig);}
      rig.play(frames[light+seat%3],frames[light+7],angle);
      active.push(rig);
    }
    for(const p of crowd)if(p.aud!=null&&!p.to&&!p.talking&&!p.volley)join(p.ch,p.aud);
    for(const p of guest){
      if(p.mascot)p.ch.root.position.y=frames[light+7]*2.1;
      else join(p.ch,p.aud);
    }
    if(player&&player.ch.glb&&!player.ch.pose&&player.speed<.055&&player.x>=x-4.6&&player.x<=x+4.6&&player.z>z+1.82&&player.z<z+10.1){
      join(player.ch,0,player.x<x-1?2.76:player.x>x+1?-2.76:Math.PI);
      viewing=true;
    }
  }
  function stop(){
    prior=phrase=-1;resetFans();solo?.stop();move='';bulbs.visible=false;
    lights.forEach((l,i)=>{l.rotation.z=wedges[i];l.material.opacity=.22;});
  }
  return {sing,play,stop,resetFans,chorus:()=>chorus,move:()=>move,info:()=>({move,mic:!!solo&&!!move,viewing,fans:active.length})};
}
