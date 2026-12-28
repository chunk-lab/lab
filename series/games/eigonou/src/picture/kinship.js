// Two articulated actors share a floor. Keep imagined actions inside a
// thought bubble, distinct from what the people are doing in the room.
import {rig} from './rig.js';
import {paintPerson} from './identity.js';
import {pens} from './paper.js';

const smooth=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
const lerp=(a,b,t)=>a+(b-a)*t;
function reach(pose,id,upper,forearm,amount){
 pose.arms=pose.arms.slice(); // Isolate this reach from the shared playback frame.
 const base=pose.arms[id].p;
 // Interpolate shoulder and local angles, preserving the length of both
 // segments. The hand follows the forearm through the embrace.
 const azimuth=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
 const turn=(from,to)=>from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*amount;
 const elbow=turn(azimuth(base[0],base[1]),upper),wrist=turn(azimuth(base[1],base[2]),forearm);
 const step=([x,y],a,len)=>[x+len*Math.cos(a),y+len*Math.sin(a)];
 const p0=base[0],p1=step(p0,elbow,rig.shape.upper),p2=step(p1,wrist,rig.shape.fore);
 pose.arms[id]={p:[p0,p1,p2],rot:wrist,kind:'loose'};
}
// The gesture is local to the skeleton. Distance and scale belong to the
// viewport, so a new participant does not require another animation.
export function pairPose(mode,p){
   const imagine=mode==='wish',taller=mode==='tall',close=imagine?0:p;
   const hug=smooth((close-.13)*1.7);
   const apart=(1-hug)*94;
   const left=rig.pose(close>0&&close<.7?'walk':'idle',p*1.27%1);
   const right=rig.pose('idle',p);
   if(imagine){
     left.head=.17;left.gaze=.8;right.head=-.18;
     reach(left,1,1.43,-.93,.85);
     reach(right,0,.45,-.6,.61);
   }else{
     const fold=smooth(close*2.4);
     left.head=.16+.2*hug;right.head=-.19+.26*hug;
     left.gaze=.6;right.gaze=-.4;
     left.mood=right.mood=hug>.75?'relaxed':null;
     reach(left,0,.25,.8,fold);
     reach(right,0,.26,-.18,fold);
     reach(left,1,lerp(.93,taller?1.03:.55,hug),lerp(.09,taller?.38:-.46,hug),fold);
     reach(right,1,.48,lerp(-.2,taller?-.32:-.35,hug),fold);
   }
   return {left,right,hug,apart,pulse:18*Math.sin(Math.PI*hug),size:.82+.14*Math.sin(2*Math.PI*close)};
}
export function pointerPose(p){
 const lift=smooth(p*3.8),turn=Math.sin(p*6.28);
 const body=rig.pose('idle',p);
 body.gaze=.62;body.head=-.065+.085*turn;
 reach(body,1,.6,-.58+.18*turn,.72+.28*lift);
 body.arms[1].kind="grip";
 return {body,turn};
}
export function embrace(g,s,{w,top,area,floor,phase:p,visible,atTime,mark,pill,placeInTime}){
 const given=s.word==='give'&&/\bhug\b/i.test(s.obj)&&s.receivers.length===1;
 if(!given&&s.word!=='hug')return false;
 if(s.passive||s.neg||s.cast.length!==1||s.obj==='?'||!visible('verb')||!visible('subj')||!visible('obj')||(given&&!visible('iobj')))return false;
 const peer=given?s.receivers[0]:s.wardrobe?.partner;
 if(!peer)return false;
 const lead=s.cast[0],second=given?'iobj':'obj',pa=s.wardrobe.subj[0],pb=s.wardrobe[second][0];
 const imagine=['feellike','want','wouldlike','thinkingof','planto','hope'].includes(s.modal)&&visible('aux');
 const {oval:o,path:f}=pens(g);
 const cx=w*atTime(.447,.5,.553),wide=area>w*.46;
 const a=pa?.size||((pb?.adult||pb?.elder)?.76:1),b=pb?.size||((pa?.adult||pa?.elder)?.76:1);
 const scale=Math.min(w/395,area/(imagine&&wide?634:362));
 const center=top+area*.5,ground=imagine&&wide?center-10*scale:center+151*scale;
 const mainX=cx-(wide?87*scale:w*.18);
 const shade='#6c49332f';
 function draw(name,spec,pose,x,y,scale,facing,layer){
   g.save();g.translate(x,y);g.scale(facing*scale,scale);
   paintPerson(g,name,pose,layer,spec);
   g.restore();
 }
 function pair(x,y,k,close,dream){
   const mode=!dream&&imagine?'wish':a>b+.12?'tall':'level';
   const {left,right,hug,apart,pulse,size}=rig.sample
     ?rig.sample(mode,p):pairPose(mode,p);
   const distance=((Math.abs(a-b)>.12?70:87)+apart)*k;
   const ax=x-distance*.5,bx=x+distance*.5;
   o(ax,y+1,49*k*a,7*k,shade);o(bx,y+1,48*k*b,7*k,shade);
   draw(lead,pa,left,ax,y,a*k,1,'back');
   const hands=y-(pb?.baby?60*k*hug:0);
   draw(peer,pb,right,bx,hands,b*k,-1,'back');
   draw(peer,pb,right,bx,hands,b*k,-1,'front');
   draw(lead,pa,left,ax,y,a*k,1,'front');
   if(!dream||!wide){
     mark('subj',ax,y-212*k*a,54*k*a,74*k*a);
     mark(second,bx,hands-194*k*b,54*k*b,76*k*b);
   }
   if(hug>.35){
     g.save();g.translate(x+59*k,y-k*(Math.max(a,b)*273+pulse));
     const u=size*k;g.scale(u,u);
     f('#e34b53','M0 17C-48 -13 -12 -35 0 -16C12 -35 48 -13 0 17');g.restore();
   }
   return [ax,bx];
 }
 if(imagine){
   if(wide){
     const cy=center-149*scale,R=scale;
     const [lx]=pair(cx,center+296*R,.82*R,0,false);
     const trailX=lx-15*R,trailY=center+(296-256*a)*R;
     o(trailX,trailY,5*R,5*R,'#96c2dc');
     o(trailX+15*R,lerp(trailY,center-6*R,.52),10*R,10*R,'#96c2dc');
     g.save();g.translate(cx,cy);g.scale(R,R);
     const cloud='M-114 89C-170 89 -192 27 -158 -14C-186 -97 -113 -141 -68 -130C-26 -187 67 -169 90 -134C158 -135 188 -94 164 -33C194 32 153 88 110 87C71 145 -65 153 -114 89Z';
     const q=new Path2D(cloud);g.fillStyle='#e8f6fb';g.strokeStyle='#91bfd8';g.lineWidth=4;g.fill(q);g.stroke(q);g.restore();
     pair(cx,cy+104*R,.86*R,p,true);
     mark('aux',cx-102*R,cy,42*R,60*R);
   }else{
     o(cx,center,Math.min(scale*190,w*.38),scale*171,'#d8eefa');
     for(let j=0;j<2;j++)o(mainX-115*scale+j*16*scale,center+60*scale-j*20*scale,scale*(6+j*5),scale*(6+j*5),'#739fc2');
     pair(cx,ground,scale,p,true);
   }
 }else pair(cx,ground,scale,p,false);
 placeInTime(mainX);mark('verb',cx,ground-scale*139,43*scale,42*scale);
 if(given)mark('obj',cx,ground-scale*112,39*scale,21*scale);
 if(s.place&&visible('place'))mark('place',w*.81,center,32,34);
 pill(s.subj,w*.24,floor+8,'#265898',w*.46,true);
 pill(given?s.iobj:s.obj,w*.75,floor+8,'#11675c',w*.44,true);
 return true;
}

// Point to a specific subject in a lesson or a consultation. The end of
// the pointer follows the wrist, so it cannot float when the actor moves.
export function lesson(g,s,{w,top,area,floor,tall,phase:p,visible,atTime,mark,pill,placeInTime,icon,art}){
 if(!tall||s.passive||s.neg||s.state||s.layout||s.cast.length!==1||s.iobj||!s.obj||s.actors[1]?.p||s.place||s.art?.subj)return false;
 const outfit=s.wardrobe?.subj[0],job=outfit?.job;
 const clinic=job==='doctor'||job==='nurse';
 if(!(clinic||job==='teacher'||job==='guide')||!['explain','show','teach','demonstrate','describe'].includes(s.word))return false;
 if(!visible('verb')||!visible('subj')||!visible('obj'))return false;
 const image=s.art?.obj||art(s.obj,s.actors[1]);if(!image)return false;
 const {line:l,rect:r,oval:o}=pens(g);
 const k=Math.min(w/445,area/365),m=top+area*.5,y=m+147*k;
 const center=w*.716,x=w*atTime(.19,.23,.28),u=center-102*k,base=m-128*k;
 const stroke=clinic?'#788fa0':'#ad6539';

 g.save();
 for(let i of [-1,1]){
   const a=center+i*85*k;
   l(stroke,9*k,a,base+183*k,a,y-3*k);
   l(stroke,8*k,a-14*k,y-3*k,a+14*k,y-3*k);
 }
 r(u,base,204*k,222*k,stroke,7*k);
 r(u+6*k,base+6*k,192*k,209*k,clinic?'#f5faff':'#306361',4*k);
 r(u-4*k,base+209*k,212*k,11*k,clinic?'#a8bbca':'#d9924f',3*k);
 r(u+145*k,base+202*k,25*k,7*k,clinic?'#276695':'#ffcf71',3*k);
 r(u+113*k,base+202*k,25*k,7*k,clinic?'#b12e49':'#fff9ec',3*k);
 o(center,base+105*k,85*k,85*k,'#fffdf0');
 icon(image,center,base+105*k,133*k);
 const {body,turn}=rig.sample?rig.sample('pointer',p):pointerPose(p);
 const [ax,by]=body.arms[1].p[2];
 const a=ax+10,b=by-4;
 g.translate(x,y);g.scale(k,k);
 o(0,0,60,7,'#7148322a');
 paintPerson(g,s.cast[0],body,'back',outfit);
 const angle=Math.atan2((base+112*k-y)/k-b+26*turn,(center-x)/k-a-63);
 const dx=a+126*Math.cos(angle),dy=b+126*Math.sin(angle);
 l('#513528',4,a-11,b,dx,dy);o(dx,dy,6,6,'#e64e3f');
 paintPerson(g,s.cast[0],body,'front',outfit);
 g.restore();
 placeInTime(x);
 mark('subj',x,y-183*k,56*k,109*k);
 mark('verb',x+(a+27)*k,y+(b-20)*k,44*k,35*k);
 mark('obj',center,base+106*k,88*k,95*k);
 pill(s.subj,x,floor+8,'#265898',w*.35,true);
 pill(s.obj,center,floor+8,'#11675c',w*.51,true);
 return true;
}
