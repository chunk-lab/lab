import {direction} from './engine.js';
// The pedal owns the pointer until up/cancel, even as it crosses another control.
export function gasGesture(){
 let last=-Infinity,hold=null;
 return {
  get armed(){return !!hold?.armed;},
  expire(now){if(hold?.armed&&now-hold.at>420)hold.armed=false;},
  down(id,x,y,now){
   if(hold)return;
   hold={id,x,y,at:now,armed:now-last<=330&&now>=last,fired:false,moved:false};
   hold.quickAt=now+(hold.armed?620:100);
   last=-Infinity;
  },
  move(id,x,y,now){
   if(hold?.id!==id)return;
   const dx=x-hold.x,dy=y-hold.y,d=Math.hypot(dx,dy);
   if(d>15)hold.moved=true;
   if(now-hold.at>420)hold.armed=false;
   if(!hold.armed&&!hold.fired){
    if(d<15)hold.swiped=false;
    if(!hold.swiped&&now>=hold.quickAt&&dy<=-32&&Math.abs(dx)<-dy*.86){
     hold.swiped=true;return 'quick';
    }
   }
   if(!hold.armed||hold.fired||d<26)return;
   hold.fired=true;hold.armed=false;return direction(dx,dy);
  },
  up(id,now,cancel=false){
   if(hold?.id!==id)return;
   if(!cancel&&!hold.moved&&!hold.fired)last=now;
   hold=null;
  },
  reset(){last=-Infinity;hold=null;}
 };
}
