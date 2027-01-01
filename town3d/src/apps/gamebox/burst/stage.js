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
function fighter(scene,id){
 const root=new T.Group();root.add(scene);let mesh;
 const bones={};
 scene.traverse(o=>{
  if(o.isSkinnedMesh){mesh=o;o.frustumCulled=false;const src=o.material;
   o.material=new T.MeshToonMaterial({map:src.map,emissiveMap:src.map,emissive:0xffffff,emissiveIntensity:.31,side:T.DoubleSide});
   src.dispose();
  }
  if(o.isBone)bones[o.name.replace(/^mixamorig:?/,'')]=o;
 });
 if(cast[id].id==='chunkkun'){
  // The mascot is a collection of rigid meshes. Bounce as one soft cloud.
  scene.traverse(o=>{
   if(!o.isMesh)return;
   const src=o.material;
   o.material=new T.MeshToonMaterial({map:src.map,emissiveMap:src.map,emissive:0xffffff,emissiveIntensity:.4,side:T.DoubleSide});
   src.dispose();
  });
  const anchor=new T.Group(),bounds=new T.Box3().setFromObject(scene);
  const size=.77/bounds.getSize(V()).x;
  root.scale.setScalar(size);root.position.copy(bounds.getCenter(V())).multiplyScalar(-size);
  anchor.add(root);const cue=makeCue(anchor,cast[id].color);
  return {anchor,cue,pose(t,impact,hit,winner){
   const beat=Math.sin(t*3.6);
   anchor.position.set(0,.35+.042*beat,0);
   anchor.rotation.set(.04*Math.cos(3*t),.08+beat*.18,beat*.08-impact*.26);
   anchor.scale.set(1-.035*beat,1+.05*beat-.1*impact,1);
   cue.position.set(.015,-.17,.31+.16*impact);cue.rotation.set(.36,-1.06+.3*impact,0);
  }};
 }
 if(!mesh||!bones.Head)throw Error('rig');
 root.updateMatrixWorld(true);
 const pos=b=>bones[b].getWorldPosition(V());
 const size=(pos('Head').y-pos('LeftFoot').y)/.65;
 if(!size)throw Error('height');
 const center=pos('Hips');
 // Keep the body centred at the hip even for characters with a rotated armature.
 const anchor=new T.Group();anchor.add(root);root.scale.setScalar(1/size);root.position.copy(center).multiplyScalar(-1/size);
 const cue=makeCue(anchor,cast[id].color);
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
 function pose(t,impact,hit,winner){
  for(const [o,q]of rest)o.quaternion.copy(q);
  anchor.rotation.set(0,0,0);anchor.position.set(0,0,0);
  anchor.updateMatrixWorld(true);
  const breath=.016*Math.sin(t*3);
  turn('Spine',hit?-.25:.24+impact*.12,hit?-.12:-.18-impact*(id%3)*.08,-.08);
  turn('Head',hit?.06:-.15+breath-impact*.08,.30+Math.cos(t*2)*.045,.045);
  cue.visible=!hit;
  if(hit){
   arm('Right',V(-.85,.1,-.43),V(-.44,.78,.28));arm('Left',V(.85,.1,-.48),V(.44,.8,.28));
   anchor.rotation.set(-hit*.75,hit*1.2,hit*.38);anchor.position.set(-hit*.14,Math.sin(PI*hit)*.25,-hit*.75);return;
  }
  const right=arm('Right',V(-.81,.39,-.19+impact*.58),V(.21,-.55,.84));
  const left=arm('Left',V(.13,-.38,.82),V(-.32,-.024,.9));
  const dir=left.clone().sub(right).normalize();
  cue.position.copy(right).lerp(left,.68);cue.quaternion.setFromUnitVectors(V(0,0,1),dir);
  if(winner)anchor.rotation.z=.12+breath*3;
 }
 return {anchor,pose,cue};
}
export function stage(el,base,onload){
 const render=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
 render.setClearColor(0,0);
 render.domElement.className='burst-webgl';el.append(render.domElement);
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.01,50);
 const key=new T.DirectionalLight(0xfff5ef,2);key.position.set(-.5,2,1.5);
 const back=new T.DirectionalLight(0x88caff,1.25);back.position.set(.8,1.2,-1.5);
 const ambient=new T.HemisphereLight(0xffffff,0x9aa9e8,.92);scene.add(key,back,ambient);
 const stage=table(scene),actors=[],loading=new Map(),loader=new GLTFLoader();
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
   const data=await loader.loadAsync(new URL(url,base).href).catch(e=>{
    if(i===3)throw e;
    return loader.loadAsync(new URL('models/'+name,base).href);
   });
   if(gone||!recent.includes(i)){discard(data.scene);loading.delete(i);return}
   const o=fighter(data.scene,i);o.anchor.visible=false;scene.add(o.anchor);actors[i]=o;onload();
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
 function show(i,t,y,zoom=1,impact=0,hit=0,winner=false){
  prev=null;stage.group.visible=false;actors.forEach(o=>o.anchor.visible=false);
  const actor=actors[i];if(!actor){render.clear();return false}
  actor.anchor.visible=true;actor.pose(t,impact,hit,winner);
  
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
