// A stroke belongs to the builder, not to a button. sbDraw replaces the
// buttons after each choice. A captured pointer can outlive several boards.
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const pos=e=>({x:e.clientX,y:e.clientY});
const centre=r=>({x:r.left+r.width/2,y:r.top+r.height/2});
export function createStroke(){
 let board=null,live=null;
 function cancel(){
   if(!live)return;
   const {off,root,id}=live;
   live.onTouch?.(false,false);
   live.trace?.remove();live=null;off.abort();
   if(root.hasPointerCapture?.(id))root.releasePointerCapture(id);
   board?.node.classList.remove('continuing');board?.light(null);board?.close?.();
 }
 function mount(node,guard){
   const buttons=new Map(),root=node.closest('#slot');
   let lit=null;
   const tab=board={node,buttons,
     light(b){
       if(lit===b)return;
       lit?.classList.remove('aim');lit=b;
       if(lit)lit.classList.add('aim');
       tab.preview?.(b);
     },
     add(b,fn){
       buttons.set(b,fn);
       // Native keyboard activation still has detail 0. A synthetic tap
       // following pointerup must never choose the next word.
       b.onclick=guard(e=>{e.stopPropagation();if(e.detail===0&&!e.pointerType)fn()});
       return b;
     },
     hit(p,margin=0){
       let best=null,min=Infinity;
       for(const b of buttons.keys()){
         if(b.disabled||b.hidden||b.dataset.skip)continue;
         const r=b.getBoundingClientRect();if(!r.width)continue;
         const c=centre(r),q=Math.hypot((c.x-p.x)/(r.width/2+margin),(c.y-p.y)/(r.height/2+margin));
         if(q<=1&&q<min){best=b;min=q}
       }
       return best;
     }
   };
   function begin(e){
     const b=e.target.closest('[data-orb]');
     if(live||!b||!buttons.has(b)||e.button!==0||!e.isPrimary||b.disabled)return;
     claimGesture(e);e.preventDefault();e.stopPropagation();
     const off=new AbortController(),opt={capture:true,signal:off.signal};
     const t=live={id:e.pointerId,root,off,origin:pos(e),start:b,board:tab,changed:false};
     t.onTouch=tab.touch;t.onTouch?.(true);
     try{root.setPointerCapture(e.pointerId)}catch{/* Window listeners also cover WebKit's implicit release. */}
     function choose(target,p){
       const old=t.board;
       if(!target||!old.buttons.has(target)||!old.node.isConnected)return;
       const fn=old.buttons.get(target);
       const v={x:p.x-t.origin.x,y:p.y-t.origin.y};
       t.trace?.remove();t.trace=null;old.light(null);old.close?.();
       if(!old.pass?.(t.start,target))fn();
       if(!live)return;
       if(board===old||!board?.node.isConnected||!board.buttons.size){cancel();return}
       // A new control may appear directly under a stationary finger. Require
       // a fresh excursion, not a delay, before accepting the next choice.
       t.origin=p;t.start=null;t.board=board;t.changed=true;
       t.enter=v;t.armed=false;t.hub=null;
       t.under=board.hit(p,2);
       board.node.classList.add('continuing');
     }
     function track(ev,up){
       if(!live||ev.pointerId!==t.id)return;
       if(board!==t.board||!board.node.isConnected){cancel();return}
       const p=pos(ev),dx=p.x-t.origin.x,dy=p.y-t.origin.y;
       const len=Math.hypot(dx,dy),base=t.start;
       if(len>19&&base?.dataset.lead&&(!up||len>35)){
         const start=t.origin;
         choose(base,start);
         if(!live)return;
         t.armed=true;
         if(!up||len>42)track(ev,up);
         return;
       }
       if(t.changed&&!t.armed){
         const u=t.enter,forward=(dx*u.x+dy*u.y)>len*Math.hypot(u.x,u.y)*.82;
         if(len<(forward?62:29))return;
         t.armed=true;
       }
       const r=board.node.getBoundingClientRect();
       if(p.x<r.left-16||p.x>r.right+16||p.y<r.top-23||p.y>r.bottom+20){
         board.light(null);return;
       }
       if(!up&&len>=20){
         if(!t.trace){
           t.trace=document.createElement('i');t.trace.className='orb-trace';
           t.trace.style.left=t.origin.x-r.left+'px';t.trace.style.top=t.origin.y-r.top+'px';
           board.node.append(t.trace);
         }
         t.trace.style.width=len+'px';t.trace.style.transform='rotate('+Math.atan2(dy,dx)+'rad)';
       }else if(t.trace){t.trace.remove();t.trace=null}
       const bridge=!base&&board.continue?.(dx,dy);
       if(bridge){
         const start=t.origin;choose(bridge,start);
         if(!live)return;
         t.armed=true;
         track(ev,up);return;
       }
       const hit=board.hit(p,up?7:0);
       if(t.under&&t.under!==hit)t.under=null;
       if(t.under&&hit===t.under)return;
       let target=base&&len<19?base:null;
       if(!target&&base&&board.flick)target=board.flick(base,dx,dy,hit,p,up);
       if(!base&&board.after)target=board.after(dx,dy,hit,p,up);
       if(!target)target=hit;
       if(!base&&target?.dataset.via==='hub'&&!up)target=null;
       if(!base&&!target&&up&&t.hub&&board.flick&&distance(t.hub.p,p)>=22)
         target=board.flick(t.hub.b,p.x-t.hub.p.x,p.y-t.hub.p.y,hit,p,true);
       if(!base&&hit?.dataset.via==='hub')t.hub={b:hit,p:centre(hit.getBoundingClientRect())};
       board.light(target);
       if(!target||target.disabled)return;
       if(up){choose(target,p);return}
       if(target===base||target.dataset.end||target.dataset.via==='hub')return;
       // Short flicks commit on release. A deliberate pass through the
       // inside of a visible choice advances even without lifting.
       const br=target.getBoundingClientRect();
       if((len>=24||t.armed)&&distance(p,centre(br))<Math.max(14,Math.min(br.width,br.height)*.38)){
         t.hub=null;choose(target,p);
       }
     }
     function end(ev,ok){
       if(ev.pointerId!==t.id)return;
       try{
         if(ok){
           ev.preventDefault();ev.stopPropagation();track(ev,true);
           if(live)t.onTouch?.(false,true);
         }
       }finally{cancel()}
     }
     window.addEventListener('pointermove',guard(ev=>{
       const samples=ev.getCoalescedEvents?.();
       if(samples?.length){for(const point of samples)track(point,false)}
       else track(ev,false);
     }),opt);
     window.addEventListener('pointerup',guard(ev=>end(ev,true)),opt);
     window.addEventListener('pointercancel',ev=>end(ev,false),opt);
     window.addEventListener('blur',cancel,{signal:off.signal});
     document.addEventListener('visibilitychange',cancel,opt);
     tab.open?.(b);tab.light(b);
   }
   node.addEventListener('pointerdown',guard(begin),{capture:true});
   return tab;
 }
 return {mount,cancel,dispose(){cancel();board=null}};
}

// Claim a physical contact before any UI can be replaced. The browser may
// dispatch its compatibility click on a *different* control after release.
// Keep only pointer IDs and coordinates, never a reference to the old view.
const contacts=new Set(),released=new Map();
let listeners,legacy;
function cleanup(){
 if(contacts.size||released.size)return;
 listeners?.abort();listeners=null;legacy=null;
}
function forget(id){
 contacts.delete(id);released.delete(id);
 if(legacy===id)legacy=null;
 cleanup();
}
export function claimGesture(e){
 contacts.add(e.pointerId);
 if(listeners)return;
 listeners=new AbortController();
 const opt={capture:true,signal:listeners.signal};
 window.addEventListener('pointerdown',ev=>{
   // A fresh press, even at exactly the same pixel, owns its own click.
   legacy=null;
   forget(ev.pointerId);
 },opt);
 window.addEventListener('pointercancel',ev=>forget(ev.pointerId),opt);
 window.addEventListener('pointerup',ev=>{
   const id=ev.pointerId;
   if(!contacts.delete(id))return;
   legacy=id;
   released.set(id,{x:ev.clientX,y:ev.clientY});
   // Swipes often have no click. Retain a bounded history for delayed clicks.
   if(released.size>8)released.delete(released.keys().next().value);
 },opt);
 window.addEventListener('click',ev=>{
   if(!ev.isTrusted||(!ev.detail&&!ev.pointerType))return;
   const identified=ev.pointerId>0&&ev.pointerType;
   const id=identified?ev.pointerId:legacy,point=released.get(id);
   if(!point)return;
   // Older WebKit sends MouseEvent without an ID. Match just the last
   // release, at its position and before any new press.
   if(!identified&&(Math.abs(ev.clientX-point.x)>16||Math.abs(ev.clientY-point.y)>16))return;
   ev.preventDefault();ev.stopImmediatePropagation();forget(id);
 },opt);
 // Focus changes inside a picker must not clear the pending release.
 window.addEventListener('blur',()=>{contacts.clear();released.clear();cleanup()},{signal:listeners.signal});
}
