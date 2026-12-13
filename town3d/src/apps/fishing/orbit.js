import * as T from 'three';
import { spec, decorOf } from '../../game/specimen.js';
import { createStorage } from '../../core/core.js';
const store=createStorage('town:spec:');
const themes=[
 ['珊瑚の海',0x27ddff,0xffd39a,0x9ffff9,'#085e85'],
 ['深海',0x5256ed,0x41538f,0x85f6ff,'#161652'],
 ['古代遺跡',0x10bbac,0xad9479,0xffe8ad,'#173b42'],
 ['人魚の庭',0xe86ffa,0xffc8cf,0xffeddb,'#562c67'],
 ['星の海',0x793ae2,0x57489c,0xffbeef,'#231b51'],
 ['竜宮',0x287ac3,0xf4af6f,0xffb63b,'#5b2732']
];
export const orbitStyle=`
.reef-wide .aqt,.reef-wide .aqt canvas{touch-action:none}
.fz .ens.reef-wide .aqt:after,.fz .ens.reef-wide .aqt:before{display:none}
.reef-wide .aqt canvas:not(.reef-view){visibility:hidden}
.fz .ens .rf-stage{position:absolute;inset:0;z-index:1;touch-action:none;color:white;font:700 13px system-ui}
.rf-stage nav{position:absolute;left:12px;top:14px;display:flex;gap:5px}
.rf-stage button,.rf-stage select{font:inherit;color:white;border:1px solid #95eaff66;background:#072741d9;border-radius:18px;padding:10px 12px}
.rf-stage .rf-tool{position:absolute;bottom:max(15px,env(safe-area-inset-bottom));left:4%;right:4%;text-align:center}
.rf-tool>div{display:flex;justify-content:center;align-items:center;gap:6px}
.rf-tool p{color:#bef8ff;font-size:12px}
.rf-tool section{padding:12px;border:1px solid #81e9ff55;border-radius:18px;background:#091e37ed;margin-bottom:10px}
.rf-tool label{display:flex;gap:10px;align-items:center;min-height:33px}
.rf-tool input{flex:1;min-width:65px;accent-color:#6efed8}
.rf-tool select{max-width:100%;padding:7px}
.rf-tool output{width:42px;color:#8ff2f9}
.rf-tool button[aria-pressed=true]{background:#128b9b}
@media(max-height:580px){.rf-tool section{max-height:30vh;overflow:auto}.rf-tool label{min-height:26px}}
`;
export function displayTank(element,placed,dm,save,waterMap) {
  const scene=new T.Scene(),pivot=new T.Group(),camera=new T.PerspectiveCamera(38,1,.04,60);
  scene.add(pivot);
  const panel=document.createElement('div');
  panel.className='rf-stage';
  panel.innerHTML=`<nav><button data-face>正面</button><button data-up>真上</button><button data-reset>全景</button></nav>
    <div class="rf-tool"><section hidden></section><p>ドラッグで回転 ・ 2本指でズーム</p><div>
    <select aria-label="水槽テーマ">${themes.map(([name],i)=>`<option value="${i}">${name}</option>`).join('')}</select>
    <button data-edit>配置</button><button data-near>＋</button><button data-far>−</button></div></div>`;
  element.appendChild(panel);
  const $=s=>panel.querySelector(s);
  const meshes=[],sun=new T.DirectionalLight(0xfff2df,2.1),ambient=new T.HemisphereLight(0xc9faff,0xf5e2ff,2.08);
  sun.position.set(3,5,4);
  scene.add(sun,ambient);
  function block(w,h,d,y,mat){
    const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.y=y;
    pivot.add(m);meshes.push(m);return m;
  }
  const sand=new T.MeshStandardMaterial({map:waterMap});
  const water=new T.MeshBasicMaterial({transparent:true,opacity:.36,depthWrite:false,side:T.BackSide});
  const trim=new T.MeshBasicMaterial();
  const glass=new T.MeshBasicMaterial({transparent:true,opacity:.077,depthWrite:false});
  block(3.48,.12,1.94,-1.16,new T.MeshStandardMaterial({color:0x192844}));
  block(3.45,.025,1.92,-1.082,trim);
  block(3.39,.12,1.89,-1.01,sand);
  block(3.4,1.98,1.9,.04,water);
  block(3.42,2.12,1.92,.01,glass);
  const rim=new T.LineSegments(new T.EdgesGeometry(meshes[4].geometry),new T.LineBasicMaterial({color:0xbffcff,transparent:true,opacity:.62}));
  pivot.add(rim);meshes.push(rim);
  const surface=block(3.38,.012,1.88,1.026,new T.MeshBasicMaterial({map:waterMap,transparent:true,opacity:.23,depthWrite:false}));
  const background=element.style.background;
  const beams=new T.Group();
  pivot.add(beams);
  // 光の筋は上側からだけ見せ、背面にも壁を作らない。
  const streaks=new T.MeshBasicMaterial({map:waterMap,transparent:true,opacity:.062,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false});
  for(const [x,z,w] of [[-1.12,-.67,.18],[-.95,-.6,.047],[.78,-.53,.32],[.49,-.46,.095]]){
    const beam=new T.Mesh(new T.PlaneGeometry(w,2.01),streaks);
    beam.position.set(x,.04,z);beam.rotation.z=-.19;
    beams.add(beam);meshes.push(beam);
  }
  const theme=$('select');
  theme.value=store.get('biome')||'0';
  function tint(){
    const [,blue,floor,shine,sky]=themes[theme.value]||themes[0];
    water.color.setHex(blue);sand.color.setHex(floor);trim.color.setHex(shine);
    surface.material.color.setHex(shine);
    glass.color.setHex(blue);ambient.color.setHex(shine);
    element.style.background='radial-gradient(ellipse 42% 3% at 50% 72%,#78dfff28,transparent),radial-gradient(ellipse at 48% 46%,'+sky+',#030b1b 70%)';
  }
  theme.onchange=()=>{store.set('biome',theme.value);tint();};tint();
  let yaw=-.39,pitch=.23,distance=1,w=0,h=0;
  const section=$('section');
  function update(){
    pivot.rotation.set(pitch,yaw,0,'XYZ');
    camera.position.z=distance*Math.max(6.4,6.85/camera.aspect);
    camera.position.y=section.hidden?0:-1.07;
    camera.updateProjectionMatrix();
  }
  function resize(a,b){if(w===a&&h===b)return;w=a;h=b;camera.aspect=a/b;update();}
  const zoom=n=>{distance=Math.max(.072,Math.min(1.5,n));update();};
  $('[data-face]').onclick=()=>{yaw=pitch=0;update();};
  $('[data-up]').onclick=()=>{yaw=0;pitch=Math.PI/2;update();};
  $('[data-reset]').onclick=()=>{yaw=-.39;pitch=.23;zoom(1);};
  $('[data-near]').onclick=()=>zoom(distance*.78);
  $('[data-far]').onclick=()=>zoom(distance*1.27);
  const points=new Map();
  let pinch;
  const span=()=>{const [a,b]=points.values();return Math.hypot(a[0]-b[0],a[1]-b[1])||1;};
  panel.onpointerdown=e=>{
    if(e.target!==panel)return;
    panel.setPointerCapture(e.pointerId);points.set(e.pointerId,[e.clientX,e.clientY]);
    if(points.size===2)pinch=[distance,span()];
  };
  panel.onpointermove=e=>{
    const a=points.get(e.pointerId);if(!a)return;
    points.set(e.pointerId,[e.clientX,e.clientY]);
    if(points.size===2){zoom(pinch[0]*pinch[1]/span());return;}
    yaw+=(e.clientX-a[0])*.012;pitch=Math.max(-1.38,Math.min(1.57,pitch+(e.clientY-a[1])*.009));update();
  };
  panel.onlostpointercapture=e=>points.delete(e.pointerId);
  panel.onwheel=e=>{if(e.target===panel){e.preventDefault();zoom(distance*(e.deltaY<0?.88:1.14));}};
  let current;
  const sliders=[['x','左右',0,100],['depth','前後',0,100],['lift','高さ',0,100],['yaw','回転',-180,180],['sc','倍率',50,400]];
  function edit(){
    if(!placed.length){section.textContent='飾りタブで好きなものを置いてみよう。';return;}
    section.innerHTML='<select aria-label="配置する飾り">'+placed.map((q,i)=>`<option value="${i}">${i+1}. ${decorOf(dm[q.uid]).name}${q.lk?' 🔒':''}</option>`).join('')+'</select><div></div>';
    const choose=section.querySelector('select'),ctrl=section.querySelector('div');
    choose.onchange=()=>{
      current=placed[+choose.value];
      const q=current;
      if(q.lk){ctrl.textContent='飾りの位置ロックを外してから編集できます。';return;}
      ctrl.innerHTML=sliders.map(([key,label,min,max])=>{
        const v=Math.round(key==='yaw'?(q.yaw??-.32)*180/Math.PI:100*(q[key]??(key==='depth'?q.y:key==='sc'?1:0)));
        return `<label>${label}<input type="range" data-key="${key}" min="${min}" max="${max}" value="${v}"><output>${v}${key==='yaw'?'°':'%'}</output></label>`;
      }).join('');
      ctrl.oninput=e=>{
        const k=e.target.dataset.key,v=+e.target.value;
        q[k]=k==='yaw'?v*Math.PI/180:v/100;
        e.target.nextElementSibling.textContent=v+(k==='yaw'?'°':'%');
      };
      ctrl.onchange=()=>persist();
    };
    choose.onchange();
  }
  function persist(){
    if(!current||current.lk)return;
    const {uid,x,depth,lift,yaw,sc}=current;
    spec.placeSet(uid,{x,depth,lift,yaw,sc});
  }
  $('[data-edit]').onclick=e=>{
    section.hidden=!section.hidden;$('p').hidden=!section.hidden;
    e.target.textContent=section.hidden?'配置':'決定';
    if(section.hidden){persist();current=null;}else edit();
    update();
  };
  return {scene,pivot,camera,resize,dispose(){
    persist();save();panel.remove();element.style.background=background;
    for(const m of meshes){m.geometry.dispose();m.material.dispose();}
  }};
}
