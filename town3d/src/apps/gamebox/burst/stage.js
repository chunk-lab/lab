import * as T from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {POCKETS,W2,L2,R} from '../games/billiards/phys.js';
import {cast} from './cast.js';

const V=(...a)=>new T.Vector3(...a), PI=Math.PI;
const solid=color=>new T.MeshBasicMaterial({color});
function add(parent,geo,mat,x=0,y=0,z=0){
 const m=new T.Mesh(geo,mat);parent.add(m);m.position.set(x,y,z);return m;
}
function box(g,m,x,y,z,w,h,d){
 return add(g,new T.BoxGeometry(w,h,d),m,x,y,z);
}
function texture(w,h,draw){
 const el=document.createElement('canvas');el.width=w;el.height=h;
 draw(el.getContext('2d'),w,h);
 const t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
function discard(obj){
 const gone=new Set();
 obj.traverse(o=>{
  if(o.geometry)gone.add(o.geometry);
  if(o.skeleton)gone.add(o.skeleton);
  for(const m of [].concat(o.material||[])){gone.add(m);if(m.map)gone.add(m.map)}
 });
 for(const x of gone)x.dispose();
}
export const hues=['#fafbff','#14cfb5','#326aff','#ff334a','#b455ff','#ff8424','#14eda7','#ff3078','#ffbd14','#9e61eb','#009fff','#ff445a','#98fcff','#98fcff'];
function paintBall(g,w,h,n){
 const color=hues[n];
 if(n===8||n>11){
  const l=g.createLinearGradient(0,0,0,h);
  [n===8?'#ffe47d':'#fff',n===8?'#ff9b09':'#86eaff',n===8?'#ffed6c':'#fff'].forEach((v,i)=>l.addColorStop(i/2,v));
  g.fillStyle=l;g.fillRect(0,0,w,h);return;
 }
 g.fillStyle=n>8?'#fff':color;g.fillRect(0,0,w,h);
 if(n>8){g.fillStyle=color;g.fillRect(0,h*.28,w,h*.44)}
 for(const m of [.25,.75]){
  g.beginPath();g.ellipse(m*w,h/2,n?43:7,n?43:7,0,0,PI*2);
  g.fillStyle=n?'#fff':'#ff4968';g.fill();
  if(n){g.fillStyle='#0b1029';g.font='900 60px Arial,sans-serif';g.textAlign='center';g.fillText(n,m*w,h/2+21,68)}
 }
}
export function cloth(g,w,h){
 const bg=g.createRadialGradient(350,500,15,260,512,640);
 bg.addColorStop(0,'#1875a1');bg.addColorStop(.7,'#124676');bg.addColorStop(1,'#092654');g.fillStyle=bg;g.fillRect(0,0,w,h);
 g.lineWidth=1;g.strokeStyle='#62dbff10';
 for(let y=-w;y<h+w;y+=25){
  g.beginPath();g.moveTo(0,y);g.lineTo(w,y+w);g.stroke();
  g.beginPath();g.moveTo(0,y);g.lineTo(w,y-w);g.stroke();
 }
 for(let x=0;x<36000;x++){g.fillStyle=x%2?'#9beaff12':'#00113214';g.fillRect(Math.random()*w,Math.random()*h,1,1)}
 g.save();g.translate(w/2,h/2);g.rotate(.1);
 g.strokeStyle='#72ddff44';g.lineWidth=2;
 for(let r of [90,95,118]){g.beginPath();g.arc(0,0,r,0,2*PI);g.stroke();g.setLineDash([5,9])}
 g.fillStyle='#83e5ff30';
 g.scale(-1,-1);
 g.beginPath();g.moveTo(-67,-38);g.lineTo(-30,-11);g.lineTo(0,-55);g.lineTo(30,-11);g.lineTo(67,-38);g.lineTo(48,27);g.lineTo(-48,27);g.fill();
 g.fillRect(-48,34,96,9);
 g.restore();
 for(let y of [256,768]){g.fillStyle='#b2ecff55';g.beginPath();g.arc(256,y,4,0,7);g.fill()}
 for(let i of [0,1,2,3]){
  const fade=g.createLinearGradient(0,0,0,26);fade.addColorStop(0,'#001025bd');fade.addColorStop(1,'#00102500');
  g.fillStyle=fade;g.fillRect(0,0,h,26);g.translate(i%2?h:w,0);g.rotate(PI/2);
 }
}
function makeCue(parent,hue){
 const cue=new T.Group();parent.add(cue);
 const seg=(a,b,r,c)=>{const o=add(cue,new T.CylinderGeometry(r,r*.9,b-a,14),solid(c),0,0,(a+b)/2);o.rotation.x=Math.PI/2};
 seg(-.77,-.38,.013,'#0a112a');seg(-.38,.1,.011,hue);seg(.1,.61,.008,'#fff4cc');seg(.61,.63,.008,'#18ccff');
 for(let a of [-.72,-.5,-.46,-.39,-.06,.04,.1,.58])seg(a,a+.013,.014,'#ffb83a');
 return cue;
}
function table(scene){
 const group=new T.Group();scene.add(group);
 const dark=solid('#060b21'),edge=solid('#22347c'),chrome=solid('#647ab3'),ink=solid('#020618');
 const blue=solid('#689def'),red=solid('#967eed'),ice=solid('#deffff');
 const surface=add(group,new T.PlaneGeometry(1.29,2.56),new T.MeshBasicMaterial({map:texture(512,1024,cloth)}));
 surface.rotation.x=-PI/2;
 box(group,dark,0,-.088,0,1.53,.165,2.80);
 function rail(x,z,len,a,m){
  const t=new T.Group();t.position.set(x,0,z);t.rotation.y=a;group.add(t);
  box(t,edge,.055,.009,0,.11,.064,len);
  box(t,solid('#173658'),.016,.016,0,.032,.036,len-.02);
  box(t,dark,.065,.041,0,.072,.007,len);
  box(t,chrome,.111,.023,0,.009,.033,len);
  box(t,m,.039,.046,0,.008,.004,len);
  box(t,m,.115,.018,0,.008,.022,len*.88);
  for(const s of [-1,1]){
   box(t,m,.07,.046,s*(len*.5-.04),.058,.004,.045);
   box(t,ice,.07,.048,s*(len*.5-.04),.055,.002,.009);
  }
  for(const k of [-1,0,1])box(t,ice,.076,.046,k*len*.29,.014,.002,.014).rotation.y=PI/4;
 }
 for(const s of [-1,1]){
  for(const u of [-1,1])rail(s*W2,u*.627,1.124,s>0?0:PI,u>0?red:blue);
  rail(0,s*L2,1.109,-s*PI/2,s>0?red:blue);
 }
 for(const [i,p] of POCKETS.entries()){
  const r=p.corner?.093:.081;
  add(group,new T.CylinderGeometry(r+.013,r+.013,.048,32),dark,p.x,.015,p.z);
  add(group,new T.CylinderGeometry(r-.005,r,.008,32),ink,p.x,.038,p.z);
  const hoop=add(group,new T.TorusGeometry(r,.005,6,48),chrome,p.x,.044,p.z);hoop.rotation.x=PI/2;
 }
 const shadow=new T.MeshBasicMaterial({map:texture(64,64,g=>{const s=g.createRadialGradient(32,32,4,32,32,32);s.addColorStop(0,'#000518ee');s.addColorStop(.55,'#000824ae');s.addColorStop(1,'#00000000');g.fillStyle=s;g.fillRect(0,0,64,64)}),transparent:true,depthWrite:false});
 const ballGeo=new T.SphereGeometry(R,28,20);
 const balls=hues.map((color,n)=>{
  const mat=new T.MeshPhongMaterial({map:texture(512,256,(g,w,h)=>paintBall(g,w,h,n)),specular:0xffffff,shininess:52});
  const m=add(group,ballGeo,mat);m.rotation.set(-PI/2,0,0);
  const sh=add(group,new T.PlaneGeometry(.104,.104),shadow);sh.rotation.x=-PI/2;
  return {m,sh};
 });
 const cue=makeCue(group,'#35edff');
 return {group,balls,cue};
}
function fighter(scene,id,tb){
 const root=new T.Group();root.add(scene);let mesh;
 const bones={},B=tb.body[cast[id].id],soft=!tb.rig(id);
 scene.traverse(o=>{
  if(o.isMesh){o.frustumCulled=!o.isSkinnedMesh&&o.frustumCulled;const src=o.material;mesh=o;
   o.material=new T.MeshToonMaterial({map:src.map,emissiveMap:src.map,emissive:0xffffff,emissiveIntensity:soft?.4:.31,side:T.DoubleSide});
   src.dispose();
  }
  if(o.isBone)bones[o.name.replace(/^mixamorig:?/,'')]=o;
 });
 if(!mesh||!B)throw Error('rig');
 // 大きさ・置く所・構え・キューの位置は、前もって作った表(assets/burst/pose.json)の数字をそのまま当てる
 const anchor=new T.Group();anchor.add(root);root.scale.setScalar(B.size);root.position.fromArray(B.at);
 const cue=makeCue(anchor,cast[id].color),{IM,HT,BT,loop}=tb;
 const hold=i=>{cue.position.fromArray(B.cue,i*7);cue.quaternion.fromArray(B.cue,i*7+3)};
 if(soft)return {anchor,cue,pose(t,impact){   // チャンクくん: 骨がないので、体ごとはずむ
  const i=Math.round(impact*(IM-1)),k=(i*BT+Math.floor(t*BT*3.6/loop)%BT)*6,S=tb.soft;
  anchor.position.y=S[k];anchor.rotation.set(S[k+1],S[k+2],S[k+3]);anchor.scale.set(S[k+4],S[k+5],1);hold(i);
 }};
 for(const n in tb.set)bones[n]?.quaternion.fromArray(tb.set[n]);
 const moves=tb.bones.map(n=>bones[n]),N=moves.length;let was=-1;
 return {anchor,cue,pose(t,impact,winner){
  const i=Math.round(impact*(IM-1)),k=Math.floor(t*HT/loop)%HT;
  if(i!==was){was=i;moves.forEach((b,n)=>b.quaternion.fromArray(tb.arm,(i*N+n)*4));hold(i)}
  bones.Head.quaternion.fromArray(tb.head,(i*HT+k)*4);anchor.rotation.z=winner?tb.win[k]:0;
 }};
}
const unpack=s=>Float32Array.from(new Int16Array(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),v=>v/32767);
const readTable=url=>fetch(url).then(r=>{if(!r.ok)throw Error('pose');return r.json()}).then(d=>({...d,arm:unpack(d.arm),head:unpack(d.head),loop:Math.PI*2,rig:i=>cast[i].id!=='chunkkun'}));
// キャラ選びの写真(assets/burst/still*.webp)を撮った時の大きさ。menu.js も同じ数字で置く
export const STILL={w:420,h:600,y:290,zoom:1.05};
export function stage(el,base,onload){
 const render=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
 render.setClearColor(0,0);
 render.domElement.className='burst-webgl';el.append(render.domElement);
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.01,50);
 const key=new T.DirectionalLight(0xfff5ef,2);key.position.set(-.5,2,1.5);
 const back=new T.DirectionalLight(0x88caff,1.25);back.position.set(.8,1.2,-1.5);
 const ambient=new T.HemisphereLight(0xffffff,0x9aa9e8,.92);scene.add(key,back,ambient);
 const stage=table(scene),actors=[],loading=new Map(),loader=new GLTFLoader();let poses=null;
 let gone=false,w,h,prev=null;
 const recent=[];
 function releaseUnused(){
  actors.forEach((a,i)=>{
   if(!recent.includes(i)){scene.remove(a.anchor);discard(a.anchor);delete actors[i];loading.delete(i)}
  });
 }
 const load=i=>{
  if(recent.includes(i))recent.splice(recent.indexOf(i),1);
  recent.unshift(i);recent.length=Math.min(3,recent.length);
  releaseUnused();
  if(!loading.has(i))loading.set(i,(async()=>{
   const name=cast[i].id+'.glb',url=i===3?'paid/'+name:'models_lite/'+name;
   poses??=readTable(new URL('burst/pose.json',base).href).catch(e=>{poses=null;throw e});
   const [tb,data]=await Promise.all([poses,loader.loadAsync(new URL(url,base).href).catch(e=>{
    if(i===3)throw e;
    return loader.loadAsync(new URL('models/'+name,base).href);
   })]);
   if(gone||!recent.includes(i)){discard(data.scene);loading.delete(i);return}
   const o=fighter(data.scene,i,tb);o.anchor.visible=false;scene.add(o.anchor);actors[i]=o;onload();
  })().catch(err=>{console.warn('3D cast',err);loading.delete(i)}));
  return loading.get(i);
 };
 function resize(W,H,dpr){
  w=W;h=H;render.setPixelRatio(dpr);render.setSize(W,H,false);cam.aspect=W/H;prev=null;
 }
 function camera(from,to,fov,y){
  cam.position.copy(from);cam.up.set(0,1,0);cam.lookAt(to);cam.fov=fov;
  cam.setViewOffset(w,h,0,h/2-y,w,h);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 }
 function show(i,t,y,zoom=1,impact=0,winner=false){
  prev=null;stage.group.visible=false;actors.forEach(o=>o.anchor.visible=false);
  const actor=actors[i];if(!actor){render.clear();return false}
  t-=actor.t0??=t;   // 写真と同じ、1こま目の姿勢から動き始める
  actor.anchor.visible=true;actor.pose(t,impact,winner);
  const cy=[.38,.4,.36,.35,.38,.375,.38,.405,.38,.40,.37,.35,.385,.38,.40,.38,.38][i],theta=.15+Math.sin(t*1.2)*.085+impact*.19;
  const d=(i===3?.80:i===11?1.39:1.02)/zoom;
  camera(V(Math.sin(theta)*d,cy+.03+impact*.08,Math.cos(theta)*d),V(0,cy,.01),2*Math.atan(1.02*h/w/1.9)*180/PI,y);
  key.intensity=1.25;ambient.intensity=.64;back.intensity=.72;back.color.set(cast[i].color);
  render.render(scene,cam);return true;
 }
 const rot=V(),u=V();
 function display(balls,aim,pull,dt,cy,span,shot,zoom,focus){
  if(prev&&dt===0&&prev.balls===balls&&prev.aim===aim&&prev.pull===pull&&prev.cy===cy&&prev.span===span)return;
  prev=dt===0?{balls,aim,pull,cy,span}:null;
  stage.group.visible=true;actors.forEach(o=>o.anchor.visible=false);
  key.intensity=2.2;back.intensity=1.2;ambient.intensity=1.75;back.color.set(0x90cfff);
  const d=h/(2*Math.tan(.25)*span*zoom);
  const tilt=.1+(zoom-1)*.24;
  const target=V(focus.x,0,focus.z);
  camera(target.clone().add(V(0,d*Math.cos(tilt),-d*Math.sin(tilt))),target,.5*180/PI,cy);
  for(const {m,sh} of stage.balls)m.visible=sh.visible=false;
  for(const b of balls){
   const {m,sh}=stage.balls[b.n];m.visible=sh.visible=b.on;
   if(!b.on)continue;
   m.position.set(b.x,R,b.z);sh.position.set(b.x+.005,.002,b.z-.005);
   if(dt>0){rot.set(b.wx,b.wy,b.wz);const rad=rot.length()*dt;if(rad>0)m.rotateOnWorldAxis(rot.normalize(),rad)}
  }
  const cue=stage.cue;cue.visible=aim!==null;
  if(cue.visible){
   const b=balls[0];cue.rotation.set(0,aim,0,'YXZ');cue.rotateX(.09);
   const len=.675+.24*pull;
   cue.position.set(b.x-Math.sin(aim)*len,R+.063+.02*pull,b.z-Math.cos(aim)*len);
  }
  render.render(scene,cam);
 }
 function project(x,z,y=R){u.set(x,y,z).project(cam);return [(1+u.x)*w*.5,(1-u.y)*h*.5]}
 const ray=new T.Raycaster(),plane=new T.Plane(V(0,1,0),-R);
 function pick(x,y){ray.setFromCamera({x:2*x/w-1,y:1-2*y/h},cam);return ray.ray.intersectPlane(plane,V())}
 return {load,resize,display,show,project,pick,clear(){prev=null;render.clear()},dispose(){gone=true;discard(scene);render.dispose();render.forceContextLoss();render.domElement.remove()}};
}
