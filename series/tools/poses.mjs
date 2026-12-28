// Sample the original rig on the build machine. No per-sentence tracks.
// Keep endpoints at full precision.
import {rig} from '../games/eigonou/src/picture/rig.js';
export function poseData(){
 const tracks={flight:{},stops:{}};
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
