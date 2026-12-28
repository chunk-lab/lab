// Sample the original rig on the build machine. No per-sentence tracks.
// Keep endpoints at full precision.
import {rig} from '../games/eigonou/src/picture/rig.js';
import {pairPose,pointerPose} from '../games/eigonou/src/picture/kinship.js';
import {clock} from '../games/eigonou/src/picture/jump.js';
import {jumpKey} from '../games/eigonou/src/picture/motionCatalog.js';

export function poseData(){
 const tracks={flight:{},stops:{},actions:actionData()};
 // Pending, future and progressive scenes stop between regular frames.
 for(const item of Object.keys(rig.sizes)){
   const stops=tracks.stops['kick'+item]={};
   for(const phase of [.345,.315,(.09+.68-.4)/.6])stops[phase]=rig.pose('kick',phase,item);
 }
 // Dotted kick path and bounce heights use the original 35 samples.
 for(const item of Object.keys(rig.sizes)){
   tracks.flight[item]=Array.from({length:35},(_,i)=>({
     ...rig.pose('kick',.5+i/68,item).prop,arc:Math.sin(Math.PI*(i/34))
   }));
 }
 for(const verb of ['idle','run','walk','kick','hold','give']){
   const items=['idle','run','walk'].includes(verb)?['']:Object.keys(rig.sizes);
   for(const item of items)for(const other of verb==='give'?[false,true]:[false]){
     const frames=[];
     for(let n=0;n<=100;n++){
       const pose=rig.pose(verb,n/100,item||'book',other);
       frames.push([0,19,20,23,27,42,47,65,77,100].includes(n)?pose:JSON.parse(JSON.stringify(pose,(_,v)=>typeof v==='number'?+v.toFixed(3):v)));
     }
     tracks[verb+item+(other?'2':'')]=frames;
   }
 }
 return tracks;
}

// Each variant is shared by every actor and sentence. Keep settled poses
// exact. A full-speed step should not skip the landing on a short clip.
export function actionData(){
 const actions={};
 function add(key,steps,solve,extra=0){
   if(actions[key])throw Error('Duplicate track '+key);
   const frames=Array.from({length:steps+extra+1},(_,i)=>{
     const q=solve(i/steps);
     if(i===0||i===steps||i===steps/2||i===steps+extra)return q;
     // At character scale, rounding a joint changes its position by at
     // most 0.05 drawing units. Angles and easing keep finer precision.
     return JSON.parse(JSON.stringify(q,function(k,n){
       if(typeof n!=='number')return n;
       return +n.toFixed(Array.isArray(this)?1:3);
     }));
   });
   actions[key]={steps,frames};
 }
 for(const key of rig.author.gestures){
   const jump=jumpKey(key)===key;
   const solve=t=>{
     const q=rig.author.solveGesture(key,t);
     if(jump){
       const {u,advance,flight,land}=clock(key,t);
       q.air={u,advance,flight,land};
     }
     return q;
   };
   const offset=key==='swim'||key==='gesture';
   add(key,key==='skip'?120:jump?90:offset?60:48,solve,offset?24:0);
   // Fixed poses used in word cards, future previews and group scenes.
   const stops={};
   for(const t of offset?[.2,.42,1.2,1.4]:key==='wave'?[.42,.54]:jump?[.42,.49]:[.42])stops[t]=solve(t);
   actions[key].stops=stops;
 }
 for(const key of rig.author.faces){
   const solve=t=>rig.author.solveMood(key,t);
   add('face:'+key,48,solve);
   actions['face:'+key].stops={.22:solve(.22),.42:solve(.42)};
 }
 for(const mode of ['wish','tall','level'])add(mode,64,t=>pairPose(mode,t));
 add('pointer',48,pointerPose);
 return actions;
}

// Emit JS literals in separate getters. There is no decompression, curve
// generation or traversal on launch. Each clip is materialized at most once.
export function poseModule(){
 const data=poseData();
 const {actions,...basic}=data;
 const split=({prop,...body})=>body;
 const kicker=data.kickball.map(split);
 for(const item of Object.keys(rig.sizes)){
   const name='kick'+item;
   basic[name]=data[name].map((frame,i)=>{
     if(JSON.stringify(split(frame))!==JSON.stringify(kicker[i]))
       throw Error('Different kick body: '+name+' '+i);
     return frame.prop;
   });
 }
 const getters=(map,prefix)=>Object.entries(map).map(([name,value])=>{
   const id=JSON.stringify(name),memo='cache['+JSON.stringify(prefix+name)+']';
   return 'get '+id+'(){return '+memo+'||('+memo+'='+JSON.stringify(value)+')}';
 }).join(',');
 return 'const cache={}; export const tracks={'+getters({...basic,kicker},'pose:')+',actions:{'+getters(actions,'action:')+'}};';
}
export function bankPlugin(){
 let contents;
 return {name:'eigonou-poses',setup(build){
   build.onLoad({filter:/[\\/]picture[\\/]poseBank\.js$/},()=>{
     contents??=poseModule();
     return {contents,loader:'js'};
   });
 }};
}
