// Loaded only after accepting an invitation. Reuse the town WebGL context and the
// two already-rigged actors. Do not keep a room scene, shader, or clock on return.
const css=`
.tw-root.in-residence > :not(.tw-canvas):not(.tw-visit):not(.tw-panel):not(.tw-toast){visibility:hidden!important}
.tw-root.in-residence:has(> .tw-panel) > .tw-visit{visibility:hidden;pointer-events:none}
.tw-visit{--ink:#302941;--f:#fffdf7;--sea:#135d56;--shadow:0 4px 16px #2713361c,0 2px 0 #40244915;
font:600 14px/1.5 'Hiragino Maru Gothic ProN','Noto Sans JP',sans-serif;isolation:isolate;box-sizing:border-box;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;container-type:size}
.tw-visit *{box-sizing:border-box}
.tw-visit button{background:var(--f);border:0;border-radius:21px;color:var(--ink);box-shadow:var(--shadow);font:inherit;font-weight:700;min-height:44px;min-width:44px;padding:8px 14px;cursor:pointer;touch-action:manipulation;white-space:nowrap}
.tw-visit button:active{filter:brightness(.88)}
.tw-visit button:focus-visible{outline:3px solid #028f83}
.tw-visit .vh-focus{position:absolute;inset:0;touch-action:none;background:linear-gradient(180deg,#3919461a,transparent 19%,transparent 68%,#39194612)}
.tw-visit .vh-top,.tw-visit .vh-tools,.tw-visit .vh-row{display:flex;align-items:center;gap:7px}
.tw-visit .vh-top{position:absolute;top:max(12px,env(safe-area-inset-top));left:12px;right:12px;align-items:flex-start;justify-content:space-between}
.tw-visit .vh-title{color:var(--ink);border-radius:19px;background:#fffdf7f5;box-shadow:var(--shadow);padding:10px 15px 11px;line-height:1.35;max-width:calc(100% - 96px)}
.tw-visit .vh-title b{font-size:clamp(14px,4.5cqw,19px);display:block;letter-spacing:.02em}
.tw-visit .vh-title small{font-size:12px;font-weight:bold;color:var(--sea)}
.tw-visit .vh-tools{position:absolute;right:12px;top:max(72px,calc(61px + env(safe-area-inset-top)));flex-direction:column}
.tw-visit .vh-tools button{padding:4px 8px;font-size:19px}
.tw-visit .vh-tools [data-do=reset]{font-size:13px}
.tw-visit .vh-pin{position:absolute;transform:translate(-50%,-50%);padding:0;background:transparent;box-shadow:none;color:#302344;display:grid;place-items:center}
.tw-visit .vh-pin i{height:30px;width:30px;background:#ffda6b;border:3px solid white;border-radius:50%;display:grid;place-content:center;box-shadow:0 3px 8px #48233f5c;font-style:normal}
.tw-visit .vh-pin::after{content:"";position:absolute;top:35px;width:2px;height:9px;background:white;box-shadow:0 1px 1px #27133655}
.tw-visit .vh-pin.seen i{background:var(--sea);color:white}
.tw-visit .vh-base{position:absolute;left:50%;transform:translateX(-50%);bottom:max(12px,env(safe-area-inset-bottom));width:min(520px,calc(100% - 24px));color:var(--ink)}
.tw-visit .vh-tray{padding:13px;background:#fffdf7f5;border-radius:23px;box-shadow:var(--shadow)}
.tw-visit .vh-row{justify-content:space-between}
.tw-visit .vh-tray small{font-size:12px;color:#60566d;white-space:nowrap}
.tw-visit .vh-event{font-size:14px;font-weight:700;line-height:1.4}
.tw-visit .vh-row button{flex:1 1 0;padding:6px 3px;border-radius:14px;box-shadow:none;background:#ede6ef;font-size:clamp(11px,3.1cqw,14px);white-space:normal;overflow-wrap:anywhere}
.tw-visit .vh-row button.seen{background:#d8efe5;color:#165c53}
.tw-visit .vh-row .main{color:white;background:var(--sea);font-size:15px}
.tw-visit .vh-row .special{background:#ffdd82;color:#543422;font-size:14px}
.tw-visit .vh-desc{margin:6px 0 10px;font-size:clamp(14px,3.95cqw,17px);font-weight:600;line-height:1.58}
.tw-visit .vh-name{font-size:13px;color:var(--sea);font-weight:bold}
.tw-visit .vh-caption{padding:7px 13px;margin-bottom:9px;background:#322740de;border-radius:18px;color:white;text-align:center;width:fit-content;max-width:100%;margin-inline:auto;font-size:12px}
.tw-visit .vh-gap{margin-top:9px}
.tw-visit [hidden]{display:none!important}
@container (max-height:650px){.tw-visit .vh-title{padding:6px 11px}.tw-visit .vh-tray{padding:9px}.tw-visit .vh-caption{display:none}.tw-visit .vh-desc{font-size:13px;line-height:1.4}.tw-visit .vh-top{top:5px}.tw-visit .vh-tools{top:53px}.tw-visit .vh-base{bottom:max(5px,env(safe-area-inset-bottom))}}
@container (min-aspect-ratio: 13/10){.tw-visit .vh-base{right:max(11px,env(safe-area-inset-right));left:auto;transform:none;width:31%;min-width:196px}.tw-visit .vh-tools{top:auto;bottom:12px;left:max(9px,env(safe-area-inset-left));right:auto;flex-direction:row}.tw-visit .vh-top{left:max(10px,env(safe-area-inset-left));right:max(11px,env(safe-area-inset-right))}.tw-visit .vh-row button{font-size:12px}.tw-visit .vh-title b{font-size:15px}.tw-visit .vh-row{gap:4px}}
`;

function assemble(T,scene,room,weather,hour,owned,actor,cleanup){
 const geo={
  b:new T.BoxGeometry(),s:new T.SphereGeometry(.5,14,10),c:new T.CylinderGeometry(.5,.5,1,20),
  r:new T.TorusGeometry(.457,.046,7,30),v:new T.ConeGeometry(.5,1,12),shade:new T.CylinderGeometry(.306,.5,1,24),
  a:new T.CylinderGeometry(.5,.5,1,22),plane:new T.PlaneGeometry()
 };
 geo.g=geo.s;geo.l=geo.b;
 const basic=new T.MeshBasicMaterial(),solid=new T.MeshLambertMaterial(),soft=new T.MeshBasicMaterial({transparent:true,opacity:.116,depthWrite:false});
 for (const g of Object.values(geo)) owned.add(g);
 for (const m of [basic,solid,soft]) owned.add(m);
 const matrix=new T.Matrix4(), color=new T.Color(), effects=[];
 const parts=[],walls=[],props=[],period=hour<5||hour>=19?2:hour>=16?1:0;
 for(const {batch,origin,tracks,held,putDown,hidden,wall} of room.groups){
   const group=new T.Group();parts.push(group);
   if(held){
     actor.add(group);group.visible=false;
     cleanup.push(()=>group.removeFromParent());
   }else scene.add(group);
   if(held||putDown)props.push({group,held,putDown});
   if(hidden)group.visible=false;
   if(wall)walls.push({wall,group});
   if(origin) group.position.fromArray(origin);
   for(const [key,data] of Object.entries(batch)){
     const mesh=new T.InstancedMesh(geo[key],key==='a'?soft:key==='l'||key==='g'?basic:solid,data.length/13);
     mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=false;
     for(let i=0,k=0;i<data.length;i+=13,k++){
       matrix.set(data[i+1],data[i+4],data[i+7],data[i+10],
                  data[i+2],data[i+5],data[i+8],data[i+11],
                  data[i+3],data[i+6],data[i+9],data[i+12],0,0,0,1);
       mesh.setMatrixAt(k,matrix);mesh.setColorAt(k,color.setHex(data[i]<0?room.sky[-data[i]-1][period]:data[i]));
     }
     group.add(mesh);owned.add(mesh);
   }
   for(const [property,seconds,values,event] of tracks||[]){
     const [name,axis]=property.split('.');
     const base=name==='position'?group.position[axis]:0;
     group[name][axis]=base+values[0];
     effects.push({group,name,axis,base,seconds,values,event,at: event==null||event===weather?0:null});
   }
 }
 for(const [label,fg,bg,x,y,z,w,h,yaw,parent] of room.labels){
   const cv=document.createElement('canvas');cv.width=384;cv.height=Math.round(cv.width*h/w);
   const ctx=cv.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#'+bg.toString(16).padStart(6,'0');ctx.fillRect(0,0,cv.width,cv.height);
   ctx.fillStyle='#'+fg.toString(16).padStart(6,'0');ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold '+Math.round(cv.height*.71)+'px "Noto Sans CJK JP","Hiragino Sans",sans-serif';
   ctx.fillText(label,cv.width/2,cv.height/2,cv.width-19);
   const texture=new T.CanvasTexture(cv);texture.colorSpace=T.SRGBColorSpace;
   const mat=new T.MeshBasicMaterial({map:texture});owned.add(texture);owned.add(mat);
   const sheet=new T.Mesh(geo.plane,mat);sheet.scale.set(w,h,1);sheet.rotation.y=yaw;sheet.position.set(x,y,z);parts[parent].add(sheet)
 }
 return {
   // Cut away only the facing side of the dollhouse when the camera swings past it.
   cutaway(angle){for(const {wall,group} of walls)group.visible=wall*angle<.35},
   prop(key){
     for(const {held,putDown,group} of props){
       group.visible=held?held===key:putDown!==key;
       if(held===key)for(const a of effects)if(a.group===group)a.at=0;
     }
   },
   play(i){for(const a of effects)if(a.event===i){a.group.visible=true;a.at=0}},
   tick(dt){
     for(const a of effects){
       if(a.at===null||!a.group.visible)continue;
       a.at+=dt;
       if(a.at>=a.seconds&&a.event==null)a.at%=a.seconds;
       const u=Math.min(a.at/a.seconds,1)*(a.values.length-1),k=Math.min(a.values.length-2,u|0);
       const f=u-k; a.group[a.name][a.axis]=a.base+a.values[k]+(a.values[k+1]-a.values[k])*f*f*(3-2*f);
       if(a.at>=a.seconds)a.at=null;
     }
   }
 }
}

function borrow(ch,scene,at,angle){
 const obj=ch.root, parent=obj.parent, pos=obj.position.clone(),rot=obj.quaternion.clone(),visible=obj.visible;
 const state={};for(const k of ['pose','seatH','lookAt','holdTo','dancing','rideScale','snapScale','_sp'])state[k]=ch[k];
 scene.add(obj);obj.visible=true;obj.position.fromArray(at);obj.rotation.set(0,angle,0);
 ch.pose=ch.lookAt=ch.holdTo=null;ch.dancing=false;ch._sp=0;ch.stopMotion?.();
 return ()=>{obj.removeFromParent();parent?.add(obj);obj.position.copy(pos);obj.quaternion.copy(rot);obj.visible=visible;Object.assign(ch,state)};
}

export function openRoom(opts){
 const {T,layer,room,host,player,renderer,weather,hour,signal,exit,sound,memory,save,speak,stop,lite}=opts;
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(37,1,.05,85);
 const owned=new Set(),cleanup=[];let disposed=false,observer,raf;
 function close(){
   if(disposed)return; disposed=true;cancelAnimationFrame(raf);observer?.disconnect();
   for(const f of cleanup.reverse()) f?.();
   for(const o of owned)o.dispose();
   scene.clear();
 }
 try{
   scene.background=new T.Color(room.bg);
   const light=new T.HemisphereLight(0xfff8f4,0xffdbdb,1.86),sun=new T.DirectionalLight(0xffefdc,1.83);
   sun.position.set(3,6,4);scene.add(light,sun);
   const rim=new T.DirectionalLight(0xc9ecff,.76);rim.position.set(-3,4,-4);scene.add(rim);
   const effects=assemble(T,scene,room,weather,hour,owned,host.root,cleanup);
   const cloud=room.id==='chunkkun',base=cloud?.085:.061;
   if(cloud)cleanup.push(()=>{host.snapScale=true;host.update(0,0)});
   cleanup.push(borrow(host,scene,[-.36,base,-.391],.267));
   cleanup.push(borrow(player,scene,[.71,base,1.548],-2.67));
   cleanup.push(host.visitClips?.(room.clips));
   const shadowGeo=new T.CylinderGeometry(.5,.5,1,27);
   const shadowMat=new T.MeshBasicMaterial({transparent:true,opacity:.2,color:0x46213d,depthWrite:false});
   owned.add(shadowGeo);owned.add(shadowMat);
   const shadows=[host,player].map((_,i)=>{const m=new T.Mesh(shadowGeo,shadowMat);m.scale.set(i===0&&cloud?1.36:.844,.004,.573);scene.add(m);return m});
   layer.removeAttribute('style');layer.style.cssText='position:absolute;inset:0;z-index:1500;touch-action:none';
   layer.innerHTML='<style>'+css+'</style><div class="vh-focus"></div>'+
    '<div class="vh-top"><div class="vh-title"><small></small><b></b></div><button data-do="exit">街に戻る</button></div>'+
    '<div class="vh-tools"><button data-do="in" aria-label="近づく">＋</button><button data-do="out" aria-label="離れる">−</button><button data-do="reset">全体</button></div>'+
    '<div class="vh-base" aria-live="polite"></div>';
   const $=s=>layer.querySelector(s),bottom=$('.vh-base'),stage=$('.vh-focus');
   $('.vh-title small').textContent=room.name+'の家　'+(hour<5||hour>=19?'夜':hour<11?'朝':hour<16?'昼':'夕方');
   $('.vh-title b').textContent=room.title;
   const pins=room.spots.map(([label,c],i)=>{
     const el=document.createElement('button');el.className='vh-pin';el.dataset.do='s'+i;
     el.setAttribute('aria-label',label);el.innerHTML='<i>'+(i+1)+'</i>';layer.insertBefore(el,$('.vh-top'));
     return {el,point:new T.Vector3(...c)}
   });
   const who=host.root,me=player.root,spots=room.spots,aim=new T.Vector3(),goal=new T.Vector3(),cameraDir=new T.Vector3();
   let W,H,wide,angle=0,pitch=.428,distance,ratio=1,goalRatio=1,look=0,vertical=.428,mode='home',selected=-1;
   let propPending=false,idle=0,heading=0,phase=-1,walking=false,action='',walkDest=null,runToTalk=false,autoTime=0,moving=false;
   let seen=memory.seen||0,visits=memory.visits||0,talkCount=0;
   const welcome=(weather==='rain'&&cloud)?'雨だ！　ほら、壁までぷくぷく。ちょっと狭くなったね〜！':visits?room.again:room.hello;
   const at=new T.Vector3(),heroEye=new T.Vector3(),target=new T.Vector3();
   const store=()=>save({...memory,visits:visits+1,seen});
   const row=(buttons,gap=false)=>'<div class="vh-row'+(gap?' vh-gap':'')+'">'+buttons.join('')+'</div>';
   const btn=(cmd,name,classes='')=>'<button class="'+classes+'" data-do="'+cmd+'">'+name+'</button>';
   function homeView(){
     goal.set(0,.974,-.36);goalRatio=1;vertical=.428;look=0;
   }
   function reset(){
     if(mode==='talk'||mode==='secret'){release();phase=-1;walking=false}
     stop();runToTalk=false;mode='home';selected=-1;homeView();
     for(const [i,p] of pins.entries()){p.el.classList.toggle('seen',!!(seen&(1<<i)));p.el.hidden=false}
     bottom.innerHTML='<div class="vh-caption">床をタップで移動　・　ドラッグで見回す</div><div class="vh-tray">'+
       '<div class="vh-row"><span class="vh-event"></span><small>'+[0,1,2].filter(i=>seen&1<<i).length+' / 3</small></div>'+
       row(spots.map((s,i)=>btn('s'+i,(i+1)+' '+s[0],seen&(1<<i)?'seen':'')),true)+
       row([btn('talk','話す','main'),btn('free','フリートーク','main'),...(seen===7?[btn('secret',room.secret[0],'special')]:[])],true)+'</div>';
     updateCaption();idle=0;
   }
   function updateCaption(){
     const c=$('.vh-event');if(c)c.textContent=phase<0?'気になる小物をタップ':spots[phase][3];
   }
   function line(text,buttons,title=room.name){
     for(const p of pins)p.el.hidden=true;
     bottom.innerHTML='<div class="vh-tray"><div class="vh-name"></div><div class="vh-desc"></div>'+row(buttons)+'</div>';
     $('.vh-name').textContent=title;$('.vh-desc').textContent=text;
     stop();speak(text);
   }
   function release(){
     host.pose=null;host._sp=0;host.free?.(.12);effects.prop(null);propPending=false;action='';host.dancing=false;
     if(cloud)host.rideScale=1;
   }
   function perform(key){
     release();action=key;propPending=true;autoTime=0;
     if(key==='harp')host.pose='harp';
     else if(!cloud&&key&&!host.hold?.('visit:'+key,0,.24))host.wave?.();
   }
   function walkActor(i){
     phase=i;idle=0;
     const [x,z,yaw]=room.stops[i];release();
     target.set(x,base,z);heading=yaw;
     walking=true;updateCaption();
   }
   function approach(o,dest,dt,speed){
     const p=o.position,dx=dest.x-p.x,dz=dest.z-p.z,d=Math.hypot(dx,dz);
     if(d<.001)return false;
     // Pivot before stepping. Ease into the first and last footfall.
     const error=turn(o,Math.atan2(dx,dz),dt);
     if(error>.35)return 'turn';
     const f=Math.min(1,dt*Math.min(speed,.28+d*6)/d);
     p.x+=dx*f;p.z+=dz*f;
     return 'walk';
   }
   function turn(obj,a,dt){
     const d=a-obj.rotation.y;const diff=Math.atan2(Math.sin(d),Math.cos(d));
     obj.rotation.y+=diff*Math.min(1,dt*11);
     return Math.abs(diff);
   }
   const person=()=>{
     mode='talk';walking=false;walkDest=null;runToTalk=false;release();host.lookAt=null;
     goal.set(who.position.x,cloud?.571:.947,who.position.z);goalRatio=wide?1.52:2.14;look=0;vertical=.17;
     const q=room.chat;
     line(talkCount++?room.again:welcome,[btn('q0',q[0]),btn('q2',q[2]),btn('free','フリートーク','main'),btn('back','戻る')]);
   };
   function inspect(i){
     selected=i;mode='item';idle=0;runToTalk=false;walkDest=null;
     const [label,pos,cue,,reply,q]=spots[i];
     walkActor(i);seen|=1<<i;store();sound('open');
     goal.set((pos[0]+target.x)*.5,Math.max(.886,pos[1]*.766),.5*(pos[2]+target.z));goalRatio=wide?1.526:1.755;
     look=room.stops[i][3]??-Math.sign(pos[0])*.269;vertical=.347;
     line(reply,[btn('ask',q,'main'),btn('back','部屋を見る')],label+'  ・  '+room.name)
   }
   function special(){
     if(seen!==7)return;
     mode='secret';walking=true;runToTalk=false;walkDest=null;release();
     const [x,z,yaw,cx,cy,cz,zoom,orbit]=room.finale;
     target.set(x,base,z);heading=yaw;
     goal.set(cx,cy,cz);goalRatio=wide?zoom*.82:zoom;look=orbit;vertical=.316;
     sound('wave');
     line(room.secret[2],[btn('back','部屋を見る','main'),btn('talk','話す')],room.secret[0]+'  ・  '+room.name)
   }
   function click(cmd){
     if(cmd==='exit')return exit();
     if(cmd==='in'||cmd==='out'){goalRatio=Math.max(.854,Math.min(2.9,goalRatio*(cmd==='in'?1.24:.807)));return}
     if(cmd==='reset'||cmd==='back'){reset();return}
     if(cmd==='free'){
       const first=$('.vh-desc')?.textContent||welcome;
       if(mode!=='talk')person();
       stop();
       opts.chat(first,'いま自分の家「'+room.title+'」に相手を招いて二人で話している。部屋には'+spots.map(s=>s[0]).join('、')+'がある。');
       return;
     }
     if(cmd==='secret')return special();
     if(cmd==='talk')return person();
     if(/^s[0-2]$/.test(cmd))return inspect(+cmd[1]);
     if(cmd==='ask'&&selected>=0){line(spots[selected][6],[btn('back','部屋を見る','main'),btn('talk','話す')]);return}
     if(cmd==='q0'||cmd==='q2'){line(room.chat[+cmd[1]+1],[btn('talk','もっと話す'),btn('back','部屋を見る','main')]);return}
   }
   layer.addEventListener('click',ev=>{ev.stopPropagation();const b=ev.target.closest('[data-do]');if(b)click(b.dataset.do)},{signal});
   function layout(){
     W=layer.clientWidth||1;H=layer.clientHeight||1;wide=W/H>=1.3;
     cam.setViewOffset(W,H,wide?W*.168:0,wide?0:Math.min(57,H*.091),W,H);
     distance=Math.max(wide?12.36:11.4,(wide?16.45:11.213)/cam.aspect);
   }
   observer=new ResizeObserver(layout);observer.observe(layer);layout();
   function camera(dt){
     const f=Math.min(1,dt*6);angle+=(look-angle)*f;pitch+=(vertical-pitch)*f;ratio+=(goalRatio-ratio)*f;
     aim.lerp(goal,f);effects.cutaway(angle);
     cameraDir.set(Math.sin(angle)*Math.cos(pitch),Math.sin(pitch),Math.cos(angle)*Math.cos(pitch));
     cam.position.copy(aim).addScaledVector(cameraDir,distance/ratio);cam.lookAt(aim);
     cam.updateMatrixWorld();
     if(mode==='home')for(const pin of pins){
       at.copy(pin.point).project(cam);
       pin.el.style.left=(at.x*.5+.5)*W+'px';pin.el.style.top=((.5-at.y*.5)*H-22)+'px';
     }
   }
   function tap(x,y){
     if(mode!=='home')return;
     const px=(x/W-.5)*2,py=(.5-y/H)*2;
     const h=who.position;at.copy(h);at.y+=cloud?.413:.782;at.project(cam);
     const cx=(at.x-px)*W*.5,cy=(at.y-py)*H*.5;
     if(Math.abs(cx)<Math.max(24,ratio*W*.06)&&Math.abs(cy)<Math.max(36,ratio*W*.115)){
       const now=performance.now();
       if(now-lastTap<450){
         runToTalk=true;walking=false;walkDest=new T.Vector3(h.x,base,Math.max(.802,h.z+1.05));
       }else{me.rotation.y=Math.atan2(h.x-me.position.x,h.z-me.position.z);goal.copy(h);goal.y=.905;goalRatio=1.41}
       lastTap=now;return;
     }
     at.set(px,py,.5).unproject(cam).sub(cam.position);
     if(at.y>=-.01)return;
     at.multiplyScalar(-cam.position.y/at.y).add(cam.position);
     if(Math.abs(at.x)>3.2||Math.abs(at.z)>2.689)return;
     walkDest=new T.Vector3(Math.max(-1.425,Math.min(1.425,at.x)),base,Math.max(.855,Math.min(2.233,at.z)));
     runToTalk=false;
   }
   let lastTap=-999,drag=null,pinch=null;const fingers=new Map();
   const gap=()=>{const [a,b]=[...fingers.values()];return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)||1};
   stage.addEventListener('pointerdown',e=>{
     e.stopPropagation();stage.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e);
     if(fingers.size===2){pinch={gap:gap(),start:goalRatio};drag=null}
     else if(fingers.size===1)drag={x:e.clientX,y:e.clientY,angle:look,pitch:vertical,moved:false}
   },{signal});
   stage.addEventListener('pointermove',e=>{
     if(!fingers.has(e.pointerId))return;
     fingers.set(e.pointerId,e);
     if(pinch&&fingers.size===2)goalRatio=Math.max(.854,Math.min(2.9,pinch.start*gap()/pinch.gap));
     if(!drag)return;
     const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
     if(Math.abs(dx)+Math.abs(dy)>6)drag.moved=true;
     if(drag.moved){look=Math.max(-.817,Math.min(.817,drag.angle-dx*.007));vertical=Math.min(.963,Math.max(.062,drag.pitch+dy*.005))}
   },{signal});
   const end=e=>{
     fingers.delete(e.pointerId);
     if(drag&&!drag.moved&&e.type==='pointerup'){
       const b=layer.getBoundingClientRect();tap(e.clientX-b.left,e.clientY-b.top)
     }
     pinch=null;drag=null
   };
   for(const type of ['pointerup','pointercancel'])stage.addEventListener(type,end,{signal});
   for(const type of ['pointerdown','pointermove','pointerup','touchstart','touchmove','touchend'])layer.addEventListener(type,e=>e.stopPropagation(),{signal});
   let last=performance.now();
   function frame(now){
     if(disposed||signal.aborted)return;
     raf=requestAnimationFrame(frame);
     if(document.hidden||opts.suspended()||now-last<(lite?31:15))return;
     const dt=Math.min(.067,(now-last)*.001);last=now;idle+=dt;autoTime+=dt;
     if(mode==='home'&&!runToTalk&&idle>(phase<0?3.85:8.4))walkActor((phase+1)%3);
     let speed=0;
     if(walking){
       const step=approach(who,target,dt,1.18);
       // The rig plays one walk cycle per second at an input of 2.2.
       if(step==='walk')speed=2.2;
       else if(!step&&turn(who,heading,dt)<.08){
         walking=false;
         if(mode==='secret'){perform(room.secret[1]);effects.play(3)}
         else {perform(spots[phase][2]);effects.play(phase)}
       }
     } else {
       const angle=mode==='talk'||(phase<0&&mode!=='secret')?0:heading;
       turn(who,angle+(action==='spin'?.913*Math.sin(2.707*autoTime):0),dt)
     }
     if(cloud){
       const a=action==='float'?1.859:action==='bounce'?.34:.089;
       who.position.y=base+a*(.5-.5*Math.cos(autoTime*(action==='bounce'?5:2.4)));
       host.rideScale=action==='puff'?1.178+.166*Math.sin(autoTime*3):1;
       if(action==='roll')who.rotation.z=.171*Math.sin(autoTime*3);else who.rotation.z=0
     }
     if(propPending&&autoTime>=.273){effects.prop(action);propPending=false}
     // Close-ups use the visitor's point of view, leaving the host and hands unobstructed.
     me.visible=shadows[1].visible=mode==='home';
     const running=runToTalk;
     moving=walkDest&&approach(me,walkDest,dt,running?1.74:1.26);
     if(!moving){walkDest=null;turn(me,Math.atan2(who.position.x-me.position.x,who.position.z-me.position.z),dt);if(running)person()}
     if(mode==='talk')host.lookAt=heroEye.set(me.position.x,1.19,me.position.z);
     else host.lookAt=null;
     host.update(dt,speed);player.update(dt,moving==='walk'?(running?3.18:2.34):0);
     shadows[0].position.set(who.position.x,base+.008,who.position.z);shadows[1].position.set(me.position.x,base+.008,me.position.z);
     effects.tick(dt);camera(dt);renderer.render(scene,cam);
   }
   reset();store();host.wave?.();aim.copy(goal);camera(1);
   $('.vh-event').textContent=welcome;speak(welcome);
   renderer.render(scene,cam);raf=requestAnimationFrame(frame);
   return close
 }catch(e){close();throw e}
}
