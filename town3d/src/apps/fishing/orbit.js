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
    <div class="rf-tool"><section hidden></section><p class="rf-hint">ドラッグで回転 ・ 2本指でズーム</p><div>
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
  block(3.39,.12,1.89,-1.005,sand);   // 砂の台: 下の縁(-1.0695)より上(-1.065〜-0.945)。上の砂のモデル(-0.94)とも重ならない
  block(3.4,1.95,1.9,.06,water);   // 水: 底を砂の上面より2.5cm上に(同じ高さの面が重なるとチカチカする)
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
  let yaw=-.39,pitch=.23,distance=1,w=0,h=0,panX=0,panY=0;   // panX/panY=2本指で動かしたカメラの位置
  const section=$('section');
  function update(){
    pivot.rotation.set(pitch,yaw,0,'XYZ');
    camera.position.z=distance*Math.max(6.4,6.85/camera.aspect);
    camera.position.y=(section.hidden?0:-.55)+panY;
    camera.position.x=panX;   // 配置中は少し下げて、手元の道具の上に水槽が見えるように
    camera.updateProjectionMatrix();
    if(typeof refreshMark==='function')try{refreshMark();}catch(e){}
  }
  function resize(a,b){if(w===a&&h===b)return;w=a;h=b;camera.aspect=a/b;update();}
  const zoom=n=>{distance=Math.max(.072,Math.min(1.5,n));update();};
  $('[data-face]').onclick=()=>{yaw=pitch=0;update();};
  $('[data-up]').onclick=()=>{yaw=0;pitch=Math.PI/2;update();};
  $('[data-reset]').onclick=()=>{yaw=-.39;pitch=.23;panX=panY=0;zoom(1);};
  $('[data-near]').onclick=()=>zoom(distance*.78);
  $('[data-far]').onclick=()=>zoom(distance*1.27);
  const points=new Map();
  let pinch;
  const span=()=>{const [a,b]=points.values();return Math.hypot(a[0]-b[0],a[1]-b[1])||1;};
  // 指の操作(町の配置モードと同じやり方): 選ぶ=ダブルタップか長押し。上半分=いつでも視点。
  // 物を選んでいる間の下半分: 1本指=回す(左右=水平/上下=縦。1回のドラッグは最初に動いた向きの軸だけ)、2本指を同じ向き=動かす、ピンチ=大きさ
  let pr=null,lastTap=null,g2=null,mode=null;
  const half=e=>{const r=panel.getBoundingClientRect();return e.clientY>=r.top+r.height/2;};
  const choose=q=>{current=q;tools();refreshMark();try{navigator.vibrate?.(15);}catch(er){}};
  panel.onpointerdown=e=>{
    if(e.target!==panel)return;
    panel.setPointerCapture(e.pointerId);points.set(e.pointerId,[e.clientX,e.clientY,e.clientX,e.clientY]);
    if(points.size===1){
      mode=editing&&current&&!current.lk&&half(e)?'obj':'view';g2=null;
      if(editing){const q={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),moved:false,it:pickAt(e)};pr=q;
        q.tm=setTimeout(()=>{if(pr===q&&!q.moved&&q.it){q.done=true;choose(q.it);}},500);}
    }else if(points.size===2){
      if(pr){pr.moved=true;clearTimeout(pr.tm);}
      if(mode==='obj'){const [a,b]=points.values();g2={kind:null,a0:[a[0],a[1]],b0:[b[0],b[1]],cx:(a[0]+b[0])/2,cy:(a[1]+b[1])/2,d:Math.hypot(a[0]-b[0],a[1]-b[1])||1,ax:null};}
      else{const [a,b]=points.values();pinch={kind:null,a0:[a[0],a[1]],b0:[b[0],b[1]],d0:distance,s0:span()};}   // 少し動くまで待って、同じ向き=カメラを動かす・反対向き=ズーム
    }
  };
  panel.onpointermove=e=>{
    const a=points.get(e.pointerId);if(!a)return;
    const dx=e.clientX-a[0],dy=e.clientY-a[1];a[0]=e.clientX;a[1]=e.clientY;
    if(pr&&e.pointerId===pr.id&&Math.hypot(e.clientX-pr.x,e.clientY-pr.y)>8){pr.moved=true;clearTimeout(pr.tm);}
    if(mode==='obj'&&current){
      if(points.size===1){   // 回す
        if(!pr||!pr.moved)return;
        if(!pr.ax)pr.ax=Math.abs(e.clientX-pr.x)>=Math.abs(e.clientY-pr.y)?'h':'v';
        if(pr.ax==='h')current.yaw=(current.yaw??-.32)+dx*Math.PI/180;else current.tilt=Math.max(-1.57,Math.min(1.57,(current.tilt||0)+dy*Math.PI/180));
        refreshMark();return;
      }
      if(points.size===2&&g2){
        const [p,q]=points.values(),cx=(p[0]+q[0])/2,cy=(p[1]+q[1])/2,d=Math.hypot(p[0]-q[0],p[1]-q[1])||1;
        if(!g2.kind){const va=[p[0]-g2.a0[0],p[1]-g2.a0[1]],vb=[q[0]-g2.b0[0],q[1]-g2.b0[1]];if(Math.max(Math.hypot(...va),Math.hypot(...vb))<12)return;g2.kind=va[0]*vb[0]+va[1]*vb[1]>0?'drag':'pinch';g2.cx=cx;g2.cy=cy;g2.d=d;return;}
        if(g2.kind==='pinch')current.sc=Math.max(.5,Math.min(4,(current.sc||1)*d/g2.d));
        else shift(cx-g2.cx,cy-g2.cy);
        g2.cx=cx;g2.cy=cy;g2.d=d;refreshMark();return;
      }
      return;
    }
    if(points.size===2&&pinch){
      const [p,q]=points.values();
      if(!pinch.kind){const va=[p[0]-pinch.a0[0],p[1]-pinch.a0[1]],vb=[q[0]-pinch.b0[0],q[1]-pinch.b0[1]];if(Math.max(Math.hypot(...va),Math.hypot(...vb))<12)return;
        pinch.kind=va[0]*vb[0]+va[1]*vb[1]>0?'pan':'zoom';pinch.d0=distance;pinch.s0=span();return;}
      if(pinch.kind==='zoom'){zoom(pinch.d0*pinch.s0/span());return;}
      const per=2*camera.position.z*Math.tan(camera.fov*Math.PI/360)/(panel.clientHeight||1);   // 1ピクセルで動く量(水槽の真ん中で)
      panX=Math.max(-3,Math.min(3,panX-dx/2*per));panY=Math.max(-2.5,Math.min(2.5,panY+dy/2*per));update();return;   // 左へドラッグ=カメラは右へ、上へ=カメラは下へ(2本の指それぞれの動きが来るので半分ずつ)
    }
    if(points.size>=2)return;
    yaw+=dx*.012;pitch=Math.max(-1.38,Math.min(1.57,pitch+dy*.009));update();
  };
  panel.onlostpointercapture=e=>{
    points.delete(e.pointerId);
    const q=pr;
    if(q&&e.pointerId===q.id){pr=null;clearTimeout(q.tm);
      if(editing&&!q.done&&!q.moved&&!points.size){
        const now=performance.now();
        if(now-q.t<350){
          if(lastTap&&now-lastTap.t<450&&Math.hypot(q.x-lastTap.x,q.y-lastTap.y)<30){lastTap=null;if(q.it)choose(q.it);}
          else{lastTap={t:now,x:q.x,y:q.y};if(!q.it&&current){current=null;tools();refreshMark();}}   // 何もない所をタップ=選ぶのをやめる
        }
      }
    }
    if(!points.size){if(mode==='obj')persist();mode=null;g2=null;}
  };
  panel.onwheel=e=>{if(e.target===panel){e.preventDefault();zoom(distance*(e.deltaY<0?.88:1.14));}};
  // ---- 配置(町の配置モードと同じやり方。操作は上の指の操作のところ) ----
  let editing=false,current=null;
  const ray=new T.Raycaster(),ndc=new T.Vector2(),inv=new T.Matrix4(),hit=new T.Vector3(),plane=new T.Plane();
  const mark=new T.BoxHelper(undefined,0xffe46b);mark.visible=false;scene.add(mark);
  const groupOf=uid=>{let g=null;pivot.traverse(o=>{if(!g&&o.userData.uid===uid&&o.userData.loaded!==undefined)g=o;});return g;};
  const kOf=q=>.357*(q.sc||1);
  const local=q=>{const k=kOf(q);return new T.Vector3((q.x-.5)*(3.31-k),-.938+(q.lift||0)*(1.88-k*.9),((q.depth??q.y)-.5)*(1.79-k));};
  const clamp=v=>Math.max(0,Math.min(1,v));
  function refreshMark(){
    const g=current&&groupOf(current.uid);
    mark.visible=!!(editing&&g);if(mark.visible){mark.setFromObject(g);}
  }
  function rayAt(e){
    const r=panel.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);
    ray.setFromCamera(ndc,camera);
  }
  function pickAt(e){
    rayAt(e);const uids=new Set(placed.map(q=>q.uid));
    const hits=ray.intersectObject(pivot,true);
    for(const h of hits){let o=h.object;while(o&&!(o.userData.uid&&uids.has(o.userData.uid)))o=o.parent;if(o)return placed.find(q=>q.uid===o.userData.uid);}
    return null;
  }
  const qv=new T.Quaternion(),vr=new T.Vector3(),vu=new T.Vector3(),vf=new T.Vector3();
  function shift(dx,dy){   // 2本指で動かす: 上から=上が奥・下が手前・左右、横から=上下が高さ・左右
    const q=current,k=kOf(q),p=local(q);
    pivot.updateMatrixWorld();qv.copy(pivot.quaternion).invert();
    vr.set(1,0,0).applyQuaternion(qv);vu.set(0,1,0).applyQuaternion(qv);vf.set(0,0,-1).applyQuaternion(qv);
    const w=p.clone().applyMatrix4(pivot.matrixWorld),per=2*camera.position.distanceTo(w)*Math.tan(camera.fov*Math.PI/360)/(panel.clientHeight||1);
    const top=vf.y<-.6,r=new T.Vector3(vr.x,0,vr.z).normalize();
    if(top){const fw=new T.Vector3(vu.x,0,vu.z).normalize();p.x+=(r.x*dx-fw.x*dy)*per;p.z+=(r.z*dx-fw.z*dy)*per;}
    else{p.x+=r.x*dx*per;p.z+=r.z*dx*per;p.y-=dy*per;}
    q.x=clamp(p.x/(3.31-k)+.5);q.depth=clamp(p.z/(1.79-k)+.5);q.lift=clamp((p.y+.938)/(1.88-k*.9));
  }
  function tools(){
    if(!editing)return;
    const q=current;
    if(!placed.length){section.innerHTML='<p>飾りタブで好きなものを置いてみよう。</p>';return;}
    if(!q){section.innerHTML='<p>動かしたい飾りをダブルタップか長押しで選んでください</p>';return;}
    if(q.lk){section.innerHTML='<p>'+decorOf(dm[q.uid]).name+' は位置ロック中(ロックを外すと動かせます)</p>';return;}
    section.innerHTML='<p><b>'+decorOf(dm[q.uid]).name+'</b>: 下半分で 1本指=回す(左右=水平/上下=縦) 2本指=動かす ピンチ=大きさ(上半分は視点)。何もない所をタップでやめる</p>';
  }
  section.onclick=e=>e.stopPropagation();   // 水槽の画面のボタン(data-s など)に伝わらないように
  panel.addEventListener('click',e=>{if(editing)e.stopPropagation();});   // 配置中のタップは、水槽の画面(観察など)に伝えない
  function persist(){
    if(!current||current.lk)return;
    const {uid,x,depth,lift,yaw,tilt,sc}=current;
    spec.placeSet(uid,{x,depth,lift,yaw,tilt,sc});
  }
  $('[data-edit]').onclick=e=>{
    editing=!editing;section.hidden=!editing;$('.rf-hint').hidden=editing;
    e.target.textContent=editing?'決定':'配置';
    if(!editing){persist();current=null;}
    tools();refreshMark();update();
  };
  return {scene,pivot,camera,resize,dispose(){
    persist();save();panel.remove();element.style.background=background;scene.remove(mark);mark.geometry.dispose();mark.material.dispose();
    for(const m of meshes){m.geometry.dispose();m.material.dispose();}
  }};
}
