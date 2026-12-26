import { restOn, floorRest, standPoint, followGuest, linkHands } from '../../src/game/roomLife.js';
import { createInput } from '../../src/game/input.js';
import { resolveWalk, stepRoom, followRoom } from '../../src/game/roomWalk.js';
// Loaded only after accepting an invitation. Reuse the town WebGL context and the
// two already-rigged actors. Do not keep a room scene, shader, or clock on return.
const css=`
.tw-root.in-residence > :not(.tw-canvas):not(.tw-visit):not(.tw-panel):not(.tw-toast){visibility:hidden!important}
.tw-root.in-residence:has(> .tw-panel) > .tw-visit{visibility:hidden;pointer-events:none}
.in-residence .tc{top:var(--ry,0px);height:var(--rh,100%);container-type:size}
.in-residence .tc-top{top:max(9px,env(safe-area-inset-top));gap:3px}
.in-residence .tc-top .tw-btn{padding:7px 7px;font-size:clamp(11px,3.3vw,14px)}
.in-residence .tc-row{top:auto;bottom:max(10px,env(safe-area-inset-bottom));height:44px}
.in-residence .tc-tools[hidden],.in-residence .tc-row[hidden],.in-residence .tc-pic{display:none}
.in-residence .tc-win{bottom:calc(60px + max(10px,env(safe-area-inset-bottom)));min-height:0;padding:19px 12px 29px}
.in-residence .tc-text{min-height:0;max-height:clamp(40px,21cqh,172px);line-height:1.42}
.in-residence .tc-tools{top:50px;z-index:2}
@container(max-height:480px){.in-residence .tc-text{font-size:15px;max-height:15cqh}}
.tw-visit{--ink:#302941;--f:#fffdf7;--sea:#135d56;--shadow:0 4px 16px #2713361c,0 2px 0 #40244915;
font:600 14px/1.5 'Hiragino Maru Gothic ProN','Noto Sans JP',sans-serif;isolation:isolate;box-sizing:border-box;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;container-type:size}
.tw-visit *{box-sizing:border-box}
.tw-visit button{background:var(--f);border:0;border-radius:21px;color:var(--ink);box-shadow:var(--shadow);font:inherit;font-weight:700;min-height:44px;min-width:44px;padding:8px 14px;cursor:pointer;touch-action:manipulation;white-space:nowrap}
.tw-visit button:active{filter:brightness(.88)}
.tw-visit button:focus-visible{outline:3px solid #028f83}
.tw-visit .vh-focus{position:absolute;inset:0;touch-action:none;background:linear-gradient(180deg,#3919461a,transparent 19%,transparent 68%,#39194612)}
.tw-visit .vh-top,.tw-visit .vh-row{display:flex;align-items:center;gap:7px}
.tw-visit .vh-top{position:absolute;top:max(12px,env(safe-area-inset-top));left:12px;right:12px;align-items:flex-start;justify-content:space-between}
.tw-visit .vh-title{color:var(--ink);border-radius:19px;background:#fffdf7f5;box-shadow:var(--shadow);padding:10px 15px 11px;line-height:1.35;max-width:calc(100% - 96px)}
.tw-visit .vh-title b{font-size:clamp(14px,4.5cqw,19px);display:block;letter-spacing:.02em}
.tw-visit .vh-title small{font-size:12px;font-weight:bold;color:var(--sea)}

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
.tw-visit .vh-gap{margin-top:9px}
.tw-visit .vh-title{max-width:calc(100% - 102px)}
.tw-visit.walking .vh-tray{padding:7px;background:#fffdf7e8;border-radius:17px}
.tw-visit.walking .vh-row{gap:5px}
.tw-visit.walking .vh-gap{margin-top:5px}
.tw-visit.walking .vh-event{font-size:12px}
.tw-visit.walking .vh-pin{pointer-events:none}
.tw-visit.walking .vh-pin i{height:25px;width:25px;font-size:12px}
.tw-visit .vh-tray .topics{display:grid;grid-template-columns:1fr 1fr}
.tw-visit .topics button{font-size:13px}
.tw-visit .vh-row .special{font-size:13px}
.tw-visit.walking .vh-top{pointer-events:none}
.tw-visit.walking .vh-top button{pointer-events:auto}
.tw-visit .vh-life{position:absolute;top:calc(82px + env(safe-area-inset-top));right:12px;gap:6px;display:flex}
.tw-visit .vh-life button{font-size:13px;padding:5px 12px}
.tw-visit:not(.walking) .vh-life{display:none}
.tw-visit [hidden]{display:none!important}
@container (min-aspect-ratio: 13/10){.tw-visit .vh-base{right:max(11px,env(safe-area-inset-right));left:auto;transform:none;width:31%;min-width:196px}.tw-visit .vh-top{left:max(10px,env(safe-area-inset-left));right:max(11px,env(safe-area-inset-right))}.tw-visit .vh-row button{font-size:12px}.tw-visit .vh-title b{font-size:15px}.tw-visit .vh-row{gap:4px}}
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
 const back=new T.Group();scene.add(back);
 const parts=[],walls=[],props=[],period=hour<5||hour>=19?2:hour>=16?1:0;
 for(const {batch,origin,tracks,held,putDown,hidden,wall} of room.groups){
   const group=new T.Group();parts.push(group);
   if(held){
     actor.add(group);group.visible=false;
     cleanup.push(()=>group.removeFromParent());
   }else if(wall===2||origin?.[2]<-2.49)back.add(group);
   else scene.add(group);
   if(held||putDown)props.push({group,held,putDown});
   if(hidden)group.visible=false;
   if(wall&&wall!==2)walls.push({wall,group});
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
   cutaway(angle){
     back.visible=Math.cos(angle)>-.05;
     for(const {wall,group} of walls)group.visible=wall*Math.sin(angle)<.05;
   },
   occupy(id){
     room.groups.forEach((data,i)=>{if(data.seatProp)parts[i].visible=data.seatProp!==id});
   },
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
 const state={};for(const k of ['pose','seatH','lieKind','holdArm','lookAt','holdTo','dancing','rideScale','snapScale','_sp'])state[k]=ch[k];
 scene.add(obj);obj.visible=true;obj.position.fromArray(at);obj.rotation.set(0,angle,0);
 ch.pose=ch.seatH=ch.lieKind=ch.lookAt=ch.holdTo=null;ch.dancing=false;ch._sp=0;ch.stopMotion?.();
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
   cleanup.push(borrow(host,scene,[-.77,base,-.391],.267));
   cleanup.push(borrow(player,scene,[.08,base,1.42],-2.67));
   cleanup.push(host.visitClips?.(room.clips));
   const shadowGeo=new T.CylinderGeometry(.5,.5,1,27);
   const shadowMat=new T.MeshBasicMaterial({transparent:true,opacity:.2,color:0x46213d,depthWrite:false});
   owned.add(shadowGeo);owned.add(shadowMat);
   const shadows=[host,player].map((_,i)=>{const m=new T.Mesh(shadowGeo,shadowMat);m.scale.set(i===0&&cloud?1.36:.844,.004,.573);scene.add(m);return m});
   layer.removeAttribute('style');layer.style.cssText='position:absolute;inset:0;z-index:1500;touch-action:none';
   layer.innerHTML='<style>'+css+'</style><div class="vh-focus"></div>'+
    '<div class="vh-top"><div class="vh-title"><small></small><b></b></div><button data-do="exit">街に戻る</button></div>'+
    '<div class="vh-life"><button data-do="rest" hidden></button><button data-do="floor">ゴロゴロ</button>'+
    (cloud?'':'<button data-do="hand">手をつなぐ</button>')+'</div>'+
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
   let propPending=false,idle=0,heading=0,phase=-1,walking=false,action='',walkDest=null,autoTime=0,moving=false;
   let chat=null,walkInput=null;
   let yaw=0,tilt=.39,range=9,pace=0;
   const bounds={cols:6.48,rows:5.4};
   const blocks=(room.groups[0].blockers||[]).map(b=>({
     x0:b.x0+3.24,x1:b.x1+3.24,z0:b.z0+2.7,z1:b.z1+2.7
   }));
   const walkTo=(x,z)=>resolveWalk(x,z,bounds,blocks);
   function leaveWalk(){
     if(!walkInput)return;
     walkInput.dispose();walkInput=null;
     layer.classList.remove('walking');
     me.visible=shadows[1].visible=true;cam.fov=37;pace=0;
   }
   cleanup.push(leaveWalk);
   function enterWalk(){
     if(walkInput)return;
     walkDest=null;
     layer.classList.add('walking');
     walkInput=createInput(stage,{onAction:()=>{}});
     cam.clearViewOffset();cam.fov=55;layout();
   }
   const floorPoint=(x,z)=>{
     const [u,v]=walkTo(x+3.24,z+2.7);
     return [u-3.24,v-2.7];
   };
   const handPoint=new T.Vector3(),restButton=$('[data-do=rest]'),handButton=$('[data-do=hand]'),floorButton=$('[data-do=floor]');
   let pose=null,partner=null,linked=false,holding=false,blend=0,near=null;
   function actions(){
     const p=me.position;
     let best=.8;
     near=null;
     if(!pose)for(const f of room.furniture||[]){
       if(!f.sit&&!f.lie)continue;
       const dx=p.x-f.x,dz=p.z-f.z,c=Math.cos(f.yaw),s=Math.sin(f.yaw);
       const d=Math.hypot(Math.max(0,Math.abs(dx*c-dz*s)-f.w/2),Math.max(0,Math.abs(dx*s+dz*c)-f.d/2));
       if(d<best){best=d;near=f}
     }
     const label=pose?'立つ':near?.lie?'寝る':near?'座る':'';
     if(restButton.textContent!==label){restButton.textContent=label;restButton.hidden=!label}
     if(floorButton.hidden!==!!pose)floorButton.hidden=!!pose;
     if(handButton){
       if(handButton.hidden!==!!pose)handButton.hidden=!!pose;
       const label=linked?'手を離す':'手をつなぐ';
       if(handButton.textContent!==label)handButton.textContent=label;
     }
   }
   function unlink(){
     linked=holding=false;blend=0;host.holdTo=player.holdTo=null;
     idle=0;
   }
   function stand(){
     if(pose){
       const [x,z]=standPoint(pose,floorPoint);
       me.position.set(x,base,z);
       player.pose=player.lieKind=player.seatH=null;
       if(partner){
         host.pose=host.lieKind=host.seatH=null;
         const [u,v]=floorPoint(x+Math.cos(pose.yaw)*.62,z-Math.sin(pose.yaw)*.62);
         who.position.set(u,base,v);
       }
       pose=partner=null;effects.occupy(null);unlink();actions();
     }
     return [me.position.x,me.position.z];
   }
   function rest(f){
     const p=me.position;
     let x=p.x,z=p.z,ry=me.rotation.y,y,pair=!cloud;
     const gap=f ? .6 : .88;
     if(f)[x,z,ry,y,pose,pair]=restOn(f,f,f.x,f.z,f.yaw,f.lift,x,z,player,pair);
     else [x,z,y,pose]=floorRest(floorPoint,x,z,ry,player,pair,gap);
     unlink();pace=0;release();walking=false;phase=-1;
     if(pair){
       partner={x:x+gap*Math.cos(ry),z:z-gap*Math.sin(ry),ry,y,pose:player.pose,kind:player.lieKind,seatH:player.seatH};
       host.pose=partner.pose;host.seatH=partner.seatH;host.lieKind=partner.kind;
       who.position.set(partner.x,base+y,partner.z);who.rotation.y=ry;
     }
     p.set(x,base+y,z);me.rotation.y=ry;
     if(player.pose==='lie'){yaw=ry;tilt=.95;range=3}
     effects.occupy(f?.id);actions();
   }
   function walkFrame(dt){
     const p=me.position,h=who.position;
     let x=p.x,z=p.z,ry=me.rotation.y;
     [x,z,ry,pace,yaw,tilt,range]=stepRoom(dt,walkInput.read(),floorPoint,x,z,ry,pace,yaw,tilt,range,pose,stand);
     p.set(x,pose?p.y:base,z);me.rotation.y=ry;
     me.visible=shadows[1].visible=range>1.9;
     let speed=0;
     if(linked||partner){
       [h.x,h.z,who.rotation.y,holding,blend,speed]=followGuest(dt,floorPoint,x,z,ry,h.x,h.z,who.rotation.y,holding,blend,partner);
       linkHands(handPoint,player,host,x,z,h.x,h.z,pose,partner,holding,base);
     }
     player.update(dt,pace);
     aim.set(x,1.1,z);
     if(pose){
       const lie=player.pose==='lie',k=lie?.1:.7;
       aim.set((partner?(x+h.x)/2:x)+Math.sin(yaw)*k,lie?p.y:.6+p.y*.5,(partner?(z+h.z)/2:z)+Math.cos(yaw)*k);
     }
     followRoom(cam,aim,x,z,yaw,tilt,range);
     effects.cutaway(yaw);cam.updateMatrixWorld();projectPins();actions();
     return speed<.08?0:speed;
   }
   let seen=memory.seen||0,visits=memory.visits||0,talkCount=0;
   const welcome=(weather==='rain'&&cloud)?'雨だ！　ほら、壁までぷくぷく。ちょっと狭くなったね〜！':visits?room.again:room.hello;
   const at=new T.Vector3(),heroEye=new T.Vector3(),target=new T.Vector3();
   const store=()=>save({...memory,visits:visits+1,seen});
   const row=(buttons,gap=false)=>'<div class="vh-row'+(gap?' vh-gap':'')+'">'+buttons.join('')+'</div>';
   const btn=(cmd,name,classes='')=>'<button class="'+classes+'" data-do="'+cmd+'">'+name+'</button>';
   function reset(){
     walkDest=null;
     if(mode==='talk'||mode==='secret'){if(!partner)release();phase=-1;walking=false}
     stop();mode='home';selected=-1;goalRatio=1;
     for(const [i,p] of pins.entries()){p.el.classList.toggle('seen',!!(seen&(1<<i)));p.el.hidden=false}
     bottom.innerHTML='<div class="vh-tray">'+
       '<div class="vh-row"><span class="vh-event"></span><small>'+[0,1,2].filter(i=>seen&1<<i).length+' / 3</small></div>'+
       row(spots.map((s,i)=>btn('s'+i,(i+1)+' '+s[0],seen&(1<<i)?'seen':'')),true)+
       row([btn('talk','話す','main'),btn('free','フリートーク','main'),...(seen===7?[btn('secret',room.secret[0],'special')]:[])],true)+'</div>';
     updateCaption();idle=0;enterWalk();actions();layout();
   }
   function updateCaption(){
     const c=$('.vh-event');if(c)c.textContent=phase<0?'気になる小物をタップ':spots[phase][3];
   }
   function line(text,buttons,title=room.name){
     for(const p of pins)p.el.hidden=true;
     bottom.innerHTML='<div class="vh-tray"><div class="vh-name"></div><div class="vh-desc"></div>'+row(buttons)+'</div>';
     if(buttons.length===4)bottom.querySelector('.vh-row').classList.add('topics');
     $('.vh-name').textContent=title;$('.vh-desc').textContent=text;
     stop();speak(text);layout();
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
   function pauseWalk(){
     if(!walkInput)return;
     walkTap=null;leaveWalk();
     aim.copy(me.position);aim.y=1.1;angle=Math.atan2(Math.sin(yaw),Math.cos(yaw));pitch=tilt;
   }
   const person=()=>{
     pauseWalk();
     mode='talk';walking=false;walkDest=null;unlink();if(!partner)release();host.lookAt=null;
     if(pose){
       const p=me.position;
       if(!partner){
         const [x,z]=floorPoint(p.x+(p.x>0?-1:1)*1.15,p.z+.56);
         target.set(x,base,z);heading=Math.atan2(p.x-x,p.z-z);walking=true;
       }
       const h=partner?who.position:target;
       look=pose.yaw;vertical=player.pose==='lie'?.84:.21;
       goal.set((p.x+h.x)/2,p.y+(player.pose==='lie'?.19:.67),(p.z+h.z)/2-(player.pose==='lie'?.53:0));
     }else{
       const h=who.position,side=h.x>0?-1:1;
       look=side*.22;vertical=.19;
       const [x,z]=floorPoint(h.x+side*(cloud?1.48:1.24),h.z+.49);
       walkDest=new T.Vector3(x,base,z);
       goal.set((h.x+x)/2,.91,(h.z+z)/2);
     }
     const q=room.chat;
     line(talkCount++?room.again:welcome,[btn('q0',q[0]),btn('q2',q[2]),btn('free','フリートーク','main'),btn('back','戻る')]);
   };
   // Step aside only if the visitor is in front of the host or the discovery.
   // Compare on the camera's horizontal axis once per selection, never per frame.
   function makeSpace(x,z){
     const cs=Math.cos(look),sn=Math.sin(look),p=me.position;
     function blocks(u,v){
       const dx=p.x-u,dz=p.z-v;
       return dx*sn+dz*cs>-.1 && Math.abs(dx*cs-dz*sn)<.84;
     }
     if(!blocks(target.x,target.z)&&!blocks(x,z))return;
     const side=target.x>0?-1:1;
     const front=Math.max(.4,Math.min(1.9,target.z+.65));
     const spot=target.x+(side*1.14+(front-target.z)*sn)/cs;
     walkDest=new T.Vector3(Math.max(-1.45,Math.min(1.45,spot)),base,front);
   }
   function inspect(i){
     stand();unlink();pauseWalk();
     selected=i;mode='item';idle=0;walkDest=null;
     const [label,pos,cue,,reply,q]=spots[i];
     walkActor(i);seen|=1<<i;store();sound('open');
     goal.set((pos[0]+target.x)*.5,Math.max(.886,pos[1]*.766),.5*(pos[2]+target.z));goalRatio=wide?1.526:1.755;
     look=room.stops[i][3]??-Math.sign(pos[0])*.269;vertical=.347;
     makeSpace(pos[0],pos[2]);
     line(reply,[btn('ask',q,'main'),btn('back','戻る')],label+'  ・  '+room.name)
   }
   function special(){
     if(seen!==7)return;
     stand();unlink();pauseWalk();
     mode='secret';walking=true;walkDest=null;release();
     const [x,z,yaw,cx,cy,cz,zoom,orbit]=room.finale;
     target.set(x,base,z);heading=yaw;
     goal.set(cx,cy,cz);goalRatio=wide?zoom*.82:zoom;look=orbit;vertical=.316;
     makeSpace(cx,cz);sound('wave');
     line(room.secret[2],[btn('replay','もう一度見る','special'),btn('talk','話す'),btn('back','戻る','main')],room.secret[0]+'  ・  '+room.name)
   }
   function click(cmd){
     if(cmd==='exit')return exit();
     if(cmd==='back')return reset();
     if(cmd==='floor'&&!pose)return rest(null);
     if(cmd==='rest')return pose?stand():near&&rest(near);
     if(cmd==='hand'){
       if(linked)unlink();
       else {release();walking=false;phase=-1;linked=true}
       actions();return;
     }
     if(cmd==='free'){
       const first=$('.vh-desc')?.textContent||welcome;
       if(mode!=='talk')person();
       stop();
       opts.chat(first,'いま自分の家「'+room.title+'」に相手を招いて二人で話している。部屋には'+spots.map(s=>s[0]).join('、')+'がある。'+(pose?(partner?'二人で':'相手は')+(pose.floor?'床でゴロゴロしている。':pose.p.lie?'横になっている。':'座っている。') :''));
       return;
     }
     if(cmd==='replay'&&mode==='secret'){
       if(!walking)effects.play(3);
       stop();speak(room.secret[2]);return;
     }
     if(cmd==='secret')return special();
     if(cmd==='talk')return person();
     if(/^s[0-2]$/.test(cmd))return inspect(+cmd[1]);
     if(cmd==='ask'&&selected>=0){line(spots[selected][6],[btn('back','戻る','main'),btn('talk','話す')]);return}
     if(cmd==='q0'||cmd==='q2'){line(room.chat[+cmd[1]+1],[btn('talk','もっと話す'),btn('back','戻る','main')]);return}
   }
   layer.addEventListener('click',ev=>{ev.stopPropagation();const b=ev.target.closest('[data-do]');if(b)click(b.dataset.do)},{signal});
   function layout(){

     W=layer.clientWidth||1;H=layer.clientHeight||1;wide=W/H>=1.3;
     if(walkInput){cam.fov=Math.max(55,Math.atan(.329*H/W)*360/Math.PI);cam.aspect=W/H;cam.updateProjectionMatrix();return}
     let cx=wide?.332:.5,cy=.5-Math.min(57/H,.091);
     distance=Math.max(wide?12.36:11.4,(wide?16.45:11.213)*H/W);
     if(mode==='talk'){
       const bounds=layer.getBoundingClientRect();
       let top=0,end=H;
       if(chat){
         const vv=window.visualViewport;
         const y=Math.max(0,(vv?.offsetTop||0)-bounds.top);
         const h=Math.min(H-y,(vv?.height||innerHeight)+(vv?.offsetTop||0)-bounds.top-y);
         chat.style.setProperty('--ry',y+'px');chat.style.setProperty('--rh',h+'px');
         cx=.5;top=chat.querySelector('.tc-top').getBoundingClientRect().bottom-bounds.top+6;
         end=chat.querySelector('.tc-win').getBoundingClientRect().top-bounds.top-24;
       }else{
         top=$('.vh-title').getBoundingClientRect().bottom-bounds.top;
         if(!wide)end=bottom.getBoundingClientRect().top-bounds.top-6;
       }
       const free=Math.max(80,end-top),width=wide&&!chat?W*.62:W;
       cy=(top+free*.5)/H;
       goalRatio=Math.min(2.65,distance*.67/H*Math.min(free/2.57,width/3.32));
       if(chat)ratio=goalRatio;
     }
     cam.setViewOffset(W,H,W*(.5-cx),H*(.5-cy),W,H);
   }
   observer=new ResizeObserver(layout);observer.observe(layer);layout();
   const panels=new MutationObserver(()=>{
     const next=layer.parentElement?.querySelector('.tw-panel .tc');
     if(next===chat||disposed)return;
     if(chat)observer.unobserve(chat.querySelector('.tc-win'));
     chat=next;
     if(chat)observer.observe(chat.querySelector('.tc-win'));
     layout();
   });
   panels.observe(layer.parentElement,{childList:true});cleanup.push(()=>panels.disconnect());
   for(const e of ['resize','scroll'])window.visualViewport?.addEventListener(e,layout,{signal});
   function camera(dt){
     const f=Math.min(1,dt*6);angle+=(look-angle)*f;pitch+=(vertical-pitch)*f;ratio+=(goalRatio-ratio)*f;
     if(mode==='talk'){
       // Keep both speakers framed during the approach, including a single chair.
       goal.x=(me.position.x+who.position.x)/2;
       goal.z=(me.position.z+who.position.z)/2-(player.pose==='lie'?.53:0);
       const span=Math.hypot(me.position.x-who.position.x,me.position.z-who.position.z);
       ratio=Math.min(ratio,distance*.64*W/H*(wide&&!chat?.62:1)/(span+1.26));
       if(chat){angle=look;pitch=vertical;aim.copy(goal)}
     }
     aim.lerp(goal,f);effects.cutaway(angle);
     cameraDir.set(Math.sin(angle)*Math.cos(pitch),Math.sin(pitch),Math.cos(angle)*Math.cos(pitch));
     cam.position.copy(aim).addScaledVector(cameraDir,distance/ratio);cam.lookAt(aim);
     cam.updateMatrixWorld();

   }
   function projectPins(){
     for(const pin of pins){
       at.copy(pin.point).project(cam);
       const x=(at.x*.5+.5)*W,y=(.5-at.y*.5)*H-22;
       const off=at.z < -1||at.z>1||x<12||x>W-12||y<12||y>H-12;
       if(pin.el.hidden!==off)pin.el.hidden=off;
       if(off)continue;
       if(x!==pin.x){pin.x=x;pin.el.style.left=x+'px'}
       if(y!==pin.y){pin.y=y;pin.el.style.top=y+'px'}
     }
   }
   let walkTap=null;
   stage.addEventListener('pointerdown',e=>{
     walkTap=walkInput&&e.isPrimary?{id:e.pointerId,x:e.clientX,y:e.clientY}:null;
   },{signal});
   stage.addEventListener('pointermove',e=>{
     if(walkTap&&Math.hypot(e.clientX-walkTap.x,e.clientY-walkTap.y)>7)walkTap=null;
   },{signal});
   const end=e=>{
     if(walkTap?.id===e.pointerId){
       walkTap=null;
       if(walkInput&&e.type==='pointerup'){
         const b=layer.getBoundingClientRect();
         const i=pins.findIndex(p=>!p.el.hidden&&Math.hypot(e.clientX-b.left-p.x,e.clientY-b.top-p.y)<22);
         if(i>=0)click('s'+i);
       }
       return;
     }
   };
   for(const type of ['pointerup','pointercancel'])stage.addEventListener(type,end,{signal});
   for(const type of ['pointerdown','pointermove','pointerup','touchstart','touchmove','touchend'])layer.addEventListener(type,e=>e.stopPropagation(),{signal});
   let last=performance.now();
   function frame(now){
     if(disposed||signal.aborted)return;
     raf=requestAnimationFrame(frame);
     if(document.hidden||opts.suspended()||now-last<(lite?31:15))return;
     const dt=Math.min(.067,(now-last)*.001);last=now;idle+=dt;autoTime+=dt;
     if(mode==='home'&&!pose&&!linked&&idle>(phase<0?3.85:8.4))walkActor((phase+1)%3);
     let speed=0;
     if(!linked&&!partner&&walking){
       const step=approach(who,target,dt,1.18);
       // The rig plays one walk cycle per second at an input of 2.2.
       if(step==='walk')speed=2.2;
       else if(!step&&turn(who,heading,dt)<.08){
         walking=false;
         if(mode==='secret'){perform(room.secret[1]);effects.play(3)}
         else if(mode!=='talk'){perform(spots[phase][2]);effects.play(phase)}
       }
     } else if(!linked&&!partner){
       const angle=mode==='talk'?Math.atan2(me.position.x-who.position.x,me.position.z-who.position.z)*.72:
         phase<0&&mode!=='secret'?0:heading;
       turn(who,angle+(action==='spin'?.913*Math.sin(2.707*autoTime):0),dt)
     }
     if(cloud){
       const a=action==='float'?1.859:action==='bounce'?.34:.089;
       who.position.y=base+a*(.5-.5*Math.cos(autoTime*(action==='bounce'?5:2.4)));
       host.rideScale=action==='puff'?1.178+.166*Math.sin(autoTime*3):1;
       if(action==='roll')who.rotation.z=.171*Math.sin(autoTime*3);else who.rotation.z=0
     }
     if(propPending&&autoTime>=.273){effects.prop(action);propPending=false}
     if(walkInput)speed=walkFrame(dt);
     else{
       moving=walkDest&&approach(me,walkDest,dt,1.26);
       if(!moving&&!pose){walkDest=null;turn(me,Math.atan2(who.position.x-me.position.x,who.position.z-me.position.z),dt);}
       player.update(dt,moving==='walk'?2.34:0);
       camera(dt);
     }
     if(mode==='talk'&&!partner)host.lookAt=heroEye.set(me.position.x,1.19,me.position.z);
     else host.lookAt=null;
     host.update(dt,speed);
     shadows[0].position.set(who.position.x,base+.008,who.position.z);shadows[1].position.set(me.position.x,base+.008,me.position.z);
     effects.tick(dt);renderer.render(scene,cam);
   }
   reset();store();host.wave?.();walkFrame(0);
   $('.vh-event').textContent=welcome;speak(welcome);
   renderer.render(scene,cam);raf=requestAnimationFrame(frame);
   return close
 }catch(e){close();throw e}
}
