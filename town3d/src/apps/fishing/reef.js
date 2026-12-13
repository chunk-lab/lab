// 水槽と家具の共通モデル。テクスチャ、形、動きの差分は制作時に格納済み。
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

export const reefBase = new URL('reef/', document.currentScript?.src || document.baseURI).href;
const ids = ["motsugo","funa","oikawa","bluegill","haze","medaka","kingyo","koi","herabuna","bass","aji","nijimasu","saba","namazu","unagi","raigyo","hirame","fugu","kumanomi","tai","sake","kingoi","nushi","maguro","ryugu","kurage","tako","tatsu","zarigani","weed","coralrock","castle","pearlshell","fossil","cluster","pillar","lamp","chest","goldchest","gempile","star"];
const stroke = [0,0.098,0.195,0.29,0.383,0.471,0.556,0.634,0.707,0.773,0.831,0.882,0.924,0.957,0.981,0.995,1,0.995,0.981,0.957,0.924,0.882,0.831,0.773,0.707,0.634,0.556,0.471,0.383,0.29,0.195,0.098,0,-0.098,-0.195,-0.29,-0.383,-0.471,-0.556,-0.634,-0.707,-0.773,-0.831,-0.882,-0.924,-0.957,-0.981,-0.995,-1,-0.995,-0.981,-0.957,-0.924,-0.882,-0.831,-0.773,-0.707,-0.634,-0.556,-0.471,-0.383,-0.29,-0.195,-0.098];
// 端で向きを変えるときに再生する角度表。正面を通って反対へ。
const turn = [-.20,-.23,-.31,-.45,-.64,-.86,-1.10,-1.34,-1.57,-1.80,-2.04,-2.28,-2.50,-2.69,-2.83,-2.91,-2.94];
let library;
export function loadReef() {
  if (!library) library = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    .loadAsync(reefBase + 'lagoon.glb').then(({ scene }) => {
      const models = new Map();
      for (const item of scene.children) {
        item.userData.furnitureShared = true;
        models.set(item.name, item);
      }
      return models;
    }).catch(error => { library = null; throw error; });
  return library;
}

export function reefIcon(id, size = 42, hidden = false, rank = 0) {
  const i = ids.indexOf(id);
  if (i < 0) return '';
  const badge = rank && !hidden ? '<b style="position:absolute;right:1%;top:0;color:#ffad26;text-shadow:0 1px #994522;font-size:12px">' + (rank === 2 ? '♛' : '✦') + '</b>' : '';
  return `<span aria-hidden="true" style="position:relative;display:inline-block;width:${size}px;max-width:100%;aspect-ratio:1;vertical-align:middle;background:url('${reefBase}icons${i<25?0:1}.webp') no-repeat;background-size:504%;background-position:${i%5*100/4.04}% ${Math.floor(i%25/5)*100/4.04}%;${hidden?'filter:brightness(0) opacity(.3)':''}">${badge}</span>`;
}

export function model(models, key, rank = 0) {
  const group = new THREE.Group();
  const part = models.get(key);
  if (!part) return group;
  const mesh = part.clone();
  group.add(mesh);
  if (rank === 2) {
    const crown = new THREE.Group();
    crown.add(models.get('crown').clone());
    crown.position.set(.145, ['tako','kurage','tatsu'].includes(key) ? .42 : ['unagi','ryugu'].includes(key) ? .09 : .18, 0);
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
  function inspect(sc,key,title,rank) {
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
    if(ids.indexOf(key)>=29)subject.position.y=-.416;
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
    panel.querySelector('button').onclick=()=>{
      element.insertBefore(canvas,overlay);lens.remove(focus);focus=null;
      panel.remove();size(width,height);
    };
  }
  function sync(list,map,key,isFish) {
    for(const [uid,g] of map)if(!list.some(s=>s.uid===uid)){sea.remove(g);map.delete(uid);}
    for(const row of list) {
      let g=map.get(row.uid);
      if(g && g.userData.rank===row.rk)continue;
      if(g)sea.remove(g);
      const name=key(row);
      g=model(models,name,row.rk);
      g.userData.rank=row.rk;
      if(isFish) {
        g.userData.turn=row.vx>0?0:16;
        if(row.rk){
          const aura=glow(row.rk===2?0xffdc49:0x6fffee,.39,true);
          aura.scale.set(1.6,1.13,1);aura.position.z=0;g.add(aura);
        }
      }else{
        g.rotation.y=-.32;
        const shade=glow(0x132660,.68,false);
        shade.scale.set(1.24,.28,1);shade.position.set(0,.025,-.14);g.add(shade);
        if(glows[name]) {
          const light=glow(glows[name],.46,true);
          light.scale.setScalar(1.16);light.position.set(0,.42,.42);g.add(light);
        }
      }
      map.set(row.uid,g);sea.add(g);
    }
  }
  let fishList,decorList;
  function paint(ts,Z,fish,placed,definition,source) {
    if(!models || dead)return;
    if(focus){
      const mesh=focus.children[0].children[0];
      if(mesh.morphTargetInfluences)mesh.morphTargetInfluences[0]=stroke[(ts/21|0)%64];
      renderer.render(lens,close);return;
    }
    if(fishList!==fish){sync(fish,swimmers,s=>s.id,true);fishList=fish;}
    if(decorList!==source){
      sync(placed,ornaments,definition,false);
      decorList=source;
      camera.position.z=(placed.length+12)*200;
      camera.far=camera.position.z+1300;
      camera.updateProjectionMatrix();
    }
    sea.position.set(Z.x,-Z.y,0);sea.scale.set(Z.z,Z.z,1);
    placed.forEach((q,i)=>{
      const g=ornaments.get(q.uid);
      if(!g)return;
      g.scale.setScalar(46*(q.sc||1));g.position.set(q.x*width,-q.y*height-3,200*i);
    });
    fish.forEach((s,i)=>{
      const g=swimmers.get(s.uid),mesh=g.children[0];
      const v=stroke[((ts/17|0)+i*17)%64];
      if(mesh?.morphTargetInfluences)mesh.morphTargetInfluences[0]=v;
      g.position.set(s.x+s.w*.5,-s.renderY-s.h*.5,(placed.length+i+1)*200);
      if(s.vx>0 && g.userData.turn>0)g.userData.turn--;
      if(s.vx<0 && g.userData.turn<16)g.userData.turn++;
      g.rotation.y=turn[g.userData.turn];
      g.rotation.z=.045*v;
      g.scale.set(s.w*s.sx,s.w*s.sy,s.w);
    });
    renderer.render(scene,camera);
  }
  return {size,paint,inspect,get inspecting(){return !!focus;},dispose(){
    if(dead)return;dead=true;
    materials.forEach(m=>m.dispose());halo.dispose();water.dispose();
    back.geometry.dispose();back.material.dispose();renderer.dispose();
    renderer.forceContextLoss();canvas.remove();
  }};
}
