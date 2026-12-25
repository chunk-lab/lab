import {DRIVERS,TRACKS,clamp,mix,mod,TAU,gap} from './tracks.js';
import {Mesh,rgb,kart,readKart} from './geometry.js';
import {buildTerrain} from './scenery.js';
import {nextGate,LANES,gateQuestion,nextPit} from './engine.js';
export const matrix=(x=0,y=0,z=0,a=0,s=1,roll=0,pitch=0)=>{
 const ca=Math.cos(a),sa=Math.sin(a),cr=Math.cos(roll),sr=Math.sin(roll),cp=Math.cos(pitch),sp=Math.sin(pitch);
 return [s*(ca*cr-sa*sr*sp),s*sr*cp,s*(-sa*cr-ca*sr*sp),0,
 s*(-ca*sr-sa*cr*sp),s*cr*cp,s*(sa*sr-ca*cr*sp),0,
 s*sa*cp,s*sp,s*ca*cp,0,x,y,z,1];
};
const IDENTITY=matrix();
function camera(x,y,z,yaw,tilt,lens,W,H,far){
 const s=Math.sin(yaw),c=Math.cos(yaw),p=Math.sin(tilt),q=Math.cos(tilt);
 const vx=[c,0,-s,lens*H/W],vy=[s*p,q,c*p,lens],vz=[s*q,-p,c*q,far];
 function project(pt){
  const u=pt.x-x,v=pt.z-z,w=pt.y-y,d=vz[0]*u+vz[1]*w+vz[2]*v;
  return {x:W/2+H*.5*lens*(c*u-s*v)/d,y:H/2-H*.5*lens*(vy[0]*u+q*w+vy[2]*v)/d,d,scale:lens*H*.5/d};
 }
 return {eye:[x,y,z],vx,vy,vz,project};
}
function skyQuad(info){
 const b=new Mesh(),c=info.sky;
 for(const [lo,hi,a,d] of [[-1,0,c[2],c[2]],[0,.48,c[2],c[1]],[.48,1,c[1],c[0]]]){
  let i=b.vtx(-1,lo,0,a);b.vtx(1,lo,0,a);b.vtx(1,hi,0,d);b.vtx(-1,hi,0,d);b.face(i,i+1,i+2,i+3);
 }
 return b.data();
}
export function scene(api){
 let track,decor=[],sky,back,ice;
 const {put,draw,drop}=api;
 const cars=DRIVERS.map(d=>put(kart(d[2],d[3]))),drivers=[],parts={};
 for(const [name,col] of [['s','#162538'],['ball','#c4edff'],['bomb','#514c77'],['spark','#ffb42c'],['flare','#ffffc0'],['guard','#33ecff'],['magnet','#ff4287'],['red','#ff455c']]){
  const b=new Mesh();
  if(name==='s')b.oval(0,0,0,1.27,.024,1.47,col,14,2);
  else if(['spark','flare'].includes(name))b.lathe(0,0,0,[[-1.5,0,0],[-.32,.14,.13],[0,.11,.11],[.13,0,0]],col,7,2);
  else b.oval(0,0,0,1,1,1,col,12,7);
  parts[name]=put(b.data());
 }
 const glider=new Mesh();
 for(const d of [-1,1]){
  const at=(x,y,z)=>[x*d,y,z];
  glider.quad(at(.52,.85,.65),at(2.92,1.35,-.43),at(2.4,1.14,-1.12),at(.54,.78,-.56),'#009ce3');
  for(let j=0;j<3;j++){
   const len=2.83-j*.37;
   glider.quad(at(.57,.88,.69-.4*j),at(len,1.48-j*.09,-.3-.42*j),
    at(len-.33,1.28-j*.09,-.62-.42*j),at(.56,.84,.34-.4*j),j===0?'#ffdb2a':j===1?'#c7faff':'#ffffff');
  }
 }
 parts.wing=put(glider.data());
 const token=new Mesh();token.tube(0,.035,0,.96,.065,'#fff1a9',16);token.tube(0,.081,0,.81,.026,'#ffbf06',16);
 const dot=put(token.data());
 const needles=new Mesh(),slick=new Mesh(),gantry=new Mesh();
 for(let i=-1;i<=1;i++){
  needles.lathe(i*.54,.54,0,[[1.03,.30,.30],[1.43,.31,.31],[1.53,.27,.27],[2.42,0,0]],'#ff402b',9,2);
  needles.lathe(i*.54,.54,0,[[1.56,.265,.265],[1.76,.21,.21],[2.46,0,0]],'#fff2b1',9,2);
  needles.lathe(i*.54,.54,0,[[1.44,.322,.322],[1.54,.312,.312]],'#ffcc2c',9,2);
 }
 slick.oval(0,.063,0,1.58,.05,1.74,'#29213e',17,3);
 slick.oval(.37,.11,-.18,.86,.012,.33,'#7456bf',14,3);
 slick.oval(-.6,.11,.43,.47,.013,.2,'#4392b8',10,3);
 for(let x of [-7,7]){
  gantry.box(x,3,0,.41,6.2,.48,'#173057');gantry.box(x,2.4,.1,.49,.56,.6,'#fff2a5');
 }
 gantry.box(0,6.3,0,14.8,1,.64,'#123969');
 for(let j=-7;j<=7;j++)gantry.box(j,5.83,-.29,.86,.22,.24,j%2?'#ffcb2b':'#ed4261');
 parts.needle=put(needles.data());parts.slick=put(slick.data());parts.pit=put(gantry.data());
 function course(t){
  if(t.index===track?.index)return;
  decor.forEach(q=>drop(q.gpu));[sky,back,ice].filter(Boolean).forEach(drop);
  track=t;const m=buildTerrain(track);
  decor=m.stages.map(q=>({mid:q.mid,gpu:put(q.mesh)}));sky=put(m.sky);ice=put(m.ice);back=put(skyQuad(t.info));
 }
 function install(i,data,image){drop(drivers[i]);drivers[i]=put(data,image);}
 function render(r,w,h,menu,time,lite=false){
  course(r.track);
  const me=r.cars[0],s=menu?35:me.s,x=menu?0:me.x;
  const center=track.point(s,x),road=track.point(s+5);
  const ang=center.yaw+gap(road.yaw,center.yaw,TAU)*.48;
  let cam;
  if(menu){
   const yaw=ang-.87+Math.sin(time*.48)*.117,dist=5.18+clamp((817-h)*.003,0,.32),off=.04;
   const a=yaw+Math.PI;
   cam=camera(center.x+Math.sin(yaw)*dist-Math.cos(a)*off,center.y+1.85,center.z+Math.cos(yaw)*dist+Math.sin(a)*off,a,.193,1.30*w/h*2,w,h,131);
  }else{
   const eye=track.point(s-6.69,x*.9),yaw=ang-me.dx*.0035;
   const rush=clamp((me.v-26)/18,0,1),tilt=.197+clamp((856-h)*.00069,0,.1);
   cam=camera(eye.x,Math.max(eye.y+3.76,center.y+3.23)+me.air*.56,eye.z,yaw,tilt-(center.y-eye.y)*.113,(2.43-.34*rush)*w/h,w,h,lite?110:150);
  }
  const proj=cam.project;
  api.begin(cam,rgb(track.info.sky[2]));draw(back,IDENTITY,-1);draw(sky,matrix(cam.eye[0],0,cam.eye[2]),2);
  for(const q of decor){
   const ds=gap(q.mid,s,track.L);
   if(menu?Math.abs(ds)>123:(ds< -52||ds>(lite?140:177)))continue;
   draw(q.gpu,IDENTITY);
  }
  if(!menu&&me.grip)draw(ice,IDENTITY);
  const pitS=nextPit(r,me),pitD=pitS-s;
  let pit=null;
  if(!menu&&pitD<132&&pitD>=-1){
   const pp=track.point(pitS);draw(parts.pit,matrix(pp.x,pp.y,pp.z,pp.yaw));pit=proj(track.point(pitS,0,6.35));
  }
  const tags=[],shields=[];
  for(const c of r.cars){
   const ds=gap(c.s,s,track.L);
   if(menu?c.i!==0:((ds< -2.05||ds>(lite?64:89))||c.finish&&c!==me))continue;
   if(c!==me&&c.pit)continue;
   const o=menu?center:track.point(c.s,c.x);
   let sc=menu?1:c.giant?1.48:1,yy=o.y+(menu?0:c.air)+.064;
   const ySlide=menu?0:Math.sin(r.t*20+c.i)*.012;
   const yaw=o.yaw+(menu?0:c.turn*.144+c.bank*.43+c.spin*Math.sin(r.t*17)*3.1);
   const pitch=menu?0:clamp((track.point(c.s+1).y-track.point(c.s-1).y)*.5+c.vy*.018,-.23,.23);
   const fade=c.ghost?.41:1;
   const projC=proj({x:o.x,y:yy+2.26*sc,z:o.z});
   if(!menu&&c!==me&&ds<-.8&&Math.abs(c.x-x)<2.15)continue;
   if(!menu&&ds>5&&(projC.x< -80||projC.x>w+80||projC.d<0))continue;
   draw(parts.s,matrix(o.x,o.y+.06,o.z,yaw,sc*(1-c.air*.079),0,pitch),0,.42);
   draw(cars[c.driver],matrix(o.x,yy+ySlide,o.z,yaw,sc,-c.turn*.044-c.bank*.085,pitch),0,fade);
   const offset=-.18*sc;
   const lean=menu?-.035:clamp(-c.turn*.147,-.27,.27);
   const dm=matrix(o.x+Math.sin(yaw)*offset,yy+(.688+ySlide)*sc,o.z+Math.cos(yaw)*offset,yaw+(menu?.135:0),sc*(c.driver===2?1.09:1),lean,pitch+.04);
   if(drivers[c.driver])draw(drivers[c.driver],dm,1,fade);
   if(!menu&&c.fly)draw(parts.wing,matrix(o.x,yy,o.z,yaw,sc,-c.turn*.14,pitch));
   if(!menu&&c.spike>=0)draw(parts.needle,matrix(o.x,yy,o.z,o.yaw+c.spike*Math.PI/4,1));
   if(!menu&&c!==me&&ds>2&&ds<32)tags.push({...projC,c});
   if(!menu&&(c.shield||c.fire||c.grip))shields.push([c.fire?'red':'guard',o,yy,sc,yaw]);
   if(!menu&&(c.boost||c.trail||c.burst)){
    for(let side of [-1,1]){
     let x=o.x+(Math.cos(yaw)*side*.32-1.32*Math.sin(yaw))*sc,z=o.z-(Math.sin(yaw)*side*.32+1.32*Math.cos(yaw))*sc;
     draw(parts.spark,matrix(x,yy+.33*sc,z,yaw,sc*((c.jet||c.burst?1.43:.89)+.18*Math.sin(42*time)),0,pitch));
     draw(parts.flare,matrix(x,yy+.33*sc,z-.24,yaw,sc*.54,0,pitch));
    }
   }
  }
  if(!menu)for(const b of r.items){
   const d=gap(b.s,s,track.L);if(d< -7||d>67)continue;
   const p=track.point(b.s,b.x);
   if(b.target!=null){draw(parts.ball,matrix(p.x,p.y+1,p.z,p.yaw,.62));continue;}
   draw(parts.slick,matrix(p.x,p.y,p.z,p.yaw,1,0,(track.point(b.s+1).y-track.point(b.s-1).y)*.5));
  }
  for(let [key,o,y,sc,yaw] of shields){
   if(key==='spark')continue;
   draw(parts[key],matrix(o.x,y+.88*sc,o.z,yaw,sc*1.55),0,.17);
  }
  const gates=[];
  if(!menu&&!me.pit&&nextGate(r,me)-s<114){
   const q=gateQuestion(r,me);
   for(const [lane,token] of q.options.entries()){
    const p=track.point(nextGate(r,me),LANES[lane],.04);
    draw(dot,matrix(p.x,p.y,p.z,p.yaw,1.12));
    gates.push({lane,token,...proj(p)});
   }
  }
  api.end?.();
  return {cam,tags,gates,pit,start:proj(track.point(0,0,7.29))};
 }
 return {install,render,dispose:api.dispose};
}

