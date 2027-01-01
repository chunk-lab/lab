// Angles are in radians. A drag is relative to the angle at touch-down.
export const degree=Math.PI/180;
export const stepAngle=degree*.05;
export const perPixel=degree*.01;

export function startAim(x,y,t,fine){
 return {x,y,fine,lastX:x,lastY:y,anchorX:x,anchorY:y,quiet:t,moved:false,queue:[]};
}

// Sample on the render clock. On lift the remaining samples are discarded,
// so the released angle is exactly the last one the player saw.
export function moveAim(s,x,y,t){
 if(s.fine){x=s.x+Math.round(x-s.x);y=s.y}
 const q=s.queue;
 const dist=Math.hypot(x-s.lastX,y-s.lastY);
 const resting=t-s.quiet>=88;
 const threshold=s.fine ? .5 : !s.moved ? 5 : resting ? 3 : 1.5;
 if(dist<threshold){q.length=0;return}
 // Keep a short tail during a drag. Once settled, a small change has
 // to persist a little longer. Keep the latest point, not the first wobble.
 if(resting&&dist<14){
  const due=q[0]?.due??t+84;
  q.length=0;
  q.push({x,y,due});
 }else{
  const due=t+(!s.moved&&dist>=14?0:32);
  if(q.length&&q[q.length-1].due>=due)q.length=0;
  q.push({x,y,due});
 }
}
export function readAim(s,t){
 const q=s.queue;
 let p;
 while(q.length&&q[0].due<=t)p=q.shift();
 if(!p)return null;
 s.moved=true;s.lastX=p.x;s.lastY=p.y;
 if(Math.hypot(p.x-s.anchorX,p.y-s.anchorY)>=(s.fine?1:3)){
  s.anchorX=p.x;s.anchorY=p.y;s.quiet=t;
 }
 return p;
}
