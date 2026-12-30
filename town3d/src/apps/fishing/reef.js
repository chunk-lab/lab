import { collection } from './collection.js';
import { direct,spray } from './birth.js';
import { displayTank } from './orbit.js';
// 水槽と家具の共通モデル。テクスチャ、形、動きの差分は制作時に格納済み。
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

export const reefBase = new URL('reef/', document.currentScript?.src || document.baseURI).href;
const ids = ["motsugo","funa","oikawa","bluegill","haze","medaka","kingyo","koi","herabuna","bass","aji","nijimasu","saba","namazu","unagi","raigyo","hirame","fugu","kumanomi","tai","sake","kingoi","nushi","maguro","ryugu","kurage","tako","tatsu","zarigani","weed","coralrock","castle","pearlshell","fossil","cluster","pillar","lamp","chest","goldchest","gempile","star"];
const stroke = [0,0.098,0.195,0.29,0.383,0.471,0.556,0.634,0.707,0.773,0.831,0.882,0.924,0.957,0.981,0.995,1,0.995,0.981,0.957,0.924,0.882,0.831,0.773,0.707,0.634,0.556,0.471,0.383,0.29,0.195,0.098,0,-0.098,-0.195,-0.29,-0.383,-0.471,-0.556,-0.634,-0.707,-0.773,-0.831,-0.882,-0.924,-0.957,-0.981,-0.995,-1,-0.995,-0.981,-0.957,-0.924,-0.882,-0.831,-0.773,-0.707,-0.634,-0.556,-0.471,-0.383,-0.29,-0.195,-0.098];
// 端で向きを変えるときに再生する角度表。正面を通って反対へ。
const turn = [-0.2,-0.215,-0.23,-0.27,-0.31,-0.38,-0.45,-0.545,-0.64,-0.75,-0.86,-0.98,-1.1,-1.22,-1.34,-1.455,-1.57,-1.685,-1.8,-1.92,-2.04,-2.16,-2.28,-2.39,-2.5,-2.595,-2.69,-2.76,-2.83,-2.87,-2.91,-2.925,-2.94];   // 1コマに1段(60コマ/秒で約0.55秒)
// ゆっくりした前後の揺れ: 1コマ(16ms)に1つ進める表(480コマ=約7.7秒で1周)。段にならないよう細かく持つ
const wave = [0,0.013,0.026,0.039,0.052,0.065,0.078,0.092,0.105,0.118,0.131,0.143,0.156,0.169,0.182,0.195,0.208,0.221,0.233,0.246,0.259,0.271,0.284,0.297,0.309,0.321,0.334,0.346,0.358,0.371,0.383,0.395,0.407,0.419,0.431,0.442,0.454,0.466,0.477,0.489,0.5,0.511,0.522,0.534,0.545,0.556,0.566,0.577,0.588,0.598,0.609,0.619,0.629,0.639,0.649,0.659,0.669,0.679,0.688,0.698,0.707,0.716,0.725,0.734,0.743,0.752,0.76,0.769,0.777,0.785,0.793,0.801,0.809,0.817,0.824,0.831,0.839,0.846,0.853,0.859,0.866,0.872,0.879,0.885,0.891,0.897,0.903,0.908,0.914,0.919,0.924,0.929,0.934,0.938,0.943,0.947,0.951,0.955,0.959,0.962,0.966,0.969,0.972,0.975,0.978,0.981,0.983,0.986,0.988,0.99,0.991,0.993,0.995,0.996,0.997,0.998,0.999,0.999,1,1,1,1,1,0.999,0.999,0.998,0.997,0.996,0.995,0.993,0.991,0.99,0.988,0.986,0.983,0.981,0.978,0.975,0.972,0.969,0.966,0.962,0.959,0.955,0.951,0.947,0.943,0.938,0.934,0.929,0.924,0.919,0.914,0.908,0.903,0.897,0.891,0.885,0.879,0.872,0.866,0.859,0.853,0.846,0.839,0.831,0.824,0.817,0.809,0.801,0.793,0.785,0.777,0.769,0.76,0.752,0.743,0.734,0.725,0.716,0.707,0.698,0.688,0.679,0.669,0.659,0.649,0.639,0.629,0.619,0.609,0.598,0.588,0.577,0.566,0.556,0.545,0.534,0.522,0.511,0.5,0.489,0.477,0.466,0.454,0.442,0.431,0.419,0.407,0.395,0.383,0.371,0.358,0.346,0.334,0.321,0.309,0.297,0.284,0.271,0.259,0.246,0.233,0.221,0.208,0.195,0.182,0.169,0.156,0.143,0.131,0.118,0.105,0.092,0.078,0.065,0.052,0.039,0.026,0.013,0,-0.013,-0.026,-0.039,-0.052,-0.065,-0.078,-0.092,-0.105,-0.118,-0.131,-0.143,-0.156,-0.169,-0.182,-0.195,-0.208,-0.221,-0.233,-0.246,-0.259,-0.271,-0.284,-0.297,-0.309,-0.321,-0.334,-0.346,-0.358,-0.371,-0.383,-0.395,-0.407,-0.419,-0.431,-0.442,-0.454,-0.466,-0.477,-0.489,-0.5,-0.511,-0.522,-0.534,-0.545,-0.556,-0.566,-0.577,-0.588,-0.598,-0.609,-0.619,-0.629,-0.639,-0.649,-0.659,-0.669,-0.679,-0.688,-0.698,-0.707,-0.716,-0.725,-0.734,-0.743,-0.752,-0.76,-0.769,-0.777,-0.785,-0.793,-0.801,-0.809,-0.817,-0.824,-0.831,-0.839,-0.846,-0.853,-0.859,-0.866,-0.872,-0.879,-0.885,-0.891,-0.897,-0.903,-0.908,-0.914,-0.919,-0.924,-0.929,-0.934,-0.938,-0.943,-0.947,-0.951,-0.955,-0.959,-0.962,-0.966,-0.969,-0.972,-0.975,-0.978,-0.981,-0.983,-0.986,-0.988,-0.99,-0.991,-0.993,-0.995,-0.996,-0.997,-0.998,-0.999,-0.999,-1,-1,-1,-1,-1,-0.999,-0.999,-0.998,-0.997,-0.996,-0.995,-0.993,-0.991,-0.99,-0.988,-0.986,-0.983,-0.981,-0.978,-0.975,-0.972,-0.969,-0.966,-0.962,-0.959,-0.955,-0.951,-0.947,-0.943,-0.938,-0.934,-0.929,-0.924,-0.919,-0.914,-0.908,-0.903,-0.897,-0.891,-0.885,-0.879,-0.872,-0.866,-0.859,-0.853,-0.846,-0.839,-0.831,-0.824,-0.817,-0.809,-0.801,-0.793,-0.785,-0.777,-0.769,-0.76,-0.752,-0.743,-0.734,-0.725,-0.716,-0.707,-0.698,-0.688,-0.679,-0.669,-0.659,-0.649,-0.639,-0.629,-0.619,-0.609,-0.598,-0.588,-0.577,-0.566,-0.556,-0.545,-0.534,-0.522,-0.511,-0.5,-0.489,-0.477,-0.466,-0.454,-0.442,-0.431,-0.419,-0.407,-0.395,-0.383,-0.371,-0.358,-0.346,-0.334,-0.321,-0.309,-0.297,-0.284,-0.271,-0.259,-0.246,-0.233,-0.221,-0.208,-0.195,-0.182,-0.169,-0.156,-0.143,-0.131,-0.118,-0.105,-0.092,-0.078,-0.065,-0.052,-0.039,-0.026,-0.013];
export const exhibitKey=(id,rank)=>rank>0&&collection['rare_'+id]?'rare_'+id:id;
const heroes=new Set(['m1','d10','d36']);
// 形の差分は GLB に格納。波の位相と開閉角だけを渡す。
export function pose(mesh,ts,bank=0){
  const w=mesh?.morphTargetInfluences;
  if(!w)return;
  const t=ts*.001;
  const cue=collection[mesh.name];
  if(cue){
    // 魚のGLBは尾側ほど位相が進む。時間を逆向きに進めて頭から尾へ波を送る。
    const swim=cue.phase==='swim'||cue.phase==='whale'||cue.phase==='puff'||
      (cue.phase==='floor'&&mesh.name!=='rare_zarigani');
    const f=(swim?-t:t)*cue.speed;
    if(cue.phase==='open'||cue.phase==='chest'){
      const u=.5-.5*Math.cos(f);
      const angle=cue.phase==='open' ? .026+1.727*u:.21+1.19*u;
      w[0]=Math.sin(angle);w[1]=Math.cos(angle)-1;
    }else{
      w[0]=Math.sin(f);
      w[1]=Math.cos(f)-(cue.phase==='spin'||cue.phase==='orbit'?1:0);
    }
    if(w.length===3)w[2]=bank;
  }else if(mesh.name==='m1'){
    const phase=-(t*3.45+.24*Math.sin(1.6*t));
    w[0]=Math.sin(phase);w[1]=Math.cos(phase);w[2]=bank;
  }else if(mesh.name==='d10'){
    const u=.5-.5*Math.cos(t*1.12),angle=.035+1.89*u;
    w[0]=1-Math.cos(angle);w[1]=Math.sin(angle);
    w[2]=u*u*(1+.097*Math.sin(t*3.6));
  }else if(mesh.name==='d36'){
    w[0]=Math.sin(t*1.74);w[1]=Math.cos(t*1.74);
  }else w[0]=stroke[(ts/(mesh.name.startsWith('d')?59:21)|0)%64];
}
let library;
const packs = new Map();
export async function loadReef(keys=[]) {
  const m=await loadBase();
  const files=new Set();
  for(const k of keys){
    if(m.has(k))continue;
    if(collection[k])files.add(collection[k].file);
    else if(heroes.has(k))files.add('tide');
    else if(/^[dmp]\d+$/.test(k))files.add(k[0]==='p'?'forge3':k[0]==='m'?'forge2':+k.slice(1)<30?'forge0':'forge1');
  }
  await Promise.all([...files].map(i=>{
    if(!packs.has(i))packs.set(i,new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
      .loadAsync(reefBase+i+'.glb').then(({scene})=>{
        for(const item of scene.children){if((heroes.has(item.name)&&i!=='tide')||(collection[item.name]&&collection[item.name].file!==i))continue;item.userData.furnitureShared=true;m.set(item.name,item);}
      }).catch(error=>{packs.delete(i);throw error;}));
    return packs.get(i);
  }));
  return m;
}
function loadBase() {
  if (!library) library = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    .loadAsync(reefBase + 'lagoon.glb').then(({ scene }) => {
      const models = new Map();
      for (const item of scene.children) {
        if(collection[item.name])continue;
        item.userData.furnitureShared = true;
        models.set(item.name, item);
      }
      return models;
    }).catch(error => { library = null; throw error; });
  return library;
}

export function reefIcon(id, size = 42, hidden = false, rank = 0) {
  const badge = rank && !hidden ? '<b style="position:absolute;right:1%;top:0;color:#ffad26;text-shadow:0 1px #994522;font-size:12px">' + (rank === 2 ? '♛' : '✦') + '</b>' : '';
  const entry=collection[exhibitKey(id,rank)];
  if(entry){
    const i=entry.tile;
    return `<span aria-hidden="true" style="display:inline-block;position:relative;width:${size}px;max-width:100%;aspect-ratio:1;vertical-align:middle;background:url('${reefBase}folio${Math.floor(i/16)}.webp') ${i%4*100/3}% ${Math.floor(i%16/4)*100/3}% / 400% 400% no-repeat;${hidden?'filter:brightness(0) opacity(.3)':''}">${badge}</span>`;
  }
  if(heroes.has(id)){
    const offset=id==='m1'?0:id==='d10'?50:100;
    return `<span aria-hidden="true" style="display:inline-block;width:${size}px;max-width:100%;aspect-ratio:1;vertical-align:middle;background:url('${reefBase}tide.webp') ${offset}% 50% / 300% 100% no-repeat"></span>`;
  }
  const i = ids.indexOf(id);
  if (i < 0) {
    if(!/^[dm]\d+$/.test(id))return '';
    const n=+id.slice(1)+(id[0]==='m'?60:0);
    return `<span aria-hidden="true" style="display:inline-block;width:${size}px;max-width:100%;aspect-ratio:1;vertical-align:middle;background:url('${reefBase}new${Math.floor(n/20)}.webp') no-repeat;background-size:504%;background-position:${n%5*100/4.04}% ${Math.floor(n%20/5)*100/3.04}%"></span>`;
  }
  return `<span aria-hidden="true" style="position:relative;display:inline-block;width:${size}px;max-width:100%;aspect-ratio:1;vertical-align:middle;background:url('${reefBase}icons${i<25?0:1}.webp') no-repeat;background-size:504%;background-position:${i%5*100/4.04}% ${Math.floor(i%25/5)*100/4.04}%;${hidden?'filter:brightness(0) opacity(.3)':''}">${badge}</span>`;
}

// 一つの点群で、真珠の後光、船室の灯りと煙突の泡、竜の発光紋を描く。
function accents(kind){
  const points=kind==='d10'?[0,.181,.06]:
    kind==='d36'?[-.297,.35,.143,-.297,.35,-.143,-.31,.534,0,-.31,.534,0,-.31,.534,0,-.31,.534,0,-.31,.534,0,-.31,.534,0]:
    [.395,.204,0,.407,.148,.068,.407,.148,-.068];
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  const mat=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,
    uniforms:{clock:{value:0},rise:{value:0},typeId:{value:kind==='d10'?0:kind==='d36'?1:2}},
    vertexShader:`
      uniform float px,clock,rise,typeId;
      varying float bubble,v;
      varying vec3 tint;
      void main(){
        vec3 p=position;
        float i=float(gl_VertexID);
        bubble=0.;v=.7+.22*sin(clock*3.+i);
        tint=vec3(.26,.88,1.);
        float size=.084;
        if(typeId==0.){
          p.y+=.236*rise;tint=vec3(.67,.74,1.);
          size=.61;v*=.9*rise;
        }else if(typeId==1.){
          tint=vec3(1.,.47,.08);size=.34;v*=.49;
          if(i>=2.){
            bubble=1.;tint=vec3(.66,.91,1.);
            float k=fract(i*.382+clock*.46);
            p.y+=.43*k;p.x+=k*(.078*sin(i*5.+k*7.)+.085);
            size=.024+.034*k;v=sin(k*3.14159);
          }
        }else if(i>0.){size=.039;tint=vec3(1.,.72,.26);}
        vec4 center=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*center;
        gl_PointSize=max(2.,size*length(modelViewMatrix[0].xyz)*projectionMatrix[1][1]*px/max(.1,gl_Position.w));
      }`,
    fragmentShader:`
      varying float bubble,v;
      varying vec3 tint;
      void main(){
        vec2 q=gl_PointCoord*2.-1.;
        float d=length(q);
        float a=pow(max(0.,1.-d),2.8);
        if(bubble>.5)a=.67*(1.-smoothstep(.02,.16,abs(d-.8)))+1.-smoothstep(.08,.37,length(q+vec2(.38,.39)));
        gl_FragColor=vec4(tint,a*v);
      }`
  });
  mat.uniforms.px={value:340};
  const fx=new THREE.Points(geometry,mat);
  fx.raycast=()=>{};fx.frustumCulled=false;fx.renderOrder=3;
  fx.onBeforeRender=renderer=>{mat.uniforms.px.value=renderer.domElement.height*.5;};
  return fx;
}
// 粒は固定した発生位置からシェーダーで移動。配置操作や当たり判定の対象にしない。
const sources={
  stars:[-.32,.4,.1,-.17,.48,.02,0,.55,.12,.18,.49,-.08,.31,.38,.04],
  amber:[-.025,.32,.062,.028,.29,.03,0,.345,.084],
  sand:[0,.64,.024,0,.72,.04,0,.82,.021],
  fire:[-.09,.491,0,.091,.476,0,.032,.5,.06],
  ghost:[-.247,.365,.131,.016,.317,.115,.264,.363,.108],
  runes:[-.291,.586,.287,-.194,.586,.287,-.097,.586,.287,0,.586,.287,.097,.586,.287,.194,.586,.287,.291,.586,.287],
  gold:[-.329,.033,.032,-.347,.012,.056,-.392,-.041,0],
  comet:[-.321,.071,.071,-.32,-.032,-.06,-.403,.012,.02]
};
function sparkle(style){
  const origins=sources[style],mode=Object.keys(sources).indexOf(style);
  const attr=new THREE.BufferAttribute(new Float32Array(style==='runes'?origins:[...origins,...origins,...origins]),3);
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',attr);
  const mat=new THREE.ShaderMaterial({
    uniforms:{typeId:{value:mode},clock:{value:0},px:{value:340}},
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:`
      uniform float clock,px,typeId;
      varying vec3 tint;
      varying float power;
      void main(){
        float i=float(gl_VertexID),t=fract(clock*.48+i*.382);
        vec3 p=position;
        float size=.085;
        power=sin(t*3.14159);
        tint=vec3(1.,.79,.32);
        if(typeId==5.){
          power=.12+.88*pow(max(0.,cos(clock*3.-i*.72)),6.);
          tint=vec3(.26,.91,1.);
        }else if(typeId>=6.){
          p.x-=.54*t;p.y+=.074*sin(i*3.+t*6.);
          if(typeId>6.)tint=vec3(.56,1.,1.);
        }else{
          p.y+=(typeId==2.?-.46:.317)*t;
          p.x+=(typeId==1.||typeId==2.?.013:.057)*sin(t*5.+i);
          if(typeId==3.)tint=vec3(1.,.25,.06);
          if(typeId==4.)tint=vec3(.19,.98,.69);
          if(typeId==1.||typeId==2.)size=.045;
        }
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(px*size*projectionMatrix[1][1]*length(modelViewMatrix[0].xyz)/max(.1,gl_Position.w),2.,44.);
      }`,
    fragmentShader:`
      varying vec3 tint;
      varying float power;
      void main(){
        vec2 p=abs(gl_PointCoord*2.-1.);
        float v=max(0.,1.-length(p));
        gl_FragColor=vec4(tint,power*(v*v+.97*v*exp(-29.*p.x*p.y)));
      }`
  });
  const particles=new THREE.Points(geo,mat);
  particles.raycast=()=>{};particles.frustumCulled=false;particles.renderOrder=3;
  particles.onBeforeRender=r=>{mat.uniforms.px.value=r.domElement.height*.5;};
  return particles;
}

function breathe(group,ts,bank=0){
  const mesh=group.children[0];
  pose(mesh,ts,bank);
  const fx=group.shine;
  if(fx){
    fx.material.uniforms.clock.value=ts*.001;
    if(fx.material.uniforms.rise)fx.material.uniforms.rise.value=mesh.morphTargetInfluences[2]||0;
  }
}
function clearAccents(group){
  const fx=group?.shine;
  if(fx){fx.geometry.dispose();fx.material.dispose();}
}

export function model(models, key, rank = 0) {
  const group = new THREE.Group();
  key=exhibitKey(key,rank);
  const part = models.get(key);
  if (!part) return group;
  const mesh = part.clone();
  group.add(mesh);
  const effect=collection[key]?.fx || ({rare_kingoi:'gold',m16:'comet',m19:'comet'})[key];
  if(collection[key])breathe(group,2310);
  if(heroes.has(key)||effect){
    group.shine=effect?sparkle(effect):accents(key);
    group.add(group.shine);
    breathe(group,2360);
  }
  if (rank === 2) {
    const crown = new THREE.Group();
    crown.add(models.get('crown').clone());
    const [x,y]=collection[key]?.head||[.145,.18];
    crown.position.set(x,y,0);
    crown.scale.setScalar(.72);
    group.add(crown);
  }
  return group;
}

const glows = { pearlshell:0xffddf7, lamp:0xffb232, star:0xffee61, cluster:0xb588ff, goldchest:0xffbf49 };
function lightRig(scene) {
  const sun = new THREE.DirectionalLight(0xfff4dc, 2.16);
  sun.position.set(3,5,3);
  scene.add(sun, new THREE.HemisphereLight(0xc4f7ff,0xe1c8ff,2.06));
}

// 独立した描画面は一つ。拡大観察の間は水槽と同じ描画面を使う。
export function openReef(element, overlay) {
  const renderer = new THREE.WebGLRenderer({alpha:true, antialias:true, powerPreference:'low-power'});
  const canvas = renderer.domElement;
  canvas.className = 'reef-view';
  element.insertBefore(canvas, overlay);
  const scene = new THREE.Scene(), lens = new THREE.Scene();
  lightRig(scene); lightRig(lens);
  const camera = new THREE.OrthographicCamera(0,1,0,-1,.1,50000);
  camera.position.z = 48000;
  const close = new THREE.OrthographicCamera(-1,1,1,-1,.1,10);
  close.position.z = 4;
  const sea = new THREE.Group();
  scene.add(sea);
  const textures = new THREE.TextureLoader();
  const water = textures.load(reefBase+'water.webp');
  water.colorSpace = THREE.SRGBColorSpace;
  const back = new THREE.Mesh(new THREE.PlaneGeometry(),new THREE.MeshBasicMaterial({map:water}));
  sea.add(back);
  const halo = textures.load(reefBase+'glow.webp');
  const materials = new Map();
  function glow(color, opacity, additive) {
    if (!materials.has(color)) materials.set(color,new THREE.SpriteMaterial({
      map:halo, color, transparent:true, opacity, depthWrite:false,
      blending:additive?THREE.AdditiveBlending:THREE.NormalBlending
    }));
    return new THREE.Sprite(materials.get(color));
  }
  let models, garden, dead=false, focus, width=0, height=0;
  const ornaments=new Map(), swimmers=new Map();
  const notice = document.createElement('div');
  notice.className='reef-wait'; notice.textContent='水槽を準備中…';element.appendChild(notice);
  function load() {
    loadReef().then(m=>{
      if(dead)return;
      notice.remove();
      models=m;garden=model(models,'garden');sea.add(garden);
      size(width,height);
    }).catch(error=>{
      console.warn('水槽',error);
      notice.textContent='水槽を再読み込み';notice.onclick=load;
    });
  }
  function size(w,h) {
    width=w;height=h;
    if(!w||!h||focus)return;
    renderer.setPixelRatio(Math.min(1.75,devicePixelRatio||1));
    renderer.setSize(w,h,false);
    camera.right=w;camera.bottom=-h;camera.updateProjectionMatrix();
    back.scale.set(w,h,1);back.position.set(w/2,-h/2,-1000);
    if(garden){
      garden.position.set(w/2,-h*.977,-650);
      garden.scale.set(w,Math.min(w,h*1.18),Math.min(w,600));
    }
  }
  load();
  async function inspect(sc,key,title,rank) {
    key=exhibitKey(key,rank);
    try{await loadReef([key]);}catch{return;}
    if(dead||!sc.isConnected)return;
    if(!models || !models.has(key) || focus)return;
    const panel=document.createElement('div');
    panel.className='reef-lens';
    panel.innerHTML='<button aria-label="閉じる">✕</button><div class="reef-orbit"></div><b></b><small>指で回して眺めよう</small>';
    panel.querySelector('b').textContent=title;
    sc.appendChild(panel);
    const holder=panel.querySelector('.reef-orbit');
    holder.appendChild(canvas);
    renderer.setPixelRatio(1);renderer.setSize(680,680,false);
    focus=new THREE.Group();
    const subject=model(models,key,rank);
    if(ids.indexOf(key)>=29||/^d\d/.test(key))subject.position.y=-.416;
    focus.add(subject);
    focus.rotation.y=-.31;focus.scale.setScalar(1.63);

    lens.add(focus);
    let drag;
    holder.onpointerdown=e=>{holder.setPointerCapture(e.pointerId); drag=[e.clientX,e.clientY,focus.rotation.y,focus.rotation.x];};
    holder.onpointermove=e=>{
      if(!drag)return;
      focus.rotation.y=drag[2]+(e.clientX-drag[0])*.018;
      focus.rotation.x=Math.max(-.9,Math.min(.9,drag[3]+(e.clientY-drag[1])*.01));
    };
    holder.onlostpointercapture=()=>{drag=null;};
    const release=()=>{
      element.insertBefore(canvas,overlay);clearAccents(subject);lens.remove(focus);focus=null;
      panel.remove();size(width,height);
    };
    panel.querySelector('button').onclick=release;
  }
  function sync(list,map,key,isFish) {
    for(const [uid,g] of map)if(!list.some(s=>s.uid===uid)){clearAccents(g);sea.remove(g);map.delete(uid);}
    for(const row of list) {
      let g=map.get(row.uid);
      if(g && g.userData.rank===row.rk && g.userData.loaded)continue;
      if(g){clearAccents(g);sea.remove(g);}
      const name=exhibitKey(key(row),row.rk);
      if(!models.has(name)){
        loadReef([name]).then(()=>{fishList=null;decorList=null;}).catch(e=>console.warn('水槽モデル',e));
      }
      g=model(models,name,row.rk);
      // 読み込み前にも影や発光の子がある。モデル本体が届いた時だけ確定。
      g.userData.loaded=models.has(name);
      g.userData.rank=row.rk;
      if(isFish) {
        g.userData.turn=row.vx>0?0:32;
        if(row.rk){
          const aura=glow(row.rk===2?0xffdc49:0x6fffee,.39,true);
          aura.scale.set(1.6,1.13,1);aura.position.z=0;g.add(aura);
        }
      }else{
        g.rotation.y=-.32;
        const shade=glow(0x132660,.68,false);
        shade.scale.set(1.24,.28,1);shade.position.set(0,.025,-.14);g.add(shade);
        if(name!=='d36'&&/^d\d+$/.test(name)&&+name.slice(1)>=36){
          const n=+name.slice(1),a=glow([0xffb459,0x75fff7,0xf0aeff][n%3],.45,true);
          a.position.set(0,.55,.18);a.scale.setScalar(1.1);g.add(a);g.userData.aura=a;
        }
        if(glows[name]) {
          const light=glow(glows[name],.46,true);
          light.scale.setScalar(1.16);light.position.set(0,.42,.42);g.add(light);
        }
      }
      g.userData.uid=row.uid;   // 鑑賞の配置で、タップした飾りを見分ける
      map.set(row.uid,g);sea.add(g);
    }
  }
  let fishList,decorList,display;
  // 組み合わせは配置を確定したときだけ照合。カメラを変えても両端は同じ飾り。
  const links=[];
  function pairUp(placed,definition){
    links.forEach(pair=>pair.dots.forEach(dot=>sea.remove(dot)));
    links.length=0;
    const shapes=new Map(placed.map(q=>[definition(q),ornaments.get(q.uid)]));
    for(const [a,b,tint] of [['d36','chest',0xffc34a],['pearlshell','d9',0x77ffd3],['pillar','d11',0x6cddff],['d41','d22',0xff5c36]]){
      if(!shapes.has(a)||!shapes.has(b))continue;
      const dots=[];
      for(let i=0;i<7;i++){
        const dot=glow(tint,.86,true);
        sea.add(dot);dots.push(dot);
      }
      links.push({start:shapes.get(a),end:shapes.get(b),dots});
    }
  }
  const caustic=textures.load(reefBase+'floor.webp');
  caustic.colorSpace=THREE.SRGBColorSpace;
  function orbit(on,placed,dm,save){
    if(on&&!display){
      display=displayTank(element,placed,dm,save,caustic);
      display.pivot.add(sea);back.visible=false;
    }else if(!on&&display){
      scene.add(sea);back.visible=true;display.dispose();display=null;size(width,height);
    }
  }
  function paint(ts,Z,fish,placed,definition,source) {
    if(!models || dead)return;
    if(focus){
      breathe(focus.children[0],ts);
      renderer.render(lens,close);return;
    }
    if(fishList!==fish){sync(fish,swimmers,s=>s.id,true);fishList=fish;}
    if(decorList!==source){
      sync(placed,ornaments,definition,false);
      decorList=source;pairUp(placed,definition);
      camera.position.z=(placed.length+12)*200;
      camera.far=camera.position.z+1300;
      camera.updateProjectionMatrix();
    }
    if(display){
      display.resize(width,height);
      sea.position.set(0,0,0);sea.scale.setScalar(1);
      garden.scale.set(2.59,1.55,1.33);garden.position.set(0,-.94,-.39);
    }else{
      sea.position.set(Z.x,-Z.y,0);sea.scale.set(Z.z,Z.z,1);
    }
    placed.forEach((q,i)=>{
      const g=ornaments.get(q.uid);
      if(!g)return;
      breathe(g,ts+i*649);
      const pulse=g.userData.aura;
      if(pulse)pulse.scale.setScalar(1.1+.27*stroke[((ts/46|0)+i*11)%64]);
      g.rotation.y=q.yaw??-.32;
      if(display){
        g.rotation.set(q.tilt||0,q.yaw??-.32,0,'YXZ');   // 縦に倒す(配置で上下ドラッグ)
        const k=.357*(q.sc||1);
        g.scale.setScalar(k);
        g.position.set((q.x-.5)*(3.31-k),-.938+(q.lift||0)*(1.88-k*.9),((q.depth??q.y)-.5)*(1.79-k));
        return;
      }
      g.scale.setScalar(46*(q.sc||1));g.position.set(q.x*width,-q.y*height-3,200*i);
    });
    fish.forEach((s,i)=>{
      const g=swimmers.get(s.uid),mesh=g.children[0];
      const v=stroke[((ts/17|0)+i*17)%64];
      const cue=collection[mesh?.name];
      const dragon=s.id==='m1'||!!cue;
      if(!dragon&&mesh?.morphTargetInfluences)mesh.morphTargetInfluences[0]=v;
      g.position.set(s.x+s.w*.5,-s.renderY-s.h*.5,(placed.length+i+1)*200);
      if(dragon){
        // 頭が先に向きを変え、尾を残して弧を描く。端末のコマ数から独立。
        const state=g.userData,dt=Math.min(100,ts-(state.at??ts));
        state.at=ts;
        const floating=cue?.phase==='float',crab=cue?.phase==='crawl',whale=cue?.phase==='whale';
        state.turn=Math.max(0,Math.min(32,state.turn+(s.vx>0?-1:1)*dt*(whale ? .024:.033)));
        const u=state.turn/32,bank=Math.sin(u*Math.PI);
        const beat=1+.24*bank+.19*Math.sin(s.ph*1.4);
        state.clock=(state.clock||0)+dt*beat;
        breathe(g,state.clock,(s.vx>0?-1:1)*bank);
        g.rotation.y=-.14-2.86*u*u*(3-2*u);
        g.rotation.z=.085*Math.cos(s.ph)+.12*bank;
        g.rotation.x=bank*.29;
        if(floating||crab){
          g.rotation.y=(u-.5)*.53+.16*Math.sin(s.ph*.56);
          g.rotation.z=(crab ? .026:.093)*Math.sin(s.ph);
          g.rotation.x=.067*Math.cos(s.ph*.71);
        }else if(whale)g.rotation.z*=.62;
      }else{
      if(s.vx>0 && g.userData.turn>0)g.userData.turn--;   // 向きの表は33段
      if(s.vx<0 && g.userData.turn<32)g.userData.turn++;
      g.rotation.y=turn[g.userData.turn];
      g.rotation.z=.045*v;
      }
      if(display){
        const k=Math.min(.83,s.w/width*2.56);
        g.position.set(((s.x+s.w*.5)/width-.5)*3.11,.88-1.61*(s.renderY+s.h*.5)/height,.33*wave[((ts/16|0)+i*127)%480]+.15);
        g.scale.set(k*s.sx,k*s.sy,k);
      }else g.scale.set(s.w*s.sx,s.w*s.sy,s.w);
    });
    for(const {start,end,dots} of links){
      dots.forEach((dot,i)=>{
        const k=((ts/43|0)+i*9)%64;
        dot.position.lerpVectors(start.position,end.position,k/64);
        dot.position.y+=(display ? .21:28)+(display ? .19:22)*stroke[k>>1];
        dot.position.z+=display ? .15:68;
        dot.scale.setScalar(display ? .091:11);
      });
    }
    if(display)renderer.render(display.scene,display.camera);else renderer.render(scene,camera);
  }
  let mixing=false;
  async function fusion(ov,b,sfx){
    const keys=b.keys;
    const [pack,samples]=await Promise.all([loadReef([...keys,b.shape]),spray(reefBase+'spray.bin')]);
    if(dead||!ov.isConnected)return;
    if([...keys,b.shape].some(k=>!pack.has(k)||!samples.has(k)))throw Error('合成用モデルがありません');
    ov.style.backgroundImage=`url("${reefBase}abyss.webp"),`+
      'radial-gradient(ellipse at 50% -8%,#80faff 0%,#126995 20%,#082e54 39%,#030d25 70%,#030617)';
    ov.style.backgroundSize='100% 100%';
    const w=ov.clientWidth,h=ov.clientHeight,unit=Math.min(w,h*.73);
    const scene=new THREE.Scene(),cam=new THREE.OrthographicCamera(-w*.5/unit,w*.5/unit,h*.418/unit,-h*.582/unit,.1,10);
    cam.position.z=4;lightRig(scene);
    function item(k){
      const obj=new THREE.Group(),m=model(pack,k);
      if(ids.indexOf(k)>=29||/^[dp]\d/.test(k))m.position.y=-.42;
      obj.add(m);scene.add(obj);return obj;
    }
    const from=keys.map(item),to=item(b.shape);
    function close(){
      mixing=false;
      for(const p of [...from,to])clearAccents(p.children[0]);
      if(!dead){element.insertBefore(canvas,overlay);size(width,height);}
      ov.remove();
    }
    mixing=true;
    renderer.setPixelRatio(Math.min(1.65,devicePixelRatio||1));renderer.setSize(w,h,false);
    ov.insertBefore(canvas,ov.querySelector('.reveal'));
    try{direct({scene,cam,renderer,from,to,keys,b,samples,ov,pose:breathe,sfx,close});}
    catch(error){close();throw error;}
  }
  return {size,paint,inspect,orbit,fusion,get mixing(){return mixing;},get orbiting(){return !!display;},get inspecting(){return !!focus;},dispose(){
    if(dead)return;dead=true;display?.dispose();caustic.dispose();
    swimmers.forEach(clearAccents);ornaments.forEach(clearAccents);clearAccents(focus?.children[0]);
    materials.forEach(m=>m.dispose());halo.dispose();water.dispose();
    back.geometry.dispose();back.material.dispose();renderer.dispose();
    renderer.forceContextLoss();canvas.remove();
  }};
}
